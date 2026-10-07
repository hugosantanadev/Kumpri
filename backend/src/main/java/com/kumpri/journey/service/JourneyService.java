package com.kumpri.journey.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

import com.kumpri.books.domain.BookTipReason;
import com.kumpri.books.dto.BookTipResponse;
import com.kumpri.books.service.BookService;
import com.kumpri.journey.domain.JourneyCatalog;
import com.kumpri.journey.domain.JourneyCatalog.Journey;
import com.kumpri.journey.dto.JourneyResponse;
import com.kumpri.journey.dto.JourneyStartResponse;
import com.kumpri.shared.exception.BusinessException;
import com.kumpri.shared.exception.ErrorCode;
import com.kumpri.task.dto.TaskRequest;
import com.kumpri.task.dto.TaskResponse;
import com.kumpri.task.service.TaskService;

import org.springframework.stereotype.Service;

/**
 * Começa uma trilha: cria as missões dela, uma por vez, pelas mesmas regras de sempre (limite diário, limite do
 * plano). O que não cabe ou já existe com o mesmo nome fica de fora e é avisado; o resto é criado. Sem transação
 * única de propósito: uma missão recusada não desfaz as outras.
 */
@Service
public class JourneyService {

    private static final Locale PT_BR = Locale.of("pt", "BR");

    private final TaskService tasks;
    private final BookService books;

    public JourneyService(TaskService tasks, BookService books) {
        this.tasks = tasks;
        this.books = books;
    }

    public List<JourneyResponse> list() {
        return JourneyCatalog.JOURNEYS.stream().map(JourneyResponse::of).toList();
    }

    public JourneyStartResponse start(UUID userId, String code) {
        Journey journey = JourneyCatalog.byCode(code)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Trilha não encontrada."));
        Set<String> existing = tasks.list(userId, false).stream()
                .map(task -> task.name().toLowerCase(PT_BR))
                .collect(Collectors.toSet());
        List<TaskResponse> created = new ArrayList<>();
        List<String> skipped = new ArrayList<>();
        for (TaskRequest mission : journey.missions()) {
            if (existing.contains(mission.name().toLowerCase(PT_BR))) {
                skipped.add(mission.name());
                continue;
            }
            try {
                created.add(tasks.create(userId, mission));
            } catch (BusinessException refused) {
                if (refused.code() == ErrorCode.PLAN_LIMIT_REACHED && created.isEmpty()) {
                    throw refused;
                }
                skipped.add(mission.name());
            }
        }
        BookTipResponse tip = journey.welcomeBook()
                ? books.giveFor(userId, journey.category(), BookTipReason.WELCOME).orElse(null)
                : null;
        return new JourneyStartResponse(created, skipped, tip);
    }
}
