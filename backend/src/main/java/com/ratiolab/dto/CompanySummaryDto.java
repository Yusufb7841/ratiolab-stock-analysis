package com.ratiolab.dto;

import java.util.List;

import com.ratiolab.entity.Company;

/**
 * One company in the list returned by GET /api/companies, with its 1-year price change and all its fiscal years.
 * The frontend picks the selected fiscal year itself.
 * A later slice adds the sparkline.
 *
 * @param priceChange1y the change of the split-adjusted close from 2015-12-30 to 2016-12-30
 *                      (0.079 = +7.9 %), null if a price is missing
 */
public record CompanySummaryDto(
        String ticker,
        String name,
        String sector,
        String subIndustry,
        Double priceChange1y,
        List<FinancialYearDto> financialYears) {

    public static CompanySummaryDto from(Company company, Double priceChange1y,
            List<FinancialYearDto> financialYears) {
        return new CompanySummaryDto(company.getTicker(), company.getName(), company.getSector(),
                company.getSubIndustry(), priceChange1y, financialYears);
    }
}
