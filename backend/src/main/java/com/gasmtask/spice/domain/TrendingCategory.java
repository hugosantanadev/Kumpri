package com.gasmtask.spice.domain;

import java.time.LocalDate;

import com.gasmtask.task.domain.TaskCategory;

/**
 * Categoria em alta: uma por dia, a mesma para todo mundo (vira assunto entre amigos), passando por todas as
 * categorias antes de repetir. Multiplicar o dia por 3 (primo com 8) embaralha a ordem sem sorteio.
 */
public final class TrendingCategory {

    private static final TaskCategory[] CATEGORIES = TaskCategory.values();

    private TrendingCategory() {
    }

    public static TaskCategory of(LocalDate date) {
        return CATEGORIES[(int) Math.floorMod(date.toEpochDay() * 3, (long) CATEGORIES.length)];
    }
}
