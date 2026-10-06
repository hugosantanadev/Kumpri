package com.gasmtask.planning.repository;

import java.time.LocalDate;

import com.gasmtask.planning.domain.OccurrenceStatus;
import com.gasmtask.task.domain.TaskKind;

/** Projeção: tarefas de um dia agrupadas por tipo e situação, com os pontos e moedas obtidos. */
public interface DailyCount {

    LocalDate getDate();

    TaskKind getKind();

    /** Veio de uma meta da semana: nas contas do dia, vale como extra. */
    boolean getGoal();

    /** O tipo para as contas do dia: meta da semana conta junto com as extras, como na tela Hoje. */
    default TaskKind getDayKind() {
        return getGoal() ? TaskKind.EXTRA : getKind();
    }

    OccurrenceStatus getStatus();

    long getTotal();

    long getPoints();

    long getCoins();
}
