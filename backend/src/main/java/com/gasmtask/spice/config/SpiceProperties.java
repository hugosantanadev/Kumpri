package com.gasmtask.spice.config;

import java.time.Duration;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Temperos do jogo: quanto vale a categoria em alta do dia e o café no quarto.
 *
 * @param trendingBonus moedas a mais nas tarefas da categoria em alta
 * @param coffeeBonus   moedas a mais na próxima tarefa depois de tomar o café
 * @param coffeeReady   quanto tempo o café fica pronto no quarto depois de uma conclusão no horário
 * @param coffeeActive  depois de tomado, por quanto tempo a próxima conclusão ganha o bônus
 */
@ConfigurationProperties("app.spices")
public record SpiceProperties(int trendingBonus, int coffeeBonus, Duration coffeeReady, Duration coffeeActive) {

    public SpiceProperties {
        if (trendingBonus < 0 || coffeeBonus < 0) {
            throw new IllegalArgumentException("Os bônus de app.spices não podem ser negativos");
        }
        coffeeReady = coffeeReady == null ? Duration.ofHours(2) : coffeeReady;
        coffeeActive = coffeeActive == null ? Duration.ofHours(1) : coffeeActive;
    }
}
