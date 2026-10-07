package com.kumpri.books.dto;

import java.time.Instant;

import com.kumpri.books.domain.BookTipReason;
import com.kumpri.task.domain.TaskCategory;

/** Uma dica de livro, com o link de compra pronto (com a tag de afiliado, se houver). */
public record BookTipResponse(String code, String title, String author, TaskCategory category, String pitch,
                              String link, BookTipReason reason, Instant createdAt) {
}
