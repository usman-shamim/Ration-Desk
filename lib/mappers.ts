import { ITEMS } from "./ration-desk";
import type { DeskData, Family, Item, Status } from "./ration-desk";

export type FamilyRow = {
  cnic: string;
  name: string;
  phone: string;
  area: string;
  members: number;
  income: number;
  status: string;
  approved_by?: string | null;
  approved_at?: string | Date | null;
};

export type StockRow = { item: string; quantity: number };

export type RationRow = {
  slip: string;
  cnic: string;
  given_on: string | Date;
  flour: number;
  rice: number;
  sugar: number;
  oil: number;
  daal: number;
};

export type DeskRows = {
  families: FamilyRow[];
  stock: StockRow[];
  rations: RationRow[];
  slipCount: number;
};

function isoDate(value: string | Date): string {
  return value instanceof Date ? value.toISOString().slice(0, 10) : value.slice(0, 10);
}

/** Turns database rows into the same plain data the rules already accept, so no rule changes. */
export function rowsToDeskData(rows: DeskRows): DeskData {
  const families: Family[] = rows.families.map((row) => ({
    name: row.name,
    cnic: row.cnic,
    phone: row.phone,
    area: row.area,
    members: row.members,
    income: row.income,
    status: row.status as Status,
  }));

  const stock: Record<Item, number> = { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
  for (const row of rows.stock) {
    if ((ITEMS as readonly string[]).includes(row.item)) stock[row.item as Item] += row.quantity;
  }

  const rations = rows.rations.map((row) => ({
    slip: row.slip,
    cnic: row.cnic,
    date: isoDate(row.given_on),
    package: { flour: row.flour, rice: row.rice, sugar: row.sugar, oil: row.oil, daal: row.daal },
  }));

  return { families, stock, rations, slipCount: rows.slipCount };
}
