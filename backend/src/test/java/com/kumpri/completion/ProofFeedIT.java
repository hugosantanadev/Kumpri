package com.kumpri.completion;

import static com.kumpri.support.PlanningApi.PNG;
import static com.kumpri.support.PlanningApi.SAO_PAULO;
import static com.kumpri.support.PlanningApi.taskJson;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.List;

import com.kumpri.support.IntegrationTest;
import com.kumpri.support.PlanningApi;
import com.jayway.jsonpath.JsonPath;

import org.junit.jupiter.api.Test;

/** Feed de evolução: as fotos de prova da pessoa, das mais novas às mais antigas, e só as dela. */
class ProofFeedIT extends IntegrationTest {

    @Test
    void feedMostraAsFotosDaPessoaDasMaisNovasParaAsMaisAntigas() throws Exception {
        PlanningApi api = new PlanningApi(mvc);
        LocalDate monday = LocalDate.now(SAO_PAULO).with(TemporalAdjusters.next(DayOfWeek.MONDAY));
        clock.setTo(monday.atTime(9, 0), SAO_PAULO);
        String token = registerUser().accessToken();
        api.createTask(token, taskJson("Academia", "MANDATORY", List.of("MONDAY", "TUESDAY"), null, true));
        api.createTask(token, taskJson("Estudar", "MANDATORY", List.of("MONDAY"), null, true));

        List<String> ids = JsonPath.read(api.getJson(token, "/api/v1/today"), "$.occurrences[*].id");
        api.completeWithProof(token, ids.get(0), PNG, "image/png").andExpect(status().isOk());
        api.complete(token, ids.get(1)).andExpect(status().isOk());   // sem foto: fora do feed
        clock.setTo(monday.plusDays(1).atTime(9, 0), SAO_PAULO);
        String tuesday = JsonPath.<List<String>>read(api.getJson(token, "/api/v1/today"), "$.occurrences[*].id").getFirst();
        api.completeWithProof(token, tuesday, PNG, "image/png").andExpect(status().isOk());

        String feed = api.getJson(token, "/api/v1/occurrences/proofs");
        assertThat(JsonPath.<List<String>>read(feed, "$.content[*].date"))
                .containsExactly(monday.plusDays(1).toString(), monday.toString());
        assertThat(JsonPath.<Integer>read(feed, "$.totalElements")).isEqualTo(2);

        String other = registerUser().accessToken();
        assertThat(JsonPath.<List<Object>>read(api.getJson(other, "/api/v1/occurrences/proofs"), "$.content")).isEmpty();
    }
}
