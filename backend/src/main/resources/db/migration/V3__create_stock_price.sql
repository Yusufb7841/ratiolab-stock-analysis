-- Daily split-adjusted closing prices (prices-split-adjusted.csv), used for the price charts.
CREATE TABLE stock_price (
    id           BIGSERIAL        PRIMARY KEY,
    company_id   BIGINT           NOT NULL REFERENCES company (id),
    trade_date   DATE             NOT NULL,
    close_price  DOUBLE PRECISION NOT NULL,
    -- one price per company and day; the index behind it also serves "all prices of one company, by date"
    UNIQUE (company_id, trade_date)
);
