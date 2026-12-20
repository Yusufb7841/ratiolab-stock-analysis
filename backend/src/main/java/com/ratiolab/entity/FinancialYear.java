package com.ratiolab.entity;

import java.time.LocalDate;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/**
 * One fiscal year of one company: statement values, the calculated metrics and their inputs.
 * Money is in whole USD, ratios are fractions (0.2285 = 22.85 %), null means N/A.
 */
@Entity
@Table(name = "financial_year")
public class FinancialYear {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "company_id")
    private Company company;

    private int fiscalYear;
    private LocalDate periodEnd;

    // statement values
    private Long revenue;
    private Long netIncome;
    private Long totalAssets;
    private Long totalLiabilities;
    private Long totalEquity;
    private Long operatingCashFlow;

    // metrics
    private Long freeCashFlow;
    private Long estimatedMarketCap;
    private Double netMargin;
    private Double grossMargin;
    private Double roe;
    private Double currentRatio;
    private Double debtToEquity;
    private Double peRatio;
    private Double revenueGrowth;

    // calculation inputs
    private Long grossProfit;
    private Long currentAssets;
    private Long currentLiabilities;
    private Long longTermDebt;
    private Long shortTermDebt;
    private Long capitalExpenditures;
    private Double eps;
    private Double estimatedShares;
    private Double valuationPrice;
    private LocalDate valuationDate;

    protected FinancialYear() {
        // required by JPA
    }

    public FinancialYear(Company company, int fiscalYear, LocalDate periodEnd) {
        this.company = company;
        this.fiscalYear = fiscalYear;
        this.periodEnd = periodEnd;
    }

    public Long getId() {
        return id;
    }

    public Company getCompany() {
        return company;
    }

    public int getFiscalYear() {
        return fiscalYear;
    }

    public LocalDate getPeriodEnd() {
        return periodEnd;
    }

    public Long getRevenue() {
        return revenue;
    }

    public void setRevenue(Long revenue) {
        this.revenue = revenue;
    }

    public Long getNetIncome() {
        return netIncome;
    }

    public void setNetIncome(Long netIncome) {
        this.netIncome = netIncome;
    }

    public Long getTotalAssets() {
        return totalAssets;
    }

    public void setTotalAssets(Long totalAssets) {
        this.totalAssets = totalAssets;
    }

    public Long getTotalLiabilities() {
        return totalLiabilities;
    }

    public void setTotalLiabilities(Long totalLiabilities) {
        this.totalLiabilities = totalLiabilities;
    }

    public Long getTotalEquity() {
        return totalEquity;
    }

    public void setTotalEquity(Long totalEquity) {
        this.totalEquity = totalEquity;
    }

    public Long getOperatingCashFlow() {
        return operatingCashFlow;
    }

    public void setOperatingCashFlow(Long operatingCashFlow) {
        this.operatingCashFlow = operatingCashFlow;
    }

    public Long getFreeCashFlow() {
        return freeCashFlow;
    }

    public void setFreeCashFlow(Long freeCashFlow) {
        this.freeCashFlow = freeCashFlow;
    }

    public Long getEstimatedMarketCap() {
        return estimatedMarketCap;
    }

    public void setEstimatedMarketCap(Long estimatedMarketCap) {
        this.estimatedMarketCap = estimatedMarketCap;
    }

    public Double getNetMargin() {
        return netMargin;
    }

    public Double getGrossMargin() {
        return grossMargin;
    }

    public void setGrossMargin(Double grossMargin) {
        this.grossMargin = grossMargin;
    }

    public Long getGrossProfit() {
        return grossProfit;
    }

    public void setGrossProfit(Long grossProfit) {
        this.grossProfit = grossProfit;
    }

    public void setNetMargin(Double netMargin) {
        this.netMargin = netMargin;
    }

    public Double getRoe() {
        return roe;
    }

    public void setRoe(Double roe) {
        this.roe = roe;
    }

    public Double getCurrentRatio() {
        return currentRatio;
    }

    public void setCurrentRatio(Double currentRatio) {
        this.currentRatio = currentRatio;
    }

    public Double getDebtToEquity() {
        return debtToEquity;
    }

    public void setDebtToEquity(Double debtToEquity) {
        this.debtToEquity = debtToEquity;
    }

    public Double getPeRatio() {
        return peRatio;
    }

    public void setPeRatio(Double peRatio) {
        this.peRatio = peRatio;
    }

    public Double getRevenueGrowth() {
        return revenueGrowth;
    }

    public void setRevenueGrowth(Double revenueGrowth) {
        this.revenueGrowth = revenueGrowth;
    }

    public Long getCurrentAssets() {
        return currentAssets;
    }

    public void setCurrentAssets(Long currentAssets) {
        this.currentAssets = currentAssets;
    }

    public Long getCurrentLiabilities() {
        return currentLiabilities;
    }

    public void setCurrentLiabilities(Long currentLiabilities) {
        this.currentLiabilities = currentLiabilities;
    }

    public Long getLongTermDebt() {
        return longTermDebt;
    }

    public void setLongTermDebt(Long longTermDebt) {
        this.longTermDebt = longTermDebt;
    }

    public Long getShortTermDebt() {
        return shortTermDebt;
    }

    public void setShortTermDebt(Long shortTermDebt) {
        this.shortTermDebt = shortTermDebt;
    }

    public Long getCapitalExpenditures() {
        return capitalExpenditures;
    }

    public void setCapitalExpenditures(Long capitalExpenditures) {
        this.capitalExpenditures = capitalExpenditures;
    }

    public Double getEps() {
        return eps;
    }

    public void setEps(Double eps) {
        this.eps = eps;
    }

    public Double getEstimatedShares() {
        return estimatedShares;
    }

    public void setEstimatedShares(Double estimatedShares) {
        this.estimatedShares = estimatedShares;
    }

    public Double getValuationPrice() {
        return valuationPrice;
    }

    public void setValuationPrice(Double valuationPrice) {
        this.valuationPrice = valuationPrice;
    }

    public LocalDate getValuationDate() {
        return valuationDate;
    }

    public void setValuationDate(LocalDate valuationDate) {
        this.valuationDate = valuationDate;
    }
}
