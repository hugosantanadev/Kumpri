package com.kumpri.task.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import com.kumpri.task.domain.TaskCategory;
import com.kumpri.task.domain.TaskKind;

public record TaskResponse(
        UUID id,
        String name,
        String description,
        TaskCategory category,
        TaskKind kind,
        int points,
        int coins,
        Integer durationMinutes,
        boolean requiresProof,
        List<ScheduleEntry> schedule,
        Integer weeklyTarget,
        List<Option> options,
        boolean archived,
        Instant createdAt) {

    public record Option(UUID id, String name) {
    }
}
