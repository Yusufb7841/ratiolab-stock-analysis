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

/** The split-adjusted closing price of one company on one trading day. */
@Entity
@Table(name = "stock_price")
public class StockPrice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "company_id")
    private Company company;

    private LocalDate tradeDate;
    private double closePrice;

    protected StockPrice() {
        // for JPA
    }

    public StockPrice(Company company, LocalDate tradeDate, double closePrice) {
        this.company = company;
        this.tradeDate = tradeDate;
        this.closePrice = closePrice;
    }

    public Long getId() {
        return id;
    }

    public Company getCompany() {
        return company;
    }

    public LocalDate getTradeDate() {
        return tradeDate;
    }

    public double getClosePrice() {
        return closePrice;
    }
}
