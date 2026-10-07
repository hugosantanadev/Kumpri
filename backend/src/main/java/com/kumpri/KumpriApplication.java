package com.kumpri;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class KumpriApplication {

    public static void main(String[] args) {
        SpringApplication.run(KumpriApplication.class, args);
    }
}
