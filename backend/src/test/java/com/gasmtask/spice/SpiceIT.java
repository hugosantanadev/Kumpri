package com.gasmtask.spice;

import static com.gasmtask.support.PlanningApi.SAO_PAULO;
import static com.gasmtask.support.PlanningApi.taskJson;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.http.HttpHeaders.AUTHORIZATION;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.List;

import com.gasmtask.spice.domain.TrendingCategory;
import com.gasmtask.support.IntegrationTest;
import com.gasmtask.support.PlanningApi;
import com.gasmtask.task.domain.TaskCategory;
import com.jayway.jsonpath.JsonPath;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;

/** Temperos: o café que aparece na conclusão no horário e rende uma moeda na próxima, e a categoria em alta. */
@TestPropertySource(properties = "app.spices.trending-bonus=2")
class SpiceIT extends IntegrationTest {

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
        api.createTask(token, taskJson("Estudar", "MANDATORY", ALL_DAYS, "10:00", false));
        api.createTask(token, taskJson("Revisar", "MANDATORY", ALL_DAYS, null, false));
    }

    @Test
    void cafeDoHorarioRendeUmaMoedaNaProximaTarefa() throws Exception {
        LocalDate tuesday = monday.plusDays(1);
        clock.setTo(tuesday.atTime(10, 5), SAO_PAULO);
        String today = api.getJson(token, "/api/v1/today");
        assertThat((Boolean) JsonPath.read(today, "$.spices.coffeeReady")).isFalse();
        int trending = TrendingCategory.of(tuesday) == TaskCategory.STUDY ? 2 : 0;
        assertThat(JsonPath.<String>read(today, "$.spices.trending")).isEqualTo(TrendingCategory.of(tuesday).name());

        api.complete(token, idOf(today, "Estudar"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.onTime").value(true))
                .andExpect(jsonPath("$.reward.trendingBonus").value(trending))
                .andExpect(jsonPath("$.reward.coffeeBonus").value(0));
        assertThat((Boolean) JsonPath.read(api.getJson(token, "/api/v1/today"), "$.spices.coffeeReady")).isTrue();

        mvc.perform(post("/api/v1/coffee/drink").header(AUTHORIZATION, bearer(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.coffeeActive").value(true));
        api.complete(token, idOf(today, "Revisar"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.reward.coffeeBonus").value(1));

        // A segunda conclusão não foi no horário: não há café novo para tomar
        mvc.perform(post("/api/v1/coffee/drink").header(AUTHORIZATION, bearer(token)))
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("NO_COFFEE"));
    }

    private static String idOf(String today, String title) {
        return JsonPath.<List<String>>read(today, "$.occurrences[?(@.title == '%s')].id".formatted(title)).getFirst();
    }
}
