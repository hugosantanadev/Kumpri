package com.gasmtask.planning.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import com.gasmtask.planning.domain.WeeklyGoalResult;

import org.springframework.data.jpa.repository.JpaRepository;

public interface WeeklyGoalResultRepository extends JpaRepository<WeeklyGoalResult, UUID> {

    boolean existsByTaskIdAndWeekStart(UUID taskId, LocalDate weekStart);

    List<WeeklyGoalResult> findByUserIdAndWeekStart(UUID userId, LocalDate weekStart);
}
