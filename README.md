# RatioLab

RatioLab is a web application for fundamental stock analysis. It shows financial metrics, price charts and comparisons for ten well-known S&P 500 companies, calculated from a public dataset. It was built as part of a bachelor's thesis.

## Requirements

- Java 25
- Docker (for the PostgreSQL database)
- Node.js 22.12 or newer

## Start the application

1. **Database:** in the project folder, run `docker compose up -d`.
2. **Backend:** `cd backend && ./gradlew bootRun`. The API runs on http://localhost:8080. On the first start, the data is imported from the CSV files.
3. **Frontend:** `cd frontend && npm install && npm run dev`, then open http://localhost:5173.

To import the data again, delete the database with `docker compose down -v` and start again.

## Tests

- Backend: `cd backend && ./gradlew test`. Docker must be running; the tests start their own PostgreSQL container.
- Frontend: `cd frontend && npm test` (Vitest).

## Project structure

```
backend/             Spring Boot REST API and data import (Java, Gradle)
frontend/            React single-page application (TypeScript, Vite)
data/                original CSV files of the dataset
docker-compose.yml   PostgreSQL database
```

## Data

The data comes from the Kaggle dataset ["New York Stock Exchange: S&P 500 companies historical prices with fundamental data"](https://www.kaggle.com/datasets/dgawlik/nyse) by Dominik Gawlik (version 3, 22 February 2017), licensed CC0: Public Domain. The files in `data/` are unchanged. Prices end on 30 December 2016, so the application shows historical data only.
