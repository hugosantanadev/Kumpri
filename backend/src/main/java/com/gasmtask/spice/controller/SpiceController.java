package com.gasmtask.spice.controller;

import com.gasmtask.shared.security.AuthenticatedUser;
import com.gasmtask.shared.time.UserCalendar;
import com.gasmtask.spice.dto.SpicesResponse;
import com.gasmtask.spice.service.SpiceService;
import com.gasmtask.user.service.UserService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/coffee")
@Tag(name = "Café no quarto")
public class SpiceController {

    private final SpiceService spices;
    private final UserService users;
    private final UserCalendar calendar;

    public SpiceController(SpiceService spices, UserService users, UserCalendar calendar) {
        this.spices = spices;
        this.users = users;
        this.calendar = calendar;
    }

    @PostMapping("/drink")
    @Operation(summary = "Toma o café pronto do quarto: a próxima tarefa da hora seguinte rende uma moeda a mais")
    public SpicesResponse drink(@AuthenticationPrincipal AuthenticatedUser user) {
        return spices.drink(user.id(), calendar.today(users.timeInfo(user.id()).zone()));
    }
}
