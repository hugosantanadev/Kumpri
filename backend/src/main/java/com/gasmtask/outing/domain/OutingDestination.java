package com.gasmtask.outing.domain;

import java.util.Arrays;

import com.gasmtask.task.domain.TaskCategory;

/** Para onde o personagem sai à noite: vem da categoria que mais rendeu no dia cumprido. */
public enum OutingDestination {
    LIBRARY(TaskCategory.STUDY),
    GYM(TaskCategory.EXERCISE),
    BOOKSTORE(TaskCategory.READING),
    PARK(TaskCategory.SPIRITUALITY),
    ROOFTOP(TaskCategory.SLEEP),
    OFFICE(TaskCategory.PROJECT),
    MARKET(TaskCategory.HOME),
    SQUARE(TaskCategory.OTHER);

    private final TaskCategory category;

    OutingDestination(TaskCategory category) {
        this.category = category;
    }

    public TaskCategory category() {
        return category;
    }

    public static OutingDestination of(TaskCategory category) {
        return Arrays.stream(values()).filter(destination -> destination.category == category).findFirst()
                .orElse(SQUARE);
    }
}
