package com.ratiolab.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ratiolab.entity.StockPrice;

public interface StockPriceRepository extends JpaRepository<StockPrice, Long> {
}
