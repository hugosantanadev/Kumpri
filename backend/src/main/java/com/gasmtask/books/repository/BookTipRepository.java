package com.gasmtask.books.repository;

import java.util.List;
import java.util.UUID;

import com.gasmtask.books.domain.BookTip;

import org.springframework.data.jpa.repository.JpaRepository;

public interface BookTipRepository extends JpaRepository<BookTip, UUID> {

    List<BookTip> findByUserIdOrderByCreatedAtDesc(UUID userId);

    boolean existsByUserIdAndBookCode(UUID userId, String bookCode);
}
