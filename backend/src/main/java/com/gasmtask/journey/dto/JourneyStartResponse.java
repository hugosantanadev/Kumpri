package com.gasmtask.journey.dto;

import java.util.List;

import com.gasmtask.books.dto.BookTipResponse;
import com.gasmtask.task.dto.TaskResponse;

/**
 * O que a trilha criou.
 *
 * @param skipped missões que ficaram de fora: já existia uma com o mesmo nome ou o dia já estava cheio
 * @param bookTip dica de boas-vindas da trilha de leitura; nula nas outras
 */
public record JourneyStartResponse(List<TaskResponse> created, List<String> skipped, BookTipResponse bookTip) {
}
