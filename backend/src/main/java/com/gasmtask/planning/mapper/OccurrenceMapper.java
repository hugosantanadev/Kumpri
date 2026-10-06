package com.gasmtask.planning.mapper;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Collectors;

import com.gasmtask.planning.domain.DayLockPolicy;
import com.gasmtask.planning.domain.TaskOccurrence;
import com.gasmtask.planning.dto.OccurrenceResponse;
import com.gasmtask.task.domain.Task;
import com.gasmtask.task.dto.TaskResponse;
import com.gasmtask.task.repository.TaskRepository;

import org.springframework.stereotype.Component;

/** Ocorrência para a API, com as opções atuais da missão (para a pessoa dizer qual fez ao concluir). */
@Component
public class OccurrenceMapper {

    private final TaskRepository tasks;

    public OccurrenceMapper(TaskRepository tasks) {
        this.tasks = tasks;
    }

    public OccurrenceResponse toResponse(TaskOccurrence occurrence, LocalDate today, boolean onboardingOpen) {
        return toResponse(occurrence, today, onboardingOpen, optionsOf(List.of(occurrence)));
    }

    /** Várias de uma vez: as opções das missões vêm numa consulta só. */
    public List<OccurrenceResponse> toResponses(Collection<TaskOccurrence> list, LocalDate today,
                                                boolean onboardingOpen) {
        Map<UUID, List<TaskResponse.Option>> options = optionsOf(list);
        return list.stream().map(occurrence -> toResponse(occurrence, today, onboardingOpen, options)).toList();
    }

    /** Pode sair do dia agora? Meta da semana pendente sai até de hoje: ela não conta para o dia cumprido. */
    public static boolean removable(TaskOccurrence occurrence, LocalDate today, boolean onboardingOpen) {
        if (!occurrence.isPending()) {
            return false;
        }
        if (occurrence.isGoal()) {
            return !occurrence.getOccurrenceDate().isBefore(today);
        }
        return DayLockPolicy.canTakeOut(occurrence.getOccurrenceDate(), today, onboardingOpen);
    }

    private OccurrenceResponse toResponse(TaskOccurrence occurrence, LocalDate today, boolean onboardingOpen,
                                          Map<UUID, List<TaskResponse.Option>> options) {
        return new OccurrenceResponse(
                occurrence.getId(),
                occurrence.getTaskId(),
                occurrence.getOccurrenceDate(),
                occurrence.getPlannedTime(),
                occurrence.getTitle(),
                occurrence.getCategory(),
                occurrence.getKind(),
                occurrence.getPoints(),
                occurrence.getBaseCoins(),
                occurrence.getDurationMinutes(),
                occurrence.isRequiresProof(),
                occurrence.getStatus(),
                occurrence.getCompletedAt(),
                occurrence.getOnTime(),
                occurrence.getEarnedPoints(),
                occurrence.getEarnedCoins(),
                occurrence.isProofAttached(),
                removable(occurrence, today, onboardingOpen),
                occurrence.isGoal(),
                occurrence.getTaskId() == null ? List.of() : options.getOrDefault(occurrence.getTaskId(), List.of()),
                occurrence.getOptionName());
    }

    private Map<UUID, List<TaskResponse.Option>> optionsOf(Collection<TaskOccurrence> list) {
        List<UUID> ids = list.stream().map(TaskOccurrence::getTaskId).filter(Objects::nonNull).distinct().toList();
        if (ids.isEmpty()) {
            return Map.of();
        }
        return tasks.findAllById(ids).stream()
                .filter(task -> !task.getOptions().isEmpty())
                .collect(Collectors.toMap(Task::getId, task -> task.getOptions().stream()
                        .map(option -> new TaskResponse.Option(option.getId(), option.getName()))
                        .toList()));
    }
}
