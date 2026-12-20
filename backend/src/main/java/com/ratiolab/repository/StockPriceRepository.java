package com.ratiolab.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.ratiolab.entity.Company;
import com.ratiolab.entity.StockPrice;

public interface StockPriceRepository extends JpaRepository<StockPrice, Long> {

    List<StockPrice> findByCompanyOrderByTradeDateAsc(Company company);

    /**
     * The last price of every company in every calendar year, sorted by company and date: one row per company and
     * year (e.g. 31 Dec 2015; for 2016 the last day of the dataset, 30 Dec). Plain SQL, because a method name
     * cannot express "the latest day per group". The inner query finds the last trading day of each year.
     */
    @Query(value = """
            SELECT p.*
            FROM stock_price p
            JOIN (SELECT company_id, MAX(trade_date) AS last_day
                  FROM stock_price
                  GROUP BY company_id, EXTRACT(YEAR FROM trade_date)) year_end
              ON p.company_id = year_end.company_id AND p.trade_date = year_end.last_day
            ORDER BY p.company_id, p.trade_date
            """, nativeQuery = true)
    List<StockPrice> findLastPriceOfEachYear();
}
