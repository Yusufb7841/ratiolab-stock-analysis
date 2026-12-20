-- Gross margin: a new metric (Gross Profit ÷ Total Revenue) and its input, calculated during the import (NULL = N/A).
ALTER TABLE financial_year
    ADD COLUMN gross_profit BIGINT,
    ADD COLUMN gross_margin DOUBLE PRECISION;
