package com.gasmtask.outing.repository;

import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

import com.gasmtask.outing.domain.NightOuting;

import org.springframework.data.jpa.repository.JpaRepository;

public interface NightOutingRepository extends JpaRepository<NightOuting, UUID> {

    boolean existsByUserIdAndOutingDate(UUID userId, LocalDate outingDate);

    /** A saída mais recente com o presente ainda por pegar. */
    Optional<NightOuting> findFirstByUserIdAndCollectedAtIsNullOrderByOutingDateDesc(UUID userId);

    Optional<NightOuting> findByIdAndUserId(UUID id, UUID userId);
}
