package com.kumpri.planning.repository;

import com.kumpri.task.domain.TaskCategory;

/** Projeção: quantas tarefas concluídas em cada categoria. */
public interface CategoryCount {

    TaskCategory getCategory();

    long getTotal();
}
