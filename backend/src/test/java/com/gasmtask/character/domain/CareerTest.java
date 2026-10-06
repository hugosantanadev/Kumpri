package com.gasmtask.character.domain;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class CareerTest {

    @Test
    void cargoSobeComInteligenciaESalarioSoAPartirDoEstagio() {
        assertThat(Career.of(1)).isEqualTo(Career.STUDENT);
        assertThat(Career.of(2).salary()).isZero();
        assertThat(Career.of(3)).isEqualTo(Career.INTERN);
        assertThat(Career.of(6)).isEqualTo(Career.JUNIOR);
        assertThat(Career.of(7).salary()).isEqualTo(10);
        assertThat(Career.of(25)).isEqualTo(Career.SENIOR);
        assertThat(Career.SENIOR.next()).isEmpty();
        assertThat(Career.STUDENT.next()).contains(Career.INTERN);
    }
}
