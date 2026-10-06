package com.gasmtask.spice.dto;

import java.time.Instant;

import com.gasmtask.task.domain.TaskCategory;

/**
 * Os temperos de hoje na tela Hoje.
 *
 * @param trending      categoria em alta do dia e quanto ela rende a mais
 * @param coffeeReady   há um café pronto no quarto (tocar para tomar) até {@code readyUntil}
 * @param coffeeActive  o café foi tomado: a próxima conclusão até {@code activeUntil} ganha o bônus
 */
public record SpicesResponse(TaskCategory trending, int trendingBonus, boolean coffeeReady, Instant readyUntil,
                             boolean coffeeActive, Instant activeUntil, int coffeeBonus) {
}
