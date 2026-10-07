package com.kumpri.planning.repository;

import com.kumpri.task.domain.TaskCategory;

/** Projeção: pontos obtidos com as tarefas concluídas de cada categoria. */
public interface CategoryPoints {

    TaskCategory getCategory();

    long getPoints();
}
