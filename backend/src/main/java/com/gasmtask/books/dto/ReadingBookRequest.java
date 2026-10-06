package com.gasmtask.books.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Começar a ler um livro: da busca da Open Library ({@code workKey} e {@code coverId}) ou digitado à mão.
 *
 * @param workKey obra na Open Library, como "/works/OL45804W"
 */
public record ReadingBookRequest(
        @NotBlank @Size(max = 200) String title,
        @Size(max = 200) String author,
        @Pattern(regexp = "/works/OL\\d+W") String workKey,
        @Min(1) Long coverId,
        @Min(1) @Max(20000) Integer totalPages) {
}
