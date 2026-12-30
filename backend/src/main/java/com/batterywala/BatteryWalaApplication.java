package com.batterywala;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class BatteryWalaApplication {
    public static void main(String[] args) {
        SpringApplication.run(BatteryWalaApplication.class, args);
    }
}
