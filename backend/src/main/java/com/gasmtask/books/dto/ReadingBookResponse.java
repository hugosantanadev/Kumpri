package com.gasmtask.books.dto;

import java.time.Instant;
import java.util.UUID;

import com.gasmtask.books.domain.ReadingBook;

/** @param coverUrl capa da Open Library, quando o livro veio da busca */
public record ReadingBookResponse(UUID id, String title, String author, String workKey, String coverUrl,
                                  Integer totalPages, int currentPage, ReadingBook.Status status, Instant startedAt,
                                  Instant finishedAt) {

    public static ReadingBookResponse of(ReadingBook book) {
        return new ReadingBookResponse(book.getId(), book.getTitle(), book.getAuthor(), book.getWorkKey(),
                book.getCoverId() == null ? null
                        : "https://covers.openlibrary.org/b/id/%d-M.jpg".formatted(book.getCoverId()),
                book.getTotalPages(), book.getCurrentPage(), book.getStatus(), book.getStartedAt(),
                book.getFinishedAt());
    }
}
