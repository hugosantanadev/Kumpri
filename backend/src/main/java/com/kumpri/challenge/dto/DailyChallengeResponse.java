package com.kumpri.challenge.dto;

import com.kumpri.challenge.domain.ChallengeType;

/**
 * Um desafio do dia. O texto é do app, a partir do código e da meta.
 *
 * @param progress quanto já foi feito, limitado à meta
 * @param manual   hábito que a pessoa marca como feito (botão "Fiz"), em vez de medido pelas tarefas
 */
public record DailyChallengeResponse(ChallengeType code, int target, int progress, boolean completed, boolean manual,
                                     int xpReward, int coinReward) {
}
