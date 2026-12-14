import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { authConfigured, getAuth } from "@/lib/auth/server";

type Guard = (request: NextRequest) => Response | Promise<Response>;

let guard: Guard | null = null;

export default function proxy(request: NextRequest) {
  if (!authConfigured) return NextResponse.next();

  guard ??= getAuth().middleware({
    loginUrl: "/sign-in",
    publicRoutes: ["/sign-in", "/sign-up"],
  }) as unknown as Guard;

  return guard(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/auth|api/me).*)"],
};
