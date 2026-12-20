package com.ratiolab.importer;

import java.time.LocalDate;
import java.util.Map;
import java.util.NavigableMap;

/**
 * The financial rules of RatioLab, as pure functions without Spring or database code.
 * Every method returns null (= N/A) when an input is missing or a denominator is zero or negative.
 */
public final class MetricCalculator {

    /** The valuation price may come from at most this many days before the period end. */
    static final int MAX_PRICE_GAP_DAYS = 7;

    private MetricCalculator() {
        // only static methods
    }

    public static Double netMargin(Long netIncome, Long revenue) {
        return ratio(netIncome, revenue);
    }

    public static Double grossMargin(Long grossProfit, Long revenue) {
        return ratio(grossProfit, revenue);
    }

    public static Double roe(Long netIncome, Long totalEquity) {
        return ratio(netIncome, totalEquity);
    }

    public static Double currentRatio(Long currentAssets, Long currentLiabilities) {
        return ratio(currentAssets, currentLiabilities);
    }

    public static Double debtToEquity(Long longTermDebt, Long shortTermDebt, Long totalEquity) {
        if (longTermDebt == null || shortTermDebt == null) {
            return null;
        }
        return ratio(longTermDebt + shortTermDebt, totalEquity);
    }

    public static Double peRatio(Double valuationPrice, Double eps) {
        if (valuationPrice == null || eps == null || eps <= 0) {
            return null;
        }
        return valuationPrice / eps;
    }

    /** Estimated shares × valuation price, rounded to whole USD. */
    public static Long marketCap(Double estimatedShares, Double valuationPrice) {
        if (estimatedShares == null || valuationPrice == null || estimatedShares <= 0) {
            return null;
        }
        return Math.round(estimatedShares * valuationPrice);
    }

    /** Capital expenditures are stored as a negative number, so they are added. */
    public static Long freeCashFlow(Long operatingCashFlow, Long capitalExpenditures) {
        if (operatingCashFlow == null || capitalExpenditures == null) {
            return null;
        }
        return operatingCashFlow + capitalExpenditures;
    }

    public static Double revenueGrowth(Long revenue, Long previousRevenue) {
        Double ratio = ratio(revenue, previousRevenue);
        return ratio == null ? null : ratio - 1;
    }

    /**
     * The unadjusted close on the last trading day on or before the period end,
     * at most {@value #MAX_PRICE_GAP_DAYS} days earlier. Returns null if there is none.
     */
    public static Map.Entry<LocalDate, Double> valuationPrice(NavigableMap<LocalDate, Double> closes, LocalDate periodEnd) {
        Map.Entry<LocalDate, Double> entry = closes.floorEntry(periodEnd);
        if (entry == null || entry.getKey().isBefore(periodEnd.minusDays(MAX_PRICE_GAP_DAYS))) {
            return null;
        }
        return entry;
    }

    private static Double ratio(Long numerator, Long denominator) {
        if (numerator == null || denominator == null || denominator <= 0) {
            return null;
        }
        return (double) numerator / denominator;
    }
}
