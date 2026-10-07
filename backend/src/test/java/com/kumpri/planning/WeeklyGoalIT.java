package com.kumpri.planning;

import static com.kumpri.support.PlanningApi.SAO_PAULO;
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

import com.kumpri.support.IntegrationTest;
import com.kumpri.support.PlanningApi;
import com.jayway.jsonpath.JsonPath;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

/**
 * Metas da semana: "Java 3x" sem dias fixos, "Fazer hoje", opções na conclusão, o que passa da meta vira extra
 * e a cobrança no fim da semana (bônus ou perda de XP), sem quebrar a sequência no dia em que não foi feita.
 */
class WeeklyGoalIT extends IntegrationTest {

    private static final String GOAL = """
            {"name": "Java", "category": "STUDY", "kind": "MANDATORY", "weeklyTarget": 3,
             "options": ["Livro", "Curso"]}
            """;

    private PlanningApi api;
    private LocalDate monday;
    private String token;

    @BeforeEach
    void setUp() throws Exception {
        api = new PlanningApi(mvc);
        monday = LocalDate.now(SAO_PAULO).with(TemporalAdjusters.next(DayOfWeek.MONDAY));
        clock.setTo(monday.atTime(9, 0), SAO_PAULO);
        token = registerUser().accessToken();
    }

    @Test
    void metaBatidaDaBonusEOQuePassaDaMetaViraExtra() throws Exception {
        String taskId = api.createTask(token, GOAL);
        String mission = api.getJson(token, "/api/v1/tasks/" + taskId);
        assertThat(JsonPath.<Integer>read(mission, "$.weeklyTarget")).isEqualTo(3);
        assertThat(JsonPath.<List<Object>>read(mission, "$.schedule")).isEmpty();
        assertThat(JsonPath.<List<String>>read(mission, "$.options[*].name")).containsExactly("Livro", "Curso");
        String course = JsonPath.<List<String>>read(mission, "$.options[?(@.name == 'Curso')].id").getFirst();

        String today = api.getJson(token, "/api/v1/today");
        assertThat(JsonPath.<Integer>read(today, "$.weeklyGoals[0].target")).isEqualTo(3);
        assertThat(JsonPath.<Integer>read(today, "$.weeklyGoals[0].done")).isZero();
        assertThat((Object) JsonPath.read(today, "$.weeklyGoals[0].todayOccurrenceId")).isNull();

        // Segunda: faz hoje com a opção "Curso"; a meta não conta para o dia cumprido
        String first = doToday(taskId);
        mvc.perform(post("/api/v1/tasks/{id}/today", taskId).header(AUTHORIZATION, bearer(token)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("OCCURRENCE_ALREADY_ON_DATE"));
        today = api.getJson(token, "/api/v1/today");
        assertThat((Boolean) JsonPath.read(today, "$.occurrences[0].goal")).isTrue();
        assertThat(JsonPath.<List<String>>read(today, "$.occurrences[0].options[*].name")).hasSize(2);
        assertThat(JsonPath.<Integer>read(today, "$.progress.mandatoryPlanned")).isZero();
        mvc.perform(post("/api/v1/occurrences/{id}/complete", first).param("optionId", course)
                        .header(AUTHORIZATION, bearer(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.occurrence.optionName").value("Curso"))
                .andExpect(jsonPath("$.reward.points").value(5));

        // Terça e quarta batem a meta; quinta passa da meta e vale como extra
        for (int day = 1; day <= 3; day++) {
            clock.setTo(monday.plusDays(day).atTime(9, 0), SAO_PAULO);
            String id = doToday(taskId);
            api.complete(token, id)
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.reward.points").value(day <= 2 ? 5 : 1))
                    .andExpect(jsonPath("$.occurrence.kind").value(day <= 2 ? "MANDATORY" : "EXTRA"));
        }
        today = api.getJson(token, "/api/v1/today");
        assertThat(JsonPath.<Integer>read(today, "$.weeklyGoals[0].done")).isEqualTo(4);

        // Na semana seguinte, a meta batida rende o bônus uma vez
        clock.setTo(monday.plusWeeks(1).atTime(8, 0), SAO_PAULO);
        api.getJson(token, "/api/v1/today");
        api.getJson(token, "/api/v1/today");
        String rank = api.getJson(token, "/api/v1/me/rank");
        assertThat(JsonPath.<List<Integer>>read(rank, "$.recent[?(@.reason == 'WEEKLY_GOAL')].amount"))
                .containsExactly(10);
        assertThat(JsonPath.<List<String>>read(rank, "$.recent[?(@.reason == 'WEEKLY_GOAL')].title"))
                .containsExactly("Java 4/3");
        String coins = api.getJson(token, "/api/v1/wallet/transactions");
        assertThat(JsonPath.<List<Integer>>read(coins, "$.content[?(@.reason == 'WEEKLY_GOAL')].amount"))
                .containsExactly(5);

        String evolution = api.getJson(token, "/api/v1/stats/missions/" + taskId);
        assertThat(JsonPath.<List<String>>read(evolution, "$.byOption[*].name")).containsExactly("Curso");
    }

    @Test
    void metaAbaixoCustaXpMasNaoQuebraOsDias() throws Exception {
        String taskId = api.createTask(token, GOAL);
        api.complete(token, doToday(taskId)).andExpect(status().isOk());

        // Terça: põe no dia e não faz. Na virada ela só sai do dia, sem custar XP nem falhar o dia
        clock.setTo(monday.plusDays(1).atTime(9, 0), SAO_PAULO);
        doToday(taskId);
        clock.setTo(monday.plusDays(2).atTime(9, 0), SAO_PAULO);
        String today = api.getJson(token, "/api/v1/today");
        assertThat(JsonPath.<Integer>read(today, "$.weeklyGoals[0].done")).isEqualTo(1);
        assertThat(JsonPath.<Integer>read(today, "$.weeklyGoals[0].planned")).isZero();
        String rank = api.getJson(token, "/api/v1/me/rank");
        assertThat(JsonPath.<List<Object>>read(rank, "$.recent[?(@.reason == 'TASK_MISSED')]")).isEmpty();

        // Fim da semana com 1 de 3: perde o XP de duas obrigatórias perdidas (até o XP que tinha)
        clock.setTo(monday.plusWeeks(1).atTime(8, 0), SAO_PAULO);
        api.getJson(token, "/api/v1/today");
        rank = api.getJson(token, "/api/v1/me/rank");
        assertThat(JsonPath.<List<Integer>>read(rank, "$.recent[?(@.reason == 'WEEKLY_GOAL')].amount"))
                .singleElement().satisfies(amount -> assertThat(amount).isNegative());
        String summary = api.getJson(token, "/api/v1/weeks/%s/summary".formatted(monday));
        assertThat(JsonPath.<List<String>>read(summary, "$.days[*].status")).doesNotContain("FAILED");
    }

    @Test
    void metaDaSemanaNaoTemDiasFixosEMissaoDeDiasFixosPrecisaDeUmDia() throws Exception {
        mvc.perform(post("/api/v1/tasks").header(AUTHORIZATION, bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Java", "category": "STUDY", "kind": "MANDATORY", "weeklyTarget": 3,
                                 "schedule": [{"dayOfWeek": "MONDAY"}]}
                                """))
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("INVALID_SCHEDULE"));
        mvc.perform(post("/api/v1/tasks").header(AUTHORIZATION, bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Java", "category": "STUDY", "kind": "MANDATORY"}
                                """))
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("INVALID_SCHEDULE"));
    }

    @Test
    void sortearASemanaPoeAsVezesQueFaltamEmDiasDiferentes() throws Exception {
        String taskId = api.createTask(token, GOAL);
        api.complete(token, doToday(taskId)).andExpect(status().isOk());

        String body = mvc.perform(post("/api/v1/weeks/current/goals/shuffle").header(AUTHORIZATION, bearer(token)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        List<String> dates = JsonPath.read(body, "$[*].date");
        // Meta de 3, uma já feita hoje: as duas que faltam vão para dias diferentes, depois de hoje
        assertThat(dates).hasSize(2).doesNotHaveDuplicates().doesNotContain(monday.toString());
        assertThat(JsonPath.<List<Boolean>>read(body, "$[*].goal")).containsOnly(true);

        // De novo: nada falta, nada muda
        mvc.perform(post("/api/v1/weeks/current/goals/shuffle").header(AUTHORIZATION, bearer(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isEmpty());
        assertThat(JsonPath.<Integer>read(api.getJson(token, "/api/v1/today"), "$.weeklyGoals[0].planned")).isEqualTo(2);
    }

    private String doToday(String taskId) throws Exception {
        String body = mvc.perform(post("/api/v1/tasks/{id}/today", taskId).header(AUTHORIZATION, bearer(token)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.goal").value(true))
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        return JsonPath.read(body, "$.id");
    }
}
