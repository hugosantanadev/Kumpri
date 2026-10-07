package com.kumpri.room.dto;

import java.util.List;

import com.kumpri.store.dto.InventoryItemResponse;

public record RoomResponse(List<InventoryItemResponse> items) {
}
