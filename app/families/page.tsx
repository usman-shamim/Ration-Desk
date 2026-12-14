"use client";

import { useEffect, useState } from "react";
import { AREAS, formatCnic, maskCnic } from "@/lib/ration-desk";
import type { Family, FamilyInput, Status } from "@/lib/ration-desk";
import Header from "../header";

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
  const [families, setFamilies] = useState<Family[]>([]);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [role, setRole] = useState<"supervisor" | "volunteer">("volunteer");
  const [loading, setLoading] = useState(true);

  async function loadFamilies() {
    setLoading(true);
    try {
      const response = await fetch("/api/families");
      const data = await response.json();
      if (!response.ok || !data.ok) {
        setError(data.error ?? "The database cannot be reached right now.");
        return;
      }
      setFamilies(data.families as Family[]);
    } catch {
      setError("The database cannot be reached right now.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadFamilies();
    void (async () => {
      try {
        const response = await fetch("/api/me");
        const data = await response.json();
        if (data.ok && data.role === "supervisor") setRole("supervisor");
      } catch {
        // A volunteer by default; the server still decides on approval.
      }
    })();
  }, []);

  async function approve(cnic: string) {
    try {
      const response = await fetch(`/api/families/${encodeURIComponent(cnic)}/approve`, { method: "POST" });
      const data = await response.json();
      if (!data.ok) {
        setError(data.error ?? "The family was not approved.");
        return;
      }
      setError("");
      setMessage(`Approved ${maskCnic(cnic)}. The family is now eligible.`);
      await loadFamilies();
    } catch {
      setError("The database cannot be reached right now.");
    }
  }

  function update(field: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const input: FamilyInput = {
      name: form.name,
      cnic: form.cnic,
      phone: form.phone,
      area: form.area,
      members: toNumber(form.members),
      income: toNumber(form.income),
    };

    try {
      const response = await fetch("/api/families", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const result = await response.json();
      if (!result.ok) {
        setError(result.error ?? "The family was not saved.");
        setMessage("");
        return;
      }
      setError("");
      setMessage(`Saved. Status: ${STATUS_LABEL[result.status as Status]}.`);
      setForm(EMPTY_FORM);
      await loadFamilies();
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

      <h1>Families</h1>

      <Header />
      <form onSubmit={submit}>
        <p>
          <label>
            Head of the family{" "}
            <input value={form.name} onChange={(e) => update("name", e.target.value)} autoComplete="name" />
          </label>
        </p>
        <p>
          <label>
            CNIC{" "}
            <input
              value={form.cnic}
              onChange={(e) => update("cnic", formatCnic(e.target.value))}
              placeholder="42101-1234567-1"
              inputMode="numeric"
            />
          </label>
        </p>
        <p>
          <label>
            Phone{" "}
            <input
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              value={form.phone}
              onChange={(e) => update("phone", e.target.value)}
              placeholder="03001234567"
            />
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
            Family members{" "}
            <input inputMode="numeric" value={form.members} onChange={(e) => update("members", e.target.value)} />
          </label>
        </p>
        <p>
          <label>
            Monthly income (rupees){" "}
            <input inputMode="numeric" value={form.income} onChange={(e) => update("income", e.target.value)} />
          </label>
        </p>
        <button type="submit">Register</button>
      </form>

      {error !== "" && <p role="alert">{error}</p>}
      {message !== "" && (
        <p className="notice" role="status">
          {message}
        </p>
      )}

      {role === "supervisor" && families.some((family) => family.status === "review") && (
        <>
          <h2>Waiting for review</h2>
          <div className="table-scroll">
            <table>
              <caption>Families waiting for a supervisor</caption>
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">CNIC</th>
                  <th scope="col">Area</th>
                  <th scope="col">
                    <span className="sr-only">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {families
                  .filter((family) => family.status === "review")
                  .map((family) => (
                    <tr key={family.cnic}>
                      <td>{family.name}</td>
                      <td>{maskCnic(family.cnic)}</td>
                      <td>{family.area}</td>
                      <td>
                        <button onClick={() => approve(family.cnic)}>
                          Approve <span className="sr-only">{maskCnic(family.cnic)}</span>
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <h2>Registered families</h2>
      {loading ? (
        <p role="status">Loading families…</p>
      ) : families.length === 0 ? (
        <p>No families yet. Register the first family above.</p>
      ) : (
        <div className="table-scroll">
          <table>
            <caption>Every family registered at the desk</caption>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">CNIC</th>
                <th scope="col">Area</th>
                <th scope="col">Members</th>
                <th scope="col">Status</th>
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
        </div>
      )}
    </main>
  );
}
