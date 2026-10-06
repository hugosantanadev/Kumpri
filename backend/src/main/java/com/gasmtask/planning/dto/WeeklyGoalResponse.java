package com.gasmtask.planning.dto;

import java.util.List;
import java.util.UUID;

import com.gasmtask.planning.domain.OccurrenceStatus;
import com.gasmtask.task.domain.TaskCategory;
import com.gasmtask.task.dto.TaskResponse;

/**
 * Uma meta da semana no painel da tela Hoje ("Java 1/3").
 *
 * @param done              vezes concluídas nesta semana (pode passar da meta)
 * @param planned           vezes postas em dias que ainda não foram concluídas
 * @param todayOccurrenceId a meta já está no dia de hoje; nulo se não estiver
 */
public record WeeklyGoalResponse(
        UUID taskId,
        String name,
        TaskCategory category,
        int target,
        int done,
        int planned,
        UUID todayOccurrenceId,
        OccurrenceStatus todayStatus,
        List<TaskResponse.Option> options) {
}
