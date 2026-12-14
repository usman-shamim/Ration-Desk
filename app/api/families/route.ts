import { NextResponse } from "next/server";
import { createRationDesk, formatCnic } from "@/lib/ration-desk";
import type { FamilyInput } from "@/lib/ration-desk";
import { insertFamily, loadData } from "@/lib/db";

export const dynamic = "force-dynamic";

const UNAVAILABLE = { ok: false, error: "The database cannot be reached right now. Please try again." };

export async function GET() {
  try {
    const data = (await loadData()) as { families: unknown[] };
    return NextResponse.json({ ok: true, families: data.families });
  } catch {
    return NextResponse.json(UNAVAILABLE, { status: 503 });
  }
}

export async function POST(request: Request) {
  let input: FamilyInput;
  try {
    input = (await request.json()) as FamilyInput;
  } catch {
    return NextResponse.json({ ok: false, error: "Bad request." }, { status: 400 });
  }

  try {
    const desk = createRationDesk(await loadData());
    const result = desk.registerFamily(input);
    if (!result.ok) return NextResponse.json(result, { status: 400 });

    const family = desk.getFamily(formatCnic(input.cnic));
    if (!family) return NextResponse.json({ ok: false, error: "Could not save the family." }, { status: 500 });

    await insertFamily(family);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(UNAVAILABLE, { status: 503 });
  }
}
