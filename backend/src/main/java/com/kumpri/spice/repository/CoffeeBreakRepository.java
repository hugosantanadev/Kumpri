package com.kumpri.spice.repository;

import java.util.UUID;

import com.kumpri.spice.domain.CoffeeBreak;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CoffeeBreakRepository extends JpaRepository<CoffeeBreak, UUID> {
}
