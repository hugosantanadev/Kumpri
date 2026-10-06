package com.gasmtask.books.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/** Página atual; {@code totalPages} opcional, para corrigir o total do livro. */
public record ReadingProgressRequest(@NotNull @Min(0) @Max(20000) Integer currentPage,
                                     @Min(1) @Max(20000) Integer totalPages) {
}
