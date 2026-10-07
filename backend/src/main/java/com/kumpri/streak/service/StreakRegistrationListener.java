package com.kumpri.streak.service;

import com.kumpri.shared.time.UserCalendar;
import com.kumpri.streak.domain.Streak;
import com.kumpri.streak.repository.StreakRepository;
import com.kumpri.user.domain.UserRegisteredEvent;

import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

/** O streak começa a contar no dia do cadastro, no fuso do usuário. */
@Component
class StreakRegistrationListener {

    private final StreakRepository streaks;

    StreakRegistrationListener(StreakRepository streaks) {
        this.streaks = streaks;
    }

    @EventListener
    void onUserRegistered(UserRegisteredEvent event) {
        streaks.save(Streak.start(event.userId(), UserCalendar.localDateOf(event.registeredAt(), event.zone())));
    }
}
