import { describe, expect, it } from "vitest";
import { createRationDesk } from "@/lib/ration-desk";
import type { FamilyInput } from "@/lib/ration-desk";

const FULL_STOCK = { flour: 100, rice: 100, sugar: 100, oil: 100, daal: 100 };

function family(cnic: string, members: number, income: number): FamilyInput {
  return { name: "Rashid Ali", cnic, phone: "03001234567", area: "Orangi", members, income };
}

const ELIGIBLE = family("42101-1111111-1", 4, 20000);
const ELIGIBLE_LARGE = family("42101-2222222-2", 5, 20000);
const OTHER_ELIGIBLE = family("42101-3333333-3", 4, 20000);
const REVIEW = family("42101-4444444-4", 4, 40000);
const NOT_ELIGIBLE = family("42101-5555555-5", 4, 80000);

function deskWith(stock: Record<string, number> = FULL_STOCK) {
  const desk = createRationDesk({ stock });
  desk.registerFamily(ELIGIBLE);
  return desk;
}

describe("Feature 3: Distribution day", () => {
  it("R16-a: an eligible family gets ration", () => {
    const desk = deskWith();
    const result = desk.distribute(ELIGIBLE.cnic, "2026-12-14");
    expect(result).toMatchObject({ ok: true, slip: "1" });
  });

  it("R16-b: a review family is refused and the stock does not change", () => {
    const desk = deskWith();
    desk.registerFamily(REVIEW);
    const result = desk.distribute(REVIEW.cnic, "2026-12-14");
    expect(result.ok).toBe(false);
    expect(desk.getStock()).toEqual(FULL_STOCK);
  });

  it("R16-c: a not-eligible family is refused", () => {
    const desk = deskWith();
    desk.registerFamily(NOT_ELIGIBLE);
    const result = desk.distribute(NOT_ELIGIBLE.cnic, "2026-12-14");
    expect(result.ok).toBe(false);
  });

  it("R17-a: an unregistered CNIC is refused", () => {
    const desk = deskWith();
    const result = desk.distribute("42101-9999999-9", "2026-12-14");
    expect(result.ok).toBe(false);
    expect(desk.getStock()).toEqual(FULL_STOCK);
  });

  it("R17-b: the CNIC message comes before the stock message", () => {
    const desk = createRationDesk({ stock: { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 } });
    const result = desk.distribute("42101-9999999-9", "2026-12-14");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/not registered/i);
  });

  it("R18-a: a second ration in the same month is refused", () => {
    const desk = deskWith();
    desk.distribute(ELIGIBLE.cnic, "2026-12-14");
    const second = desk.distribute(ELIGIBLE.cnic, "2026-12-20");
    expect(second.ok).toBe(false);
  });

  it("R18-b: 31 December then 1 January is allowed", () => {
    const desk = deskWith();
    expect(desk.distribute(ELIGIBLE.cnic, "2026-12-31").ok).toBe(true);
    expect(desk.distribute(ELIGIBLE.cnic, "2027-01-01").ok).toBe(true);
  });

  it("R19-a: a family of 4 gets the Small package", () => {
    const desk = deskWith();
    const result = desk.distribute(ELIGIBLE.cnic, "2026-12-14");
    expect(result).toMatchObject({ ok: true, package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 } });
  });

  it("R19-b: a family of 5 gets the Large package", () => {
    const desk = deskWith();
    desk.registerFamily(ELIGIBLE_LARGE);
    const result = desk.distribute(ELIGIBLE_LARGE.cnic, "2026-12-14");
    expect(result).toMatchObject({ ok: true, package: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 } });
  });

  it("R19-c: one item short refuses the whole ration", () => {
    const desk = deskWith({ ...FULL_STOCK, rice: 4 });
    const result = desk.distribute(ELIGIBLE.cnic, "2026-12-14");
    expect(result.ok).toBe(false);
    expect(desk.getStock()).toEqual({ ...FULL_STOCK, rice: 4 });
  });

  it("R20-a: the stock drops by the package amounts", () => {
    const desk = deskWith();
    desk.distribute(ELIGIBLE.cnic, "2026-12-14");
    expect(desk.getStock()).toEqual({ flour: 90, rice: 95, sugar: 98, oil: 98, daal: 98 });
  });

  it("R21-a: two rations get slips 1 and 2", () => {
    const desk = deskWith();
    desk.registerFamily(OTHER_ELIGIBLE);
    const first = desk.distribute(ELIGIBLE.cnic, "2026-12-14");
    const second = desk.distribute(OTHER_ELIGIBLE.cnic, "2026-12-14");
    expect(first).toMatchObject({ ok: true, slip: "1" });
    expect(second).toMatchObject({ ok: true, slip: "2" });
  });

  it("R21-b: a refusal uses no slip number", () => {
    const desk = deskWith();
    desk.distribute("42101-9999999-9", "2026-12-14");
    const result = desk.distribute(ELIGIBLE.cnic, "2026-12-14");
    expect(result).toMatchObject({ ok: true, slip: "1" });
  });

  it("rations and the slip count come back after a refresh", () => {
    const desk = deskWith();
    desk.distribute(ELIGIBLE.cnic, "2026-12-14");
    const restored = createRationDesk(desk.getData());
    restored.registerFamily(OTHER_ELIGIBLE);
    const next = restored.distribute(OTHER_ELIGIBLE.cnic, "2026-12-14");
    expect(next).toMatchObject({ ok: true, slip: "2" });
    expect(restored.getStock()).toEqual({ flour: 80, rice: 90, sugar: 96, oil: 96, daal: 96 });
  });
});
