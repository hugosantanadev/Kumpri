package com.gasmtask.user.service;

/**
 * Dados para criar um usuário. A senha já chega como hash: quem cuida de senha é o módulo de autenticação.
 *
 * @param referralCode código de convite de quem indicou; nulo ou vazio quando a pessoa chegou sozinha
 */
public record NewUser(String email, String passwordHash, String displayName, String timeZone, String referralCode) {

    public NewUser(String email, String passwordHash, String displayName, String timeZone) {
        this(email, passwordHash, displayName, timeZone, null);
    }
}
