package com.ratiolab;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class RatioLabApplication {

    public static void main(String[] args) {
        SpringApplication.run(RatioLabApplication.class, args);
    }
}
