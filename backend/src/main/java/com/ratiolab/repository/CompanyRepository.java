package com.ratiolab.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ratiolab.entity.Company;

public interface CompanyRepository extends JpaRepository<Company, Long> {

    List<Company> findAllByOrderByTickerAsc();

    Optional<Company> findByTicker(String ticker);
}
