/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = FamilyInput & { status: Status };

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
};

const CNIC_SHAPE = /^\d{5}-\d{7}-\d$/;
const PHONE_SHAPE = /^03\d{9}$/;

const SMALL_PACKAGE: Record<Item, number> = { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };
const LARGE_PACKAGE: Record<Item, number> = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 };

type Ration = { slip: string; cnic: string; date: string; package: Record<Item, number> };

type SavedData = {
  families: Family[];
  stock: Record<Item, number>;
  rations: Ration[];
  slipCount: number;
};

/** What a family of this size gets (R13). */
export function packageFor(members: number): Record<Item, number> {
  return { ...(members >= 5 ? LARGE_PACKAGE : SMALL_PACKAGE) };
}

function emptyStock(): Record<Item, number> {
  return { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
}

function csvValue(value: string): string {
  return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

/** The report as a CSV file (R26). The CNIC is masked, so a downloaded file never carries a full one. */
export function monthlyReportCsv(month: string, report: MonthlyReport): string {
  const lines: string[] = [];
  lines.push(`Month,${csvValue(month)}`);
  lines.push(`Families served,${report.familiesServed}`);
  lines.push("Area,Families served");
  for (const area of AREAS) lines.push(`${csvValue(area)},${report.byArea[area]}`);
  lines.push("Item,Used");
  for (const item of ITEMS) lines.push(`${item},${report.stockUsed[item]}`);
  lines.push("CNIC");
  for (const cnic of report.notServed) lines.push(csvValue(maskCnic(cnic)));
  return lines.join("\n");
}

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  const parts = cnic.match(/^(\d{5})-\d{7}-(\d)$/);
  return parts ? `${parts[1]}-*******-${parts[2]}` : cnic;
}

/** Adds the dashes to 13 typed digits. Anything else keeps its digits so the check can refuse it. */
export function formatCnic(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.length <= 5) return digits;
  if (digits.length <= 12) return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
}

function statusFor(income: number, members: number): Status {
  const perPerson = income / members;
  if (perPerson <= 8000) return "eligible";
  if (perPerson <= 12000) return "review";
  return "not_eligible";
}

function fail(error: string): Fail {
  return { ok: false, error };
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const savedFamilies = (saved as Partial<SavedData> | undefined)?.families;
  const families: Family[] = Array.isArray(savedFamilies)
    ? savedFamilies.map((family) => ({ ...family }))
    : [];

  const savedStock = (saved as Partial<SavedData> | undefined)?.stock;
  const stock = emptyStock();
  for (const item of ITEMS) {
    const value = savedStock?.[item];
    if (typeof value === "number") stock[item] = value;
  }

  const savedRations = (saved as Partial<SavedData> | undefined)?.rations;
  const rations: Ration[] = Array.isArray(savedRations)
    ? savedRations.map((ration) => ({ ...ration, package: { ...ration.package } }))
    : [];

  const savedSlipCount = (saved as Partial<SavedData> | undefined)?.slipCount;
  let slipCount = typeof savedSlipCount === "number" ? savedSlipCount : 0;

  return {
    registerFamily(input) {
      const name = input.name.trim();
      const cnic = formatCnic(input.cnic);
      if (name === "") return fail("Enter the name of the head of the family.");
      if (!CNIC_SHAPE.test(cnic)) return fail("CNIC must be 13 digits, like 42101-1234567-1.");
      if (!PHONE_SHAPE.test(input.phone)) return fail("Phone must be 11 digits and start with 03.");
      if (!(AREAS as readonly string[]).includes(input.area)) return fail("Choose one of the five areas.");
      if (!Number.isInteger(input.members) || input.members < 1 || input.members > 20) {
        return fail("Family members must be a whole number from 1 to 20.");
      }
      if (!Number.isInteger(input.income) || input.income < 0) {
        return fail("Income must be a whole number of rupees.");
      }
      if (families.some((family) => family.cnic === cnic)) {
        return fail("This CNIC is already registered.");
      }

      const status = statusFor(input.income, input.members);
      families.push({ ...input, name, cnic, status });
      return { ok: true, status };
    },

    getFamily(cnic) {
      const normalized = formatCnic(cnic);
      return families.find((family) => family.cnic === normalized);
    },

    addStock(item, quantity) {
      if (!(ITEMS as readonly string[]).includes(item)) return fail("Choose one of the five items.");
      if (!Number.isInteger(quantity) || quantity <= 0) {
        return fail("Quantity must be a whole number above 0.");
      }
      stock[item as Item] += quantity;
      return { ok: true };
    },

    getStock() {
      return { ...stock };
    },

    getLowStockItems() {
      return ITEMS.filter((item) => stock[item] < SMALL_PACKAGE[item]);
    },

    distribute(cnic, date) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail("Date must look like 2026-12-14.");

      const family = families.find((item) => item.cnic === formatCnic(cnic));
      if (!family) return fail("This CNIC is not registered.");
      if (family.status === "review") return fail("This family is under review. No ration yet.");
      if (family.status === "not_eligible") return fail("This family is not eligible for ration.");

      const month = date.slice(0, 7);
      if (rations.some((ration) => ration.cnic === family.cnic && ration.date.slice(0, 7) === month)) {
        return fail("This family already got ration this month.");
      }

      const rationPackage = packageFor(family.members);
      if (ITEMS.some((item) => stock[item] < rationPackage[item])) {
        return fail("Not enough stock for this package.");
      }

      for (const item of ITEMS) stock[item] -= rationPackage[item];
      slipCount += 1;
      const slip = String(slipCount);
      rations.push({ slip, cnic: family.cnic, date, package: rationPackage });
      return { ok: true, slip, package: rationPackage };
    },

    getMonthlyReport(month) {
      const byArea: Record<Area, number> = {
        "Naya Nazimabad": 0,
        Orangi: 0,
        Korangi: 0,
        Lyari: 0,
        Malir: 0,
      };
      const stockUsed = emptyStock();
      const served = rations.filter((ration) => ration.date.slice(0, 7) === month);

      for (const ration of served) {
        const family = families.find((item) => item.cnic === ration.cnic);
        if (family) byArea[family.area as Area] += 1;
        for (const item of ITEMS) stockUsed[item] += ration.package[item];
      }

      const notServed = families
        .filter((family) => family.status === "eligible")
        .filter((family) => !served.some((ration) => ration.cnic === family.cnic))
        .map((family) => family.cnic);

      return { familiesServed: served.length, byArea, stockUsed, notServed };
    },

    getData() {
      return {
        families: families.map((family) => ({ ...family })),
        stock: { ...stock },
        rations: rations.map((ration) => ({ ...ration, package: { ...ration.package } })),
        slipCount,
      };
    },
  };
}
