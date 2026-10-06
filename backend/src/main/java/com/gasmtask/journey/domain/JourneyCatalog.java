package com.gasmtask.journey.domain;

import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

import com.gasmtask.task.domain.TaskCategory;
import com.gasmtask.task.domain.TaskKind;
import com.gasmtask.task.dto.ScheduleEntry;
import com.gasmtask.task.dto.TaskRequest;

/**
 * Trilhas prontas: pacotes que criam as missões de uma vez e resolvem a tela vazia do primeiro dia. Usam os dois
 * jeitos de repetir (dias fixos e meta da semana) para a pessoa ver os dois funcionando.
 */
public final class JourneyCatalog {

    private static final List<DayOfWeek> EVERY_DAY = List.of(DayOfWeek.values());

    public static final List<Journey> JOURNEYS = List.of(
            new Journey("STRONG", "Ficar forte", "Treino quatro vezes por semana, do jeito que der, e sono em dia.",
                    TaskCategory.EXERCISE, false, List.of(
                            goal("Treino", TaskCategory.EXERCISE, 4, 60, List.of("Musculação", "Cardio")),
                            fixed("Dormir antes da meia-noite", TaskCategory.SLEEP, EVERY_DAY, LocalTime.of(23, 30), 10),
                            extra("Alongamento", TaskCategory.EXERCISE,
                                    List.of(DayOfWeek.TUESDAY, DayOfWeek.THURSDAY, DayOfWeek.SATURDAY), 15))),
            new Journey("EXAM", "Passar na prova", "Estudo cinco vezes por semana, revisão no sábado e simulado no domingo.",
                    TaskCategory.STUDY, false, List.of(
                            goal("Estudar", TaskCategory.STUDY, 5, 90, List.of("Teoria", "Exercícios")),
                            fixed("Revisão da semana", TaskCategory.STUDY, List.of(DayOfWeek.SATURDAY),
                                    LocalTime.of(10, 0), 60),
                            fixed("Simulado", TaskCategory.STUDY, List.of(DayOfWeek.SUNDAY), LocalTime.of(9, 0), 120))),
            new Journey("READ12", "Ler 12 livros no ano", "Vinte páginas por dia dão um livro por mês.",
                    TaskCategory.READING, true, List.of(
                            fixed("Ler 20 páginas", TaskCategory.READING, EVERY_DAY, LocalTime.of(21, 30), 30))),
            new Journey("SLEEP", "Dormir melhor", "Telas desligadas à noite e hora certa para acordar.",
                    TaskCategory.SLEEP, false, List.of(
                            fixed("Desligar as telas", TaskCategory.SLEEP, EVERY_DAY, LocalTime.of(22, 30), 10),
                            fixed("Acordar no horário", TaskCategory.SLEEP, EVERY_DAY, LocalTime.of(7, 0), 10))),
            new Journey("PEACE", "Paz interior", "Meditação curta todo dia, caminhada sem celular e um diário de gratidão.",
                    TaskCategory.SPIRITUALITY, false, List.of(
                            fixed("Meditar 10 minutos", TaskCategory.SPIRITUALITY, EVERY_DAY, LocalTime.of(7, 30), 10),
                            goal("Caminhar sem celular", TaskCategory.SPIRITUALITY, 3, 30, List.of()),
                            extra("Diário de gratidão", TaskCategory.SPIRITUALITY,
                                    List.of(DayOfWeek.MONDAY, DayOfWeek.WEDNESDAY, DayOfWeek.FRIDAY), 10))));

    private JourneyCatalog() {
    }

    public static Optional<Journey> byCode(String code) {
        return JOURNEYS.stream().filter(journey -> journey.code().equals(code)).findFirst();
    }

    private static TaskRequest fixed(String name, TaskCategory category, List<DayOfWeek> days, LocalTime time,
                                     int minutes) {
        return new TaskRequest(name, null, category, TaskKind.MANDATORY, null, minutes, false,
                days.stream().map(day -> new ScheduleEntry(day, time)).toList(), null, List.of(), true);
    }

    private static TaskRequest goal(String name, TaskCategory category, int timesPerWeek, int minutes,
                                    List<String> options) {
        return new TaskRequest(name, null, category, TaskKind.MANDATORY, null, minutes, false, List.of(),
                timesPerWeek, options, false);
    }

    private static TaskRequest extra(String name, TaskCategory category, List<DayOfWeek> days, int minutes) {
        return new TaskRequest(name, null, category, TaskKind.EXTRA, 1, minutes, false,
                days.stream().map(day -> new ScheduleEntry(day, null)).toList(), null, List.of(), true);
    }

    /**
     * Uma trilha.
     *
     * @param welcomeBook dá uma dica de livro da categoria ao começar (a trilha de leitura)
     */
    public record Journey(String code, String name, String pitch, TaskCategory category, boolean welcomeBook,
                          List<TaskRequest> missions) {

        public List<String> missionNames() {
            return missions.stream().map(TaskRequest::name).toList();
        }
    }
}
