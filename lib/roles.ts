export type Role = "supervisor" | "volunteer";

/** "a@x, b@x" becomes ["a@x", "b@x"], trimmed, lowercased and without duplicates. */
export function parseSupervisors(value: string | null | undefined): string[] {
  if (!value) return [];
  const emails = value
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter((email) => email !== "");
  return [...new Set(emails)];
}

export function roleFor(email: string | null | undefined, supervisors: string[]): Role {
  if (!email) return "volunteer";
  return supervisors.includes(email.trim().toLowerCase()) ? "supervisor" : "volunteer";
}

/** Only a signed-in supervisor may approve a "review" family (A4, A7). */
export function canApprove(email: string | null | undefined, supervisors: string[]): boolean {
  return roleFor(email, supervisors) === "supervisor";
}
