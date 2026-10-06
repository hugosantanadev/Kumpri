package com.gasmtask.auth.dto;

import java.time.Instant;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.gasmtask.auth.service.AuthSession;
import com.gasmtask.user.dto.UserResponse;

/**
 * @param refreshToken só para o app do celular, que o guarda no armazenamento seguro do aparelho. No navegador ele
 *                     não aparece aqui: vai só no cookie HttpOnly, fora do alcance de JavaScript.
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record AuthResponse(String accessToken, String tokenType, Instant expiresAt, UserResponse user,
                           String refreshToken, Instant refreshExpiresAt) {

    public static AuthResponse from(AuthSession session) {
        return new AuthResponse(
                session.accessToken().value(),
                "Bearer",
                session.accessToken().expiresAt(),
                session.user(),
                null,
                null);
    }

    public static AuthResponse withRefreshToken(AuthSession session) {
        return new AuthResponse(
                session.accessToken().value(),
                "Bearer",
                session.accessToken().expiresAt(),
                session.user(),
                session.refreshToken().value(),
                session.refreshToken().expiresAt());
    }
}
