package com.ratiolab.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ratiolab.dto.CompanyDto;
import com.ratiolab.dto.CompanySummaryDto;
import com.ratiolab.dto.FinancialYearDto;
import com.ratiolab.dto.PricePointDto;
import com.ratiolab.service.CompanyNotFoundException;
import com.ratiolab.service.CompanyService;

@RestController
@RequestMapping("/api/companies")
public class CompanyController {

    private final CompanyService companyService;

    public CompanyController(CompanyService companyService) {
        this.companyService = companyService;
    }

    @GetMapping
    public List<CompanySummaryDto> getCompanies() {
        return companyService.getCompanies();
    }

    @GetMapping("/{ticker}")
    public CompanyDto getCompany(@PathVariable String ticker) {
        return companyService.getCompany(ticker);
    }

    @GetMapping("/{ticker}/financials")
    public List<FinancialYearDto> getFinancials(@PathVariable String ticker) {
        return companyService.getFinancials(ticker);
    }

    @GetMapping("/{ticker}/prices")
    public List<PricePointDto> getPrices(@PathVariable String ticker) {
        return companyService.getPrices(ticker);
    }

    /** Unknown ticker: 404 with a ProblemDetail body (the standard error format, RFC 9457). */
    @ExceptionHandler(CompanyNotFoundException.class)
    public ProblemDetail handleCompanyNotFound(CompanyNotFoundException exception) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, exception.getMessage());
    }
}
