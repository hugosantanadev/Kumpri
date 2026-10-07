package com.kumpri.task.mapper;

import com.kumpri.economy.domain.RewardPolicy;
import com.kumpri.task.domain.Task;
import com.kumpri.task.dto.ScheduleEntry;
import com.kumpri.task.dto.TaskResponse;

import org.springframework.stereotype.Component;

@Component
public class TaskMapper {

    private final RewardPolicy rewards;

    public TaskMapper(RewardPolicy rewards) {
        this.rewards = rewards;
    }

    public TaskResponse toResponse(Task task) {
        return new TaskResponse(
                task.getId(),
                task.getName(),
                task.getDescription(),
                task.getCategory(),
                task.getKind(),
                task.getPoints(),
                rewards.baseCoinsFor(task.getKind()),
                task.getDurationMinutes(),
                task.isRequiresProof(),
                task.slots().stream().map(slot -> new ScheduleEntry(slot.day(), slot.time())).toList(),
                task.getWeeklyTarget(),
                task.getOptions().stream().map(option -> new TaskResponse.Option(option.getId(), option.getName()))
                        .toList(),
                task.isArchived(),
                task.getCreatedAt());
    }
}
