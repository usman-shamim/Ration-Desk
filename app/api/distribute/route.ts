import { NextResponse } from "next/server";
import { createRationDesk, formatCnic, maskCnic } from "@/lib/ration-desk";
import { giveRation, loadData } from "@/lib/db";

export const dynamic = "force-dynamic";

const UNAVAILABLE = { ok: false, error: "The database cannot be reached right now. Please try again." };

export async function POST(request: Request) {
  let body: { cnic?: string; date?: string };
  try {
    body = (await request.json()) as { cnic?: string; date?: string };
  } catch {
    return NextResponse.json({ ok: false, error: "Bad request." }, { status: 400 });
  }

  const cnic = body.cnic ?? "";
  const date = body.date ?? "";

  try {
    const desk = createRationDesk(await loadData());
    const result = desk.distribute(cnic, date);
    if (!result.ok) return NextResponse.json(result, { status: 400 });

    const saved = await giveRation(formatCnic(cnic), date, result.package);
    if (!saved.ok) return NextResponse.json({ ok: false, error: saved.error }, { status: 400 });

    const family = desk.getFamily(cnic);
    return NextResponse.json({
      ok: true,
      slip: saved.slip,
      package: result.package,
      family: {
        name: family?.name ?? "",
        cnic: maskCnic(formatCnic(cnic)),
        area: family?.area ?? "",
        members: family?.members ?? 0,
      },
      stock: desk.getStock(),
      low: desk.getLowStockItems(),
    });
  } catch {
    return NextResponse.json(UNAVAILABLE, { status: 503 });
  }
}
