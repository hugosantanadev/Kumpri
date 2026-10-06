package com.gasmtask.completion.dto;

import com.gasmtask.economy.domain.Reward;

/**
 * @param equipmentBonus moedas a mais das melhorias do quarto na categoria da tarefa
 * @param trendingBonus  moedas a mais da categoria em alta do dia
 * @param coffeeBonus    moeda a mais do café tomado na hora anterior
 */
public record RewardResponse(int points, int baseCoins, int onTimeBonus, int proofBonus, int equipmentBonus,
                             int trendingBonus, int coffeeBonus, int totalCoins) {

    public static RewardResponse of(Reward reward) {
        return new RewardResponse(reward.points(), reward.baseCoins(), reward.onTimeBonus(), reward.proofBonus(),
                reward.equipmentBonus(), reward.trendingBonus(), reward.coffeeBonus(), reward.totalCoins());
    }
}
