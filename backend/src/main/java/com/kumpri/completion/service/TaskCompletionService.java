package com.kumpri.completion.service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZonedDateTime;
import java.util.List;
import java.util.UUID;

import com.kumpri.achievement.service.AchievementService;
import com.kumpri.books.domain.BookTipReason;
import com.kumpri.books.service.BookService;
import com.kumpri.character.domain.Attribute;
import com.kumpri.character.dto.AttributeGainResponse;
import com.kumpri.challenge.service.ChallengeService;
import com.kumpri.challenge.service.ChallengeService.ChallengeResult;
import com.kumpri.character.service.AttributeService;
import com.kumpri.completion.domain.Proof;
import com.kumpri.completion.dto.CompletionResponse;
import com.kumpri.completion.dto.ProofAttachedResponse;
import com.kumpri.completion.dto.ProofFeedItem;
import com.kumpri.completion.dto.RewardResponse;
import com.kumpri.completion.repository.ProofRepository;
import com.kumpri.economy.domain.CoinTransactionReason;
import com.kumpri.economy.domain.Reward;
import com.kumpri.economy.domain.RewardPolicy;
import com.kumpri.economy.service.WalletService;
import com.kumpri.planning.domain.DayProgress;
import com.kumpri.planning.domain.TaskOccurrence;
import com.kumpri.planning.mapper.OccurrenceMapper;
import com.kumpri.planning.repository.TaskOccurrenceRepository;
import com.kumpri.planning.service.WeeklyGoalService;
import com.kumpri.progression.service.ProgressionService;
import com.kumpri.progression.service.ProgressionService.XpChange;
import com.kumpri.shared.exception.BusinessException;
import com.kumpri.shared.exception.ErrorCode;
import com.kumpri.shared.storage.FileStorage;
import com.kumpri.shared.time.UserCalendar;
import com.kumpri.shared.web.PageResponse;
import com.kumpri.spice.service.SpiceService;
import com.kumpri.store.service.EquipmentService;
import com.kumpri.streak.domain.StreakView;
import com.kumpri.streak.service.DayClosingService;
import com.kumpri.streak.service.StreakService;
import com.kumpri.task.domain.Task;
import com.kumpri.task.domain.TaskOption;
import com.kumpri.task.repository.TaskRepository;
import com.kumpri.user.service.UserService;
import com.kumpri.user.service.UserTimeInfo;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;

/**
 * Conclusão de tarefas (RN13–RN20): valida dono, dia e prova, calcula a recompensa no backend, paga cada
 * parte uma única vez e devolve o efeito no dia e no streak.
 */
@Service
public class TaskCompletionService {

    private final TaskOccurrenceRepository occurrences;
    private final ProofRepository proofs;
    private final FileStorage storage;
    private final WalletService wallet;
    private final StreakService streaks;
    private final DayClosingService closing;
    private final RewardPolicy rewards;
    private final UserService users;
    private final UserCalendar calendar;
    private final OccurrenceMapper mapper;
    private final AchievementService achievements;
    private final ProgressionService progression;
    private final AttributeService attributes;
    private final ChallengeService challenges;
    private final EquipmentService equipment;
    private final TaskRepository tasks;
    private final WeeklyGoalService weeklyGoals;
    private final BookService books;
    private final SpiceService spices;

    public TaskCompletionService(TaskOccurrenceRepository occurrences, ProofRepository proofs, FileStorage storage,
                                 WalletService wallet, StreakService streaks, DayClosingService closing,
                                 RewardPolicy rewards, UserService users, UserCalendar calendar,
                                 OccurrenceMapper mapper, AchievementService achievements,
                                 ProgressionService progression, AttributeService attributes,
                                 ChallengeService challenges, EquipmentService equipment, TaskRepository tasks,
                                 WeeklyGoalService weeklyGoals, BookService books, SpiceService spices) {
        this.occurrences = occurrences;
        this.proofs = proofs;
        this.storage = storage;
        this.wallet = wallet;
        this.streaks = streaks;
        this.closing = closing;
        this.rewards = rewards;
        this.users = users;
        this.calendar = calendar;
        this.mapper = mapper;
        this.achievements = achievements;
        this.progression = progression;
        this.attributes = attributes;
        this.challenges = challenges;
        this.equipment = equipment;
        this.tasks = tasks;
        this.weeklyGoals = weeklyGoals;
        this.books = books;
        this.spices = spices;
    }

    @Transactional
    public CompletionResponse complete(UUID userId, UUID occurrenceId, MultipartFile proofFile, UUID optionId) {
        // O dia anterior precisa estar fechado antes de calcular o streak de hoje
        closing.closePendingDays(userId);
        // Os desafios de hoje são sorteados antes, para que esta conclusão já conte para eles
        challenges.ensureToday(userId);
        UserTimeInfo info = users.timeInfo(userId);
        ZonedDateTime now = calendar.now(info.zone());
        LocalDate today = now.toLocalDate();

        TaskOccurrence occurrence = findOwned(userId, occurrenceId);
        if (!occurrence.isPending()) {
            throw new BusinessException(ErrorCode.OCCURRENCE_NOT_PENDING);
        }
        if (!occurrence.getOccurrenceDate().equals(today)) {
            throw new BusinessException(ErrorCode.NOT_COMPLETABLE_TODAY);
        }
        ProofUpload upload = ProofUpload.from(proofFile);
        if (occurrence.isRequiresProof() && upload == null) {
            throw new BusinessException(ErrorCode.PROOF_REQUIRED);
        }

        Task task = occurrence.getTaskId() == null ? null : tasks.findById(occurrence.getTaskId()).orElse(null);
        if (optionId != null) {
            TaskOption option = task == null ? null : task.option(optionId).orElse(null);
            if (option == null) {
                throw new BusinessException(ErrorCode.REQUEST_FAILED, "Essa opção não é desta missão.");
            }
            occurrence.chooseOption(option.getId(), option.getName());
        }
        // Meta da semana já batida: esta vez conta como extra
        weeklyGoals.settleBeforeCompletion(occurrence, task);

        List<TaskOccurrence> todays = occurrences.findByUserIdAndOccurrenceDate(userId, today);
        boolean wasFulfilled = DayProgress.of(todays).fulfilled();

        boolean onTime = rewards.isOnTime(today, occurrence.getPlannedTime(), occurrence.getDurationMinutes(),
                occurrence.plannedInAdvance(info.zone()), now);
        // Temperos: categoria em alta do dia e café tomado na hora anterior (que é usado agora)
        int trendingBonus = spices.trendingBonus(occurrence.getCategory(), today);
        int coffeeBonus = spices.settleCompletion(userId, onTime);
        Reward reward = rewards.rewardFor(occurrence.getPoints(), occurrence.getBaseCoins(), onTime, upload != null,
                equipment.coinBonus(userId, occurrence.getCategory()), trendingBonus, coffeeBonus);
        occurrence.complete(now.toInstant(), onTime, reward);
        if (upload != null) {
            storeProof(userId, occurrence, upload, now.toInstant());
        }
        wallet.creditReward(userId, occurrence.getId(), CoinTransactionReason.TASK_REWARD, reward.baseCoins());
        wallet.creditReward(userId, occurrence.getId(), CoinTransactionReason.ON_TIME_BONUS, reward.onTimeBonus());
        wallet.creditReward(userId, occurrence.getId(), CoinTransactionReason.PROOF_BONUS, reward.proofBonus());
        wallet.creditReward(userId, occurrence.getId(), CoinTransactionReason.EQUIPMENT_BONUS, reward.equipmentBonus());
        wallet.creditReward(userId, occurrence.getId(), CoinTransactionReason.TRENDING_BONUS, reward.trendingBonus());
        wallet.creditReward(userId, occurrence.getId(), CoinTransactionReason.COFFEE_BONUS, reward.coffeeBonus());

        // A ocorrência concluída é a mesma instância que está na lista de hoje
        DayProgress progress = DayProgress.of(todays);
        StreakView streak = streaks.view(userId, today, progress);
        boolean dayFulfilledNow = progress.fulfilled() && !wasFulfilled;
        XpChange xp = progression.awardTask(userId, occurrence.getId(), reward.points());
        if (dayFulfilledNow) {
            xp = xp.then(progression.awardDayFulfilled(userId, today));
        }
        ChallengeResult challenge = challenges.evaluate(userId);
        if (challenge.xp().isPresent()) {
            xp = xp.then(challenge.xp().get());
        }
        AttributeGainResponse gain = attributes.gainFrom(userId, occurrence.getCategory(), reward.points());
        // Cada nível de Sabedoria (leitura) traz uma dica de livro
        var bookTip = gain.leveledUp() && gain.status().attribute() == Attribute.WISDOM
                ? books.giveFor(userId, occurrence.getCategory(), BookTipReason.WISDOM).orElse(null)
                : null;
        return new CompletionResponse(
                mapper.toResponse(occurrence, today, false),
                onTime,
                RewardResponse.of(reward),
                wallet.balanceOf(userId),
                new CompletionResponse.Day(streak.todayStatus(), progress.mandatoryDone(), progress.mandatoryPlanned()),
                new CompletionResponse.StreakChange(streak.current(), streak.longest(), dayFulfilledNow),
                achievements.evaluate(userId, streak.longest()),
                xp.toResponse(),
                gain,
                challenge.completed(),
                bookTip);
    }

    /** RN20: a prova pode vir depois da conclusão, até o fim do mesmo dia; o bônus é pago uma vez. */
    @Transactional
    public ProofAttachedResponse attachProof(UUID userId, UUID occurrenceId, MultipartFile proofFile) {
        UserTimeInfo info = users.timeInfo(userId);
        ZonedDateTime now = calendar.now(info.zone());
        LocalDate today = now.toLocalDate();

        TaskOccurrence occurrence = findOwned(userId, occurrenceId);
        if (!occurrence.isCompleted()) {
            throw new BusinessException(ErrorCode.REQUEST_FAILED, "Conclua a tarefa enviando a foto junto.");
        }
        if (!occurrence.getOccurrenceDate().equals(today)) {
            throw new BusinessException(ErrorCode.NOT_COMPLETABLE_TODAY, "A prova só pode ser enviada no próprio dia.");
        }
        if (occurrence.isProofAttached()) {
            throw new BusinessException(ErrorCode.PROOF_ALREADY_ATTACHED);
        }
        ProofUpload upload = ProofUpload.from(proofFile);
        if (upload == null) {
            throw new BusinessException(ErrorCode.PROOF_REQUIRED, "Envie a foto no campo \"proof\".");
        }
        storeProof(userId, occurrence, upload, now.toInstant());
        boolean paid = wallet.creditReward(userId, occurrence.getId(), CoinTransactionReason.PROOF_BONUS,
                rewards.proofBonus());
        if (paid) {
            occurrence.addEarnedCoins(rewards.proofBonus());
        }
        // A foto pode cumprir o desafio "Registro"
        ChallengeResult challenge = challenges.evaluate(userId);
        return new ProofAttachedResponse(mapper.toResponse(occurrence, today, false),
                paid ? rewards.proofBonus() : 0, wallet.balanceOf(userId), challenge.completed());
    }

    /** O feed de evolução: as fotos de prova, das mais novas às mais antigas. */
    @Transactional(readOnly = true)
    public PageResponse<ProofFeedItem> feed(UUID userId, int page, int size) {
        return PageResponse.of(proofs.feed(userId, PageRequest.of(Math.max(0, page), Math.clamp(size, 1, 50))));
    }

    @Transactional(readOnly = true)
    public ProofContent loadProof(UUID userId, UUID occurrenceId) {
        Proof proof = proofs.findByOccurrenceIdAndUserId(occurrenceId, userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Prova não encontrada."));
        return new ProofContent(storage.read(proof.getStorageKey()), proof.getContentType());
    }

    private TaskOccurrence findOwned(UUID userId, UUID occurrenceId) {
        return occurrences.findByIdAndUserId(occurrenceId, userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Tarefa não encontrada."));
    }

    private void storeProof(UUID userId, TaskOccurrence occurrence, ProofUpload upload, Instant now) {
        String key = "proofs/%s/%s.%s".formatted(userId, occurrence.getId(), upload.type().extension());
        storage.save(key, upload.bytes());
        // Se a transação falhar depois daqui, o arquivo não pode ficar órfão no disco
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCompletion(int status) {
                if (status == STATUS_ROLLED_BACK) {
                    storage.delete(key);
                }
            }
        });
        proofs.save(Proof.image(occurrence.getId(), userId, key, upload.type().contentType(), upload.bytes().length,
                now));
        occurrence.markProofAttached();
    }
}
