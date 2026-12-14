import { NextResponse } from "next/server";
import { authConfigured, getAuth } from "@/lib/auth/server";
import { parseSupervisors, roleFor } from "@/lib/roles";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!authConfigured) {
    return NextResponse.json({ ok: false, error: "Sign-in is not configured." }, { status: 503 });
  }

  try {
    const { data } = await getAuth().getSession();
    const email = data?.user?.email ?? "";
    const role = roleFor(email, parseSupervisors(process.env.SUPERVISOR_EMAILS));
    return NextResponse.json({ ok: true, email, role });
  } catch {
    return NextResponse.json({ ok: false, error: "Sign-in cannot be reached right now." }, { status: 503 });
  }
}
