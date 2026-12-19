package com.ratiolab.dto;

import com.ratiolab.entity.Company;

/**
 * One company in the list returned by GET /api/companies.
 * Later slices add the fiscal years, the 1-year price change and the sparkline.
 */
public record CompanySummaryDto(String ticker, String name, String sector) {

    public static CompanySummaryDto from(Company company) {
        return new CompanySummaryDto(company.getTicker(), company.getName(), company.getSector());
    }
}
