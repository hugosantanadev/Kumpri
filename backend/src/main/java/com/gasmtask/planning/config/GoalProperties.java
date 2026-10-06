package com.gasmtask.planning.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Metas da semana: o bônus de quem bate a meta. Ficar abaixo custa, por vez que faltou, o mesmo XP de uma
 * obrigatória perdida ({@code app.progression.missed-mandatory-penalty}).
 */
@ConfigurationProperties("app.goals")
public record GoalProperties(int bonusXp, int bonusCoins) {

    public GoalProperties {
        if (bonusXp < 0 || bonusCoins < 0) {
            throw new IllegalArgumentException("Os valores de app.goals não podem ser negativos");
        }
    }
}
