package com.ratiolab.dto;

import java.util.List;
import java.util.Map;

import com.ratiolab.entity.Company;

/**
 * One company in the list returned by GET /api/companies, with its weekly closes, its price change per year and all
 * its fiscal years. The frontend picks the selected year itself.
 *
 * @param weeklyCloses the split-adjusted close on the last trading day of each week, per calendar year, e.g.
 *                     {2015: [109.33, …, 105.26]}; the last value of a year is its last trading day (for sparklines)
 * @param priceChanges the price change in each calendar year, e.g. {2015: 0.145, 2016: 0.100}: split-adjusted close
 *                     on the last trading day of the year / the one of the year before − 1
 */
public record CompanySummaryDto(
        String ticker,
        String name,
        String sector,
        String subIndustry,
        Map<Integer, List<Double>> weeklyCloses,
        Map<Integer, Double> priceChanges,
        List<FinancialYearDto> financialYears) {

    public static CompanySummaryDto from(Company company, Map<Integer, List<Double>> weeklyCloses,
            Map<Integer, Double> priceChanges, List<FinancialYearDto> financialYears) {
        return new CompanySummaryDto(company.getTicker(), company.getName(), company.getSector(),
                company.getSubIndustry(), weeklyCloses, priceChanges, financialYears);
    }
}
