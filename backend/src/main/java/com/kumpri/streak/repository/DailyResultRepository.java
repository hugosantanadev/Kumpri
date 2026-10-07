package com.kumpri.streak.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import com.kumpri.streak.domain.DailyResult;
import com.kumpri.streak.domain.DayStatus;

import org.springframework.data.jpa.repository.JpaRepository;

public interface DailyResultRepository extends JpaRepository<DailyResult, UUID> {

    List<DailyResult> findByUserIdAndResultDateBetweenOrderByResultDateAsc(UUID userId, LocalDate from, LocalDate to);

    long countByUserIdAndStatus(UUID userId, DayStatus status);
}
