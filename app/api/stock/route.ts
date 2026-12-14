import { NextResponse } from "next/server";
import { createRationDesk } from "@/lib/ration-desk";
import type { Item } from "@/lib/ration-desk";
import { loadData, setStock } from "@/lib/db";

export const dynamic = "force-dynamic";

const UNAVAILABLE = { ok: false, error: "The database cannot be reached right now. Please try again." };

export async function GET() {
  try {
    const desk = createRationDesk(await loadData());
    return NextResponse.json({ ok: true, stock: desk.getStock(), low: desk.getLowStockItems() });
  } catch {
    return NextResponse.json(UNAVAILABLE, { status: 503 });
  }
}

export async function POST(request: Request) {
  let body: { item?: string; quantity?: number };
  try {
    body = (await request.json()) as { item?: string; quantity?: number };
  } catch {
    return NextResponse.json({ ok: false, error: "Bad request." }, { status: 400 });
  }

  try {
    const desk = createRationDesk(await loadData());
    const result = desk.addStock(body.item ?? "", body.quantity ?? Number.NaN);
    if (!result.ok) return NextResponse.json(result, { status: 400 });

    await setStock(body.item as Item, desk.getStock()[body.item as Item]);
    return NextResponse.json({ ok: true, stock: desk.getStock(), low: desk.getLowStockItems() });
  } catch {
    return NextResponse.json(UNAVAILABLE, { status: 503 });
  }
}
