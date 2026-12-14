import { NextResponse } from "next/server";
import { createRationDesk } from "@/lib/ration-desk";
import { loadData } from "@/lib/db";

export const dynamic = "force-dynamic";

const UNAVAILABLE = { ok: false, error: "The database cannot be reached right now. Please try again." };

export async function GET(request: Request) {
  const month = new URL(request.url).searchParams.get("month") ?? "";
  if (!/^\d{4}-\d{2}$/.test(month)) {
    return NextResponse.json({ ok: false, error: "Month must look like 2026-12." }, { status: 400 });
  }

  try {
    const desk = createRationDesk(await loadData());
    return NextResponse.json({ ok: true, report: desk.getMonthlyReport(month) });
  } catch {
    return NextResponse.json(UNAVAILABLE, { status: 503 });
  }
}
