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
     * All companies sorted by ticker, each with its price change per year and its fiscal years sorted by year.
     * Three queries in total: companies, fiscal years and the last price of each year.
     */
    @Transactional(readOnly = true)
    public List<CompanySummaryDto> getCompanies() {
        List<Company> allCompanies = companyRepository.findAllByOrderByTickerAsc();

        Map<Long, List<FinancialYearDto>> yearsByCompanyId = new HashMap<>();
        for (FinancialYear year : financialYearRepository.findAllByOrderByFiscalYearAsc()) {
            yearsByCompanyId.computeIfAbsent(year.getCompany().getId(), id -> new ArrayList<>())
                    .add(FinancialYearDto.from(year));
        }

        Map<Long, Map<Integer, Double>> priceChangesByCompanyId = priceChangesByCompanyId();

        List<CompanySummaryDto> companies = new ArrayList<>();
        for (Company company : allCompanies) {
            List<FinancialYearDto> years = yearsByCompanyId.getOrDefault(company.getId(), List.of());
            Map<Integer, Double> priceChanges = priceChangesByCompanyId.getOrDefault(company.getId(), Map.of());
            companies.add(CompanySummaryDto.from(company, priceChanges, years));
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
     * The price change of every company in every calendar year, by company id and year (sorted by year):
     * split-adjusted close on the last trading day of the year / close on the last trading day of the year before − 1,
     * e.g. 0.145 for +14.5 %. The first year of a company's prices has no change, because there is no year before.
     */
    private Map<Long, Map<Integer, Double>> priceChangesByCompanyId() {
        Map<Long, Map<Integer, Double>> changes = new HashMap<>();
        StockPrice previous = null; // the year-end price of the row before (same company, year before)
        for (StockPrice yearEnd : stockPriceRepository.findLastPriceOfEachYear()) {
            Long companyId = yearEnd.getCompany().getId();
            int year = yearEnd.getTradeDate().getYear();
            boolean yearBeforeExists = previous != null
                    && previous.getCompany().getId().equals(companyId)
                    && previous.getTradeDate().getYear() == year - 1;
            if (yearBeforeExists) {
                changes.computeIfAbsent(companyId, id -> new TreeMap<>())
                        .put(year, yearEnd.getClosePrice() / previous.getClosePrice() - 1);
            }
            previous = yearEnd;
        }
        return changes;
    }

    private Company findCompany(String ticker) {
        return companyRepository.findByTicker(ticker)
                .orElseThrow(() -> new CompanyNotFoundException(ticker));
    }
}
