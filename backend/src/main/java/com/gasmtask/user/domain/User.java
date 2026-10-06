package com.gasmtask.user.domain;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.ZoneId;
import java.util.Locale;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * Identidade e perfil do usuário. O fuso horário é parte do domínio: "hoje", "amanhã" e "semana"
 * são sempre calculados nele, nunca no fuso do servidor.
 */
@Entity
@Table(name = "users")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class User {

    @Id
    private UUID id;

    @Column(nullable = false, length = 254, unique = true)
    private String email;

    @Column(name = "password_hash", nullable = false, length = 100)
    private String passwordHash;

    @Column(name = "display_name", nullable = false, length = 40)
    private String displayName;

    @Column(name = "time_zone", nullable = false, length = 64)
    private String timeZone;

    @Column(name = "ranking_visible", nullable = false)
    private boolean rankingVisible;

    @Embedded
    private ReminderSettings reminderSettings;

    /** Código do título que a pessoa mostra (ex.: STUDY_MASTER); quem valida se foi ganho é o personagem. */
    @Column(name = "active_title", length = 30)
    private String activeTitle;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private Plan plan;

    /** Código de convite desta pessoa (8 letras e números, sem os que se confundem). */
    @Column(name = "referral_code", nullable = false, length = 8)
    private String referralCode;

    /** Quem convidou; nulo para quem chegou sozinho. */
    @Column(name = "referred_by")
    private UUID referredBy;

    /** O primeiro dia cumprido já rendeu o pet de quem convidou. */
    @Column(name = "referral_rewarded", nullable = false)
    private boolean referralRewarded;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Version
    private Long version;

    public static User register(String email, String passwordHash, String displayName, ZoneId zone, Instant now) {
        User user = new User();
        user.id = UUID.randomUUID();
        user.email = normalizeEmail(email);
        user.passwordHash = passwordHash;
        user.displayName = displayName.strip();
        user.timeZone = zone.getId();
        user.rankingVisible = true;
        user.reminderSettings = ReminderSettings.defaults();
        user.plan = Plan.FREE;
        user.createdAt = now;
        user.updatedAt = now;
        user.newReferralCode();
        return user;
    }

    private static final String CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    /** Troca o código de convite por outro aleatório (usado também se o sorteado já existir). */
    public void newReferralCode() {
        StringBuilder code = new StringBuilder(8);
        for (int index = 0; index < 8; index++) {
            code.append(CODE_ALPHABET.charAt(RANDOM.nextInt(CODE_ALPHABET.length())));
        }
        referralCode = code.toString();
    }

    public void referredBy(UUID referrer) {
        if (referrer.equals(id)) {
            throw new IllegalArgumentException("Ninguém se convida");
        }
        referredBy = referrer;
    }

    /** Marca que o primeiro dia cumprido já rendeu o pet de quem convidou. Devolve se marcou agora. */
    public boolean rewardReferral() {
        if (referredBy == null || referralRewarded) {
            return false;
        }
        referralRewarded = true;
        return true;
    }

    public void rename(String newDisplayName, Instant now) {
        this.displayName = newDisplayName.strip();
        this.updatedAt = now;
    }

    public void changeTimeZone(ZoneId zone, Instant now) {
        this.timeZone = zone.getId();
        this.updatedAt = now;
    }

    public void changeRankingVisibility(boolean visible, Instant now) {
        this.rankingVisible = visible;
        this.updatedAt = now;
    }

    public void changeReminderSettings(ReminderSettings settings, Instant now) {
        this.reminderSettings = settings;
        this.updatedAt = now;
    }

    public void changeActiveTitle(String titleCode, Instant now) {
        this.activeTitle = titleCode;
        this.updatedAt = now;
    }

    public ZoneId zoneId() {
        return ZoneId.of(timeZone);
    }

    public static String normalizeEmail(String email) {
        return email.strip().toLowerCase(Locale.ROOT);
    }
}
