package com.gasmtask.user.service;

import java.util.List;
import java.util.UUID;

import com.gasmtask.store.dto.StoreItemResponse;
import com.gasmtask.store.service.InventoryService;
import com.gasmtask.user.domain.User;
import com.gasmtask.user.dto.ReferralResponse;
import com.gasmtask.user.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Pet por indicação: quem entra com o código de alguém fica ligado a essa pessoa; quando cumpre o primeiro dia,
 * quem convidou ganha um pet para o quarto (o gato no primeiro amigo, o cachorro no segundo). Conta o dia
 * cumprido, e não o cadastro, para não valer criar contas vazias.
 */
@Service
public class ReferralService {

    static final List<String> PETS = List.of("pet_cat", "pet_dog");

    private final UserRepository users;
    private final InventoryService inventory;

    public ReferralService(UserRepository users, InventoryService inventory) {
        this.users = users;
        this.inventory = inventory;
    }

    /** Chamado na virada de cada dia cumprido; só o primeiro de cada convidado conta. */
    @Transactional
    public void onDayFulfilled(UUID userId) {
        User user = users.findById(userId).orElse(null);
        if (user == null || !user.rewardReferral()) {
            return;
        }
        UUID referrer = user.getReferredBy();
        // O convidado de agora já está marcado; o flush faz a contagem enxergar isso
        users.flush();
        int rewarded = (int) users.countByReferredByAndReferralRewardedTrue(referrer);
        if (rewarded <= PETS.size()) {
            inventory.grant(referrer, List.of(PETS.get(rewarded - 1)));
        }
    }

    @Transactional(readOnly = true)
    public ReferralResponse summary(UUID userId) {
        User user = users.findById(userId).orElseThrow();
        List<StoreItemResponse> pets = inventory.itemsByCodes(userId, PETS).stream()
                .filter(StoreItemResponse::owned)
                .toList();
        return new ReferralResponse(user.getReferralCode(), (int) users.countByReferredBy(userId),
                (int) users.countByReferredByAndReferralRewardedTrue(userId), pets);
    }
}
