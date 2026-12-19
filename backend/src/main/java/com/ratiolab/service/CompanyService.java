package com.ratiolab.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ratiolab.dto.CompanySummaryDto;
import com.ratiolab.dto.FinancialYearDto;
import com.ratiolab.entity.Company;
import com.ratiolab.entity.FinancialYear;
import com.ratiolab.repository.CompanyRepository;
import com.ratiolab.repository.FinancialYearRepository;

@Service
public class CompanyService {

    private final CompanyRepository companyRepository;
    private final FinancialYearRepository financialYearRepository;

    public CompanyService(CompanyRepository companyRepository, FinancialYearRepository financialYearRepository) {
        this.companyRepository = companyRepository;
        this.financialYearRepository = financialYearRepository;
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
}
