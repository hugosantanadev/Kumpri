package com.kumpri.completion.dto;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

import com.kumpri.task.domain.TaskCategory;

/**
 * Uma foto de prova no feed de evolução: o que foi feito, quando e a opção escolhida (academia, cardio…).
 * A imagem vem de {@code GET /occurrences/{occurrenceId}/proof}.
 */
public record ProofFeedItem(UUID occurrenceId, String title, TaskCategory category, LocalDate date,
                            Instant completedAt, String optionName) {
}
