"use client";

import { useEffect, useState } from "react";
import { ITEMS, createRationDesk, formatCnic, maskCnic, packageFor } from "@/lib/ration-desk";
import type { Item } from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk";

const UNIT: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

type Stock = Record<Item, number>;

const EMPTY_STOCK: Stock = { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };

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
  const [desk, setDesk] = useState(() => createRationDesk());
  const [stock, setStock] = useState<Stock>(EMPTY_STOCK);
  const [low, setLow] = useState<Item[]>([...ITEMS]);
  const [cnic, setCnic] = useState("");
  const [date, setDate] = useState("");
  const [slip, setSlip] = useState<Slip | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setDate(new Date().toISOString().slice(0, 10));
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return;
    const loaded = createRationDesk(JSON.parse(saved));
    setDesk(loaded);
    setStock(loaded.getStock());
    setLow(loaded.getLowStockItems());
  }, []);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const result = desk.distribute(cnic, date);
    if (!result.ok) {
      setError(result.error);
      setSlip(null);
      return;
    }

    const family = desk.getFamily(cnic);
    setError("");
    setSlip({
      slip: result.slip,
      name: family?.name ?? "",
      cnic: maskCnic(formatCnic(cnic)),
      area: family?.area ?? "",
      date,
      size: (family?.members ?? 0) >= 5 ? "Large" : "Small",
      amounts: result.package,
    });
    setStock(desk.getStock());
    setLow(desk.getLowStockItems());
    setCnic("");
    localStorage.setItem(STORAGE_KEY, JSON.stringify(desk.getData()));
  }

  return (
    <main>
      <nav>
        <a href="/">Home</a> · <a href="/families">Families</a> · <a href="/stock">Stock</a> ·{" "}
        <a href="/distribute">Distribution</a> · <a href="/report">Report</a>
      </nav>

      <h1>Distribution day</h1>

      <form onSubmit={submit}>
        <p>
          <label>
            CNIC{" "}
            <input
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
        <section>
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
      <ul>
        {ITEMS.map((item) => (
          <li key={item}>
            {item}: {stock[item]} {UNIT[item]}
          </li>
        ))}
      </ul>
      {low.length > 0 && <p role="status">Running low: {low.join(", ")}.</p>}
    </main>
  );
}
