package com.ratiolab.config;

import java.nio.file.Path;
import java.util.List;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Settings from the "ratiolab" section of application.yml.
 *
 * @param dataDir folder that contains the original Kaggle CSV files
 * @param tickers the companies to import
 */
@ConfigurationProperties("ratiolab")
public record RatioLabProperties(Path dataDir, List<String> tickers) {
}
