package com.gasmtask.planning.service;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

import com.gasmtask.economy.domain.RewardPolicy;
import com.gasmtask.economy.service.WalletService;
import com.gasmtask.planning.config.GoalProperties;
import com.gasmtask.planning.domain.OccurrenceStatus;
import com.gasmtask.planning.domain.TaskOccurrence;
import com.gasmtask.planning.domain.WeeklyGoalResult;
import com.gasmtask.planning.dto.WeeklyGoalResponse;
import com.gasmtask.planning.repository.TaskOccurrenceRepository;
import com.gasmtask.planning.repository.WeeklyGoalResultRepository;
import com.gasmtask.progression.config.ProgressionProperties;
import com.gasmtask.progression.service.ProgressionService;
import com.gasmtask.shared.time.UserCalendar;
import com.gasmtask.task.domain.Task;
import com.gasmtask.task.domain.TaskKind;
import com.gasmtask.task.dto.TaskResponse;
import com.gasmtask.task.repository.TaskRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Metas da semana ("Java 3x", "Academia 5x"): sem dias fixos, a pessoa põe a meta no dia que quiser. Dentro da
 * meta, cada vez vale como obrigatória; o que passa da meta vale como extra. A cobrança é no fim da semana:
 * bateu, ganha bônus de XP e moedas; ficou abaixo, perde o XP de uma obrigatória perdida por vez que faltou.
 * A semana em que a meta foi criada não é cobrada (começou pela metade).
 */
@Service
public class WeeklyGoalService {

    private final TaskRepository tasks;
    private final TaskOccurrenceRepository occurrences;
    private final WeeklyGoalResultRepository results;
    private final ProgressionService progression;
    private final WalletService wallet;
    private final RewardPolicy rewards;
    private final GoalProperties goals;
    private final ProgressionProperties xp;
    private final UserCalendar calendar;

    public WeeklyGoalService(TaskRepository tasks, TaskOccurrenceRepository occurrences,
                             WeeklyGoalResultRepository results, ProgressionService progression, WalletService wallet,
                             RewardPolicy rewards, GoalProperties goals, ProgressionProperties xp,
                             UserCalendar calendar) {
        this.tasks = tasks;
        this.occurrences = occurrences;
        this.results = results;
        this.progression = progression;
        this.wallet = wallet;
        this.rewards = rewards;
        this.goals = goals;
        this.xp = xp;
        this.calendar = calendar;
    }

    /** O painel "Metas da semana" da tela Hoje. */
    @Transactional(readOnly = true)
    public List<WeeklyGoalResponse> overview(UUID userId, LocalDate today) {
        List<Task> active = tasks.findByUserIdAndArchivedAtIsNullOrderByCreatedAtAsc(userId).stream()
                .filter(Task::isWeeklyGoal)
                .toList();
        if (active.isEmpty()) {
            return List.of();
        }
        LocalDate weekStart = UserCalendar.weekStartOf(today);
        Map<UUID, List<TaskOccurrence>> byTask = occurrences
                .findByUserIdAndGoalTrueAndOccurrenceDateBetween(userId, weekStart, weekStart.plusDays(6)).stream()
                .filter(occurrence -> occurrence.getTaskId() != null)
                .collect(Collectors.groupingBy(TaskOccurrence::getTaskId));
        return active.stream().map(task -> {
            List<TaskOccurrence> week = byTask.getOrDefault(task.getId(), List.of());
            Optional<TaskOccurrence> todays = week.stream()
                    .filter(occurrence -> occurrence.getOccurrenceDate().equals(today))
                    .findFirst();
            return new WeeklyGoalResponse(
                    task.getId(),
                    task.getName(),
                    task.getCategory(),
                    task.getWeeklyTarget(),
                    (int) week.stream().filter(TaskOccurrence::isCompleted).count(),
                    (int) week.stream().filter(TaskOccurrence::isPending).count(),
                    todays.map(TaskOccurrence::getId).orElse(null),
                    todays.map(TaskOccurrence::getStatus).orElse(null),
                    task.getOptions().stream()
                            .map(option -> new TaskResponse.Option(option.getId(), option.getName()))
                            .toList());
        }).toList();
    }

    /**
     * Na conclusão de uma meta da semana: se a meta já foi batida nesta semana, esta vez conta como extra
     * (recompensa menor). Chamado antes de calcular a recompensa.
     */
    @Transactional
    public void settleBeforeCompletion(TaskOccurrence occurrence, Task task) {
        if (!occurrence.isGoal() || task == null || !task.isWeeklyGoal()) {
            return;
        }
        LocalDate weekStart = UserCalendar.weekStartOf(occurrence.getOccurrenceDate());
        long done = occurrences.countByTaskIdAndGoalTrueAndStatusAndOccurrenceDateBetween(task.getId(),
                OccurrenceStatus.COMPLETED, weekStart, weekStart.plusDays(6));
        if (done >= task.getWeeklyTarget()) {
            occurrence.countAsExtra(rewards.extraMinPoints(), rewards.baseCoinsFor(TaskKind.EXTRA));
        }
    }

    /** Fecha as metas da semana que começou em {@code weekStart}. Idempotente: cada meta é cobrada uma vez. */
    @Transactional
    public void closeWeek(UUID userId, LocalDate weekStart, ZoneId zone) {
        LocalDate weekEnd = weekStart.plusDays(6);
        for (Task task : tasks.findByUserIdAndArchivedAtIsNullOrderByCreatedAtAsc(userId)) {
            if (!task.isWeeklyGoal()
                    || UserCalendar.localDateOf(task.getCreatedAt(), zone).isAfter(weekStart)
                    || results.existsByTaskIdAndWeekStart(task.getId(), weekStart)) {
                continue;
            }
            int target = task.getWeeklyTarget();
            int done = (int) occurrences.countByTaskIdAndGoalTrueAndStatusAndOccurrenceDateBetween(task.getId(),
                    OccurrenceStatus.COMPLETED, weekStart, weekEnd);
            boolean met = done >= target;
            int xpChange = met ? goals.bonusXp() : -xp.missedMandatoryPenalty() * (target - done);
            int coins = met ? goals.bonusCoins() : 0;
            WeeklyGoalResult result = results.saveAndFlush(WeeklyGoalResult.of(userId, task.getId(), weekStart,
                    task.getName(), target, done, xpChange, coins, calendar.now()));
            progression.applyWeeklyGoal(userId, result.getId(), xpChange);
            wallet.creditWeeklyGoal(userId, result.getId(), coins);
        }
    }

    /** Como as metas terminaram numa semana fechada (para o resumo da semana). */
    @Transactional(readOnly = true)
    public List<WeeklyGoalResult> resultsOf(UUID userId, LocalDate weekStart) {
        return results.findByUserIdAndWeekStart(userId, weekStart);
    }
}
