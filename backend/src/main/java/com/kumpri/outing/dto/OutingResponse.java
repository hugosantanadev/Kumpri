package com.kumpri.outing.dto;

import java.time.LocalDate;
import java.util.UUID;

import com.kumpri.books.dto.BookTipResponse;
import com.kumpri.outing.domain.OutingDestination;
import com.kumpri.store.dto.StoreItemResponse;

/**
 * Uma saída da noite com o presente por pegar.
 *
 * @param story qual das histórias do destino (o texto fica no app)
 * @param item  decoração de presente; nula se não veio (ou se a pessoa já tem)
 * @param book  dica de livro de presente; nula se não veio
 */
public record OutingResponse(UUID id, LocalDate date, OutingDestination destination, int story, int coins,
                             StoreItemResponse item, BookTipResponse book) {
}
