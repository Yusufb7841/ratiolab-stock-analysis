package com.ratiolab.importer;

import java.io.IOException;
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
import com.ratiolab.entity.StockPrice;
import com.ratiolab.repository.CompanyRepository;
import com.ratiolab.repository.FinancialYearRepository;
import com.ratiolab.repository.StockPriceRepository;

/**
 * Imports the dataset into the database once, when the application starts:
 * what is imported, in which order, and which column goes into which field.
 * Reading the CSV text is done by {@link CsvReader}, the financial rules are in {@link MetricCalculator}.
 * It only runs when the company table is empty, and the whole import is one transaction.
 */
@Component
public class DataImporter implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataImporter.class);

    private final RatioLabProperties properties;
    private final CompanyRepository companyRepository;
    private final FinancialYearRepository financialYearRepository;
    private final StockPriceRepository stockPriceRepository;

    public DataImporter(RatioLabProperties properties, CompanyRepository companyRepository,
            FinancialYearRepository financialYearRepository, StockPriceRepository stockPriceRepository) {
        this.properties = properties;
        this.companyRepository = companyRepository;
        this.financialYearRepository = financialYearRepository;
        this.stockPriceRepository = stockPriceRepository;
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
        List<StockPrice> prices = importPrices(companies);
        log.info("Imported {} prices", prices.size());
    }

    // ---------- companies (securities.csv) ----------

    private Map<String, Company> importCompanies() throws IOException {
        Set<String> tickers = Set.copyOf(properties.tickers());
        List<Company> companies = new ArrayList<>();
        CsvReader.forEachRow(dataFile("securities.csv"), row -> {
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
        CsvReader.forEachRow(dataFile("fundamentals.csv"), row -> {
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
        LocalDate periodEnd = CsvReader.parseDate(row.get("Period Ending"));
        // the fiscal year is the calendar year in which the period ends
        FinancialYear year = new FinancialYear(company, periodEnd.getYear(), periodEnd);

        year.setRevenue(CsvReader.parseLong(row.get("Total Revenue")));
        year.setNetIncome(CsvReader.parseLong(row.get("Net Income")));
        year.setTotalAssets(CsvReader.parseLong(row.get("Total Assets")));
        year.setTotalLiabilities(CsvReader.parseLong(row.get("Total Liabilities")));
        year.setTotalEquity(CsvReader.parseLong(row.get("Total Equity")));
        year.setOperatingCashFlow(CsvReader.parseLong(row.get("Net Cash Flow-Operating")));

        year.setGrossProfit(CsvReader.parseLong(row.get("Gross Profit")));
        year.setCurrentAssets(CsvReader.parseLong(row.get("Total Current Assets")));
        year.setCurrentLiabilities(CsvReader.parseLong(row.get("Total Current Liabilities")));
        year.setLongTermDebt(CsvReader.parseLong(row.get("Long-Term Debt")));
        year.setShortTermDebt(CsvReader.parseLong(row.get("Short-Term Debt / Current Portion of Long-Term Debt")));
        year.setCapitalExpenditures(CsvReader.parseLong(row.get("Capital Expenditures")));
        year.setEps(CsvReader.parseDouble(row.get("Earnings Per Share")));
        year.setEstimatedShares(CsvReader.parseDouble(row.get("Estimated Shares Outstanding")));

        Map.Entry<LocalDate, Double> valuation = closes == null ? null : MetricCalculator.valuationPrice(closes, periodEnd);
        if (valuation != null) {
            year.setValuationDate(valuation.getKey());
            year.setValuationPrice(valuation.getValue());
        }

        year.setNetMargin(MetricCalculator.netMargin(year.getNetIncome(), year.getRevenue()));
        year.setGrossMargin(MetricCalculator.grossMargin(year.getGrossProfit(), year.getRevenue()));
        year.setRoe(MetricCalculator.roe(year.getNetIncome(), year.getTotalEquity()));
        year.setCurrentRatio(MetricCalculator.currentRatio(year.getCurrentAssets(), year.getCurrentLiabilities()));
        year.setDebtToEquity(MetricCalculator.debtToEquity(year.getLongTermDebt(), year.getShortTermDebt(), year.getTotalEquity()));
        year.setPeRatio(MetricCalculator.peRatio(year.getValuationPrice(), year.getEps()));
        year.setEstimatedMarketCap(MetricCalculator.marketCap(year.getEstimatedShares(), year.getValuationPrice()));
        year.setFreeCashFlow(MetricCalculator.freeCashFlow(year.getOperatingCashFlow(), year.getCapitalExpenditures()));
        year.setRevenueGrowth(MetricCalculator.revenueGrowth(year.getRevenue(), previousRevenue));
        return year;
    }

    // ---------- daily prices for the charts (prices-split-adjusted.csv) ----------

    private List<StockPrice> importPrices(Map<String, Company> companies) throws IOException {
        Map<String, NavigableMap<LocalDate, Double>> adjustedCloses = readCloses("prices-split-adjusted.csv", companies.keySet());
        List<StockPrice> prices = new ArrayList<>();
        for (Map.Entry<String, NavigableMap<LocalDate, Double>> entry : adjustedCloses.entrySet()) {
            Company company = companies.get(entry.getKey());
            for (Map.Entry<LocalDate, Double> close : entry.getValue().entrySet()) {
                prices.add(new StockPrice(company, close.getKey(), close.getValue()));
            }
        }
        return stockPriceRepository.saveAll(prices);
    }

    // ---------- reading a price file ----------

    /**
     * Closing prices per ticker and date, only for the given tickers.
     * Used for both price files: prices.csv (unadjusted, for the valuation price)
     * and prices-split-adjusted.csv (for the price charts).
     */
    private Map<String, NavigableMap<LocalDate, Double>> readCloses(String fileName, Set<String> tickers) throws IOException {
        Map<String, NavigableMap<LocalDate, Double>> closes = new HashMap<>();
        CsvReader.forEachRow(dataFile(fileName), row -> {
            String ticker = row.get("symbol");
            if (tickers.contains(ticker)) {
                closes.computeIfAbsent(ticker, key -> new TreeMap<>())
                        .put(CsvReader.parseDate(row.get("date")), CsvReader.parseDouble(row.get("close")));
            }
        });
        return closes;
    }

    private Path dataFile(String fileName) {
        return Path.of(properties.dataDir(), fileName);
    }
}
