package com.ratiolab.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ratiolab.dto.CompanySummaryDto;
import com.ratiolab.repository.CompanyRepository;

@Service
public class CompanyService {

    private final CompanyRepository companyRepository;

    public CompanyService(CompanyRepository companyRepository) {
        this.companyRepository = companyRepository;
    }

    @Transactional(readOnly = true)
    public List<CompanySummaryDto> getCompanies() {
        return companyRepository.findAllByOrderByTickerAsc().stream()
                .map(CompanySummaryDto::from)
                .toList();
    }
}
