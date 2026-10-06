package com.gasmtask.outing.controller;

import java.util.UUID;

import com.gasmtask.outing.dto.CollectedOutingResponse;
import com.gasmtask.outing.service.OutingService;
import com.gasmtask.shared.security.AuthenticatedUser;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/outings")
@Tag(name = "Saída da noite")
public class OutingController {

    private final OutingService outings;

    public OutingController(OutingService outings) {
        this.outings = outings;
    }

    @PostMapping("/{id}/collect")
    @Operation(summary = "Pega o presente da saída da noite (moedas e, às vezes, uma decoração ou uma dica de livro)")
    public CollectedOutingResponse collect(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable UUID id) {
        return outings.collect(user.id(), id);
    }
}
