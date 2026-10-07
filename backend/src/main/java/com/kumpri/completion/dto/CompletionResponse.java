package com.kumpri.completion.dto;

import java.util.List;

import com.kumpri.achievement.dto.UnlockedAchievementResponse;
import com.kumpri.books.dto.BookTipResponse;
import com.kumpri.challenge.dto.DailyChallengeResponse;
import com.kumpri.character.dto.AttributeGainResponse;
import com.kumpri.progression.dto.XpChangeResponse;
import com.kumpri.planning.dto.OccurrenceResponse;
import com.kumpri.streak.domain.TodayStatus;

/**
 * Resultado de uma conclusão, com tudo o que a tela precisa para o feedback: a recompensa detalhada,
 * o novo saldo, o progresso do dia, se o streak acabou de subir e as conquistas desbloqueadas agora.
 * {@code bookTip}: dica de livro ganha agora, ao subir de nível em Sabedoria; nula na maioria das vezes.
 */
public record CompletionResponse(
        OccurrenceResponse occurrence,
        boolean onTime,
        RewardResponse reward,
        int walletBalance,
        Day day,
        StreakChange streak,
        List<UnlockedAchievementResponse> unlockedAchievements,
        XpChangeResponse xp,
        AttributeGainResponse attribute,
        List<DailyChallengeResponse> completedChallenges,
        BookTipResponse bookTip) {

    public record Day(TodayStatus status, int mandatoryDone, int mandatoryPlanned) {
    }

    public record StreakChange(int current, int longest, boolean increasedNow) {
    }
}
