package com.gasmtask.books.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.HashSet;
import java.util.List;

import com.gasmtask.books.config.BookProperties;
import com.gasmtask.books.domain.BookCatalog;
import com.gasmtask.books.domain.BookCatalog.Book;
import com.gasmtask.task.domain.TaskCategory;

import org.junit.jupiter.api.Test;

class BookLinkTest {

    private final Book book = BookCatalog.byCode("dom_casmurro").orElseThrow();

    @Test
    void linkBuscaPorTituloEAutorELevaATagQuandoConfigurada() {
        BookService withTag = new BookService(null, new BookProperties(null, " gasmtask-20 "), null);
        assertThat(withTag.link(book))
                .isEqualTo("https://www.amazon.com.br/s?k=Dom+Casmurro+Machado+de+Assis&tag=gasmtask-20");

        BookService withoutTag = new BookService(null, new BookProperties(null, ""), null);
        assertThat(withoutTag.link(book)).doesNotContain("tag=");
    }

    @Test
    void catalogoTemCodigosUnicosELivroEmTodaCategoria() {
        List<String> codes = BookCatalog.BOOKS.stream().map(Book::code).toList();
        assertThat(new HashSet<>(codes)).hasSameSizeAs(codes);
        for (TaskCategory category : TaskCategory.values()) {
            assertThat(BookCatalog.of(category)).as(category.name()).isNotEmpty();
        }
    }
}
