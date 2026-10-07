package com.kumpri.completion.repository;

import java.util.Optional;
import java.util.UUID;

import com.kumpri.completion.domain.Proof;
import com.kumpri.completion.dto.ProofFeedItem;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProofRepository extends JpaRepository<Proof, UUID> {

    Optional<Proof> findByOccurrenceIdAndUserId(UUID occurrenceId, UUID userId);

    /** As fotos da pessoa, das mais novas às mais antigas, com o que cada uma comprova. */
    @Query(value = """
            select new com.kumpri.completion.dto.ProofFeedItem(p.occurrenceId, o.title, o.category,
                o.occurrenceDate, o.completedAt, o.optionName)
            from Proof p, TaskOccurrence o
            where o.id = p.occurrenceId and p.userId = :userId
            order by o.completedAt desc, o.id
            """, countQuery = "select count(p) from Proof p where p.userId = :userId")
    Page<ProofFeedItem> feed(@Param("userId") UUID userId, Pageable pageable);
}
