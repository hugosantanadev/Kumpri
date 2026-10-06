package com.gasmtask.books.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Onde as dicas de livro levam: a busca da loja com o título e o autor e, quando configurada, a tag de afiliado
 * (uma das fontes de receita). Sem tag, o link é uma busca comum.
 */
@ConfigurationProperties("app.books")
public record BookProperties(String storeSearchUrl, String affiliateTag) {

    public BookProperties {
        if (storeSearchUrl == null || storeSearchUrl.isBlank()) {
            storeSearchUrl = "https://www.amazon.com.br/s";
        }
        affiliateTag = affiliateTag == null || affiliateTag.isBlank() ? null : affiliateTag.strip();
    }
}
