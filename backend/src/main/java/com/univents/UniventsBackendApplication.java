package com.univents;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class UniventsBackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(UniventsBackendApplication.class, args);
    }
}

