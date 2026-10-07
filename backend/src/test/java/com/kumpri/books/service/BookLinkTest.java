package com.kumpri.books.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.HashSet;
import java.util.List;

import com.kumpri.books.config.BookProperties;
import com.kumpri.books.domain.BookCatalog;
import com.kumpri.books.domain.BookCatalog.Book;
import com.kumpri.task.domain.TaskCategory;

import org.junit.jupiter.api.Test;

class BookLinkTest {

    private final Book book = BookCatalog.byCode("dom_casmurro").orElseThrow();

    @Test
    void linkBuscaPorTituloEAutorELevaATagQuandoConfigurada() {
        BookService withTag = new BookService(null, new BookProperties(null, " kumpri-20 "), null);
        assertThat(withTag.link(book))
                .isEqualTo("https://www.amazon.com.br/s?k=Dom+Casmurro+Machado+de+Assis&tag=kumpri-20");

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
