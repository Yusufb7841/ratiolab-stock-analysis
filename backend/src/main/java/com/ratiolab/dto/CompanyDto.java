package com.ratiolab.dto;

import com.ratiolab.entity.Company;

/** The basic information about one company, returned by GET /api/companies/{ticker}. */
public record CompanyDto(
        String ticker,
        String name,
        String sector,
        String subIndustry) {

    public static CompanyDto from(Company company) {
        return new CompanyDto(company.getTicker(), company.getName(), company.getSector(), company.getSubIndustry());
    }
}
