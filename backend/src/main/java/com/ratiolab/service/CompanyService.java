package com.ratiolab.service;

import static java.util.stream.Collectors.groupingBy;
import static java.util.stream.Collectors.mapping;
import static java.util.stream.Collectors.toList;

import java.util.List;
import java.util.Map;
import java.util.SortedMap;
import java.util.TreeMap;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ratiolab.dto.CompanyDto;
import com.ratiolab.dto.CompanySummaryDto;
import com.ratiolab.dto.FinancialYearDto;
import com.ratiolab.dto.PricePointDto;
import com.ratiolab.entity.Company;
import com.ratiolab.entity.FinancialYear;
import com.ratiolab.entity.StockPrice;
import com.ratiolab.repository.CompanyRepository;
import com.ratiolab.repository.FinancialYearRepository;
import com.ratiolab.repository.StockPriceRepository;

@Service
public class CompanyService {

    private final CompanyRepository companyRepository;
    private final FinancialYearRepository financialYearRepository;
    private final StockPriceRepository stockPriceRepository;

    public CompanyService(CompanyRepository companyRepository, FinancialYearRepository financialYearRepository,
            StockPriceRepository stockPriceRepository) {
        this.companyRepository = companyRepository;
        this.financialYearRepository = financialYearRepository;
        this.stockPriceRepository = stockPriceRepository;
    }

    /**
     * All companies sorted by ticker, each with its fiscal years, weekly closes and price change per year.
     * Three queries for the whole list, however many companies there are; the rows are matched by company id here.
     */
    @Transactional(readOnly = true)
    public List<CompanySummaryDto> getCompanies() {
        List<Company> companies = companyRepository.findAllByOrderByTickerAsc();
        Map<Long, List<FinancialYear>> yearsByCompanyId = financialYearRepository.findAllByOrderByFiscalYearAsc().stream()
                .collect(groupingBy(year -> year.getCompany().getId()));
        Map<Long, List<StockPrice>> weekEndsByCompanyId = stockPriceRepository.findLastPriceOfEachWeek().stream()
                .collect(groupingBy(price -> price.getCompany().getId()));

        return companies.stream()
                .map(company -> toSummary(company,
                        yearsByCompanyId.getOrDefault(company.getId(), List.of()),
                        weekEndsByCompanyId.getOrDefault(company.getId(), List.of())))
                .toList();
    }

    @Transactional(readOnly = true)
    public CompanyDto getCompany(String ticker) {
        return CompanyDto.from(findCompany(ticker));
    }

    /** All fiscal years of one company, sorted by year. */
    @Transactional(readOnly = true)
    public List<FinancialYearDto> getFinancials(String ticker) {
        Company company = findCompany(ticker);
        return financialYearRepository.findByCompanyOrderByFiscalYearAsc(company).stream()
                .map(FinancialYearDto::from)
                .toList();
    }

    /** All daily split-adjusted closes of one company, sorted by date. */
    @Transactional(readOnly = true)
    public List<PricePointDto> getPrices(String ticker) {
        Company company = findCompany(ticker);
        return stockPriceRepository.findByCompanyOrderByTradeDateAsc(company).stream()
                .map(PricePointDto::from)
                .toList();
    }

    /** One entry of the company list, built from the rows of this company. */
    private static CompanySummaryDto toSummary(Company company, List<FinancialYear> years, List<StockPrice> weekEnds) {
        // calendar year → its weekly closes; the last one is the close on the last trading day of the year
        SortedMap<Integer, List<Double>> weeklyCloses = weekEnds.stream()
                .collect(groupingBy(price -> price.getTradeDate().getYear(), TreeMap::new,
                        mapping(StockPrice::getClosePrice, toList())));
        return CompanySummaryDto.from(company, weeklyCloses, priceChanges(weeklyCloses),
                years.stream().map(FinancialYearDto::from).toList());
    }

    /**
     * The price change in each calendar year: last close of the year / last close of the year before − 1,
     * e.g. 0.145 for +14.5 %. The first year has no change (no year before).
     */
    private static Map<Integer, Double> priceChanges(SortedMap<Integer, List<Double>> weeklyCloses) {
        Map<Integer, Double> changes = new TreeMap<>();
        weeklyCloses.forEach((year, closes) -> {
            List<Double> closesBefore = weeklyCloses.get(year - 1);
            if (closesBefore != null) {
                changes.put(year, closes.getLast() / closesBefore.getLast() - 1);
            }
        });
        return changes;
    }

    private Company findCompany(String ticker) {
        return companyRepository.findByTicker(ticker)
                .orElseThrow(() -> new CompanyNotFoundException(ticker));
    }
}
