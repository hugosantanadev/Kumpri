package com.gasmtask.store.domain;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import java.util.EnumSet;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

import com.gasmtask.spice.domain.TrendingCategory;
import com.gasmtask.task.domain.TaskCategory;

import org.junit.jupiter.api.Test;

class SeasonTest {

    @Test
    void janelasDasEpocasInclusiveAQueViraOAno() {
        assertThat(Season.HALLOWEEN.isActive(LocalDate.of(2026, 10, 6))).isFalse();
        assertThat(Season.HALLOWEEN.isActive(LocalDate.of(2026, 10, 31))).isTrue();
        assertThat(Season.HALLOWEEN.endsOn(LocalDate.of(2026, 10, 20))).contains(LocalDate.of(2026, 11, 2));
        assertThat(Season.CHRISTMAS.isActive(LocalDate.of(2026, 12, 24))).isTrue();
        assertThat(Season.CHRISTMAS.isActive(LocalDate.of(2027, 1, 3))).isTrue();
        assertThat(Season.CHRISTMAS.endsOn(LocalDate.of(2026, 12, 24))).contains(LocalDate.of(2027, 1, 6));
        assertThat(Season.CHRISTMAS.isActive(LocalDate.of(2027, 1, 7))).isFalse();
        assertThat(Season.BACK_TO_SCHOOL.isActive(LocalDate.of(2026, 7, 20))).isTrue();
        assertThat(Season.BACK_TO_SCHOOL.endsOn(LocalDate.of(2026, 7, 20))).contains(LocalDate.of(2026, 8, 10));
    }

    @Test
    void categoriaEmAltaPassaPorTodasAntesDeRepetir() {
        LocalDate start = LocalDate.of(2026, 10, 5);
        Set<TaskCategory> week = IntStream.range(0, TaskCategory.values().length)
                .mapToObj(day -> TrendingCategory.of(start.plusDays(day)))
                .collect(Collectors.toCollection(() -> EnumSet.noneOf(TaskCategory.class)));
        assertThat(week).hasSize(TaskCategory.values().length);
        assertThat(TrendingCategory.of(start)).isEqualTo(TrendingCategory.of(start.plusDays(8)));
    }
}
