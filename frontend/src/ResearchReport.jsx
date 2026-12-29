
import React, { useState } from "react";
import "./ResearchReport.css";

const API_URL = import.meta.env.VITE_API_URL;
export default function ResearchReport({ token }) {
  const [ticker, setTicker] = useState("RELIANCE");
  const [companyName, setCompanyName] = useState("Reliance Industries Ltd");
  const [market, setMarket] = useState("NSE");
  const [period, setPeriod] = useState("1 Year");
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  async function generate(event) {
    event.preventDefault();

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(
        `${API_URL}/module8/reports/generate`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            ticker: ticker.trim().toUpperCase(),
            company_name:
              companyName.trim() || ticker.trim().toUpperCase(),
            market,
            analysis_period: period
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Report generation failed.");
      }

      setResult(data);
    } catch (err) {
      setError(err.message || "Unable to generate report.");
    } finally {
      setLoading(false);
    }
  }

  async function download(kind) {
    const path =
      kind === "pdf"
        ? result?.pdf_download_url
        : result?.markdown_download_url;

    if (!path) return;

    setExporting(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}${path}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.detail || "Download failed.");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");

      a.href = url;
      a.download =
        kind === "pdf"
          ? result.pdf_filename
          : result.markdown_filename;

      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setExporting(false);
    }
  }

  const report = result?.report;
  console.log("complete module 8 report:", report);
  console.log(
  "TECHNICAL ANALYSIS OUTPUT:",
  report?.agent_outputs?.technical_analysis
  );
  const overview = report?.company_overview || {};

  return (
    <main className="module8-page">

      {/* PAGE HEADER */}
      <header className="module8-header">
        <div>
          <span className="module8-kicker">
            AI RESEARCH WORKSPACE
          </span>

          <h1>AI-Powered Equity Research Report Generation</h1>

          <p>
            Combines all agents into one structured report clearly
            separating Factual Data, Calculated Metrics and
            AI-Generated Interpretations.
          </p>
        </div>

        <span className="module8-badge">MODULE 8</span>
      </header>

      {/* RESEARCH INPUT */}
      <section className="module8-card">
        <h2>Research Request</h2>

        <form className="module8-form" onSubmit={generate}>

          <label>
            Stock Ticker
            <input
              required
              value={ticker}
              onChange={(e) =>
                setTicker(e.target.value.toUpperCase())
              }
              placeholder="RELIANCE"
            />
          </label>

          <label>
            Company Name
            <input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Reliance Industries Ltd"
            />
          </label>

          <label>
            Market
            <select
              value={market}
              onChange={(e) => setMarket(e.target.value)}
            >
              <option value="NSE">NSE (India)</option>
              <option value="BSE">BSE (India)</option>
              <option value="NASDAQ">NASDAQ</option>
              <option value="NYSE">NYSE</option>
            </select>
          </label>

          <label>
            Analysis Period
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            >
              <option>1 Month</option>
              <option>3 Months</option>
              <option>6 Months</option>
              <option>1 Year</option>
              <option>5 Years</option>
            </select>
          </label>

          <button
            type="submit"
            className="module8-preview-button"
            disabled={loading}
          >
            {loading ? "Generating..." : "Preview Report"}
          </button>
        </form>

        {loading && (
          <div className="module8-loading">
            <span className="module8-spinner"></span>
            Supervisor is coordinating research agents and
            preparing your report...
          </div>
        )}

        {error && (
          <div className="module8-error">{error}</div>
        )}
      </section>

      {/* REPORT */}
      {report && (
        <>
          <section className="module8-report-heading">
            <div>
              <span className="module8-kicker">
                GENERATED RESEARCH REPORT
              </span>

              <h2>
                {report.title ||
                  `Multi-Agent Equity Research Report: ${ticker}`}
              </h2>

              <p>
                {overview.company_name || companyName} (
                {overview.ticker || ticker}) · {market} · {period}
              </p>

              <small>
                Generated: {report.generated_at || "Not provided"}
                {" · "}
                Status: {report.source_report_status || "Completed"}
              </small>
            </div>

            <div className="module8-downloads">
              <button
                onClick={() => download("pdf")}
                disabled={exporting}
              >
                {exporting ? "Exporting..." : "Export PDF"}
              </button>

              <button
                className="module8-markdown-button"
                onClick={() => download("markdown")}
                disabled={exporting}
              >
                Download Markdown
              </button>
            </div>
          </section>

          {/* COMPANY OVERVIEW */}
          <ReportSection
            number="01"
            title="Company Overview"
            type="factual"
            data={report.company_overview}
          />

          
          {/* INDIVIDUAL AGENT OUTPUTS */}

          <section className="module8-card">
            <h2>Multi-Agent Research Results</h2>

            <p className="module8-muted">
              Expand each agent to view its structured results, tables and graphs.
            </p>

            
            <AgentPanel
              title="Historical Data Agent"
              subtitle="Historical prices and trading volume"
              type="Factual Data"
              data={
                report.agent_outputs?.historical_data 
              }
            />

            <AgentPanel
              title="Fundamental Analysis Agent"
              subtitle="Financial ratios and company performance"
              type="Factual Data"
              data={
                report.agent_outputs?.fundamental_analysis 
              }
            />

            <AgentPanel
              title="Technical Analysis Agent"
              subtitle="Technical indicators, signals and price trends"
              type="AI Interpretation"
              data={
                report.agent_outputs?.technical_analysis ??
                report.ai_generated_interpretations?.technical_analysis
              }
            />

            <AgentPanel
              title="News & Sentiment Agent"
              subtitle="News information and sentiment results"
              type="AI Interpretation"
              data={
                report.agent_outputs?.news_analysis ??
                report.ai_generated_interpretations?.news_analysis
              }
            />

            <AgentPanel
              title="Risk Analysis Agent"
              subtitle="Risk metrics and assessment"
              type="Calculated Metrics"
              data={
                report.agent_outputs?.risk_analysis 
              }
            />

            <AgentPanel
              title="Conflicting Findings"
              subtitle="Differences between agent findings"
              type="Findings"
              data={report.conflicting_findings}
            />

            <AgentPanel
              title="Final AI Research Conclusion"
              subtitle="Overall research summary"
              type="AI Interpretation"
              data={report.ai_generated_interpretations?.supervisor_conclusion}
            />
          </section>
          
          {/* SOURCES */}
          <section className="module8-card">
            <h2>08. Supporting Sources & Timestamps</h2>

            {report.sources?.length ? (
              <div className="module8-source-list">
                {report.sources.map((source, index) => (
                  <div className="module8-source" key={index}>
                    <span className="module8-source-number">
                      {index + 1}
                    </span>

                    <div>
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {source.title || source.url}
                      </a>

                      <small>
                        {source.agent || "Research agent"} ·{" "}
                        {source.timestamp ||
                          "Timestamp not supplied"}
                      </small>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="module8-muted">
                No source URLs were returned by the agents.
                No citations or timestamps have been invented.
              </p>
            )}
          </section>

          <ReportSection
            number="09"
            title="Data Limitations & Uncertainty"
            type="warning"
            data={report.limitations}
          />

          <ReportSection
            number="10"
            title="Output Validation"
            type="factual"
            data={report.validation}
          />

          <div className="module8-disclaimer">
            <strong>Disclaimer</strong>
            <p>{report.disclaimer}</p>
          </div>
        </>
      )}
    </main>
  );
}


/* Reusable readable report section */

function ReportSection({ number, title, type, data }) {
  const labels = {
    factual: "Factual Data",
    calculated: "Calculated Metrics",
    interpretation: "AI-Generated Interpretation",
    warning: "Findings / Data Gaps"
  };

  return (
    <section className={`module8-card module8-section ${type}`}>
      <div className="module8-section-heading">
        <div>
          <span className="module8-section-number">{number}</span>
          <h2>{title}</h2>
        </div>

        <span className={`module8-type-label ${type}`}>
          {labels[type]}
        </span>
      </div>

      <div className="module8-data">
        {data === undefined || data === null ? (
          <p className="module8-muted">
            No information was returned for this section.
          </p>
        ) : (
          <ReadableData data={data} />
        )}
      </div>
    </section>
  );
}


/* Displays nested agent data as readable content */

function ReadableData({ data }) {
  if (data === null || data === undefined) {
    return <span>Not available</span>;
  }

  if (typeof data === "string" || typeof data === "number") {
    return <p className="module8-value">{String(data)}</p>;
  }

  if (typeof data === "boolean") {
    return <span>{data ? "Yes" : "No"}</span>;
  }

  if (Array.isArray(data)) {
    if (data.length === 0) {
      return <p className="module8-muted">No records available.</p>;
    }

    return (
      <div className="module8-list">
        {data.map((item, index) => (
          <div className="module8-list-item" key={index}>
            {typeof item === "object" && item !== null ? (
              <ReadableData data={item} />
            ) : (
              <span>{String(item)}</span>
            )}
          </div>
        ))}
      </div>
    );
  }

  if (typeof data === "object") {
    const entries = Object.entries(data);

    if (entries.length === 0) {
      return <p className="module8-muted">No details available.</p>;
    }

    return (
      <div className="module8-fields">
        {entries.map(([key, value]) => (
          <div className="module8-field" key={key}>
            <strong>
              {key
                .replaceAll("_", " ")
                .replace(/\b\w/g, (c) => c.toUpperCase())}
            </strong>

            <div>
              {typeof value === "object" && value !== null ? (
                <ReadableData data={value} />
              ) : (
                <span>{String(value)}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return <span>{String(data)}</span>;
}


function AgentPanel({ title, subtitle, type, data }) {
  const available =
    data !== undefined && data !== null;

  return (
    <details className="module8-agent">
      <summary className="module8-agent-summary">
        <div className="module8-agent-info">
          <span className="module8-agent-icon">▤</span>

          <div>
            <h3>{title}</h3>
            <p>{subtitle}</p>
          </div>
        </div>

        <div className="module8-agent-right">
          <span className="module8-agent-type">
            {type}
          </span>
          <span className="module8-agent-arrow">⌄</span>
        </div>
      </summary>

      <div className="module8-agent-content">
        {!available ? (
          <p className="module8-muted">
            No output was returned by this agent.
          </p>
        ) : (
          <>
            <AgentTable data={data} />

            <AgentGraph data={data} />
          </>
        )}
      </div>
    </details>
  );
}


/* Convert agent output into a readable table */


function AgentTable({ data }) {
  if (data === null || data === undefined) {
    return <p className="module8-muted">Technical results unavailable.</p>;
  }

  if (typeof data !== "object") {
    return (
      <table className="module8-agent-table">
        <tbody>
          <tr>
            <th>Result</th>
            <td>{String(data)}</td>
          </tr>
        </tbody>
      </table>
    );
  }

  if (Array.isArray(data)) {
    if (data.length === 0) {
      return <p className="module8-muted">No technical records returned.</p>;
    }

    if (data.every(x => x && typeof x === "object" && !Array.isArray(x))) {
      const columns = [...new Set(data.flatMap(x => Object.keys(x)))];

      return (
        <div className="module8-agent-table-wrap">
          <table className="module8-agent-table">
            <thead>
              <tr>
                {columns.map(key => <th key={key}>{formatKey(key)}</th>)}
              </tr>
            </thead>
            <tbody>
              {data.map((item, index) => (
                <tr key={index}>
                  {columns.map(key => (
                    <td key={key}>{formatValue(item[key])}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    return (
      <div className="module8-list">
        {data.map((item, index) => (
          <div className="module8-list-item" key={index}>
            <ReadableData data={item} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="module8-agent-table-wrap">
      <table className="module8-agent-table">
        <thead>
          <tr>
            <th>Technical Indicator</th>
            <th>Analysis Result</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(data).map(([key, value]) => (
            <tr key={key}>
              <td>{formatKey(key)}</td>
              <td>
                {typeof value === "object" && value !== null
                  ? <ReadableData data={value} />
                  : formatValue(value)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
/* Format values without displaying raw JSON */

function formatKey(key) {
  return String(key)
    .replaceAll("_", " ")
    .replace(/\b\w/g, char => char.toUpperCase());
}

function formatValue(value) {
  if (value === null || value === undefined) {
    return "Not available";
  }

  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  return String(value);
}


/* Draw a graph when an array contains date + numeric data */

function AgentGraph({ data }) {
  const records = findGraphRecords(data);

  if (!records) return null;

  const dateKey = Object.keys(records[0]).find(key =>
    /date|time|timestamp/i.test(key)
  );

  const preferredKeys = [
    "close",
    "closing_price",
    "price",
    "value"
  ];

  const numericKeys = Object.keys(records[0]).filter(key => {
    return records.some(item => {
      const value = Number(item[key]);
      return item[key] !== null &&
        item[key] !== "" &&
        Number.isFinite(value);
    });
  });

  const valueKey =
    preferredKeys.find(key =>
      numericKeys.some(
        item => item.toLowerCase() === key
      )
    ) || numericKeys.find(key => key !== dateKey);

  if (!valueKey) return null;

  const points = records
    .map((item, index) => ({
      label: dateKey ? item[dateKey] : `Record ${index + 1}`,
      value: Number(item[valueKey])
    }))
    .filter(item => Number.isFinite(item.value));

  if (points.length < 2) return null;

  const width = 700;
  const height = 230;
  const padding = 30;

  const values = points.map(item => item.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const coordinates = points.map((item, index) => {
    const x =
      padding +
      (index / (points.length - 1)) *
      (width - padding * 2);

    const y =
      height -
      padding -
      ((item.value - min) / range) *
      (height - padding * 2);

    return `${x},${y}`;
  }).join(" ");

  return (
    <div className="module8-graph-card">
      <h4>{formatKey(valueKey)} Trend</h4>

      <p className="module8-muted">
        Graph generated from the numerical data returned by this agent.
      </p>

      <div className="module8-graph-scroll">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="module8-agent-chart"
          role="img"
          aria-label={`${formatKey(valueKey)} trend graph`}
        >
          {[0, 1, 2, 3].map(index => {
            const y =
              padding +
              index * ((height - padding * 2) / 3);

            return (
              <line
                key={index}
                x1={padding}
                y1={y}
                x2={width - padding}
                y2={y}
                stroke="#e6eaf1"
                strokeDasharray="4 4"
              />
            );
          })}

          <polyline
            points={coordinates}
            fill="none"
            stroke="#7135c8"
            strokeWidth="3"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="module8-graph-labels">
        <span>{String(points[0].label)}</span>
        <strong>
          {formatKey(valueKey)}: {points[points.length - 1].value}
        </strong>
        <span>{String(points[points.length - 1].label)}</span>
      </div>
    </div>
  );
}


/* Locate a suitable array of numerical records */

function findGraphRecords(data, depth = 0) {
  if (!data || depth > 5) return null;

  if (
    Array.isArray(data) &&
    data.length >= 2 &&
    data.every(
      item => item && typeof item === "object" && !Array.isArray(item)
    )
  ) {
    const hasNumericField = data.some(item =>
      Object.values(item).some(value =>
        value !== null &&
        value !== "" &&
        Number.isFinite(Number(value))
      )
    );

    if (hasNumericField) return data;
  }

  if (typeof data === "object" && !Array.isArray(data)) {
    for (const value of Object.values(data)) {
      const result = findGraphRecords(value, depth + 1);
      if (result) return result;
    }
  }

  return null;
}

