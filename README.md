# RatioLab

RatioLab is a web application for fundamental stock analysis. It shows financial metrics, price charts and comparisons for ten well-known S&P 500 companies, calculated from a public dataset. It was built as part of a bachelor's thesis.

## Features

- **Dashboard:** key numbers, a market map of the companies by sector (size: market cap, colour: price change) and top-3 lists, for a selectable fiscal year.
- **All companies:** search, sector filter, fiscal-year selector, sortable table with key metrics and a 1-year price line; a star adds a company to the **watchlist** (saved in the browser).
- **Company page:** price chart with time ranges, metrics for every fiscal year with the change against the previous year, statement charts, and for every value its calculation from the original data.
- **Compare** up to three companies, **Rankings** by one metric, **Chart Explorer** with two freely chosen metrics.
- **About the data:** source, licence, fiscal years per company, formulas and known limitations.
- Every view (fiscal year, metrics, search, compared companies) is part of the address, so it survives a reload and can be bookmarked or shared.
- A short intro on the first visit; the **?** next to the name shows it again.
- Light and dark mode.

## Requirements

- Java 25
- Docker (for the PostgreSQL database)
- Node.js 22.12 or newer

## Start the application

1. **Database:** in the project folder, run `docker compose up -d`.
2. **Backend:** `cd backend && ./gradlew bootRun`. The API runs on http://localhost:8080. On the first start, the data is imported from the CSV files.
3. **Frontend:** `cd frontend && npm install && npm run dev`, then open http://localhost:5173.

To import the data again, delete the database with `docker compose down -v` and start again.

**Other companies:** the companies are listed in `backend/src/main/resources/application.yml` (`ratiolab.tickers`). Add a ticker from the dataset there, delete the database and start again; the pages adapt by themselves. Companies need fundamentals in the dataset, and the four sector colours cover the four sectors used today.

## Tests

- Backend: `cd backend && ./gradlew test`. Docker must be running; the tests start their own PostgreSQL container.
- Frontend: `cd frontend && npm test` (Vitest): the calculation and logic functions, plus flow tests that run the whole app in a simulated browser (jsdom and Testing Library) with fixed test data: navigation, watchlist, the view in the address, search, the company page with its calculation card, the intro and the error card.

## Project structure

```
backend/             Spring Boot REST API and data import (Java, Gradle)
frontend/            React single-page application (TypeScript, Vite)
data/                original CSV files of the dataset
docker-compose.yml   PostgreSQL database
```

## Data

The data comes from the Kaggle dataset ["New York Stock Exchange: S&P 500 companies historical prices with fundamental data"](https://www.kaggle.com/datasets/dgawlik/nyse) by Dominik Gawlik (version 3, 22 February 2017), licensed CC0: Public Domain. The files in `data/` are unchanged. Prices end on 30 December 2016, so the application shows historical data only.
