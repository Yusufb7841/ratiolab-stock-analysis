package com.ratiolab;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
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
                .andExpect(jsonPath("$[1].ticker").value("MSFT"))
                .andExpect(jsonPath("$[1].name").value("Microsoft Corp."));
    }
}
