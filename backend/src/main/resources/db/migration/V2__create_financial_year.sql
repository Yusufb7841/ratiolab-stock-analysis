CREATE TABLE financial_year (
    id                   BIGSERIAL        PRIMARY KEY,
    company_id           BIGINT           NOT NULL REFERENCES company (id),
    fiscal_year          INTEGER          NOT NULL,
    period_end           DATE             NOT NULL,

    -- statement values, whole USD
    revenue              BIGINT,
    net_income           BIGINT,
    total_assets         BIGINT,
    total_liabilities    BIGINT,
    total_equity         BIGINT,
    operating_cash_flow  BIGINT,

    -- metrics, calculated during the import (NULL = N/A)
    free_cash_flow       BIGINT,
    estimated_market_cap BIGINT,
    net_margin           DOUBLE PRECISION,
    roe                  DOUBLE PRECISION,
    current_ratio        DOUBLE PRECISION,
    debt_to_equity       DOUBLE PRECISION,
    pe_ratio             DOUBLE PRECISION,
    revenue_growth       DOUBLE PRECISION,

    -- calculation inputs, shown in the calculation details
    current_assets       BIGINT,
    current_liabilities  BIGINT,
    long_term_debt       BIGINT,
    short_term_debt      BIGINT,
    capital_expenditures BIGINT,
    eps                  DOUBLE PRECISION,
    estimated_shares     DOUBLE PRECISION,
    valuation_price      DOUBLE PRECISION,
    valuation_date       DATE,

    UNIQUE (company_id, fiscal_year)
);
