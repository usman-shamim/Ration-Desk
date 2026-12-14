"use client";

import { useEffect, useState } from "react";
import { ITEMS, formatCnic } from "@/lib/ration-desk";
import type { Item } from "@/lib/ration-desk";
import Header from "../header";

const UNIT: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

type Stock = Record<Item, number>;

type Slip = {
  slip: string;
  name: string;
  cnic: string;
  area: string;
  date: string;
  size: string;
  amounts: Record<Item, number>;
};

export default function DistributePage() {
  const [stock, setStock] = useState<Stock | null>(null);
  const [low, setLow] = useState<Item[] | null>(null);
  const [cnic, setCnic] = useState("");
  const [date, setDate] = useState("");
  const [slip, setSlip] = useState<Slip | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setDate(new Date().toISOString().slice(0, 10));

    void (async () => {
      try {
        const response = await fetch("/api/stock");
        const data = await response.json();
        if (!response.ok || !data.ok) {
          setError(data.error ?? "The database cannot be reached right now.");
          return;
        }
        setStock(data.stock as Stock);
        setLow(data.low as Item[]);
      } catch {
        setError("The database cannot be reached right now.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();

    try {
      const response = await fetch("/api/distribute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cnic, date }),
      });
      const data = await response.json();
      if (!data.ok) {
        setError(data.error ?? "The ration was not given.");
        setSlip(null);
        return;
      }

      setError("");
      setSlip({
        slip: data.slip,
        name: data.family.name,
        cnic: data.family.cnic,
        area: data.family.area,
        date,
        size: data.family.members >= 5 ? "Large" : "Small",
        amounts: data.package as Record<Item, number>,
      });
      setStock(data.stock as Stock);
      setLow(data.low as Item[]);
      setCnic("");
    } catch {
      setError("The database cannot be reached right now.");
    }
  }

  return (
    <main id="main">
      <nav aria-label="Primary">
        <a className="brand" href="/">Ration Desk</a>
        <a href="/families">Families</a> · <a href="/stock">Stock</a> ·{" "}
        <a href="/distribute">Distribution</a> · <a href="/report">Report</a>
      </nav>

      <h1>Distribution day</h1>
      <Header />

      <form onSubmit={submit}>
        <p>
          <label>
            CNIC{" "}
            <input
              inputMode="numeric"
              value={cnic}
              onChange={(e) => setCnic(formatCnic(e.target.value))}
              placeholder="42101-1234567-1"
            />
          </label>
        </p>
        <p>
          <label>
            Date <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
        </p>
        <button type="submit">Give ration</button>
      </form>

      {error !== "" && <p role="alert">{error}</p>}

      {slip && (
        <section role="status">
          <h2>Slip {slip.slip}</h2>
          <p>
            {slip.name} · {slip.cnic} · {slip.area}
          </p>
          <p>
            {slip.date} · {slip.size} package
          </p>
          <ul>
            {ITEMS.map((item) => (
              <li key={item}>
                {item}: {slip.amounts[item]} {UNIT[item]}
              </li>
            ))}
          </ul>
        </section>
      )}

      <h2>Stock now</h2>
      {loading || stock === null ? (
        <p role="status">Checking stock…</p>
      ) : (
        <>
          <ul>
            {ITEMS.map((item) => (
              <li key={item}>
                {item}: {stock[item]} {UNIT[item]}
              </li>
            ))}
          </ul>
          {low !== null && low.length > 0 && (
            <p className="low-stock" role="status">
              Running low: {low.join(", ")}.
            </p>
          )}
        </>
      )}
    </main>
  );
}
