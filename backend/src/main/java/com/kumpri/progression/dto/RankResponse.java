package com.kumpri.progression.dto;

import com.kumpri.progression.domain.Rank;
import com.kumpri.progression.domain.RankTier;

/** @param division 1 a 3; nula em Lenda */
public record RankResponse(RankTier tier, Integer division) {

    public static RankResponse of(Rank rank) {
        return new RankResponse(rank.tier(), rank.division());
    }
}
