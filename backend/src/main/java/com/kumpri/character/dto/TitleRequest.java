package com.kumpri.character.dto;

import com.kumpri.character.domain.Title;

/** @param title o título a mostrar; nulo tira o título */
public record TitleRequest(Title title) {
}
