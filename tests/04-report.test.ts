import { describe, expect, it } from "vitest";
import { createRationDesk, maskCnic, monthlyReportCsv } from "@/lib/ration-desk";
import type { FamilyInput } from "@/lib/ration-desk";

const FULL_STOCK = { flour: 100, rice: 100, sugar: 100, oil: 100, daal: 100 };

function family(cnic: string, area: string, members: number, income: number): FamilyInput {
  return { name: "Rashid Ali", cnic, phone: "03001234567", area, members, income };
}

const ORANGI = family("42101-1111111-1", "Orangi", 4, 20000);
const MALIR = family("42101-2222222-2", "Malir", 4, 20000);
const WAITING = family("42101-3333333-3", "Korangi", 4, 20000);
const REVIEW = family("42101-4444444-4", "Lyari", 4, 40000);
const NOT_ELIGIBLE = family("42101-5555555-5", "Naya Nazimabad", 4, 80000);

function deskWithEveryone() {
  const desk = createRationDesk({ stock: FULL_STOCK });
  desk.registerFamily(ORANGI);
  desk.registerFamily(MALIR);
  desk.registerFamily(WAITING);
  desk.registerFamily(REVIEW);
  desk.registerFamily(NOT_ELIGIBLE);
  return desk;
}

describe("Feature 4: Monthly report", () => {
  it("R22-a: two families served in December", () => {
    const desk = deskWithEveryone();
    desk.distribute(ORANGI.cnic, "2026-12-05");
    desk.distribute(MALIR.cnic, "2026-12-06");
    expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(2);
  });

  it("R22-b: a month with no rations is 0", () => {
    const desk = deskWithEveryone();
    desk.distribute(ORANGI.cnic, "2026-12-05");
    expect(desk.getMonthlyReport("2026-11").familiesServed).toBe(0);
  });

  it("R23-a: counts per area are correct", () => {
    const desk = deskWithEveryone();
    desk.distribute(ORANGI.cnic, "2026-12-05");
    desk.distribute(MALIR.cnic, "2026-12-06");
    expect(desk.getMonthlyReport("2026-12").byArea).toEqual({
      "Naya Nazimabad": 0,
      Orangi: 1,
      Korangi: 0,
      Lyari: 0,
      Malir: 1,
    });
  });

  it("R23-b: all five areas appear with 0", () => {
    const desk = createRationDesk();
    expect(Object.keys(desk.getMonthlyReport("2026-12").byArea)).toEqual([
      "Naya Nazimabad",
      "Orangi",
      "Korangi",
      "Lyari",
      "Malir",
    ]);
  });

  it("R24-a: the stock used adds up", () => {
    const desk = deskWithEveryone();
    desk.distribute(ORANGI.cnic, "2026-12-05");
    desk.distribute(MALIR.cnic, "2026-12-06");
    expect(desk.getMonthlyReport("2026-12").stockUsed).toEqual({
      flour: 20,
      rice: 10,
      sugar: 4,
      oil: 4,
      daal: 4,
    });
  });

  it("R24-b: a month with no rations uses nothing", () => {
    const desk = createRationDesk();
    expect(desk.getMonthlyReport("2026-12").stockUsed).toEqual({
      flour: 0,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });

  it("R25-a: unserved eligible families are listed in registration order", () => {
    const desk = deskWithEveryone();
    desk.distribute(ORANGI.cnic, "2026-12-05");
    expect(desk.getMonthlyReport("2026-12").notServed).toEqual([MALIR.cnic, WAITING.cnic]);
  });

  it("R25-b: a served family is not listed", () => {
    const desk = deskWithEveryone();
    desk.distribute(WAITING.cnic, "2026-12-05");
    const notServed = desk.getMonthlyReport("2026-12").notServed;
    expect(notServed).not.toContain(WAITING.cnic);
    expect(notServed).toContain(ORANGI.cnic);
  });

  it("R25-c: review and not-eligible families are never listed", () => {
    const desk = deskWithEveryone();
    const notServed = desk.getMonthlyReport("2026-12").notServed;
    expect(notServed).not.toContain(REVIEW.cnic);
    expect(notServed).not.toContain(NOT_ELIGIBLE.cnic);
  });

  it("R25-d: last month's ration does not count", () => {
    const desk = deskWithEveryone();
    desk.distribute(ORANGI.cnic, "2026-11-05");
    const report = desk.getMonthlyReport("2026-12");
    expect(report.familiesServed).toBe(0);
    expect(report.notServed).toContain(ORANGI.cnic);
  });

  it("R26-a: the CSV has the four sections", () => {
    const desk = deskWithEveryone();
    desk.distribute(ORANGI.cnic, "2026-12-05");
    desk.distribute(MALIR.cnic, "2026-12-06");
    const lines = monthlyReportCsv("2026-12", desk.getMonthlyReport("2026-12")).split("\n");

    expect(lines[0]).toBe("Month,2026-12");
    expect(lines[1]).toBe("Families served,2");
    expect(lines).toContain("Area,Families served");
    expect(lines).toContain("Orangi,1");
    expect(lines).toContain("Malir,1");
    expect(lines).toContain("Item,Used");
    expect(lines).toContain("flour,20");
    expect(lines).toContain("CNIC");
    expect(lines).toContain(maskCnic(WAITING.cnic));
    expect(lines).not.toContain(maskCnic(ORANGI.cnic));
  });
});
