package com.gasmtask.store.domain;

import java.time.LocalDate;
import java.time.MonthDay;
import java.util.List;
import java.util.Optional;

/**
 * Épocas do ano com itens que só ficam à venda dentro da janela (quem comprou fica com eles). As janelas são
 * fixas no calendário; uma janela pode virar o ano (Natal vai de dezembro a 6 de janeiro).
 */
public enum Season {
    BACK_TO_SCHOOL(List.of(new Window(MonthDay.of(1, 20), MonthDay.of(3, 10)),
            new Window(MonthDay.of(7, 10), MonthDay.of(8, 10)))),
    CARNIVAL(List.of(new Window(MonthDay.of(2, 1), MonthDay.of(3, 10)))),
    HALLOWEEN(List.of(new Window(MonthDay.of(10, 15), MonthDay.of(11, 2)))),
    CHRISTMAS(List.of(new Window(MonthDay.of(12, 1), MonthDay.of(1, 6))));

    private final List<Window> windows;

    Season(List<Window> windows) {
        this.windows = windows;
    }

    public boolean isActive(LocalDate date) {
        return currentWindow(date).isPresent();
    }

    /** Último dia de venda da janela em curso; vazio fora da época. */
    public Optional<LocalDate> endsOn(LocalDate date) {
        return currentWindow(date).map(window -> {
            LocalDate end = window.end().atYear(date.getYear());
            return end.isBefore(date) ? end.plusYears(1) : end;
        });
    }

    private Optional<Window> currentWindow(LocalDate date) {
        MonthDay day = MonthDay.from(date);
        return windows.stream().filter(window -> window.contains(day)).findFirst();
    }

    record Window(MonthDay start, MonthDay end) {

        boolean contains(MonthDay day) {
            return start.isAfter(end)
                    ? !day.isBefore(start) || !day.isAfter(end)
                    : !day.isBefore(start) && !day.isAfter(end);
        }
    }
}
