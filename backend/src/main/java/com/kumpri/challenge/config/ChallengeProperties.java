package com.kumpri.challenge.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/** Quantos desafios por dia, quantos deles são hábitos marcados pela pessoa e quanto cada um paga. */
@ConfigurationProperties("app.challenges")
public record ChallengeProperties(int perDay, Integer habitsPerDay, int xpReward, int coinReward) {

    public ChallengeProperties {
        habitsPerDay = habitsPerDay == null ? 2 : habitsPerDay;
        if (perDay < 1 || habitsPerDay < 0 || habitsPerDay > perDay || xpReward < 0 || coinReward < 0) {
            throw new IllegalArgumentException("Valores inválidos em app.challenges");
        }
    }
}
