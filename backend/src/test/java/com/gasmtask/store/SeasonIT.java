package com.gasmtask.store;

import static com.gasmtask.support.PlanningApi.SAO_PAULO;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.http.HttpHeaders.AUTHORIZATION;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import com.gasmtask.support.IntegrationTest;
import com.gasmtask.support.PlanningApi;
import com.jayway.jsonpath.JsonPath;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;

/** Itens de época: só aparecem e só se compram dentro da janela da época. */
class SeasonIT extends IntegrationTest {

    @Autowired
    private JdbcTemplate jdbc;

    @Test
    void halloweenApareceNaEpocaENatalNaoSeCompraForaDela() throws Exception {
        LocalDate today = LocalDate.now(SAO_PAULO);
        LocalDate halloween = LocalDate.of(today.getYear(), 10, 20);
        if (!halloween.isAfter(today)) {
            halloween = halloween.plusYears(1);
        }
        clock.setTo(halloween.atTime(10, 0), SAO_PAULO);
        String token = registerUser().accessToken();
        PlanningApi api = new PlanningApi(mvc);

        List<String> catalog = JsonPath.read(api.getJson(token, "/api/v1/store/items"), "$[*].code");
        assertThat(catalog).contains("pumpkin_lantern").doesNotContain("xmas_tree", "pet_cat");

        UUID tree = jdbc.queryForObject("SELECT id FROM store_items WHERE code = 'xmas_tree'", UUID.class);
        mvc.perform(post("/api/v1/store/items/{id}/purchase", tree).header(AUTHORIZATION, bearer(token)))
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("SEASON_OVER"));
    }
}
