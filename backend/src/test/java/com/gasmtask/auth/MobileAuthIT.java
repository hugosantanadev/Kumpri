package com.gasmtask.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.http.HttpHeaders.AUTHORIZATION;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.util.UUID;

import com.gasmtask.support.IntegrationTest;
import com.jayway.jsonpath.JsonPath;

import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MvcResult;

/** App do celular: o refresh token vai e volta no corpo (sem cookie) e roda a cada renovação. */
@TestPropertySource(properties = "app.cors.allowed-origins=http://localhost:8083")
class MobileAuthIT extends IntegrationTest {

    private static final String CLIENT = "X-Client";

    private String body(MvcResult result) throws Exception {
        return result.getResponse().getContentAsString(StandardCharsets.UTF_8);
    }

    @Test
    void appRecebeERenovaORefreshPeloCorpo() throws Exception {
        String email = "app-" + UUID.randomUUID() + "@teste.dev";
        MvcResult registered = mvc.perform(post(REGISTER).header(CLIENT, "mobile").contentType(APPLICATION_JSON)
                        .content(registerJson("Pessoa do App", email, DEFAULT_PASSWORD, "America/Sao_Paulo")))
                .andExpect(status().isCreated())
                .andExpect(header().doesNotExist("Set-Cookie"))
                .andExpect(jsonPath("$.refreshToken").isString())
                .andReturn();
        String refresh = JsonPath.read(body(registered), "$.refreshToken");

        MvcResult renewed = mvc.perform(post(REFRESH).header(CLIENT, "mobile").contentType(APPLICATION_JSON)
                        .content("{\"refreshToken\": \"%s\"}".formatted(refresh)))
                .andExpect(status().isOk())
                .andExpect(header().doesNotExist("Set-Cookie"))
                .andReturn();
        String rotated = JsonPath.read(body(renewed), "$.refreshToken");
        String access = JsonPath.read(body(renewed), "$.accessToken");
        assertThat(rotated).isNotEqualTo(refresh);
        mvc.perform(get(ME).header(AUTHORIZATION, bearer(access))).andExpect(status().isOk());

        mvc.perform(post(LOGOUT).contentType(APPLICATION_JSON).content("{\"refreshToken\": \"%s\"}".formatted(rotated)))
                .andExpect(status().isNoContent());
        mvc.perform(post(REFRESH).header(CLIENT, "mobile").contentType(APPLICATION_JSON)
                        .content("{\"refreshToken\": \"%s\"}".formatted(rotated)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void navegadorContinuaSoComCookieETemCorsDaOrigemListada() throws Exception {
        mvc.perform(post(LOGIN).contentType(APPLICATION_JSON).content(loginJson(registerUser().email(), DEFAULT_PASSWORD)))
                .andExpect(status().isOk())
                .andExpect(header().exists("Set-Cookie"))
                .andExpect(jsonPath("$.refreshToken").doesNotExist());

        mvc.perform(options(ME).header("Origin", "http://localhost:8083")
                        .header("Access-Control-Request-Method", "GET")
                        .header("Access-Control-Request-Headers", "authorization"))
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:8083"));
    }
}
