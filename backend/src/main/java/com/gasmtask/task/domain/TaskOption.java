package com.gasmtask.task.domain;

import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** Uma variação da missão ("Treino": academia ou cardio). Ao concluir, a pessoa diz qual fez. */
@Entity
@Table(name = "task_options")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class TaskOption {

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "task_id", nullable = false, updatable = false)
    private Task task;

    @Column(nullable = false, length = 40, updatable = false)
    private String name;

    @Column(nullable = false)
    private int position;

    static TaskOption of(Task task, String name, int position) {
        TaskOption option = new TaskOption();
        option.id = UUID.randomUUID();
        option.task = task;
        option.name = name;
        option.position = position;
        return option;
    }

    void moveTo(int position) {
        this.position = position;
    }
}
