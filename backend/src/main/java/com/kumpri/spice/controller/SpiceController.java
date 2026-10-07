package com.kumpri.spice.controller;

import com.kumpri.shared.security.AuthenticatedUser;
import com.kumpri.shared.time.UserCalendar;
import com.kumpri.spice.dto.SpicesResponse;
import com.kumpri.spice.service.SpiceService;
import com.kumpri.user.service.UserService;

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
