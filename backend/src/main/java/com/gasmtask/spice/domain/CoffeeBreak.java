package com.gasmtask.spice.domain;

import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * Café no quarto: concluir uma tarefa no horário deixa um café pronto por um tempo; tomar o café (tocar nele)
 * dá um bônus na próxima conclusão dentro da hora seguinte. Um café de cada vez.
 */
@Entity
@Table(name = "coffee_breaks")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class CoffeeBreak {

    @Id
    @Column(name = "user_id")
    private UUID userId;

    @Column(name = "ready_until")
    private Instant readyUntil;

    @Column(name = "active_until")
    private Instant activeUntil;

    @Version
    private Long version;

    public static CoffeeBreak of(UUID userId) {
        CoffeeBreak coffee = new CoffeeBreak();
        coffee.userId = userId;
        return coffee;
    }

    public boolean isReady(Instant now) {
        return readyUntil != null && now.isBefore(readyUntil);
    }

    public boolean isActive(Instant now) {
        return activeUntil != null && now.isBefore(activeUntil);
    }

    /** Conclusão no horário: aparece um café (se não houver um pronto ou tomado agora). */
    public void brew(Instant now, Duration ready) {
        if (!isReady(now) && !isActive(now)) {
            readyUntil = now.plus(ready);
        }
    }

    /** Tomar o café pronto: a próxima conclusão até {@code active} depois ganha o bônus. */
    public boolean drink(Instant now, Duration active) {
        if (!isReady(now)) {
            return false;
        }
        readyUntil = null;
        activeUntil = now.plus(active);
        return true;
    }

    /** Usa o café tomado, se ainda valer. Devolve se usou. */
    public boolean consume(Instant now) {
        boolean active = isActive(now);
        activeUntil = null;
        return active;
    }
}
