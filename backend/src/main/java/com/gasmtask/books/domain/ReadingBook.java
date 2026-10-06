package com.gasmtask.books.domain;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * Um livro da leitura da pessoa: o que está lendo agora (com a página atual) e os que terminou, que viram
 * lombadas na estante do quarto. O progresso é registrado à mão (o Kindle não tem API pública).
 */
@Entity
@Table(name = "reading_books")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ReadingBook {

    public enum Status { READING, FINISHED }

    @Id
    private UUID id;

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(nullable = false, length = 200, updatable = false)
    private String title;

    @Column(length = 200, updatable = false)
    private String author;

    /** Obra na Open Library (ex.: /works/OL45804W), quando veio da busca. */
    @Column(name = "work_key", length = 40, updatable = false)
    private String workKey;

    @Column(name = "cover_id", updatable = false)
    private Long coverId;

    @Column(name = "total_pages")
    private Integer totalPages;

    @Column(name = "current_page", nullable = false)
    private int currentPage;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private Status status;

    @Column(name = "started_at", nullable = false, updatable = false)
    private Instant startedAt;

    @Column(name = "finished_at")
    private Instant finishedAt;

    @Version
    private Long version;

    public static ReadingBook start(UUID userId, String title, String author, String workKey, Long coverId,
                                    Integer totalPages, Instant now) {
        ReadingBook book = new ReadingBook();
        book.id = UUID.randomUUID();
        book.userId = userId;
        book.title = title;
        book.author = author;
        book.workKey = workKey;
        book.coverId = coverId;
        book.totalPages = totalPages;
        book.status = Status.READING;
        book.startedAt = now;
        return book;
    }

    public boolean isReading() {
        return status == Status.READING;
    }

    /** Página atual (e o total, se a pessoa corrigir); chegar na última página não termina sozinho. */
    public void progress(int page, Integer pages) {
        if (!isReading()) {
            throw new IllegalStateException("Livro terminado não muda de página");
        }
        if (pages != null) {
            totalPages = pages;
        }
        if (page < 0 || (totalPages != null && page > totalPages)) {
            throw new IllegalArgumentException("Página fora do livro");
        }
        currentPage = page;
    }

    public void finish(Instant now) {
        if (!isReading()) {
            throw new IllegalStateException("Esse livro já foi terminado");
        }
        status = Status.FINISHED;
        finishedAt = now;
        if (totalPages != null) {
            currentPage = totalPages;
        }
    }
}
