package com.gasmtask.books.service;

import java.util.UUID;

import com.gasmtask.books.domain.ReadingBook;
import com.gasmtask.books.dto.ReadingBookRequest;
import com.gasmtask.books.dto.ReadingBookResponse;
import com.gasmtask.books.dto.ReadingProgressRequest;
import com.gasmtask.books.dto.ReadingResponse;
import com.gasmtask.books.repository.ReadingBookRepository;
import com.gasmtask.shared.exception.BusinessException;
import com.gasmtask.shared.exception.ErrorCode;
import com.gasmtask.shared.time.UserCalendar;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Leitura: começar um livro, marcar a página e terminar. Terminar não dá moedas (seria fácil inventar livros);
 * o prêmio é a lombada na estante do quarto e o treino de Sabedoria das tarefas de leitura.
 */
@Service
public class ReadingService {

    /** Livros em andamento ao mesmo tempo: o bastante para alternar, pouco para virar lista de desejos. */
    static final int MAX_READING = 3;

    private final ReadingBookRepository books;
    private final BookService tips;
    private final UserCalendar calendar;

    public ReadingService(ReadingBookRepository books, BookService tips, UserCalendar calendar) {
        this.books = books;
        this.tips = tips;
        this.calendar = calendar;
    }

    @Transactional(readOnly = true)
    public ReadingResponse view(UUID userId) {
        return new ReadingResponse(
                books.findByUserIdAndStatusOrderByStartedAtDesc(userId, ReadingBook.Status.READING).stream()
                        .map(ReadingBookResponse::of).toList(),
                books.findByUserIdAndStatusOrderByFinishedAtDesc(userId, ReadingBook.Status.FINISHED).stream()
                        .map(ReadingBookResponse::of).toList(),
                tips.list(userId));
    }

    @Transactional
    public ReadingBookResponse start(UUID userId, ReadingBookRequest request) {
        if (books.countByUserIdAndStatus(userId, ReadingBook.Status.READING) >= MAX_READING) {
            throw new BusinessException(ErrorCode.READING_LIMIT_REACHED);
        }
        String author = request.author() == null || request.author().isBlank() ? null : request.author().strip();
        ReadingBook book = books.save(ReadingBook.start(userId, request.title().strip(), author, request.workKey(),
                request.coverId(), request.totalPages(), calendar.now()));
        return ReadingBookResponse.of(book);
    }

    @Transactional
    public ReadingBookResponse progress(UUID userId, UUID bookId, ReadingProgressRequest request) {
        ReadingBook book = find(userId, bookId);
        requireReading(book);
        Integer pages = request.totalPages() != null ? request.totalPages() : book.getTotalPages();
        if (pages != null && request.currentPage() > pages) {
            throw new BusinessException(ErrorCode.PAGE_OUT_OF_RANGE, "Esse livro tem %d páginas.".formatted(pages));
        }
        book.progress(request.currentPage(), request.totalPages());
        return ReadingBookResponse.of(book);
    }

    @Transactional
    public ReadingBookResponse finish(UUID userId, UUID bookId) {
        ReadingBook book = find(userId, bookId);
        requireReading(book);
        book.finish(calendar.now());
        return ReadingBookResponse.of(book);
    }

    /** Tira um livro em andamento (desistiu ou adicionou errado); a estante não perde lombadas. */
    @Transactional
    public void remove(UUID userId, UUID bookId) {
        ReadingBook book = find(userId, bookId);
        requireReading(book);
        books.delete(book);
    }

    private ReadingBook find(UUID userId, UUID bookId) {
        return books.findByIdAndUserId(bookId, userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Livro não encontrado."));
    }

    private static void requireReading(ReadingBook book) {
        if (!book.isReading()) {
            throw new BusinessException(ErrorCode.BOOK_ALREADY_FINISHED);
        }
    }
}
