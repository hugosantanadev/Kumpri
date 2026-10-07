package com.kumpri.ranking.controller;

import com.kumpri.ranking.domain.RankingMetric;
import com.kumpri.ranking.domain.RankingPeriod;
import com.kumpri.ranking.domain.RankingScope;
import com.kumpri.ranking.dto.RankingResponse;
import com.kumpri.ranking.service.RankingService;
import com.kumpri.shared.security.AuthenticatedUser;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/rankings")
@Tag(name = "Ranking")
public class RankingController {

    private final RankingService rankingService;

    public RankingController(RankingService rankingService) {
        this.rankingService = rankingService;
    }

    @GetMapping
    @Operation(summary = "Ranking por elo (XP, padrão) ou da semana por pontos, tarefas, moedas ou sequência, com a sua posição")
    public RankingResponse ranking(@AuthenticationPrincipal AuthenticatedUser user,
                                   @RequestParam(defaultValue = "WEEK") RankingPeriod period,
                                   @RequestParam(defaultValue = "XP") RankingMetric metric,
                                   @RequestParam(defaultValue = "GLOBAL") RankingScope scope,
                                   @RequestParam(defaultValue = "0") int page,
                                   @RequestParam(defaultValue = "20") int size) {
        return rankingService.ranking(user.id(), period, metric, scope, page, size);
    }
}
