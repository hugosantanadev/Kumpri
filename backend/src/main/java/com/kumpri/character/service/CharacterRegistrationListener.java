package com.kumpri.character.service;

import com.kumpri.character.domain.PlayerCharacter;
import com.kumpri.character.repository.PlayerCharacterRepository;
import com.kumpri.user.domain.UserRegisteredEvent;

import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
class CharacterRegistrationListener {

    private final PlayerCharacterRepository characters;

    CharacterRegistrationListener(PlayerCharacterRepository characters) {
        this.characters = characters;
    }

    @EventListener
    void onUserRegistered(UserRegisteredEvent event) {
        characters.save(PlayerCharacter.create(event.userId(), event.registeredAt()));
    }
}
