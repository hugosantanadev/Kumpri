package com.gasmtask.economy.domain;

/**
 * Recompensa de uma conclusão, já detalhada para o feedback na tela (+3 base, +1 no horário, +1 prova, o bônus
 * das melhorias do quarto na categoria da tarefa, o da categoria em alta do dia e o do café).
 */
public record Reward(int points, int baseCoins, int onTimeBonus, int proofBonus, int equipmentBonus,
                     int trendingBonus, int coffeeBonus) {

    /** Sem os temperos (categoria em alta e café). */
    public Reward(int points, int baseCoins, int onTimeBonus, int proofBonus, int equipmentBonus) {
        this(points, baseCoins, onTimeBonus, proofBonus, equipmentBonus, 0, 0);
    }

    public int totalCoins() {
        return baseCoins + onTimeBonus + proofBonus + equipmentBonus + trendingBonus + coffeeBonus;
    }
}
