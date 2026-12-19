package com.ratiolab.importer;

import java.io.IOException;
import java.io.Reader;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.NavigableMap;
import java.util.Set;
import java.util.TreeMap;
import java.util.function.Consumer;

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
import com.ratiolab.entity.FinancialYear;
import com.ratiolab.repository.CompanyRepository;
import com.ratiolab.repository.FinancialYearRepository;

/**
 * Imports the Kaggle CSV files into the database once, when the application starts.
 * It only runs when the company table is empty, and the whole import is one transaction.
 */
@Component
public class DataImporter implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataImporter.class);

    private final RatioLabProperties properties;
    private final CompanyRepository companyRepository;
    private final FinancialYearRepository financialYearRepository;

    public DataImporter(RatioLabProperties properties, CompanyRepository companyRepository,
            FinancialYearRepository financialYearRepository) {
        this.properties = properties;
        this.companyRepository = companyRepository;
        this.financialYearRepository = financialYearRepository;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) throws IOException {
        if (companyRepository.count() > 0) {
            log.info("Data already imported, import skipped");
            return;
        }
        Map<String, Company> companies = importCompanies();
        log.info("Imported {} companies", companies.size());
        List<FinancialYear> financialYears = importFinancialYears(companies);
        log.info("Imported {} fiscal years", financialYears.size());
    }

    // ---------- companies (securities.csv) ----------

    private Map<String, Company> importCompanies() throws IOException {
        Set<String> tickers = Set.copyOf(properties.tickers());
        List<Company> companies = new ArrayList<>();
        forEachRow("securities.csv", row -> {
            String ticker = row.get("Ticker symbol");
            if (tickers.contains(ticker)) {
                companies.add(new Company(ticker, row.get("Security"), row.get("GICS Sector"), row.get("GICS Sub Industry")));
            }
        });
        if (companies.size() != tickers.size()) {
            log.warn("Found {} of {} configured tickers in securities.csv", companies.size(), tickers.size());
        }
        Map<String, Company> byTicker = new HashMap<>();
        for (Company company : companyRepository.saveAll(companies)) {
            byTicker.put(company.getTicker(), company);
        }
        return byTicker;
    }

    // ---------- fiscal years (fundamentals.csv + valuation price from prices.csv) ----------

    private List<FinancialYear> importFinancialYears(Map<String, Company> companies) throws IOException {
        Map<String, NavigableMap<LocalDate, Double>> unadjustedCloses = readCloses("prices.csv", companies.keySet());

        Map<String, List<CSVRecord>> rowsByTicker = new HashMap<>();
        forEachRow("fundamentals.csv", row -> {
            String ticker = row.get("Ticker Symbol");
            if (companies.containsKey(ticker)) {
                rowsByTicker.computeIfAbsent(ticker, key -> new ArrayList<>()).add(row);
            }
        });

        List<FinancialYear> financialYears = new ArrayList<>();
        for (Map.Entry<String, List<CSVRecord>> entry : rowsByTicker.entrySet()) {
            Company company = companies.get(entry.getKey());
            List<CSVRecord> rows = entry.getValue();
            rows.sort(Comparator.comparing(row -> row.get("Period Ending")));
            Long previousRevenue = null;
            for (CSVRecord row : rows) {
                FinancialYear financialYear = toFinancialYear(row, company, unadjustedCloses.get(company.getTicker()), previousRevenue);
                financialYears.add(financialYear);
                previousRevenue = financialYear.getRevenue();
            }
        }
        return financialYearRepository.saveAll(financialYears);
    }

    private FinancialYear toFinancialYear(CSVRecord row, Company company, NavigableMap<LocalDate, Double> closes,
            Long previousRevenue) {
        LocalDate periodEnd = parseDate(row.get("Period Ending"));
        // the fiscal year is the calendar year in which the period ends
        FinancialYear year = new FinancialYear(company, periodEnd.getYear(), periodEnd);

        year.setRevenue(parseLong(row.get("Total Revenue")));
        year.setNetIncome(parseLong(row.get("Net Income")));
        year.setTotalAssets(parseLong(row.get("Total Assets")));
        year.setTotalLiabilities(parseLong(row.get("Total Liabilities")));
        year.setTotalEquity(parseLong(row.get("Total Equity")));
        year.setOperatingCashFlow(parseLong(row.get("Net Cash Flow-Operating")));

        year.setCurrentAssets(parseLong(row.get("Total Current Assets")));
        year.setCurrentLiabilities(parseLong(row.get("Total Current Liabilities")));
        year.setLongTermDebt(parseLong(row.get("Long-Term Debt")));
        year.setShortTermDebt(parseLong(row.get("Short-Term Debt / Current Portion of Long-Term Debt")));
        year.setCapitalExpenditures(parseLong(row.get("Capital Expenditures")));
        year.setEps(parseDouble(row.get("Earnings Per Share")));
        year.setEstimatedShares(parseDouble(row.get("Estimated Shares Outstanding")));

        Map.Entry<LocalDate, Double> valuation = closes == null ? null : MetricCalculator.valuationPrice(closes, periodEnd);
        if (valuation != null) {
            year.setValuationDate(valuation.getKey());
            year.setValuationPrice(valuation.getValue());
        }

        year.setNetMargin(MetricCalculator.netMargin(year.getNetIncome(), year.getRevenue()));
        year.setRoe(MetricCalculator.roe(year.getNetIncome(), year.getTotalEquity()));
        year.setCurrentRatio(MetricCalculator.currentRatio(year.getCurrentAssets(), year.getCurrentLiabilities()));
        year.setDebtToEquity(MetricCalculator.debtToEquity(year.getLongTermDebt(), year.getShortTermDebt(), year.getTotalEquity()));
        year.setPeRatio(MetricCalculator.peRatio(year.getValuationPrice(), year.getEps()));
        year.setEstimatedMarketCap(MetricCalculator.marketCap(year.getEstimatedShares(), year.getValuationPrice()));
        year.setFreeCashFlow(MetricCalculator.freeCashFlow(year.getOperatingCashFlow(), year.getCapitalExpenditures()));
        year.setRevenueGrowth(MetricCalculator.revenueGrowth(year.getRevenue(), previousRevenue));
        return year;
    }

    // ---------- prices ----------

    /** Closing prices per ticker and date, only for the given tickers. */
    private Map<String, NavigableMap<LocalDate, Double>> readCloses(String fileName, Set<String> tickers) throws IOException {
        Map<String, NavigableMap<LocalDate, Double>> closes = new HashMap<>();
        forEachRow(fileName, row -> {
            String ticker = row.get("symbol");
            if (tickers.contains(ticker)) {
                closes.computeIfAbsent(ticker, key -> new TreeMap<>()).put(parseDate(row.get("date")), parseDouble(row.get("close")));
            }
        });
        return closes;
    }

    // ---------- CSV reading and parsing ----------

    /** Reads a CSV file row by row, so even the large price files are never loaded at once. */
    private void forEachRow(String fileName, Consumer<CSVRecord> action) throws IOException {
        Path file = Path.of(properties.dataDir(), fileName);
        CSVFormat format = CSVFormat.DEFAULT.builder()
                .setHeader()
                .setSkipHeaderRecord(true)
                .setAllowMissingColumnNames(true) // fundamentals.csv starts with an unnamed index column
                .get();
        try (Reader reader = Files.newBufferedReader(file); CSVParser parser = format.parse(reader)) {
            for (CSVRecord row : parser) {
                action.accept(row);
            }
        }
    }

    /** Money values are written as "60671000000.0" or "1.40089e+11"; both are whole numbers. */
    static Long parseLong(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return new BigDecimal(value).longValueExact();
    }

    static Double parseDouble(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return Double.valueOf(value);
    }

    /** Uses only the first 10 characters, because some dates in prices.csv have a time suffix. */
    static LocalDate parseDate(String value) {
        return LocalDate.parse(value.substring(0, 10));
    }
}
