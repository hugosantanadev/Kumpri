package com.gasmtask.books;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.http.HttpHeaders.AUTHORIZATION;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.util.List;

import com.gasmtask.support.IntegrationTest;
import com.gasmtask.support.PlanningApi;
import com.jayway.jsonpath.JsonPath;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

/** Leitura: começar da busca, marcar página, terminar (vai para a estante) e o limite de livros em andamento. */
class ReadingIT extends IntegrationTest {

    private PlanningApi api;
    private String token;

    @BeforeEach
    void setUp() throws Exception {
        api = new PlanningApi(mvc);
        token = registerUser().accessToken();
    }

    @Test
    void comecaMarcaPaginaETerminaNaEstante() throws Exception {
        String id = start("""
                {"title": "Dom Casmurro", "author": "Machado de Assis", "workKey": "/works/OL1234W",
                 "coverId": 8231856, "totalPages": 256}
                """);
        mvc.perform(patch("/api/v1/books/{id}/progress", id).header(AUTHORIZATION, bearer(token))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"currentPage\": 300}"))
                .andExpect(status().isUnprocessableContent());
        mvc.perform(patch("/api/v1/books/{id}/progress", id).header(AUTHORIZATION, bearer(token))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"currentPage\": 120}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentPage").value(120))
                .andExpect(jsonPath("$.coverUrl").value("https://covers.openlibrary.org/b/id/8231856-M.jpg"));

        mvc.perform(post("/api/v1/books/{id}/finish", id).header(AUTHORIZATION, bearer(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("FINISHED"))
                .andExpect(jsonPath("$.currentPage").value(256));
        String reading = api.getJson(token, "/api/v1/books");
        assertThat(JsonPath.<List<Object>>read(reading, "$.reading")).isEmpty();
        assertThat(JsonPath.<List<String>>read(reading, "$.shelf[*].title")).containsExactly("Dom Casmurro");

        // Livro da estante não sai nem muda de página
        mvc.perform(delete("/api/v1/books/{id}", id).header(AUTHORIZATION, bearer(token)))
                .andExpect(status().isUnprocessableContent());
    }

    @Test
    void ateTresLivrosAoMesmoTempoEOutraPessoaNaoMexe() throws Exception {
        String first = start("{\"title\": \"Livro 1\"}");
        start("{\"title\": \"Livro 2\"}");
        start("{\"title\": \"Livro 3\"}");
        mvc.perform(post("/api/v1/books").header(AUTHORIZATION, bearer(token))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"title\": \"Livro 4\"}"))
                .andExpect(status().isUnprocessableContent());

        String other = registerUser().accessToken();
        mvc.perform(post("/api/v1/books/{id}/finish", first).header(AUTHORIZATION, bearer(other)))
                .andExpect(status().isNotFound());
        mvc.perform(delete("/api/v1/books/{id}", first).header(AUTHORIZATION, bearer(token)))
                .andExpect(status().isNoContent());
        assertThat(JsonPath.<List<Object>>read(api.getJson(token, "/api/v1/books"), "$.reading")).hasSize(2);
    }

    private String start(String json) throws Exception {
        String body = mvc.perform(post("/api/v1/books").header(AUTHORIZATION, bearer(token))
                        .contentType(MediaType.APPLICATION_JSON).content(json))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        return JsonPath.read(body, "$.id");
    }
}
