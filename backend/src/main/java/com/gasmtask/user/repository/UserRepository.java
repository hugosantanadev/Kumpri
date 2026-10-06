package com.gasmtask.user.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import com.gasmtask.user.domain.User;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    boolean existsByReferralCode(String referralCode);

    Optional<User> findByReferralCode(String referralCode);

    long countByReferredBy(UUID referrer);

    long countByReferredByAndReferralRewardedTrue(UUID referrer);

    @Query("select u.id from User u order by u.createdAt")
    List<UUID> findAllIds();
}
