package com.kumpri.user.mapper;

import com.kumpri.user.domain.User;
import com.kumpri.user.dto.UserResponse;

public final class UserMapper {

    private UserMapper() {
    }

    public static UserResponse toResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getEmail(),
                user.getDisplayName(),
                user.getTimeZone(),
                user.isRankingVisible(),
                user.getCreatedAt(),
                user.getActiveTitle(),
                user.getPlan(),
                user.getReferralCode());
    }
}
