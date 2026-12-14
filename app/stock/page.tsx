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

const EMPTY_STOCK: Stock = { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };

export default function StockPage() {
  const [stock, setStock] = useState<Stock>(EMPTY_STOCK);
  const [low, setLow] = useState<Item[]>([...ITEMS]);
  const [item, setItem] = useState<Item>(ITEMS[0]);
  const [quantity, setQuantity] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadStock() {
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
    <main>
      <nav>
        <a href="/">Home</a> · <a href="/families">Families</a> · <a href="/stock">Stock</a> ·{" "}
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
            Quantity <input value={quantity} onChange={(e) => setQuantity(e.target.value)} />
          </label>
        </p>
        <button type="submit">Add stock</button>
      </form>

      {error !== "" && <p role="alert">{error}</p>}
      {message !== "" && <p>{message}</p>}

      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th>Amount</th>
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

      {low.length > 0 && <p role="status">Running low: {low.join(", ")}.</p>}

      <h2>Packages</h2>
      <table>
        <thead>
          <tr>
            <th>Package</th>
            {ITEMS.map((name) => (
              <th key={name}>{name}</th>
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
    </main>
  );
}
