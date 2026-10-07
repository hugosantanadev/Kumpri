package com.kumpri.store.mapper;

import com.kumpri.character.domain.CharacterSlot;
import com.kumpri.store.domain.InventoryItem;
import com.kumpri.store.domain.StoreItem;
import com.kumpri.store.dto.InventoryItemResponse;
import com.kumpri.store.dto.StoreItemResponse;

import org.springframework.stereotype.Component;

@Component
public class StoreMapper {

    public StoreItemResponse toResponse(StoreItem item, boolean owned) {
        return new StoreItemResponse(item.getId(), item.getCode(), item.getName(), item.getDescription(),
                item.getCategory(), item.getSlot(), item.getPrice(), item.getAssetKey(), owned, item.getTrack(),
                item.getTier(), item.getSeason());
    }

    public InventoryItemResponse toResponse(InventoryItem owned, boolean inRoom, CharacterSlot equippedSlot) {
        return new InventoryItemResponse(owned.getId(), toResponse(owned.getStoreItem(), true), owned.getPricePaid(),
                owned.getAcquiredAt(), inRoom, equippedSlot);
    }
}
