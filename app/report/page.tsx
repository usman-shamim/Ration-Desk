"use client";

import { useEffect, useState } from "react";
import { AREAS, ITEMS, createRationDesk, maskCnic, monthlyReportCsv } from "@/lib/ration-desk";
import type { Family, Item, MonthlyReport } from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk";

export default function ReportPage() {
  const [desk, setDesk] = useState(() => createRationDesk());
  const [families, setFamilies] = useState<Family[]>([]);
  const [month, setMonth] = useState("");
  const [report, setReport] = useState<MonthlyReport | null>(null);

  function show(data: ReturnType<typeof createRationDesk>, value: string) {
    setReport(/^\d{4}-\d{2}$/.test(value) ? data.getMonthlyReport(value) : null);
  }

  useEffect(() => {
    setMonth(new Date().toISOString().slice(0, 7));

    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return;
    const loaded = createRationDesk(JSON.parse(saved));
    setDesk(loaded);
    setFamilies((loaded.getData() as { families: Family[] }).families);
    show(loaded, new Date().toISOString().slice(0, 7));
  }, []);

  function changeMonth(value: string) {
    setMonth(value);
    show(desk, value);
  }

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
    <main>
      <nav>
        <a href="/">Home</a> · <a href="/families">Families</a> · <a href="/stock">Stock</a> ·{" "}
        <a href="/distribute">Distribution</a> · <a href="/report">Report</a>
      </nav>

      <h1>Monthly report</h1>

      <p>
        <label>
          Month <input type="month" value={month} onChange={(e) => changeMonth(e.target.value)} />
        </label>
      </p>

      {report && (
        <>
          <p>Families served: {report.familiesServed}</p>

          <h2>By area</h2>
          <table>
            <thead>
              <tr>
                <th>Area</th>
                <th>Families served</th>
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

          <h2>Stock used</h2>
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Used</th>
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
