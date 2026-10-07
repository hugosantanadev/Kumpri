package com.kumpri.character.repository;

import java.util.Optional;
import java.util.UUID;

import com.kumpri.character.domain.PlayerCharacter;

import org.springframework.data.jpa.repository.JpaRepository;

public interface PlayerCharacterRepository extends JpaRepository<PlayerCharacter, UUID> {

    Optional<PlayerCharacter> findByUserId(UUID userId);
}
