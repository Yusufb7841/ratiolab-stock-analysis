package com.ratiolab.dto;

import java.time.LocalDate;

import com.ratiolab.entity.FinancialYear;

/**
 * One fiscal year as JSON: statement values, metrics and calculation inputs.
 * Money in whole USD, ratios as fractions, null for N/A.
 */
public record FinancialYearDto(
        int fiscalYear,
        LocalDate periodEnd,
        // statement values
        Long revenue,
        Long netIncome,
        Long totalAssets,
        Long totalLiabilities,
        Long totalEquity,
        Long operatingCashFlow,
        // metrics
        Long freeCashFlow,
        Long estimatedMarketCap,
        Double netMargin,
        Double grossMargin,
        Double roe,
        Double currentRatio,
        Double debtToEquity,
        Double peRatio,
        Double revenueGrowth,
        // calculation inputs
        Long grossProfit,
        Long currentAssets,
        Long currentLiabilities,
        Long longTermDebt,
        Long shortTermDebt,
        Long capitalExpenditures,
        Double eps,
        Double estimatedShares,
        Double valuationPrice,
        LocalDate valuationDate) {

    public static FinancialYearDto from(FinancialYear year) {
        return new FinancialYearDto(
                year.getFiscalYear(),
                year.getPeriodEnd(),
                year.getRevenue(),
                year.getNetIncome(),
                year.getTotalAssets(),
                year.getTotalLiabilities(),
                year.getTotalEquity(),
                year.getOperatingCashFlow(),
                year.getFreeCashFlow(),
                year.getEstimatedMarketCap(),
                year.getNetMargin(),
                year.getGrossMargin(),
                year.getRoe(),
                year.getCurrentRatio(),
                year.getDebtToEquity(),
                year.getPeRatio(),
                year.getRevenueGrowth(),
                year.getGrossProfit(),
                year.getCurrentAssets(),
                year.getCurrentLiabilities(),
                year.getLongTermDebt(),
                year.getShortTermDebt(),
                year.getCapitalExpenditures(),
                year.getEps(),
                year.getEstimatedShares(),
                year.getValuationPrice(),
                year.getValuationDate());
    }
}
