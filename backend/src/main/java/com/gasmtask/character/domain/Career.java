package com.gasmtask.character.domain;

import java.util.Arrays;
import java.util.Comparator;
import java.util.Optional;

/**
 * Carreira: sobe com o nível de Inteligência (estudo) e paga salário na virada de cada dia cumprido. É renda
 * passiva que não substitui a tarefa: sem o dia cumprido, não há salário.
 */
public enum Career {
    STUDENT(1, 0),
    INTERN(3, 3),
    JUNIOR(5, 6),
    MID(7, 10),
    SENIOR(10, 15);

    private final int minLevel;
    private final int salary;

    Career(int minLevel, int salary) {
        this.minLevel = minLevel;
        this.salary = salary;
    }

    public int minLevel() {
        return minLevel;
    }

    /** Moedas por dia cumprido. */
    public int salary() {
        return salary;
    }

    public static Career of(int intelligenceLevel) {
        return Arrays.stream(values())
                .filter(career -> intelligenceLevel >= career.minLevel)
                .max(Comparator.comparingInt(Career::minLevel))
                .orElse(STUDENT);
    }

    public Optional<Career> next() {
        return ordinal() + 1 < values().length ? Optional.of(values()[ordinal() + 1]) : Optional.empty();
    }
}
