import { NextResponse } from "next/server";
import { authConfigured, getAuth } from "@/lib/auth/server";
import { canApprove, parseSupervisors } from "@/lib/roles";
import { approveFamily } from "@/lib/db";
import { formatCnic } from "@/lib/ration-desk";

export const dynamic = "force-dynamic";

export async function POST(_request: Request, { params }: { params: Promise<{ cnic: string }> }) {
  const { cnic } = await params;

  if (!authConfigured) {
    return NextResponse.json({ ok: false, error: "Sign-in is not configured." }, { status: 503 });
  }

  let email = "";
  try {
    const { data } = await getAuth().getSession();
    email = data?.user?.email ?? "";
  } catch {
    return NextResponse.json({ ok: false, error: "Sign-in cannot be reached right now." }, { status: 503 });
  }

  if (email === "") {
    return NextResponse.json({ ok: false, error: "Sign in first." }, { status: 401 });
  }

  if (!canApprove(email, parseSupervisors(process.env.SUPERVISOR_EMAILS))) {
    return NextResponse.json({ ok: false, error: "Only a supervisor can approve a family." }, { status: 403 });
  }

  try {
    const approved = await approveFamily(formatCnic(decodeURIComponent(cnic)), email);
    if (!approved) {
      return NextResponse.json({ ok: false, error: "This family is not waiting for review." }, { status: 409 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "The database cannot be reached right now." }, { status: 503 });
  }
}
