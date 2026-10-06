package com.gasmtask.outing.domain;

import java.time.Instant;
import java.time.LocalDate;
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

/**
 * Saída da noite de um dia cumprido: o destino, qual das histórias dele e o presente (moedas e, às vezes, uma
 * decoração barata ou uma dica de livro). O presente é pego na tela Hoje, uma vez só.
 */
@Entity
@Table(name = "night_outings")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class NightOuting {

    @Id
    private UUID id;

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "outing_date", nullable = false, updatable = false)
    private LocalDate outingDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 12, updatable = false)
    private OutingDestination destination;

    @Column(nullable = false, updatable = false)
    private int story;

    @Column(nullable = false, updatable = false)
    private int coins;

    @Column(name = "item_code", length = 40, updatable = false)
    private String itemCode;

    @Column(name = "book_code", length = 40, updatable = false)
    private String bookCode;

    @Column(name = "collected_at")
    private Instant collectedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public static NightOuting of(UUID userId, LocalDate date, OutingDestination destination, int story, int coins,
                                 String itemCode, String bookCode, Instant now) {
        NightOuting outing = new NightOuting();
        outing.id = UUID.randomUUID();
        outing.userId = userId;
        outing.outingDate = date;
        outing.destination = destination;
        outing.story = story;
        outing.coins = coins;
        outing.itemCode = itemCode;
        outing.bookCode = bookCode;
        outing.createdAt = now;
        return outing;
    }

    public boolean isCollected() {
        return collectedAt != null;
    }

    public void collect(Instant now) {
        if (isCollected()) {
            throw new IllegalStateException("O presente dessa saída já foi pego");
        }
        collectedAt = now;
    }
}
