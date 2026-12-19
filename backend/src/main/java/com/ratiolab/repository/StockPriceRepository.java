package com.ratiolab.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ratiolab.entity.Company;
import com.ratiolab.entity.StockPrice;

public interface StockPriceRepository extends JpaRepository<StockPrice, Long> {

    List<StockPrice> findByCompanyOrderByTradeDateAsc(Company company);
}
