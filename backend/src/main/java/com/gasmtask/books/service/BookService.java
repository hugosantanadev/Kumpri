package com.gasmtask.books.service;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

import com.gasmtask.books.config.BookProperties;
import com.gasmtask.books.domain.BookCatalog;
import com.gasmtask.books.domain.BookCatalog.Book;
import com.gasmtask.books.domain.BookTip;
import com.gasmtask.books.domain.BookTipReason;
import com.gasmtask.books.dto.BookTipResponse;
import com.gasmtask.books.repository.BookTipRepository;
import com.gasmtask.shared.time.UserCalendar;
import com.gasmtask.task.domain.TaskCategory;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Dicas de livro: escolhe no catálogo pelo que a pessoa treina, sem repetir, e monta o link de compra. */
@Service
public class BookService {

    private final BookTipRepository tips;
    private final BookProperties properties;
    private final UserCalendar calendar;

    public BookService(BookTipRepository tips, BookProperties properties, UserCalendar calendar) {
        this.tips = tips;
        this.properties = properties;
        this.calendar = calendar;
    }

    /** O próximo livro ainda não indicado da categoria (ou de qualquer uma, se a categoria acabou). */
    @Transactional(readOnly = true)
    public Optional<Book> nextFor(UUID userId, TaskCategory category) {
        Set<String> given = tips.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(BookTip::getBookCode)
                .collect(Collectors.toSet());
        return BookCatalog.of(category).stream()
                .filter(book -> !given.contains(book.code()))
                .findFirst()
                .or(() -> BookCatalog.BOOKS.stream().filter(book -> !given.contains(book.code())).findFirst());
    }

    /** Dá a dica (uma vez por livro). Devolve vazio se esse livro já tinha sido indicado. */
    @Transactional
    public Optional<BookTipResponse> give(UUID userId, String bookCode, BookTipReason reason) {
        Optional<Book> book = BookCatalog.byCode(bookCode);
        if (book.isEmpty() || tips.existsByUserIdAndBookCode(userId, bookCode)) {
            return Optional.empty();
        }
        BookTip tip = tips.save(BookTip.of(userId, bookCode, reason, calendar.now()));
        return Optional.of(toResponse(book.get(), tip));
    }

    /** Dica pelo que a pessoa treina, se ainda houver livro a indicar. */
    @Transactional
    public Optional<BookTipResponse> giveFor(UUID userId, TaskCategory category, BookTipReason reason) {
        return nextFor(userId, category).flatMap(book -> give(userId, book.code(), reason));
    }

    @Transactional(readOnly = true)
    public List<BookTipResponse> list(UUID userId) {
        return tips.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .flatMap(tip -> BookCatalog.byCode(tip.getBookCode()).map(book -> toResponse(book, tip)).stream())
                .toList();
    }

    /** A dica antes de ser dada (o presente da saída, ainda por pegar). */
    public BookTipResponse preview(Book book, BookTipReason reason) {
        return new BookTipResponse(book.code(), book.title(), book.author(), book.category(), book.pitch(),
                link(book), reason, null);
    }

    private BookTipResponse toResponse(Book book, BookTip tip) {
        return new BookTipResponse(book.code(), book.title(), book.author(), book.category(), book.pitch(),
                link(book), tip.getReason(), tip.getCreatedAt());
    }

    /** Busca na loja por título e autor (sem depender de ISBN), com a tag de afiliado quando configurada. */
    public String link(Book book) {
        String query = URLEncoder.encode(book.title() + " " + book.author(), StandardCharsets.UTF_8);
        String url = properties.storeSearchUrl() + "?k=" + query;
        return properties.affiliateTag() == null
                ? url
                : url + "&tag=" + URLEncoder.encode(properties.affiliateTag(), StandardCharsets.UTF_8);
    }
}
