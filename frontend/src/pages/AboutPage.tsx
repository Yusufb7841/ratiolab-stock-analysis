import { useEffect, useState } from 'react'
import { fetchCompanies } from '../api.ts'
import { fiscalYearsOf } from '../companyList.ts'
import { formatDate } from '../format.ts'
import { METRICS } from '../metrics.ts'
import type { CompanySummary } from '../types.ts'
import { ErrorState } from '../components/PageState.tsx'

/**
 * Where the numbers come from and what they cannot tell you. Mostly text; the fiscal-year table is built from the API
 * and the formulas come from metrics.ts, so this page can never disagree with the rest of the app.
 */
function AboutPage() {
  const [companies, setCompanies] = useState<CompanySummary[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Ignore the answer if the page was closed before it arrived.
    let ignore = false
    fetchCompanies()
      .then((data) => {
        if (!ignore) setCompanies(data)
      })
      .catch((err: unknown) => {
        if (!ignore) setError(err instanceof Error ? err.message : 'Unknown error')
      })
    return () => {
      ignore = true
    }
  }, [])

  const years = fiscalYearsOf(companies)
  const byName = [...companies].sort((a, b) => a.name.localeCompare(b.name))

  return (
    <section className="about">
      <h1>About Data</h1>
      <p className="page-intro">Where the numbers come from and what they cannot tell you.</p>

      <div className="panel">
        <h2 className="panel-title">Source and licence</h2>
        <p>
          Kaggle dataset “New York Stock Exchange: S&amp;P 500 companies historical prices with fundamental data” by
          Dominik Gawlik, version 3 (22 Feb 2017), licence CC0: Public Domain (
          <a href="https://www.kaggle.com/datasets/dgawlik/nyse" target="_blank" rel="noreferrer">
            kaggle.com/datasets/dgawlik/nyse
          </a>
          ). It contains daily prices from 4 Jan 2010 to 30 Dec 2016 and annual financial statements for fiscal years
          2012–2016. RatioLab imports the original CSV files once at startup and shows {companies.length || 'some'} of the companies.
        </p>
      </div>

      <div className="panel">
        <h2 className="panel-title">Fiscal years per company</h2>
        <p className="panel-subtitle muted">
          The last day of each fiscal year. FY2013–FY2015 exist for every company, so those can be chosen on the
          other pages.
        </p>
        {error && <ErrorState what="The companies" detail={error} />}
        {companies.length > 0 && (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Company</th>
                  {years.map((year) => (
                    <th key={year} className="num">
                      FY{year}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {byName.map((company) => (
                  <tr key={company.ticker}>
                    <th scope="row" className="company-cell">
                      {company.name}
                      <span className="ticker">{company.ticker}</span>
                    </th>
                    {years.map((year) => {
                      const entry = company.financialYears.find((y) => y.fiscalYear === year)
                      return (
                        <td key={year} className={entry ? 'num' : 'num na'}>
                          {entry ? formatDate(entry.periodEnd) : '–'}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="panel">
        <h2 className="panel-title">How the metrics are calculated</h2>
        <p className="panel-subtitle muted">
          Calculated once when the data is imported. On a company page, click any value to see its calculation with the
          real numbers.
        </p>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Metric</th>
                <th>Formula (dataset columns)</th>
              </tr>
            </thead>
            <tbody>
              {METRICS.map((metric) => (
                <tr key={metric.key}>
                  <th scope="row">{metric.label}</th>
                  <td className="wrap">{metric.formula}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="footnote">
          Two price files are used: split-adjusted closing prices for the price charts and price changes, and the
          unadjusted closing price on the last trading day up to the period end (the valuation price) for market cap and
          P/E, because that was the real price on that day.
        </p>
      </div>

      <div className="panel">
        <h2 className="panel-title">Known limitations</h2>
        <ul className="about-list">
          <li>Historical data only (2010–2016), with at most four fiscal years per company. No quarterly data.</li>
          <li>
            Fiscal years end in different months (Walmart in January, Microsoft in June, Apple in September), so “FY2015”
            covers different periods for different companies.
          </li>
          <li>
            Market cap is an estimate: the estimated number of shares from the dataset × the valuation price at the end of
            the fiscal year.
          </li>
          <li>Prices are split-adjusted, so older prices differ from the prices quoted at the time. Dividends are not included.</li>
          <li>
            N/A values: Intel has no Earnings Per Share and no estimated shares for FY2016 (so no market cap and P/E), and
            revenue growth has no value in each company's first year.
          </li>
          <li>
            Net income can include one-time effects, which also move the ratios built on it: Pfizer in FY2013 ($22.0B,
            about twice the usual level), Merck in FY2014 ($11.9B, almost three times the years around it) and Starbucks
            in FY2013 (close to zero, so its P/E is 7,733).
          </li>
          <li>
            The companies were chosen to be well known, to come from different sectors and to have clean data. This is
            neither an investment recommendation nor a rating of the companies.
          </li>
          <li>The watchlist is saved in this browser only; another browser or computer starts with an empty list.</li>
        </ul>
      </div>
    </section>
  )
}

export default AboutPage
