package com.ratiolab.importer;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import java.time.LocalDate;
import java.util.Map;
import java.util.TreeMap;

import org.junit.jupiter.api.Test;

/**
 * Checks every formula with Apple's real FY2015 values (period ending 2015-09-26)
 * and every N/A rule. Expected values were calculated by hand from the CSV files.
 */
class MetricCalculatorTest {

    private static final double DELTA = 1e-6;

    // Apple FY2015, whole USD (fundamentals.csv)
    private static final long REVENUE = 233_715_000_000L;
    private static final long PREVIOUS_REVENUE = 182_795_000_000L;
    private static final long NET_INCOME = 53_394_000_000L;
    private static final long GROSS_PROFIT = 93_626_000_000L;
    private static final long TOTAL_EQUITY = 119_355_000_000L;
    private static final long CURRENT_ASSETS = 89_378_000_000L;
    private static final long CURRENT_LIABILITIES = 80_610_000_000L;
    private static final long LONG_TERM_DEBT = 53_329_000_000L;
    private static final long SHORT_TERM_DEBT = 10_999_000_000L;
    private static final long OPERATING_CASH_FLOW = 81_266_000_000L;
    private static final long CAPITAL_EXPENDITURES = -11_247_000_000L;
    private static final double EPS = 9.28;
    private static final double ESTIMATED_SHARES = 5_753_663_793.1;
    // unadjusted close on Friday 2015-09-25 (prices.csv)
    private static final double VALUATION_PRICE = 114.709999;

    @Test
    void calculatesAppleFiscalYear2015() {
        assertEquals(0.228458, MetricCalculator.netMargin(NET_INCOME, REVENUE), DELTA);
        assertEquals(0.400599, MetricCalculator.grossMargin(GROSS_PROFIT, REVENUE), DELTA);
        assertEquals(0.447355, MetricCalculator.roe(NET_INCOME, TOTAL_EQUITY), DELTA);
        assertEquals(1.108771, MetricCalculator.currentRatio(CURRENT_ASSETS, CURRENT_LIABILITIES), DELTA);
        assertEquals(0.538964, MetricCalculator.debtToEquity(LONG_TERM_DEBT, SHORT_TERM_DEBT, TOTAL_EQUITY), DELTA);
        assertEquals(12.360991, MetricCalculator.peRatio(VALUATION_PRICE, EPS), DELTA);
        assertEquals(660_002_767_953L, MetricCalculator.marketCap(ESTIMATED_SHARES, VALUATION_PRICE));
        assertEquals(70_019_000_000L, MetricCalculator.freeCashFlow(OPERATING_CASH_FLOW, CAPITAL_EXPENDITURES));
        assertEquals(0.278563, MetricCalculator.revenueGrowth(REVENUE, PREVIOUS_REVENUE), DELTA);
    }

    @Test
    void returnsNullWhenAnInputIsMissing() {
        assertNull(MetricCalculator.netMargin(null, REVENUE));
        assertNull(MetricCalculator.roe(NET_INCOME, null));
        assertNull(MetricCalculator.currentRatio(null, CURRENT_LIABILITIES));
        assertNull(MetricCalculator.debtToEquity(LONG_TERM_DEBT, null, TOTAL_EQUITY));
        assertNull(MetricCalculator.peRatio(VALUATION_PRICE, null));
        assertNull(MetricCalculator.peRatio(null, EPS));
        assertNull(MetricCalculator.marketCap(null, VALUATION_PRICE));
        assertNull(MetricCalculator.freeCashFlow(OPERATING_CASH_FLOW, null));
        assertNull(MetricCalculator.revenueGrowth(REVENUE, null), "first fiscal year has no previous revenue");
    }

    @Test
    void returnsNullWhenADenominatorIsZeroOrNegative() {
        assertNull(MetricCalculator.netMargin(NET_INCOME, 0L));
        assertNull(MetricCalculator.roe(NET_INCOME, -1_000L), "negative equity");
        assertNull(MetricCalculator.currentRatio(CURRENT_ASSETS, 0L));
        assertNull(MetricCalculator.debtToEquity(LONG_TERM_DEBT, SHORT_TERM_DEBT, -1_000L));
        assertNull(MetricCalculator.peRatio(VALUATION_PRICE, -0.5), "loss year");
        assertNull(MetricCalculator.marketCap(-1.0, VALUATION_PRICE));
        assertNull(MetricCalculator.revenueGrowth(REVENUE, 0L));
    }

    @Test
    void keepsRealNegativeValues() {
        assertEquals(-0.5, MetricCalculator.netMargin(-50L, 100L), DELTA);
        assertEquals(-10L, MetricCalculator.freeCashFlow(20L, -30L));
        assertEquals(-0.25, MetricCalculator.revenueGrowth(75L, 100L), DELTA);
    }

    @Test
    void findsTheValuationPriceOnTheLastTradingDayBeforeAWeekend() {
        TreeMap<LocalDate, Double> closes = new TreeMap<>();
        closes.put(LocalDate.of(2015, 9, 24), 115.0);
        closes.put(LocalDate.of(2015, 9, 25), VALUATION_PRICE);
        closes.put(LocalDate.of(2015, 9, 28), 112.44);

        // period end Saturday 2015-09-26 -> Friday 2015-09-25
        Map.Entry<LocalDate, Double> price = MetricCalculator.valuationPrice(closes, LocalDate.of(2015, 9, 26));
        assertEquals(LocalDate.of(2015, 9, 25), price.getKey());
        assertEquals(VALUATION_PRICE, price.getValue(), DELTA);

        // a trading day uses its own close
        assertEquals(LocalDate.of(2015, 9, 24), MetricCalculator.valuationPrice(closes, LocalDate.of(2015, 9, 24)).getKey());
    }

    @Test
    void returnsNoValuationPriceWhenTheLastCloseIsMoreThanSevenDaysBefore() {
        TreeMap<LocalDate, Double> closes = new TreeMap<>();
        closes.put(LocalDate.of(2015, 9, 1), 100.0);

        assertEquals(LocalDate.of(2015, 9, 1), MetricCalculator.valuationPrice(closes, LocalDate.of(2015, 9, 8)).getKey());
        assertNull(MetricCalculator.valuationPrice(closes, LocalDate.of(2015, 9, 9)));
        assertNull(MetricCalculator.valuationPrice(closes, LocalDate.of(2015, 8, 31)), "no price before the period end");
    }
}
