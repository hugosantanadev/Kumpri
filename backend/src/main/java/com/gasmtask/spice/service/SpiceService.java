package com.gasmtask.spice.service;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

import com.gasmtask.shared.exception.BusinessException;
import com.gasmtask.shared.exception.ErrorCode;
import com.gasmtask.shared.time.UserCalendar;
import com.gasmtask.spice.config.SpiceProperties;
import com.gasmtask.spice.domain.CoffeeBreak;
import com.gasmtask.spice.domain.TrendingCategory;
import com.gasmtask.spice.dto.SpicesResponse;
import com.gasmtask.spice.repository.CoffeeBreakRepository;
import com.gasmtask.task.domain.TaskCategory;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Categoria em alta do dia e café no quarto: bônus pequenos que dão um motivo a mais para o dia. */
@Service
public class SpiceService {

    private final CoffeeBreakRepository coffees;
    private final SpiceProperties properties;
    private final UserCalendar calendar;

    public SpiceService(CoffeeBreakRepository coffees, SpiceProperties properties, UserCalendar calendar) {
        this.coffees = coffees;
        this.properties = properties;
        this.calendar = calendar;
    }

    public int trendingBonus(TaskCategory category, LocalDate date) {
        return TrendingCategory.of(date) == category ? properties.trendingBonus() : 0;
    }

    @Transactional(readOnly = true)
    public SpicesResponse view(UUID userId, LocalDate today) {
        Instant now = calendar.now();
        CoffeeBreak coffee = coffees.findById(userId).orElse(CoffeeBreak.of(userId));
        return new SpicesResponse(TrendingCategory.of(today), properties.trendingBonus(), coffee.isReady(now),
                coffee.isReady(now) ? coffee.getReadyUntil() : null, coffee.isActive(now),
                coffee.isActive(now) ? coffee.getActiveUntil() : null, properties.coffeeBonus());
    }

    /** Toma o café pronto do quarto. */
    @Transactional
    public SpicesResponse drink(UUID userId, LocalDate today) {
        CoffeeBreak coffee = coffees.findById(userId).orElseThrow(() -> new BusinessException(ErrorCode.NO_COFFEE));
        if (!coffee.drink(calendar.now(), properties.coffeeActive())) {
            throw new BusinessException(ErrorCode.NO_COFFEE);
        }
        return view(userId, today);
    }

    /** Na conclusão: usa o café tomado (bônus) e, se a conclusão foi no horário, prepara um café novo. */
    @Transactional
    public int settleCompletion(UUID userId, boolean onTime) {
        Instant now = calendar.now();
        CoffeeBreak coffee = coffees.findById(userId).orElseGet(() -> coffees.save(CoffeeBreak.of(userId)));
        int bonus = coffee.consume(now) ? properties.coffeeBonus() : 0;
        if (onTime) {
            coffee.brew(now, properties.coffeeReady());
        }
        return bonus;
    }
}
