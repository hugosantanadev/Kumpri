package com.gasmtask.books.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import com.gasmtask.books.domain.ReadingBook;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ReadingBookRepository extends JpaRepository<ReadingBook, UUID> {

    List<ReadingBook> findByUserIdAndStatusOrderByStartedAtDesc(UUID userId, ReadingBook.Status status);

    List<ReadingBook> findByUserIdAndStatusOrderByFinishedAtDesc(UUID userId, ReadingBook.Status status);

    long countByUserIdAndStatus(UUID userId, ReadingBook.Status status);

    Optional<ReadingBook> findByIdAndUserId(UUID id, UUID userId);
}
