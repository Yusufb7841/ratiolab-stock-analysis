package com.ratiolab;

import static org.hamcrest.Matchers.closeTo;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

/**
 * Full-stack test: real PostgreSQL (Testcontainers), Flyway migrations, the import and the REST API.
 * It imports the small sample files in src/test/resources/data, never the real data folder.
 */
@SpringBootTest(properties = {
        "ratiolab.data-dir=src/test/resources/data",
        "ratiolab.tickers=AAPL,MSFT"
})
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class CompanyApiTest {

    private static final double DELTA = 1e-6;

    @Autowired
    private MockMvc mockMvc;

    @Test
    void listsOnlyTheConfiguredCompaniesSortedByTicker() throws Exception {
        mockMvc.perform(get("/api/companies"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].ticker").value("AAPL"))
                .andExpect(jsonPath("$[0].name").value("Apple Inc."))
                .andExpect(jsonPath("$[0].sector").value("Information Technology"))
                .andExpect(jsonPath("$[0].subIndustry").value("Computer Hardware"))
                .andExpect(jsonPath("$[1].ticker").value("MSFT"))
                .andExpect(jsonPath("$[1].name").value("Microsoft Corp."));
    }

    @Test
    void returnsTheFiscalYearsWithMetricsAndInputs() throws Exception {
        mockMvc.perform(get("/api/companies"))
                .andExpect(status().isOk())
                // Apple: FY2014 and FY2015 in the sample file, sorted by year
                .andExpect(jsonPath("$[0].financialYears.length()").value(2))
                .andExpect(jsonPath("$[0].financialYears[0].fiscalYear").value(2014))
                .andExpect(jsonPath("$[0].financialYears[0].revenueGrowth").value(nullValue()))
                // Apple FY2015, the values checked by hand
                .andExpect(jsonPath("$[0].financialYears[1].fiscalYear").value(2015))
                .andExpect(jsonPath("$[0].financialYears[1].periodEnd").value("2015-09-26"))
                .andExpect(jsonPath("$[0].financialYears[1].revenue").value(233_715_000_000L))
                .andExpect(jsonPath("$[0].financialYears[1].netMargin", closeTo(0.228458, DELTA), Double.class))
                .andExpect(jsonPath("$[0].financialYears[1].roe", closeTo(0.447355, DELTA), Double.class))
                .andExpect(jsonPath("$[0].financialYears[1].peRatio", closeTo(12.360991, DELTA), Double.class))
                .andExpect(jsonPath("$[0].financialYears[1].estimatedMarketCap").value(660_002_767_953L))
                .andExpect(jsonPath("$[0].financialYears[1].freeCashFlow").value(70_019_000_000L))
                .andExpect(jsonPath("$[0].financialYears[1].revenueGrowth", closeTo(0.278563, DELTA), Double.class))
                // valuation price: Saturday 2015-09-26 -> unadjusted close on Friday 2015-09-25
                .andExpect(jsonPath("$[0].financialYears[1].valuationDate").value("2015-09-25"))
                .andExpect(jsonPath("$[0].financialYears[1].valuationPrice", closeTo(114.709999, DELTA), Double.class))
                .andExpect(jsonPath("$[0].financialYears[1].eps", closeTo(9.28, DELTA), Double.class))
                // Microsoft: its price row has a time suffix ("2015-06-30 00:00:00")
                .andExpect(jsonPath("$[1].financialYears.length()").value(1))
                .andExpect(jsonPath("$[1].financialYears[0].valuationDate").value("2015-06-30"));
    }

    @Test
    void returnsThePriceChangePerYear() throws Exception {
        mockMvc.perform(get("/api/companies"))
                .andExpect(status().isOk())
                // Apple's last sample price of each year: 2014-06-09 93.70, 2015-12-30 107.32, 2016-12-30 115.82
                .andExpect(jsonPath("$[0].priceChanges['2015']", closeTo(0.145358, DELTA), Double.class))
                .andExpect(jsonPath("$[0].priceChanges['2016']", closeTo(0.079202, DELTA), Double.class))
                // 2014 is Apple's first year in the sample file: no year before, so no change
                .andExpect(jsonPath("$[0].priceChanges['2014']").doesNotExist())
                // Microsoft: 2015-12-29 56.55 -> 2016-12-30 62.14 (its 2016-12-29 price is not the last of the year)
                .andExpect(jsonPath("$[1].priceChanges['2016']", closeTo(0.098851, DELTA), Double.class))
                .andExpect(jsonPath("$[1].priceChanges['2015']").doesNotExist());
    }

    @Test
    void returnsTheLastCloseOfEachWeekPerYear() throws Exception {
        mockMvc.perform(get("/api/companies"))
                .andExpect(status().isOk())
                // Apple 2014: Friday 6 June and Monday 9 June are in different weeks, so both are kept
                .andExpect(jsonPath("$[0].weeklyCloses['2014'].length()").value(2))
                .andExpect(jsonPath("$[0].weeklyCloses['2014'][0]", closeTo(92.224289, DELTA), Double.class))
                .andExpect(jsonPath("$[0].weeklyCloses['2014'][1]", closeTo(93.699997, DELTA), Double.class))
                .andExpect(jsonPath("$[0].weeklyCloses['2016'][0]", closeTo(115.82, DELTA), Double.class))
                // Microsoft 2016: Thursday 29 and Friday 30 December are in the same week, so only the Friday is kept
                .andExpect(jsonPath("$[1].weeklyCloses['2016'].length()").value(1))
                .andExpect(jsonPath("$[1].weeklyCloses['2016'][0]", closeTo(62.139999, DELTA), Double.class));
    }

    @Test
    void returnsOneCompanyByTicker() throws Exception {
        mockMvc.perform(get("/api/companies/AAPL"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ticker").value("AAPL"))
                .andExpect(jsonPath("$.name").value("Apple Inc."))
                .andExpect(jsonPath("$.sector").value("Information Technology"))
                .andExpect(jsonPath("$.subIndustry").value("Computer Hardware"))
                .andExpect(jsonPath("$.financialYears").doesNotExist());
    }

    @Test
    void returnsAllFiscalYearsOfOneCompany() throws Exception {
        mockMvc.perform(get("/api/companies/AAPL/financials"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].fiscalYear").value(2014))
                .andExpect(jsonPath("$[1].fiscalYear").value(2015))
                .andExpect(jsonPath("$[1].netMargin", closeTo(0.228458, DELTA), Double.class))
                .andExpect(jsonPath("$[1].valuationDate").value("2015-09-25"));
    }

    @Test
    void returnsTheSplitAdjustedDailyPricesSortedByDate() throws Exception {
        mockMvc.perform(get("/api/companies/AAPL/prices"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(4))
                // the day before Apple's 7:1 split: 92.22 split-adjusted (unadjusted it was 645.57)
                .andExpect(jsonPath("$[0].date").value("2014-06-06"))
                .andExpect(jsonPath("$[0].close", closeTo(92.224289, DELTA), Double.class))
                .andExpect(jsonPath("$[1].date").value("2014-06-09"))
                .andExpect(jsonPath("$[1].close", closeTo(93.699997, DELTA), Double.class))
                .andExpect(jsonPath("$[3].date").value("2016-12-30"))
                .andExpect(jsonPath("$[3].close", closeTo(115.82, DELTA), Double.class));
        mockMvc.perform(get("/api/companies/MSFT/prices"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3));
    }

    @Test
    void unknownTickerReturns404WithProblemDetail() throws Exception {
        mockMvc.perform(get("/api/companies/XYZ"))
                .andExpect(status().isNotFound())
                .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.title").value("Not Found"))
                .andExpect(jsonPath("$.detail").value("No company with ticker XYZ"));
        mockMvc.perform(get("/api/companies/XYZ/financials"))
                .andExpect(status().isNotFound());
        mockMvc.perform(get("/api/companies/XYZ/prices"))
                .andExpect(status().isNotFound());
        // MMM is in the sample files but not in the configured tickers, so it was never imported
        mockMvc.perform(get("/api/companies/MMM"))
                .andExpect(status().isNotFound());
    }
}
