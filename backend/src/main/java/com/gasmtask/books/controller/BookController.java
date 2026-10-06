package com.gasmtask.books.controller;

import java.net.URI;
import java.util.List;
import java.util.UUID;

import com.gasmtask.books.dto.BookTipResponse;
import com.gasmtask.books.dto.ReadingBookRequest;
import com.gasmtask.books.dto.ReadingBookResponse;
import com.gasmtask.books.dto.ReadingProgressRequest;
import com.gasmtask.books.dto.ReadingResponse;
import com.gasmtask.books.service.BookService;
import com.gasmtask.books.service.ReadingService;
import com.gasmtask.shared.security.AuthenticatedUser;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/books")
@Tag(name = "Livros")
public class BookController {

    private final BookService books;
    private final ReadingService reading;

    public BookController(BookService books, ReadingService reading) {
        this.books = books;
        this.reading = reading;
    }

    @GetMapping
    @Operation(summary = "A leitura: livros em andamento, a estante dos terminados e as dicas recebidas")
    public ReadingResponse view(@AuthenticationPrincipal AuthenticatedUser user) {
        return reading.view(user.id());
    }

    @PostMapping
    @Operation(summary = "Começa a ler um livro (da busca da Open Library ou digitado)")
    public ResponseEntity<ReadingBookResponse> start(@AuthenticationPrincipal AuthenticatedUser user,
                                                     @Valid @RequestBody ReadingBookRequest request) {
        ReadingBookResponse created = reading.start(user.id(), request);
        return ResponseEntity.created(URI.create("/api/v1/books/" + created.id())).body(created);
    }

    @PatchMapping("/{id}/progress")
    @Operation(summary = "Marca a página atual")
    public ReadingBookResponse progress(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable UUID id,
                                        @Valid @RequestBody ReadingProgressRequest request) {
        return reading.progress(user.id(), id, request);
    }

    @PostMapping("/{id}/finish")
    @Operation(summary = "Terminei: o livro vai para a estante do quarto")
    public ReadingBookResponse finish(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable UUID id) {
        return reading.finish(user.id(), id);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Tira um livro em andamento")
    public ResponseEntity<Void> remove(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable UUID id) {
        reading.remove(user.id(), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/tips")
    @Operation(summary = "Dicas de livro recebidas, das mais novas às mais antigas")
    public List<BookTipResponse> tips(@AuthenticationPrincipal AuthenticatedUser user) {
        return books.list(user.id());
    }
}
