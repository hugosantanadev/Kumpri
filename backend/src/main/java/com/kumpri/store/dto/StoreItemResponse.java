package com.kumpri.store.dto;

import java.util.UUID;

import com.kumpri.character.domain.CharacterSlot;
import com.kumpri.store.domain.EquipmentTrack;
import com.kumpri.store.domain.Season;
import com.kumpri.store.domain.StoreItemCategory;

/**
 * @param owned se o usuário já tem o item (RF16)
 * @param track trilha da melhoria; nulo nos outros itens
 * @param tier  degrau da melhoria (1 a 3); nulo nos outros itens
 * @param season época do item (só à venda dentro da janela); nula nos itens de sempre
 */
public record StoreItemResponse(UUID id, String code, String name, String description, StoreItemCategory category,
                                CharacterSlot slot, int price, String assetKey, boolean owned, EquipmentTrack track,
                                Integer tier, Season season) {
}
