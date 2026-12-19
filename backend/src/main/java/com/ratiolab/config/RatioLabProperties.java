package com.ratiolab.config;

import java.util.List;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Settings from the "ratiolab" section of application.yml.
 *
 * @param dataDir folder that contains the original Kaggle CSV files, relative to the backend folder
 * @param tickers the companies to import
 */
@ConfigurationProperties("ratiolab")
public record RatioLabProperties(String dataDir, List<String> tickers) {
}
