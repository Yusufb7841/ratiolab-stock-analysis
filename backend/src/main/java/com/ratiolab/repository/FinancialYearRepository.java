package com.ratiolab.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ratiolab.entity.Company;
import com.ratiolab.entity.FinancialYear;

public interface FinancialYearRepository extends JpaRepository<FinancialYear, Long> {

    List<FinancialYear> findAllByOrderByFiscalYearAsc();

    List<FinancialYear> findByCompanyOrderByFiscalYearAsc(Company company);
}
