package com.gasmtask.character.dto;

import java.util.List;

import com.gasmtask.character.domain.Career;
import com.gasmtask.character.domain.CharacterSlot;
import com.gasmtask.character.domain.CharacterState;
import com.gasmtask.store.dto.InventoryItemResponse;

/**
 * @param slots      os três slots, sempre presentes; {@code item} nulo é slot vazio
 * @param attributes a ficha: um nível por atributo, treinado pelas tarefas concluídas
 * @param titles     todos os títulos, dizendo quais já foram ganhos
 * @param career     o cargo pelo nível de Inteligência, o salário por dia cumprido e o próximo cargo
 */
public record CharacterResponse(CharacterState state, List<Slot> slots, List<AttributeResponse> attributes,
                                List<TitleResponse> titles, String activeTitle, CareerResponse career) {

    public record Slot(CharacterSlot slot, InventoryItemResponse item) {
    }

    /** {@code next} e {@code nextLevel} nulos no topo da carreira. */
    public record CareerResponse(Career code, int salary, Career next, Integer nextLevel, Integer nextSalary) {

        public static CareerResponse of(int intelligenceLevel) {
            Career career = Career.of(intelligenceLevel);
            Career next = career.next().orElse(null);
            return new CareerResponse(career, career.salary(), next, next == null ? null : next.minLevel(),
                    next == null ? null : next.salary());
        }
    }
}
