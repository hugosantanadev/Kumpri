package com.kumpri.economy.service;

import com.kumpri.economy.domain.Wallet;
import com.kumpri.economy.repository.WalletRepository;
import com.kumpri.user.domain.UserRegisteredEvent;

import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
class WalletRegistrationListener {

    private final WalletRepository wallets;

    WalletRegistrationListener(WalletRepository wallets) {
        this.wallets = wallets;
    }

    @EventListener
    void onUserRegistered(UserRegisteredEvent event) {
        wallets.save(Wallet.open(event.userId(), event.registeredAt()));
    }
}
