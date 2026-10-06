package com.gasmtask.auth.controller;

import java.net.URI;
import java.util.Optional;

import com.gasmtask.auth.dto.AuthResponse;
import com.gasmtask.auth.dto.LoginRequest;
import com.gasmtask.auth.dto.RefreshRequest;
import com.gasmtask.auth.dto.RegisterRequest;
import com.gasmtask.auth.service.AuthService;
import com.gasmtask.auth.service.AuthSession;
import com.gasmtask.shared.exception.BusinessException;
import com.gasmtask.shared.exception.ErrorCode;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Cadastro, login, renovação e saída. Dois tipos de cliente:
 * <ul>
 *   <li><b>app do celular</b> (header {@code X-Client: mobile}): o refresh token vem no corpo da resposta e volta no
 *   corpo da renovação; o app o guarda no armazenamento seguro do aparelho;</li>
 *   <li><b>navegador</b>: o refresh token fica só num cookie HttpOnly, fora do alcance de JavaScript.</li>
 * </ul>
 */
@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Autenticação")
@SecurityRequirements
public class AuthController {

    static final String CLIENT_HEADER = "X-Client";
    static final String MOBILE = "mobile";

    private final AuthService authService;
    private final RefreshTokenCookie refreshTokenCookie;

    public AuthController(AuthService authService, RefreshTokenCookie refreshTokenCookie) {
        this.authService = authService;
        this.refreshTokenCookie = refreshTokenCookie;
    }

    @PostMapping("/register")
    @Operation(summary = "Cria a conta e já abre a sessão")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request,
                                                 @Parameter(description = "mobile no app do celular")
                                                 @RequestHeader(value = CLIENT_HEADER, required = false) String client) {
        AuthSession session = authService.register(request);
        return withSession(ResponseEntity.created(URI.create("/api/v1/me")), session, client);
    }

    @PostMapping("/login")
    @Operation(summary = "Entra com e-mail e senha")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request,
                                              @RequestHeader(value = CLIENT_HEADER, required = false) String client) {
        return withSession(ResponseEntity.ok(), authService.login(request), client);
    }

    @PostMapping("/refresh")
    @Operation(summary = "Troca o refresh token (do corpo, no app, ou do cookie, no navegador) por um novo par")
    public ResponseEntity<AuthResponse> refresh(@RequestBody(required = false) RefreshRequest body,
                                                @RequestHeader(value = CLIENT_HEADER, required = false) String client,
                                                HttpServletRequest request, HttpServletResponse response) {
        boolean mobile = isMobile(client);
        String rawToken = fromBody(body).or(() -> refreshTokenCookie.read(request))
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_REFRESH_TOKEN));
        try {
            return withSession(ResponseEntity.ok(), authService.refresh(rawToken), client);
        } catch (BusinessException ex) {
            // Cookie inválido não serve para nada: apaga junto com a resposta 401.
            if (!mobile) {
                response.addHeader(HttpHeaders.SET_COOKIE, refreshTokenCookie.clear());
            }
            throw ex;
        }
    }

    @PostMapping("/logout")
    @Operation(summary = "Encerra a sessão deste dispositivo")
    public ResponseEntity<Void> logout(@RequestBody(required = false) RefreshRequest body, HttpServletRequest request) {
        fromBody(body).or(() -> refreshTokenCookie.read(request)).ifPresent(authService::logout);
        return ResponseEntity.status(HttpStatus.NO_CONTENT)
                .header(HttpHeaders.SET_COOKIE, refreshTokenCookie.clear())
                .build();
    }

    private ResponseEntity<AuthResponse> withSession(ResponseEntity.BodyBuilder response, AuthSession session,
                                                     String client) {
        if (isMobile(client)) {
            return response.body(AuthResponse.withRefreshToken(session));
        }
        return response.header(HttpHeaders.SET_COOKIE, refreshTokenCookie.create(session.refreshToken().value()))
                .body(AuthResponse.from(session));
    }

    private static boolean isMobile(String client) {
        return MOBILE.equalsIgnoreCase(client);
    }

    private static Optional<String> fromBody(RefreshRequest body) {
        return Optional.ofNullable(body).map(RefreshRequest::refreshToken).filter(token -> !token.isBlank());
    }
}
