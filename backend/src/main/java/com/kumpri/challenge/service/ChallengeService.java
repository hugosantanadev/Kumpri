package com.kumpri.challenge.service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import com.kumpri.challenge.config.ChallengeProperties;
import com.kumpri.challenge.domain.ChallengePicker;
import com.kumpri.shared.exception.ErrorCode;
import com.kumpri.shared.exception.BusinessException;
import com.kumpri.challenge.domain.ChallengeTask;
import com.kumpri.challenge.domain.ChallengeType;
import com.kumpri.challenge.domain.DailyChallenge;
import com.kumpri.challenge.dto.DailyChallengeResponse;
import com.kumpri.challenge.repository.DailyChallengeRepository;
import com.kumpri.economy.service.WalletService;
import com.kumpri.planning.domain.TaskOccurrence;
import com.kumpri.planning.repository.TaskOccurrenceRepository;
import com.kumpri.progression.service.ProgressionService;
import com.kumpri.progression.service.ProgressionService.XpChange;
import com.kumpri.shared.time.UserCalendar;
import com.kumpri.user.service.UserService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Desafios diários. O sorteio acontece no primeiro acesso do dia (tela Hoje ou primeira conclusão) e fica
 * gravado. O progresso é sempre recalculado das tarefas do dia; quando um desafio é cumprido, XP e moedas
 * são pagos uma vez. As duas rotas que mexem aqui passam antes pelo lock da linha do streak, então o mesmo
 * usuário nunca sorteia ou paga em paralelo.
 */
@Service
public class ChallengeService {

    private final DailyChallengeRepository challenges;
    private final TaskOccurrenceRepository occurrences;
    private final ProgressionService progression;
    private final WalletService wallet;
    private final UserService users;
    private final UserCalendar calendar;
    private final ChallengeProperties properties;

    public ChallengeService(DailyChallengeRepository challenges, TaskOccurrenceRepository occurrences,
                            ProgressionService progression, WalletService wallet, UserService users,
                            UserCalendar calendar, ChallengeProperties properties) {
        this.challenges = challenges;
        this.occurrences = occurrences;
        this.progression = progression;
        this.wallet = wallet;
        this.users = users;
        this.calendar = calendar;
        this.properties = properties;
    }

    /** Os desafios de hoje com o progresso atual (sorteia, se ainda não sorteou). */
    @Transactional
    public List<DailyChallengeResponse> today(UUID userId) {
        Day day = dayOf(userId);
        return drawn(userId, day).stream().map(challenge -> responseOf(challenge, day)).toList();
    }

    /** Garante o sorteio de hoje antes de uma conclusão, para ela já contar no progresso. */
    @Transactional
    public void ensureToday(UUID userId) {
        drawn(userId, dayOf(userId));
    }

    /** Paga os desafios de hoje que acabaram de ser cumpridos e devolve só esses. */
    @Transactional
    public ChallengeResult evaluate(UUID userId) {
        Day day = dayOf(userId);
        List<DailyChallengeResponse> done = new ArrayList<>();
        XpChange xp = null;
        for (DailyChallenge challenge : drawn(userId, day)) {
            if (challenge.isCompleted() || challenge.getCode().manual()
                    || challenge.getCode().progress(day.tasks()) < challenge.getTarget()) {
                continue;
            }
            challenge.complete(calendar.now());
            XpChange gained = progression.awardChallenge(userId, challenge.getId(), challenge.getXpReward());
            wallet.creditChallenge(userId, challenge.getId(), challenge.getCoinReward());
            xp = xp == null ? gained : xp.then(gained);
            done.add(responseOf(challenge, day));
        }
        return new ChallengeResult(done, Optional.ofNullable(xp));
    }

    /** "Fiz": a pessoa marca um hábito do dia (sem celular, água, versículo…) e recebe a recompensa, uma vez. */
    @Transactional
    public ChallengeResult check(UUID userId, ChallengeType code) {
        Day day = dayOf(userId);
        DailyChallenge challenge = drawn(userId, day).stream()
                .filter(item -> item.getCode() == code)
                .findFirst()
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Esse desafio não é de hoje."));
        if (!code.manual()) {
            throw new BusinessException(ErrorCode.REQUEST_FAILED, "Esse desafio é cumprido pelas tarefas do dia.");
        }
        if (challenge.isCompleted()) {
            return new ChallengeResult(List.of(), Optional.empty());
        }
        challenge.complete(calendar.now());
        XpChange xp = progression.awardChallenge(userId, challenge.getId(), challenge.getXpReward());
        wallet.creditChallenge(userId, challenge.getId(), challenge.getCoinReward());
        return new ChallengeResult(List.of(responseOf(challenge, day)), Optional.of(xp));
    }

    private List<DailyChallenge> drawn(UUID userId, Day day) {
        List<DailyChallenge> existing = challenges.findByUserIdAndChallengeDate(userId, day.date());
        if (!existing.isEmpty()) {
            return existing.stream().sorted(Comparator.comparingInt(challenge -> challenge.getCode().ordinal()))
                    .toList();
        }
        // Dia sem nada possível (sem tarefas, por exemplo): nada é gravado e o sorteio é tentado de novo depois
        Instant now = calendar.now();
        return ChallengePicker.pick(userId, day.date(), day.tasks(), day.time(), properties.perDay(),
                        properties.habitsPerDay()).stream()
                .map(type -> challenges.save(DailyChallenge.draw(userId, day.date(), type, properties.xpReward(),
                        properties.coinReward(), now)))
                .toList();
    }

    private Day dayOf(UUID userId) {
        ZoneId zone = users.timeInfo(userId).zone();
        ZonedDateTime now = calendar.now(zone);
        LocalDate today = now.toLocalDate();
        List<ChallengeTask> tasks = occurrences.findByUserIdAndOccurrenceDate(userId, today).stream()
                .map(occurrence -> taskOf(occurrence, zone))
                .toList();
        return new Day(today, now.toLocalTime(), tasks);
    }

    private static ChallengeTask taskOf(TaskOccurrence occurrence, ZoneId zone) {
        LocalTime completedAt = occurrence.getCompletedAt() == null
                ? null
                : occurrence.getCompletedAt().atZone(zone).toLocalTime();
        return new ChallengeTask(occurrence.getKind(), occurrence.getCategory(), occurrence.isPending(), completedAt,
                Boolean.TRUE.equals(occurrence.getOnTime()), occurrence.isProofAttached(),
                occurrence.getPlannedTime() != null && occurrence.plannedInAdvance(zone));
    }

    private static DailyChallengeResponse responseOf(DailyChallenge challenge, Day day) {
        ChallengeType type = challenge.getCode();
        int progress = type.manual()
                ? (challenge.isCompleted() ? challenge.getTarget() : 0)
                : Math.min(challenge.getTarget(), type.progress(day.tasks()));
        return new DailyChallengeResponse(type, challenge.getTarget(), progress, challenge.isCompleted(), type.manual(),
                challenge.getXpReward(), challenge.getCoinReward());
    }

    private record Day(LocalDate date, LocalTime time, List<ChallengeTask> tasks) {
    }

    /**
     * @param completed desafios cumpridos agora
     * @param xp        o XP que eles renderam, se algum foi cumprido
     */
    public record ChallengeResult(List<DailyChallengeResponse> completed, Optional<XpChange> xp) {
    }
}
