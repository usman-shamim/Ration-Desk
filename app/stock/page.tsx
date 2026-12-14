"use client";

import { useEffect, useState } from "react";
import { ITEMS, packageFor } from "@/lib/ration-desk";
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

export default function StockPage() {
  const [stock, setStock] = useState<Stock | null>(null);
  const [low, setLow] = useState<Item[] | null>(null);
  const [item, setItem] = useState<Item>(ITEMS[0]);
  const [quantity, setQuantity] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadStock() {
    setLoading(true);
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
  }

  useEffect(() => {
    void loadStock();
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const amount = quantity.trim() === "" ? NaN : Number(quantity);

    try {
      const response = await fetch("/api/stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ item, quantity: amount }),
      });
      const data = await response.json();
      if (!data.ok) {
        setError(data.error ?? "The stock was not added.");
        setMessage("");
        return;
      }
      setError("");
      setMessage(`Added ${amount} ${UNIT[item]} of ${item}.`);
      setStock(data.stock as Stock);
      setLow(data.low as Item[]);
      setQuantity("");
    } catch {
      setError("The database cannot be reached right now.");
    }
  }

  const small = packageFor(4);
  const large = packageFor(5);

  return (
    <main id="main">
      <nav aria-label="Primary">
        <a className="brand" href="/">Ration Desk</a>
        <a href="/families">Families</a> · <a href="/stock">Stock</a> ·{" "}
        <a href="/distribute">Distribution</a> · <a href="/report">Report</a>
      </nav>

      <h1>Stock</h1>
      <Header />

      <form onSubmit={submit}>
        <p>
          <label>
            Item{" "}
            <select value={item} onChange={(e) => setItem(e.target.value as Item)}>
              {ITEMS.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        </p>
        <p>
          <label>
            Quantity{" "}
            <input inputMode="numeric" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
          </label>
        </p>
        <button type="submit">Add stock</button>
      </form>

      {error !== "" && <p role="alert">{error}</p>}
      {message !== "" && (
        <p className="notice" role="status">
          {message}
        </p>
      )}

      {loading || stock === null ? (
        <p role="status">Checking stock…</p>
      ) : (
        <>
          <div className="table-scroll">
            <table>
              <caption>Stock on hand</caption>
              <thead>
                <tr>
                  <th scope="col">Item</th>
                  <th scope="col">Amount</th>
                </tr>
              </thead>
              <tbody>
                {ITEMS.map((name) => (
                  <tr key={name}>
                    <td>{name}</td>
                    <td>
                      {stock[name]} {UNIT[name]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {low !== null && low.length > 0 && (
            <p className="low-stock" role="status">
              Running low: {low.join(", ")}.
            </p>
          )}
        </>
      )}

      <h2>Packages</h2>
      <div className="table-scroll">
        <table>
          <caption>Package sizes by family size</caption>
          <thead>
            <tr>
              <th scope="col">Package</th>
              {ITEMS.map((name) => (
                <th key={name} scope="col">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Small (1 to 4 members)</td>
              {ITEMS.map((name) => (
                <td key={name}>{small[name]}</td>
              ))}
            </tr>
            <tr>
              <td>Large (5 or more members)</td>
              {ITEMS.map((name) => (
                <td key={name}>{large[name]}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </main>
  );
}
