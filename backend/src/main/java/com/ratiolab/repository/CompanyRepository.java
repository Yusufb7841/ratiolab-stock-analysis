package com.ratiolab.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ratiolab.entity.Company;

public interface CompanyRepository extends JpaRepository<Company, Long> {

    List<Company> findAllByOrderByTickerAsc();
}
