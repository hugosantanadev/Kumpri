package com.kumpri.today.dto;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import com.kumpri.challenge.dto.DailyChallengeResponse;
import com.kumpri.chest.dto.ChestResponse;
import com.kumpri.outing.dto.OutingResponse;
import com.kumpri.planning.dto.OccurrenceResponse;
import com.kumpri.planning.dto.WeeklyGoalResponse;
import com.kumpri.spice.dto.SpicesResponse;
import com.kumpri.progression.dto.RankStatusResponse;
import com.kumpri.shared.time.TimeOfDay;
import com.kumpri.streak.dto.StreakResponse;

/**
 * Tela Hoje em uma chamada.
 *
 * @param nextOccurrenceId próxima tarefa pendente (a de horário mais próximo ainda dentro da janela)
 * @param onboarding       primeiro dia, antes da primeira conclusão: hoje está totalmente editável
 * @param pendingChest     baú semanal ainda fechado; nulo se não houver
 * @param weeklyGoals      metas da semana ("Java 1/3"), com o atalho "Fazer hoje"
 * @param pendingOuting    saída da noite com o presente por pegar; nula se não houver
 * @param spices           categoria em alta do dia e o café do quarto
 */
public record TodayResponse(
        LocalDate date,
        TimeOfDay timeOfDay,
        List<OccurrenceResponse> occurrences,
        UUID nextOccurrenceId,
        ProgressResponse progress,
        int walletBalance,
        StreakResponse streak,
        boolean onboarding,
        RankStatusResponse rank,
        List<DailyChallengeResponse> challenges,
        ChestResponse pendingChest,
        List<WeeklyGoalResponse> weeklyGoals,
        OutingResponse pendingOuting,
        SpicesResponse spices) {
}
