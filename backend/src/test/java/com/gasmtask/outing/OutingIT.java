package com.gasmtask.outing;

import static com.gasmtask.support.PlanningApi.SAO_PAULO;
import static com.gasmtask.support.PlanningApi.taskJson;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.http.HttpHeaders.AUTHORIZATION;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.List;

import com.gasmtask.support.IntegrationTest;
import com.gasmtask.support.PlanningApi;
import com.jayway.jsonpath.JsonPath;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

/** Saída da noite: o dia cumprido vira uma saída com presente, pego uma vez na manhã seguinte. */
class OutingIT extends IntegrationTest {

    private static final List<String> ALL_DAYS =
            List.of("MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY");

    private PlanningApi api;
    private LocalDate monday;
    private String token;

    @BeforeEach
    void setUp() throws Exception {
        api = new PlanningApi(mvc);
        monday = LocalDate.now(SAO_PAULO).with(TemporalAdjusters.next(DayOfWeek.MONDAY));
        clock.setTo(monday.atTime(9, 0), SAO_PAULO);
        token = registerUser().accessToken();
        api.createTask(token, taskJson("Estudar", "MANDATORY", ALL_DAYS, null, true));
    }

    @Test
    void diaCumpridoViraSaidaComPresenteQueSePegaUmaVez() throws Exception {
        String id = JsonPath.read(api.getJson(token, "/api/v1/today"), "$.occurrences[0].id");
        api.complete(token, id).andExpect(status().isOk());

        clock.setTo(monday.plusDays(1).atTime(8, 0), SAO_PAULO);
        String today = api.getJson(token, "/api/v1/today");
        assertThat(JsonPath.<String>read(today, "$.pendingOuting.destination")).isEqualTo("LIBRARY");
        assertThat(JsonPath.<String>read(today, "$.pendingOuting.date")).isEqualTo(monday.toString());
        int coins = JsonPath.read(today, "$.pendingOuting.coins");
        assertThat(coins).isBetween(3, 8);
        String outingId = JsonPath.read(today, "$.pendingOuting.id");
        int before = JsonPath.read(today, "$.walletBalance");

        String collected = mvc.perform(post("/api/v1/outings/{id}/collect", outingId)
                        .header(AUTHORIZATION, bearer(token)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        assertThat(JsonPath.<Integer>read(collected, "$.walletBalance")).isEqualTo(before + coins);

        mvc.perform(post("/api/v1/outings/{id}/collect", outingId).header(AUTHORIZATION, bearer(token)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("OUTING_ALREADY_COLLECTED"));
        assertThat((Object) JsonPath.read(api.getJson(token, "/api/v1/today"), "$.pendingOuting")).isNull();
        assertThat(api.getJson(token, "/api/v1/character")).contains("\"career\":{\"code\":\"STUDENT\"");
    }

    @Test
    void diaSemCumprirNaoTemSaidaEOutraPessoaNaoPegaOPresente() throws Exception {
        clock.setTo(monday.plusDays(1).atTime(8, 0), SAO_PAULO);
        assertThat((Object) JsonPath.read(api.getJson(token, "/api/v1/today"), "$.pendingOuting")).isNull();
    }
}
