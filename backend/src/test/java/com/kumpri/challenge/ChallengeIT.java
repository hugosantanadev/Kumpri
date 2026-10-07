package com.kumpri.challenge;

import static com.kumpri.support.PlanningApi.PNG;
import static com.kumpri.support.PlanningApi.SAO_PAULO;
import static com.kumpri.support.PlanningApi.taskJson;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.http.HttpHeaders.AUTHORIZATION;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.List;

import com.kumpri.support.IntegrationTest;
import com.kumpri.support.PlanningApi;
import com.jayway.jsonpath.JsonPath;

import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;

/** Desafios diários: sorteio no primeiro acesso, progresso pelas tarefas e recompensa paga uma vez. */
@TestPropertySource(properties = {"app.challenges.xp-reward=10", "app.challenges.coin-reward=3"})
class ChallengeIT extends IntegrationTest {

    @Test
    void desafioDasTarefasEHabitosMarcadosPagamUmaVezSo() throws Exception {
        PlanningApi api = new PlanningApi(mvc);
        LocalDate monday = LocalDate.now(SAO_PAULO).with(TemporalAdjusters.next(DayOfWeek.MONDAY));
        clock.setTo(monday.atTime(8, 0), SAO_PAULO);
        String token = registerUser().accessToken();
        for (int i = 0; i < 4; i++) {
            api.createTask(token, taskJson("Estudo " + i, "MANDATORY", List.of("MONDAY"), "1%d:00".formatted(i), true));
        }

        // Às 8h, com quatro obrigatórias de Estudo criadas hoje, dá para: Madrugador, Registro, Dia completo e
        // Maratona. Um deles é sorteado, junto com dois hábitos que a pessoa marca ("Fiz").
        String today = api.getJson(token, "/api/v1/today");
        List<String> automatic = JsonPath.read(today, "$.challenges[?(@.manual == false)].code");
        List<String> habits = JsonPath.read(today, "$.challenges[?(@.manual == true)].code");
        assertThat(automatic).hasSize(1).isSubsetOf("EARLY_BIRD", "PHOTO", "FULL_DAY", "MARATHON");
        assertThat(habits).hasSize(2);
        assertThat(JsonPath.<List<Integer>>read(today, "$.challenges[*].progress")).containsOnly(0);

        List<String> ids = JsonPath.read(today, "$.occurrences[*].id");
        int paid = 0;
        String body = api.completeWithProof(token, ids.getFirst(), PNG, "image/png").andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        paid += JsonPath.<List<Object>>read(body, "$.completedChallenges").size();
        for (String id : ids.subList(1, ids.size())) {
            String last = api.complete(token, id).andExpect(status().isOk())
                    .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
            paid += JsonPath.<List<Object>>read(last, "$.completedChallenges").size();
        }
        assertThat(paid).isEqualTo(1);

        // Os hábitos são marcados pela pessoa e pagam uma vez
        for (String habit : habits) {
            mvc.perform(post("/api/v1/challenges/{code}/check", habit).header(AUTHORIZATION, bearer(token)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.challenge.completed").value(true))
                    .andExpect(jsonPath("$.xp.gained").value(10));
        }
        mvc.perform(post("/api/v1/challenges/{code}/check", habits.getFirst()).header(AUTHORIZATION, bearer(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.challenge").doesNotExist());
        mvc.perform(post("/api/v1/challenges/{code}/check", automatic.getFirst()).header(AUTHORIZATION, bearer(token)))
                .andExpect(status().isBadRequest());

        // XP: 4 tarefas x 5 + 10 do dia cumprido + 3 desafios x 10
        assertThat(JsonPath.<Integer>read(api.getJson(token, "/api/v1/me/rank"), "$.status.xp")).isEqualTo(60);
        // Moedas: 4 x 3 + 1 da foto + 3 desafios x 3
        assertThat(JsonPath.<Integer>read(api.getJson(token, "/api/v1/wallet"), "$.balance")).isEqualTo(22);
        String after = api.getJson(token, "/api/v1/today");
        assertThat(JsonPath.<List<Boolean>>read(after, "$.challenges[*].completed")).containsOnly(true);
    }
}
