import { createNeonAuth } from "@neon/auth/next/server";

const baseUrl = process.env.NEON_AUTH_BASE_URL;
const secret = process.env.NEON_AUTH_COOKIE_SECRET;

export const authConfigured = Boolean(baseUrl && secret);

let instance: ReturnType<typeof createNeonAuth> | null = null;

/** Built on first use, so a build with no auth env vars still succeeds. */
export function getAuth() {
  if (!instance) {
    if (!baseUrl || !secret) {
      throw new Error("Neon Auth is not configured. Add NEON_AUTH_BASE_URL and NEON_AUTH_COOKIE_SECRET.");
    }
    instance = createNeonAuth({ baseUrl, cookies: { secret } });
  }
  return instance;
}
