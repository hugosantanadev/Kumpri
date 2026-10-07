package com.kumpri.challenge.domain;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Random;
import java.util.UUID;

/**
 * Sorteia os desafios do dia entre os elegíveis. O sorteio é fixo por pessoa e por dia (a semente vem dos dois),
 * então pedir de novo dá o mesmo resultado, e cada pessoa tem uma combinação diferente.
 */
public final class ChallengePicker {

    private ChallengePicker() {
    }

    /**
     * Os desafios do dia: {@code habits} hábitos (marcados pela pessoa) e o resto entre os automáticos que o plano
     * permite. Se faltar automático (dia sem tarefas, por exemplo), entram mais hábitos no lugar.
     */
    public static List<ChallengeType> pick(UUID userId, LocalDate date, List<ChallengeTask> tasks, LocalTime now,
                                           int count, int habits) {
        Random random = new Random(userId.getMostSignificantBits() ^ userId.getLeastSignificantBits()
                ^ (date.toEpochDay() * 7919));
        List<ChallengeType> manual = new ArrayList<>(Arrays.stream(ChallengeType.values())
                .filter(ChallengeType::manual).toList());
        List<ChallengeType> automatic = new ArrayList<>(Arrays.stream(ChallengeType.values())
                .filter(type -> !type.manual() && type.eligible(tasks, now)).toList());
        Collections.shuffle(manual, random);
        Collections.shuffle(automatic, random);
        List<ChallengeType> picked = new ArrayList<>(automatic.stream().limit(Math.max(0, count - habits)).toList());
        manual.stream().limit(count - picked.size()).forEach(picked::add);
        return picked.stream().sorted(Comparator.comparingInt(ChallengeType::ordinal)).toList();
    }
}
