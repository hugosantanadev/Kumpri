package com.gasmtask.outing.service;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Random;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

import com.gasmtask.books.domain.BookCatalog;
import com.gasmtask.books.domain.BookCatalog.Book;
import com.gasmtask.books.domain.BookTipReason;
import com.gasmtask.books.service.BookService;
import com.gasmtask.economy.service.WalletService;
import com.gasmtask.outing.domain.NightOuting;
import com.gasmtask.outing.domain.OutingDestination;
import com.gasmtask.outing.dto.CollectedOutingResponse;
import com.gasmtask.outing.dto.OutingResponse;
import com.gasmtask.outing.repository.NightOutingRepository;
import com.gasmtask.planning.domain.TaskOccurrence;
import com.gasmtask.shared.exception.BusinessException;
import com.gasmtask.shared.exception.ErrorCode;
import com.gasmtask.shared.time.UserCalendar;
import com.gasmtask.store.domain.StoreItem;
import com.gasmtask.store.domain.StoreItemCategory;
import com.gasmtask.store.repository.InventoryItemRepository;
import com.gasmtask.store.repository.StoreItemRepository;
import com.gasmtask.store.service.InventoryService;
import com.gasmtask.task.domain.TaskCategory;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Saída da noite: quando o dia é cumprido, o personagem sai e volta de manhã com uma história e um presente.
 * O destino vem do que mais rendeu no dia; o presente é um punhado de moedas e, às vezes, uma decoração barata
 * que a pessoa ainda não tem ou uma dica de livro. O sorteio usa a pessoa e o dia como semente: rodar de novo
 * dá o mesmo resultado.
 */
@Service
public class OutingService {

    static final int STORIES = 3;
    private static final int MIN_COINS = 3;
    private static final int MAX_COINS = 8;
    private static final int CHEAP_ITEM_PRICE = 30;
    private static final int ITEM_CHANCE = 25;
    private static final int BOOK_CHANCE = 25;

    private final NightOutingRepository outings;
    private final StoreItemRepository storeItems;
    private final InventoryItemRepository inventory;
    private final InventoryService inventoryService;
    private final BookService books;
    private final WalletService wallet;
    private final UserCalendar calendar;

    public OutingService(NightOutingRepository outings, StoreItemRepository storeItems,
                         InventoryItemRepository inventory, InventoryService inventoryService, BookService books,
                         WalletService wallet, UserCalendar calendar) {
        this.outings = outings;
        this.storeItems = storeItems;
        this.inventory = inventory;
        this.inventoryService = inventoryService;
        this.books = books;
        this.wallet = wallet;
        this.calendar = calendar;
    }

    /** Planeja a saída da noite de um dia cumprido. Idempotente: uma saída por dia. */
    @Transactional
    public void planFor(UUID userId, LocalDate date, List<TaskOccurrence> day) {
        if (outings.existsByUserIdAndOutingDate(userId, date)) {
            return;
        }
        OutingDestination destination = OutingDestination.of(topCategory(day));
        Random random = new Random(userId.getMostSignificantBits() ^ userId.getLeastSignificantBits()
                ^ date.toEpochDay());
        int story = random.nextInt(STORIES);
        int coins = MIN_COINS + random.nextInt(MAX_COINS - MIN_COINS + 1);
        int roll = random.nextInt(100);
        String itemCode = null;
        String bookCode = null;
        if (roll < ITEM_CHANCE) {
            itemCode = cheapItemFor(userId, random).orElse(null);
        } else if (roll < ITEM_CHANCE + BOOK_CHANCE) {
            bookCode = books.nextFor(userId, destination.category()).map(Book::code).orElse(null);
        }
        outings.save(NightOuting.of(userId, date, destination, story, coins, itemCode, bookCode, calendar.now()));
    }

    /** A saída mais recente com o presente por pegar (a tela Hoje mostra uma de cada vez). */
    @Transactional(readOnly = true)
    public Optional<OutingResponse> pending(UUID userId) {
        return outings.findFirstByUserIdAndCollectedAtIsNullOrderByOutingDateDesc(userId)
                .map(outing -> toResponse(userId, outing));
    }

    @Transactional
    public CollectedOutingResponse collect(UUID userId, UUID outingId) {
        NightOuting outing = outings.findByIdAndUserId(outingId, userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Saída não encontrada."));
        if (outing.isCollected()) {
            throw new BusinessException(ErrorCode.OUTING_ALREADY_COLLECTED);
        }
        OutingResponse view = toResponse(userId, outing);
        outing.collect(calendar.now());
        wallet.creditOuting(userId, outing.getId(), outing.getCoins());
        boolean itemGranted = outing.getItemCode() != null
                && !inventoryService.grant(userId, List.of(outing.getItemCode())).isEmpty();
        if (outing.getBookCode() != null) {
            books.give(userId, outing.getBookCode(), BookTipReason.OUTING);
        }
        return new CollectedOutingResponse(view, outing.getCoins(), itemGranted, wallet.balanceOf(userId));
    }

    private OutingResponse toResponse(UUID userId, NightOuting outing) {
        return new OutingResponse(
                outing.getId(),
                outing.getOutingDate(),
                outing.getDestination(),
                outing.getStory(),
                outing.getCoins(),
                outing.getItemCode() == null ? null
                        : inventoryService.itemsByCodes(userId, List.of(outing.getItemCode())).stream().findFirst()
                                .orElse(null),
                outing.getBookCode() == null ? null
                        : BookCatalog.byCode(outing.getBookCode())
                                .map(book -> books.preview(book, BookTipReason.OUTING)).orElse(null));
    }

    /** A categoria que mais rendeu pontos no dia (empate: a primeira na ordem das categorias). */
    private static TaskCategory topCategory(List<TaskOccurrence> day) {
        Map<TaskCategory, Integer> points = day.stream()
                .filter(TaskOccurrence::isCompleted)
                .collect(Collectors.groupingBy(TaskOccurrence::getCategory,
                        Collectors.summingInt(occurrence -> occurrence.getEarnedPoints() == null
                                ? 0 : occurrence.getEarnedPoints())));
        return points.entrySet().stream()
                .max(Map.Entry.<TaskCategory, Integer>comparingByValue()
                        .thenComparing(Map.Entry.comparingByKey(Comparator.reverseOrder())))
                .map(Map.Entry::getKey)
                .orElse(TaskCategory.OTHER);
    }

    /** Uma decoração barata que a pessoa ainda não tem. */
    private Optional<String> cheapItemFor(UUID userId, Random random) {
        Set<UUID> owned = new HashSet<>(inventory.findStoreItemIdsByUserId(userId));
        List<StoreItem> options = storeItems.findByAvailableTrueAndCategoryOrderBySortOrderAsc(StoreItemCategory.DECORATION)
                .stream()
                .filter(item -> item.getPrice() <= CHEAP_ITEM_PRICE && !owned.contains(item.getId()))
                .toList();
        return options.isEmpty() ? Optional.empty() : Optional.of(options.get(random.nextInt(options.size())).getCode());
    }
}
