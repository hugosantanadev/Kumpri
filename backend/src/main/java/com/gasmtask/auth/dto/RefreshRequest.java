package com.gasmtask.auth.dto;

/** Corpo da renovação e da saída no app do celular; no navegador o token vem do cookie e o corpo é vazio. */
public record RefreshRequest(String refreshToken) {
}
