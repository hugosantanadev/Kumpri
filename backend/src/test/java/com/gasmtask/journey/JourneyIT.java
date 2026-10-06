package com.gasmtask.journey;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.http.HttpHeaders.AUTHORIZATION;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.util.List;

import com.gasmtask.support.IntegrationTest;
import com.gasmtask.support.PlanningApi;
import com.jayway.jsonpath.JsonPath;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

/** Trilhas prontas: criam as missões de uma vez, sem duplicar, e a de leitura dá uma dica de boas-vindas. */
class JourneyIT extends IntegrationTest {

    private PlanningApi api;
    private String token;

    @BeforeEach
    void setUp() throws Exception {
        api = new PlanningApi(mvc);
        token = registerUser().accessToken();
    }

    @Test
    void trilhaCriaAsMissoesUmaVezEALeituraDaDica() throws Exception {
        assertThat(JsonPath.<List<String>>read(api.getJson(token, "/api/v1/journeys"), "$[*].code"))
                .contains("STRONG", "EXAM", "READ12", "SLEEP", "PEACE");

        String strong = start("STRONG");
        assertThat(JsonPath.<List<String>>read(strong, "$.created[*].name"))
                .containsExactly("Treino", "Dormir antes da meia-noite", "Alongamento");
        assertThat(JsonPath.<List<Integer>>read(strong, "$.created[?(@.name == 'Treino')].weeklyTarget"))
                .containsExactly(4);

        // De novo: nada se repete
        String again = start("STRONG");
        assertThat(JsonPath.<List<Object>>read(again, "$.created")).isEmpty();
        assertThat(JsonPath.<List<String>>read(again, "$.skipped")).hasSize(3);

        String reading = start("READ12");
        assertThat(JsonPath.<String>read(reading, "$.bookTip.reason")).isEqualTo("WELCOME");
        assertThat(JsonPath.<List<String>>read(api.getJson(token, "/api/v1/books/tips"), "$[*].category"))
                .containsExactly("READING");
    }

    @Test
    void trilhaInexistenteDa404() throws Exception {
        mvc.perform(post("/api/v1/journeys/{code}/start", "NOPE").header(AUTHORIZATION, bearer(token)))
                .andExpect(status().isNotFound());
    }

    private String start(String code) throws Exception {
        return mvc.perform(post("/api/v1/journeys/{code}/start", code).header(AUTHORIZATION, bearer(token)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
    }
}
