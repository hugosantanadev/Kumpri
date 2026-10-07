package com.kumpri.character.dto;

import com.kumpri.character.domain.Attribute;
import com.kumpri.character.domain.Title;

/** Um título da ficha: de qual atributo, em que nível, e se já foi ganho. */
public record TitleResponse(Title code, Attribute attribute, int level, boolean unlocked) {
}
