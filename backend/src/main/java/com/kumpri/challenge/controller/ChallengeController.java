package com.kumpri.challenge.controller;

import com.kumpri.challenge.domain.ChallengeType;
import com.kumpri.challenge.dto.DailyChallengeResponse;
import com.kumpri.challenge.service.ChallengeService;
import com.kumpri.challenge.service.ChallengeService.ChallengeResult;
import com.kumpri.economy.service.WalletService;
import com.kumpri.progression.dto.XpChangeResponse;
import com.kumpri.progression.service.ProgressionService.XpChange;
import com.kumpri.shared.security.AuthenticatedUser;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/challenges")
@Tag(name = "Desafios do dia")
public class ChallengeController {

    private final ChallengeService challenges;
    private final WalletService wallet;

    public ChallengeController(ChallengeService challenges, WalletService wallet) {
        this.challenges = challenges;
        this.wallet = wallet;
    }

    @PostMapping("/{code}/check")
    @Operation(summary = "Marca um hábito do dia como feito (sem celular, água, versículo…) e paga a recompensa")
    public CheckResponse check(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable ChallengeType code) {
        ChallengeResult result = challenges.check(user.id(), code);
        return new CheckResponse(result.completed().stream().findFirst().orElse(null),
                result.xp().map(XpChange::toResponse).orElse(null), wallet.balanceOf(user.id()));
    }

    /** @param challenge o hábito cumprido agora; nulo se ele já estava marcado */
    public record CheckResponse(DailyChallengeResponse challenge, XpChangeResponse xp, int walletBalance) {
    }
}
