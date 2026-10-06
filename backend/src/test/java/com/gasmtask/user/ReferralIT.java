package com.gasmtask.user;

import static com.gasmtask.support.PlanningApi.SAO_PAULO;
import static com.gasmtask.support.PlanningApi.taskJson;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.List;
import java.util.UUID;

import com.gasmtask.support.IntegrationTest;
import com.gasmtask.support.PlanningApi;
import com.jayway.jsonpath.JsonPath;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MvcResult;

/** Pet por indicação: o amigo que entra com o código e cumpre o primeiro dia dá um gato a quem convidou. */
class ReferralIT extends IntegrationTest {

    private PlanningApi api;
    private LocalDate monday;

    @BeforeEach
    void setUp() {
        api = new PlanningApi(mvc);
        monday = LocalDate.now(SAO_PAULO).with(TemporalAdjusters.next(DayOfWeek.MONDAY));
        clock.setTo(monday.atTime(9, 0), SAO_PAULO);
    }

    @Test
    void amigoQueCumpreOPrimeiroDiaDaUmGatoUmaVez() throws Exception {
        String host = registerUser().accessToken();
        String code = JsonPath.read(api.getJson(host, "/api/v1/me"), "$.referralCode");
        assertThat(code).hasSize(8);

        String friend = register(code.toLowerCase());
        api.createTask(friend, taskJson("Estudar", "MANDATORY", List.of("MONDAY", "TUESDAY", "WEDNESDAY"), null, true));
        String id = JsonPath.read(api.getJson(friend, "/api/v1/today"), "$.occurrences[0].id");
        api.complete(friend, id).andExpect(status().isOk());

        // Na virada do dia do amigo, o gato chega para quem convidou
        clock.setTo(monday.plusDays(1).atTime(8, 0), SAO_PAULO);
        api.getJson(friend, "/api/v1/today");
        String referrals = api.getJson(host, "/api/v1/me/referrals");
        assertThat(JsonPath.<Integer>read(referrals, "$.invited")).isEqualTo(1);
        assertThat(JsonPath.<Integer>read(referrals, "$.fulfilled")).isEqualTo(1);
        assertThat(JsonPath.<List<String>>read(referrals, "$.pets[*].code")).containsExactly("pet_cat");

        // O segundo dia cumprido do mesmo amigo não dá outro pet
        id = JsonPath.read(api.getJson(friend, "/api/v1/today"), "$.occurrences[0].id");
        api.complete(friend, id).andExpect(status().isOk());
        clock.setTo(monday.plusDays(2).atTime(8, 0), SAO_PAULO);
        api.getJson(friend, "/api/v1/today");
        assertThat(JsonPath.<List<String>>read(api.getJson(host, "/api/v1/me/referrals"), "$.pets[*].code"))
                .containsExactly("pet_cat");
    }

    @Test
    void codigoInexistenteRecusaOCadastro() throws Exception {
        mvc.perform(post("/api/v1/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content(registerWithCode("ZZZZZZZZ")))
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("REFERRAL_NOT_FOUND"));
    }

    private String register(String code) throws Exception {
        MvcResult result = mvc.perform(post("/api/v1/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content(registerWithCode(code)))
                .andExpect(status().isCreated())
                .andReturn();
        return accessTokenOf(result);
    }

    private static String registerWithCode(String code) {
        return """
                {"displayName": "Amiga", "email": "amiga-%s@gasmtask.test", "password": "%s",
                 "timeZone": "America/Sao_Paulo", "referralCode": "%s"}
                """.formatted(UUID.randomUUID(), DEFAULT_PASSWORD, code);
    }
}
