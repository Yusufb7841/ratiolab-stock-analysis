package com.ratiolab.service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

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

    /** The 1-year price change runs over the last year of the dataset, which ends on 2016-12-30. */
    private static final LocalDate PRICE_CHANGE_START = LocalDate.of(2015, 12, 30);
    private static final LocalDate PRICE_CHANGE_END = LocalDate.of(2016, 12, 30);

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
     * All companies sorted by ticker, each with its fiscal years sorted by year and its 1-year price change.
     * Two queries for the companies and fiscal years, plus two small price queries per company.
     */
    @Transactional(readOnly = true)
    public List<CompanySummaryDto> getCompanies() {
        Map<Long, List<FinancialYearDto>> yearsByCompanyId = new HashMap<>();
        for (FinancialYear year : financialYearRepository.findAllByOrderByFiscalYearAsc()) {
            yearsByCompanyId.computeIfAbsent(year.getCompany().getId(), id -> new ArrayList<>())
                    .add(FinancialYearDto.from(year));
        }

        List<CompanySummaryDto> companies = new ArrayList<>();
        for (Company company : companyRepository.findAllByOrderByTickerAsc()) {
            List<FinancialYearDto> years = yearsByCompanyId.getOrDefault(company.getId(), List.of());
            companies.add(CompanySummaryDto.from(company, priceChange1y(company), years));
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
     * The change of the split-adjusted close from 2015-12-30 to 2016-12-30, e.g. 0.079 for +7.9 %.
     * Each date uses the last trading day on or before it. Null if the company has no price for one of them.
     */
    private Double priceChange1y(Company company) {
        StockPrice start = stockPriceRepository
                .findFirstByCompanyAndTradeDateLessThanEqualOrderByTradeDateDesc(company, PRICE_CHANGE_START)
                .orElse(null);
        StockPrice end = stockPriceRepository
                .findFirstByCompanyAndTradeDateLessThanEqualOrderByTradeDateDesc(company, PRICE_CHANGE_END)
                .orElse(null);
        if (start == null || end == null) {
            return null;
        }
        return end.getClosePrice() / start.getClosePrice() - 1;
    }

    private Company findCompany(String ticker) {
        return companyRepository.findByTicker(ticker)
                .orElseThrow(() -> new CompanyNotFoundException(ticker));
    }
}
