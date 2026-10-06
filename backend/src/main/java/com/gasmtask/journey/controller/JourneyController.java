package com.gasmtask.journey.controller;

import java.util.List;

import com.gasmtask.journey.dto.JourneyResponse;
import com.gasmtask.journey.dto.JourneyStartResponse;
import com.gasmtask.journey.service.JourneyService;
import com.gasmtask.shared.security.AuthenticatedUser;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/journeys")
@Tag(name = "Trilhas prontas")
public class JourneyController {

    private final JourneyService journeys;

    public JourneyController(JourneyService journeys) {
        this.journeys = journeys;
    }

    @GetMapping
    @Operation(summary = "Trilhas prontas e as missões que cada uma cria")
    public List<JourneyResponse> list() {
        return journeys.list();
    }

    @PostMapping("/{code}/start")
    @Operation(summary = "Começa a trilha: cria as missões dela (as que já existem ou não cabem ficam de fora)")
    public JourneyStartResponse start(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable String code) {
        return journeys.start(user.id(), code);
    }
}
