package com.gasmtask.books.domain;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** Uma dica de livro dada à pessoa. Cada livro do catálogo é dado uma vez só. */
@Entity
@Table(name = "book_tips")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class BookTip {

    @Id
    private UUID id;

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "book_code", nullable = false, length = 40, updatable = false)
    private String bookCode;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 12, updatable = false)
    private BookTipReason reason;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public static BookTip of(UUID userId, String bookCode, BookTipReason reason, Instant now) {
        BookTip tip = new BookTip();
        tip.id = UUID.randomUUID();
        tip.userId = userId;
        tip.bookCode = bookCode;
        tip.reason = reason;
        tip.createdAt = now;
        return tip;
    }
}
