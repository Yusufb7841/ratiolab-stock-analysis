package com.ratiolab.dto;

import java.util.List;

import com.ratiolab.entity.Company;

/**
 * One company in the list returned by GET /api/companies, with all its fiscal years.
 * The frontend picks the selected fiscal year itself.
 * Later slices add the 1-year price change and the sparkline.
 */
public record CompanySummaryDto(
        String ticker,
        String name,
        String sector,
        String subIndustry,
        List<FinancialYearDto> financialYears) {

    public static CompanySummaryDto from(Company company, List<FinancialYearDto> financialYears) {
        return new CompanySummaryDto(company.getTicker(), company.getName(), company.getSector(),
                company.getSubIndustry(), financialYears);
    }
}
