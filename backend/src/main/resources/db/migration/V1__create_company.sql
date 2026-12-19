CREATE TABLE company (
    id           BIGSERIAL    PRIMARY KEY,
    ticker       VARCHAR(10)  NOT NULL UNIQUE,
    name         VARCHAR(100) NOT NULL,
    sector       VARCHAR(50)  NOT NULL,
    sub_industry VARCHAR(100)
);
