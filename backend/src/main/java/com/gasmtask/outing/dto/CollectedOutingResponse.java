package com.gasmtask.outing.dto;

/** O presente pego: o que veio de fato (a decoração só se a pessoa ainda não tinha) e o saldo novo. */
public record CollectedOutingResponse(OutingResponse outing, int coins, boolean itemGranted, int walletBalance) {
}
