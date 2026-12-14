import { Pool } from "@neondatabase/serverless";
import { rowsToDeskData } from "./mappers";
import type { DeskRows } from "./mappers";
import { ITEMS } from "./ration-desk";
import type { DeskData, Family, Item } from "./ration-desk";

const NOT_CONFIGURED = "The database is not set up. Add DATABASE_URL and try again.";
const UNREACHABLE = "The database cannot be reached right now. Please try again.";

function connectionString(): string {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error(NOT_CONFIGURED);
  return url;
}

export async function loadRows(): Promise<DeskRows> {
  const pool = new Pool({ connectionString: connectionString() });
  try {
    const families = await pool.query(
      "select cnic, name, phone, area, members, income, status from families order by registered_at, cnic",
    );
    const stock = await pool.query("select item, quantity from stock");
    const rations = await pool.query(
      "select slip, cnic, given_on, flour, rice, sugar, oil, daal from rations order by id",
    );
    const state = await pool.query("select slip_count from desk_state where id = 1");

    return {
      families: families.rows,
      stock: stock.rows,
      rations: rations.rows,
      slipCount: state.rows[0]?.slip_count ?? 0,
    };
  } finally {
    await pool.end();
  }
}

export async function loadData(): Promise<DeskData> {
  return rowsToDeskData(await loadRows());
}

export async function insertFamily(family: Family): Promise<void> {
  const pool = new Pool({ connectionString: connectionString() });
  try {
    await pool.query(
      `insert into families (cnic, name, phone, area, members, income, status)
       values ($1, $2, $3, $4, $5, $6, $7)
       on conflict (cnic) do nothing`,
      [family.cnic, family.name, family.phone, family.area, family.members, family.income, family.status],
    );
  } finally {
    await pool.end();
  }
}

export async function approveFamily(cnic: string, supervisorEmail: string): Promise<boolean> {
  const pool = new Pool({ connectionString: connectionString() });
  try {
    const result = await pool.query(
      `update families
          set status = 'eligible', approved_by = $2, approved_at = now()
        where cnic = $1 and status = 'review'
        returning cnic`,
      [cnic, supervisorEmail],
    );
    return result.rowCount === 1;
  } finally {
    await pool.end();
  }
}

export async function setStock(item: Item, quantity: number): Promise<void> {
  const pool = new Pool({ connectionString: connectionString() });
  try {
    await pool.query("update stock set quantity = $2 where item = $1", [item, quantity]);
  } finally {
    await pool.end();
  }
}

/**
 * Gives one ration inside one transaction: slip number, stock and the ration row
 * are all written together, so a failure changes nothing.
 */
export async function giveRation(cnic: string, date: string, rationPackage: Record<Item, number>) {
  const pool = new Pool({ connectionString: connectionString() });
  const client = await pool.connect();
  try {
    await client.query("begin");

    const state = await client.query(
      "update desk_state set slip_count = slip_count + 1 where id = 1 returning slip_count",
    );
    const slip = String(state.rows[0].slip_count);

    for (const item of ITEMS) {
      const updated = await client.query(
        "update stock set quantity = quantity - $2 where item = $1 and quantity >= $2",
        [item, rationPackage[item]],
      );
      if (updated.rowCount === 0) throw new Error("Not enough stock for this package.");
    }

    await client.query(
      `insert into rations (slip, cnic, given_on, month, flour, rice, sugar, oil, daal)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        slip,
        cnic,
        date,
        date.slice(0, 7),
        rationPackage.flour,
        rationPackage.rice,
        rationPackage.sugar,
        rationPackage.oil,
        rationPackage.daal,
      ],
    );

    await client.query("commit");
    return { ok: true as const, slip };
  } catch (error) {
    await client.query("rollback");
    return { ok: false as const, error: error instanceof Error ? error.message : UNREACHABLE };
  } finally {
    client.release();
    await pool.end();
  }
}
