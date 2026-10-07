package com.kumpri.store.dto;

public record PurchaseResponse(InventoryItemResponse inventoryItem, int walletBalance) {
}
