package com.kumpri.auth.service;

import com.kumpri.auth.service.RefreshTokenService.IssuedRefreshToken;
import com.kumpri.shared.security.AccessTokenService.IssuedAccessToken;
import com.kumpri.user.dto.UserResponse;

/** Resultado de cadastro, login ou renovação: o controller devolve o access token no corpo e o refresh no cookie. */
public record AuthSession(IssuedAccessToken accessToken, IssuedRefreshToken refreshToken, UserResponse user) {
}
