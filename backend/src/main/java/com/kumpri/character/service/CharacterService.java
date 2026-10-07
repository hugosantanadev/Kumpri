package com.kumpri.character.service;

import java.time.ZonedDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

import com.kumpri.character.domain.Attribute;
import com.kumpri.character.domain.CharacterEquipment;
import com.kumpri.character.domain.CharacterSlot;
import com.kumpri.character.domain.CharacterState;
import com.kumpri.character.domain.CharacterStateResolver;
import com.kumpri.character.domain.PlayerCharacter;
import com.kumpri.character.domain.Title;
import com.kumpri.character.dto.AttributeResponse;
import com.kumpri.character.dto.CharacterResponse;
import com.kumpri.character.dto.TitleResponse;
import com.kumpri.character.repository.CharacterEquipmentRepository;
import com.kumpri.character.repository.PlayerCharacterRepository;
import com.kumpri.planning.repository.TaskOccurrenceRepository;
import com.kumpri.shared.exception.BusinessException;
import com.kumpri.shared.exception.ErrorCode;
import com.kumpri.shared.time.UserCalendar;
import com.kumpri.store.domain.InventoryItem;
import com.kumpri.store.mapper.StoreMapper;
import com.kumpri.store.repository.InventoryItemRepository;
import com.kumpri.user.service.UserService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Slots do personagem (RN26) e o estado derivado da tarefa em andamento (RN05). */
@Service
public class CharacterService {

    private final PlayerCharacterRepository characters;
    private final CharacterEquipmentRepository equipment;
    private final InventoryItemRepository inventory;
    private final TaskOccurrenceRepository occurrences;
    private final UserService users;
    private final UserCalendar calendar;
    private final StoreMapper mapper;
    private final AttributeService attributes;

    public CharacterService(PlayerCharacterRepository characters, CharacterEquipmentRepository equipment,
                            InventoryItemRepository inventory, TaskOccurrenceRepository occurrences, UserService users,
                            UserCalendar calendar, StoreMapper mapper, AttributeService attributes) {
        this.characters = characters;
        this.equipment = equipment;
        this.inventory = inventory;
        this.occurrences = occurrences;
        this.users = users;
        this.calendar = calendar;
        this.mapper = mapper;
        this.attributes = attributes;
    }

    @Transactional
    public CharacterResponse view(UUID userId) {
        PlayerCharacter character = characterOf(userId);
        Map<CharacterSlot, CharacterEquipment> bySlot = equipment.findByCharacterId(character.getId()).stream()
                .collect(Collectors.toMap(CharacterEquipment::getSlot, Function.identity()));
        ZonedDateTime now = calendar.now(users.timeInfo(userId).zone());
        CharacterState state = CharacterStateResolver.resolve(
                occurrences.findByUserIdAndOccurrenceDate(userId, now.toLocalDate()), now.toLocalTime());
        List<AttributeResponse> sheet = attributes.attributes(userId);
        int intelligence = sheet.stream().filter(status -> status.attribute() == Attribute.INTELLIGENCE)
                .mapToInt(AttributeResponse::level).findFirst().orElse(1);
        return new CharacterResponse(state, Arrays.stream(CharacterSlot.values())
                .map(slot -> new CharacterResponse.Slot(slot, bySlot.containsKey(slot)
                        ? mapper.toResponse(bySlot.get(slot).getInventoryItem(), false, slot)
                        : null))
                .toList(), sheet, titles(userId), users.getProfile(userId).activeTitle(),
                CharacterResponse.CareerResponse.of(intelligence));
    }

    @Transactional
    public CharacterResponse equip(UUID userId, CharacterSlot slot, UUID inventoryItemId) {
        InventoryItem item = inventory.findByIdAndUserId(inventoryItemId, userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Item não está na sua coleção."));
        if (!item.getStoreItem().fitsSlot(slot)) {
            throw new BusinessException(ErrorCode.ITEM_NOT_FOR_SLOT);
        }
        PlayerCharacter character = characterOf(userId);
        equipment.findByCharacterIdAndSlot(character.getId(), slot).ifPresentOrElse(
                current -> current.swap(item, calendar.now()),
                () -> equipment.save(CharacterEquipment.equip(character, slot, item, calendar.now())));
        return view(userId);
    }

    /** Escolhe o título exibido (só um já ganho) ou tira o título com {@code null}. */
    @Transactional
    public CharacterResponse chooseTitle(UUID userId, Title title) {
        if (title != null && !title.unlockedBy(attributes.levels(userId))) {
            throw new BusinessException(ErrorCode.TITLE_LOCKED);
        }
        users.changeActiveTitle(userId, title == null ? null : title.name());
        return view(userId);
    }

    @Transactional(readOnly = true)
    public List<TitleResponse> titles(UUID userId) {
        Map<Attribute, Integer> levels = attributes.levels(userId);
        return Arrays.stream(Title.values())
                .map(title -> new TitleResponse(title, title.attribute(), title.level(), title.unlockedBy(levels)))
                .toList();
    }

    @Transactional
    public CharacterResponse unequip(UUID userId, CharacterSlot slot) {
        PlayerCharacter character = characterOf(userId);
        equipment.findByCharacterIdAndSlot(character.getId(), slot).ifPresent(equipment::delete);
        return view(userId);
    }

    /** Itens vestidos: id do item no inventário → slot. */
    @Transactional(readOnly = true)
    public Map<UUID, CharacterSlot> equippedSlots(UUID userId) {
        return characters.findByUserId(userId)
                .map(character -> equipment.findByCharacterId(character.getId()).stream()
                        .collect(Collectors.toMap(entry -> entry.getInventoryItem().getId(), CharacterEquipment::getSlot)))
                .orElse(Map.of());
    }

    private PlayerCharacter characterOf(UUID userId) {
        return characters.findByUserId(userId)
                .orElseGet(() -> characters.save(PlayerCharacter.create(userId, calendar.now())));
    }
}
