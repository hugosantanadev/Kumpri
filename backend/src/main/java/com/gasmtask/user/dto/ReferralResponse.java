package com.gasmtask.user.dto;

import java.util.List;

import com.gasmtask.store.dto.StoreItemResponse;

/**
 * Convites: o código para compartilhar, quantas pessoas entraram com ele, quantas já cumpriram o primeiro dia
 * (cada uma rende um pet, até dois) e os pets ganhos.
 */
public record ReferralResponse(String code, int invited, int fulfilled, List<StoreItemResponse> pets) {
}
