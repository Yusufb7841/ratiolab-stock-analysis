package com.ratiolab.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ratiolab.dto.CompanyDto;
import com.ratiolab.dto.CompanySummaryDto;
import com.ratiolab.dto.FinancialYearDto;
import com.ratiolab.dto.PricePointDto;
import com.ratiolab.entity.Company;
import com.ratiolab.entity.FinancialYear;
import com.ratiolab.entity.StockPrice;
import com.ratiolab.repository.CompanyRepository;
import com.ratiolab.repository.FinancialYearRepository;
import com.ratiolab.repository.StockPriceRepository;

@Service
public class CompanyService {

    private final CompanyRepository companyRepository;
    private final FinancialYearRepository financialYearRepository;
    private final StockPriceRepository stockPriceRepository;

    public CompanyService(CompanyRepository companyRepository, FinancialYearRepository financialYearRepository,
            StockPriceRepository stockPriceRepository) {
        this.companyRepository = companyRepository;
        this.financialYearRepository = financialYearRepository;
        this.stockPriceRepository = stockPriceRepository;
    }

    /**
     * All companies sorted by ticker, each with its weekly closes and price change per year and its fiscal years.
     * Three queries in total: companies, fiscal years and the last price of each week.
     */
    @Transactional(readOnly = true)
    public List<CompanySummaryDto> getCompanies() {
        List<Company> allCompanies = companyRepository.findAllByOrderByTickerAsc();

        Map<Long, List<FinancialYearDto>> yearsByCompanyId = new HashMap<>();
        for (FinancialYear year : financialYearRepository.findAllByOrderByFiscalYearAsc()) {
            yearsByCompanyId.computeIfAbsent(year.getCompany().getId(), id -> new ArrayList<>())
                    .add(FinancialYearDto.from(year));
        }

        Map<Long, Map<Integer, List<Double>>> weeklyClosesByCompanyId = weeklyClosesByCompanyId();

        List<CompanySummaryDto> companies = new ArrayList<>();
        for (Company company : allCompanies) {
            List<FinancialYearDto> years = yearsByCompanyId.getOrDefault(company.getId(), List.of());
            Map<Integer, List<Double>> weeklyCloses = weeklyClosesByCompanyId.getOrDefault(company.getId(), Map.of());
            companies.add(CompanySummaryDto.from(company, weeklyCloses, priceChanges(weeklyCloses), years));
        }
        return companies;
    }

    @Transactional(readOnly = true)
    public CompanyDto getCompany(String ticker) {
        return CompanyDto.from(findCompany(ticker));
    }

    /** All fiscal years of one company, sorted by year. */
    @Transactional(readOnly = true)
    public List<FinancialYearDto> getFinancials(String ticker) {
        Company company = findCompany(ticker);
        return financialYearRepository.findByCompanyOrderByFiscalYearAsc(company).stream()
                .map(FinancialYearDto::from)
                .toList();
    }

    /** All daily split-adjusted closes of one company, sorted by date. */
    @Transactional(readOnly = true)
    public List<PricePointDto> getPrices(String ticker) {
        Company company = findCompany(ticker);
        return stockPriceRepository.findByCompanyOrderByTradeDateAsc(company).stream()
                .map(PricePointDto::from)
                .toList();
    }

    /**
     * The split-adjusted close on the last trading day of every week, by company id and calendar year (sorted by year).
     * The last value of a year is the close on its last trading day.
     */
    private Map<Long, Map<Integer, List<Double>>> weeklyClosesByCompanyId() {
        Map<Long, Map<Integer, List<Double>>> closes = new HashMap<>();
        for (StockPrice weekEnd : stockPriceRepository.findLastPriceOfEachWeek()) {
            closes.computeIfAbsent(weekEnd.getCompany().getId(), id -> new TreeMap<>())
                    .computeIfAbsent(weekEnd.getTradeDate().getYear(), year -> new ArrayList<>())
                    .add(weekEnd.getClosePrice());
        }
        return closes;
    }

    /**
     * The price change in each calendar year, calculated from the weekly closes: the close on the last trading day of
     * the year / the one of the year before − 1, e.g. 0.145 for +14.5 %. The first year has no change (no year before).
     */
    private static Map<Integer, Double> priceChanges(Map<Integer, List<Double>> weeklyCloses) {
        Map<Integer, Double> changes = new TreeMap<>();
        for (Map.Entry<Integer, List<Double>> year : weeklyCloses.entrySet()) {
            List<Double> yearBefore = weeklyCloses.get(year.getKey() - 1);
            if (yearBefore != null) {
                changes.put(year.getKey(), year.getValue().getLast() / yearBefore.getLast() - 1);
            }
        }
        return changes;
    }

    private Company findCompany(String ticker) {
        return companyRepository.findByTicker(ticker)
                .orElseThrow(() -> new CompanyNotFoundException(ticker));
    }
}
