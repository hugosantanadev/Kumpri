package com.gasmtask.task.domain;

import java.util.List;

/**
 * Dados de uma missão já validados e normalizados, prontos para criar ou atualizar a entidade.
 *
 * @param weeklyTarget vezes por semana de uma meta da semana (sem {@code slots}); nulo para dias fixos
 * @param options      nomes das opções, na ordem em que aparecem
 */
public record TaskDefinition(
        String name,
        String description,
        TaskCategory category,
        TaskKind kind,
        int points,
        Integer durationMinutes,
        boolean requiresProof,
        List<ScheduleSlot> slots,
        Integer weeklyTarget,
        List<String> options) {

    public TaskDefinition {
        slots = List.copyOf(slots);
        options = List.copyOf(options);
    }
}
