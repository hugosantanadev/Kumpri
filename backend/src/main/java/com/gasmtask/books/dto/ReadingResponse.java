package com.gasmtask.books.dto;

import java.util.List;

/** A leitura por inteiro: o que está lendo, a estante (terminados) e as dicas recebidas. */
public record ReadingResponse(List<ReadingBookResponse> reading, List<ReadingBookResponse> shelf,
                              List<BookTipResponse> tips) {
}
