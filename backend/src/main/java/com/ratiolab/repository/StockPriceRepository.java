package com.ratiolab.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ratiolab.entity.Company;
import com.ratiolab.entity.StockPrice;

public interface StockPriceRepository extends JpaRepository<StockPrice, Long> {

    List<StockPrice> findByCompanyOrderByTradeDateAsc(Company company);

    /** The last price of the company on or before the date (the date itself can be a weekend or holiday). */
    Optional<StockPrice> findFirstByCompanyAndTradeDateLessThanEqualOrderByTradeDateDesc(Company company,
            LocalDate date);
}
