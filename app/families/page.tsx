"use client";

import { useEffect, useState } from "react";
import { AREAS, createRationDesk, formatCnic, maskCnic } from "@/lib/ration-desk";
import type { Family, FamilyInput, Status } from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk";

const STATUS_LABEL: Record<Status, string> = {
  eligible: "Eligible",
  review: "Review",
  not_eligible: "Not eligible",
};

type FormState = {
  name: string;
  cnic: string;
  phone: string;
  area: string;
  members: string;
  income: string;
};

const EMPTY_FORM: FormState = {
  name: "",
  cnic: "",
  phone: "",
  area: AREAS[0],
  members: "",
  income: "",
};

function toNumber(value: string): number {
  return value.trim() === "" ? NaN : Number(value);
}

export default function FamiliesPage() {
  const [desk, setDesk] = useState(() => createRationDesk());
  const [families, setFamilies] = useState<Family[]>([]);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return;
    const loaded = createRationDesk(JSON.parse(saved));
    setDesk(loaded);
    setFamilies((loaded.getData() as { families: Family[] }).families);
  }, []);

  function update(field: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const input: FamilyInput = {
      name: form.name,
      cnic: form.cnic,
      phone: form.phone,
      area: form.area,
      members: toNumber(form.members),
      income: toNumber(form.income),
    };
    const result = desk.registerFamily(input);
    if (!result.ok) {
      setError(result.error);
      setMessage("");
      return;
    }
    setError("");
    setMessage(`Saved. Status: ${STATUS_LABEL[result.status]}.`);
    setFamilies((desk.getData() as { families: Family[] }).families);
    setForm(EMPTY_FORM);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(desk.getData()));
  }

  return (
    <main>
      <nav>
        <a href="/">Home</a> · <a href="/families">Families</a> · <a href="/stock">Stock</a> ·{" "}
        <a href="/distribute">Distribution</a> · <a href="/report">Report</a>
      </nav>

      <h1>Families</h1>

      <form onSubmit={submit}>
        <p>
          <label>
            Head of the family <input value={form.name} onChange={(e) => update("name", e.target.value)} />
          </label>
        </p>
        <p>
          <label>
            CNIC <input value={form.cnic} onChange={(e) => update("cnic", formatCnic(e.target.value))} placeholder="42101-1234567-1" />
          </label>
        </p>
        <p>
          <label>
            Phone <input value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="03001234567" />
          </label>
        </p>
        <p>
          <label>
            Area{" "}
            <select value={form.area} onChange={(e) => update("area", e.target.value)}>
              {AREAS.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </label>
        </p>
        <p>
          <label>
            Family members <input value={form.members} onChange={(e) => update("members", e.target.value)} />
          </label>
        </p>
        <p>
          <label>
            Monthly income (rupees) <input value={form.income} onChange={(e) => update("income", e.target.value)} />
          </label>
        </p>
        <button type="submit">Register</button>
      </form>

      {error !== "" && <p role="alert">{error}</p>}
      {message !== "" && <p>{message}</p>}

      <h2>Registered families</h2>
      {families.length === 0 ? (
        <p>No families yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>CNIC</th>
              <th>Area</th>
              <th>Members</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {families.map((family) => (
              <tr key={family.cnic}>
                <td>{family.name}</td>
                <td>{maskCnic(family.cnic)}</td>
                <td>{family.area}</td>
                <td>{family.members}</td>
                <td>{STATUS_LABEL[family.status]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
