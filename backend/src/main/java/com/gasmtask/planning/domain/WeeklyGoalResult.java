package com.gasmtask.planning.domain;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * Como uma meta da semana terminou: quantas vezes foi feita, contra a meta, e o que isso rendeu ou custou.
 * Uma linha por (missão, semana): é ela que garante que a cobrança acontece uma vez só.
 */
@Entity
@Table(name = "weekly_goal_results")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class WeeklyGoalResult {

    @Id
    private UUID id;

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "task_id", nullable = false, updatable = false)
    private UUID taskId;

    @Column(name = "week_start", nullable = false, updatable = false)
    private LocalDate weekStart;

    @Column(nullable = false, length = 60, updatable = false)
    private String title;

    @Column(nullable = false, updatable = false)
    private int target;

    @Column(nullable = false, updatable = false)
    private int done;

    @Column(nullable = false, updatable = false)
    private int xp;

    @Column(nullable = false, updatable = false)
    private int coins;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public static WeeklyGoalResult of(UUID userId, UUID taskId, LocalDate weekStart, String title, int target, int done,
                                      int xp, int coins, Instant now) {
        WeeklyGoalResult result = new WeeklyGoalResult();
        result.id = UUID.randomUUID();
        result.userId = userId;
        result.taskId = taskId;
        result.weekStart = weekStart;
        result.title = title;
        result.target = target;
        result.done = done;
        result.xp = xp;
        result.coins = coins;
        result.createdAt = now;
        return result;
    }

    public boolean met() {
        return done >= target;
    }
}
