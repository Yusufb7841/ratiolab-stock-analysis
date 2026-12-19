package com.ratiolab.service;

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

    /** All companies sorted by ticker, each with its fiscal years sorted by year. Two queries in total. */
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
            companies.add(CompanySummaryDto.from(company, years));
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

    private Company findCompany(String ticker) {
        return companyRepository.findByTicker(ticker)
                .orElseThrow(() -> new CompanyNotFoundException(ticker));
    }
}
