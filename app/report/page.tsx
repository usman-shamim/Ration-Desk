"use client";

import { useEffect, useState } from "react";
import { AREAS, ITEMS, maskCnic, monthlyReportCsv } from "@/lib/ration-desk";
import type { Family, Item, MonthlyReport } from "@/lib/ration-desk";
import Header from "../header";

export default function ReportPage() {
  const [families, setFamilies] = useState<Family[]>([]);
  const [month, setMonth] = useState("");
  const [report, setReport] = useState<MonthlyReport | null>(null);
  const [error, setError] = useState("");

  async function show(value: string) {
    if (!/^\d{4}-\d{2}$/.test(value)) {
      setReport(null);
      return;
    }
    try {
      const response = await fetch(`/api/report?month=${encodeURIComponent(value)}`);
      const data = await response.json();
      if (!response.ok || !data.ok) {
        setError(data.error ?? "The database cannot be reached right now.");
        setReport(null);
        return;
      }
      setError("");
      setReport(data.report as MonthlyReport);
    } catch {
      setError("The database cannot be reached right now.");
    }
  }

  useEffect(() => {
    const thisMonth = new Date().toISOString().slice(0, 7);
    setMonth(thisMonth);
    void show(thisMonth);

    void (async () => {
      try {
        const response = await fetch("/api/families");
        const data = await response.json();
        if (response.ok && data.ok) setFamilies(data.families as Family[]);
      } catch {
        setError("The database cannot be reached right now.");
      }
    })();
  }, []);

  function download() {
    if (!report) return;
    const url = URL.createObjectURL(new Blob([monthlyReportCsv(month, report)], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `ration-report-${month}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main id="main">
      <nav aria-label="Primary">
        <a className="brand" href="/">Ration Desk</a>
        <a href="/families">Families</a> · <a href="/stock">Stock</a> ·{" "}
        <a href="/distribute">Distribution</a> · <a href="/report">Report</a>
      </nav>

      <h1>Monthly report</h1>
      <Header />

      <p>
        <label>
          Month{" "}
          <input
            type="month"
            value={month}
            onChange={(e) => {
              setMonth(e.target.value);
              void show(e.target.value);
            }}
          />
        </label>
      </p>

      {error !== "" && <p role="alert">{error}</p>}

      {!report && month !== "" && <p role="status">Loading the report…</p>}

      {report && (
        <>
          <p className="metric">
            <span>Families served</span> <strong>{report.familiesServed}</strong>
          </p>

          <h2>By area</h2>
          <div className="table-scroll">
            <table>
              <caption>Families served by area</caption>
              <thead>
                <tr>
                  <th scope="col">Area</th>
                  <th scope="col">Families served</th>
                </tr>
              </thead>
              <tbody>
                {AREAS.map((area) => (
                  <tr key={area}>
                    <td>{area}</td>
                    <td>{report.byArea[area]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2>Stock used</h2>
          <div className="table-scroll">
            <table>
              <caption>Stock used this month</caption>
              <thead>
                <tr>
                  <th scope="col">Item</th>
                  <th scope="col">Used</th>
                </tr>
              </thead>
              <tbody>
                {ITEMS.map((item: Item) => (
                  <tr key={item}>
                    <td>{item}</td>
                    <td>{report.stockUsed[item]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2>Eligible families not served</h2>
          {report.notServed.length === 0 ? (
            <p>Every eligible family got ration this month.</p>
          ) : (
            <ul>
              {report.notServed.map((cnic) => (
                <li key={cnic}>
                  {families.find((family) => family.cnic === cnic)?.name ?? "Family"} · {maskCnic(cnic)}
                </li>
              ))}
            </ul>
          )}

          <p>
            <button onClick={download}>Download CSV</button>
          </p>
        </>
      )}
    </main>
  );
}
