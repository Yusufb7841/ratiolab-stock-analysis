package com.ratiolab.importer;

import java.io.IOException;
import java.io.Reader;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.ratiolab.config.RatioLabProperties;
import com.ratiolab.entity.Company;
import com.ratiolab.repository.CompanyRepository;

/**
 * Imports the Kaggle CSV files into the database once, when the application starts.
 * It only runs when the company table is empty, and the whole import is one transaction.
 */
@Component
public class DataImporter implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataImporter.class);

    private final RatioLabProperties properties;
    private final CompanyRepository companyRepository;

    public DataImporter(RatioLabProperties properties, CompanyRepository companyRepository) {
        this.properties = properties;
        this.companyRepository = companyRepository;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) throws IOException {
        if (companyRepository.count() > 0) {
            log.info("Data already imported, import skipped");
            return;
        }
        List<Company> companies = importCompanies();
        log.info("Imported {} companies", companies.size());
    }

    private List<Company> importCompanies() throws IOException {
        Set<String> tickers = Set.copyOf(properties.tickers());
        List<Company> companies = new ArrayList<>();
        for (CSVRecord row : readCsv("securities.csv")) {
            String ticker = row.get("Ticker symbol");
            if (tickers.contains(ticker)) {
                companies.add(new Company(ticker, row.get("Security"), row.get("GICS Sector"), row.get("GICS Sub Industry")));
            }
        }
        if (companies.size() != tickers.size()) {
            log.warn("Found {} of {} configured tickers in securities.csv", companies.size(), tickers.size());
        }
        return companyRepository.saveAll(companies);
    }

    private List<CSVRecord> readCsv(String fileName) throws IOException {
        Path file = Path.of(properties.dataDir(), fileName);
        CSVFormat format = CSVFormat.DEFAULT.builder()
                .setHeader()
                .setSkipHeaderRecord(true)
                .get();
        try (Reader reader = Files.newBufferedReader(file); CSVParser parser = format.parse(reader)) {
            return parser.getRecords();
        }
    }
}
