import { describe, expect, it } from "vitest";
import { rowsToDeskData } from "@/lib/mappers";

const FAMILY_ROW = {
  cnic: "42101-1234567-1",
  name: "Rashid Ali",
  phone: "03001234567",
  area: "Orangi",
  members: 4,
  income: 20000,
  status: "eligible",
  approved_by: null,
  approved_at: null,
};

describe("Feature 5: Database mapping", () => {
  it("D8-a: a family row becomes the shape the rules already use", () => {
    const data = rowsToDeskData({
      families: [FAMILY_ROW],
      stock: [],
      rations: [],
      slipCount: 0,
    }) as { families: unknown[] };
    expect(data.families).toEqual([
      {
        cnic: "42101-1234567-1",
        name: "Rashid Ali",
        phone: "03001234567",
        area: "Orangi",
        members: 4,
        income: 20000,
        status: "eligible",
      },
    ]);
  });

  it("D8-b: stock rows fill all five items, missing ones as 0", () => {
    const data = rowsToDeskData({
      families: [],
      stock: [{ item: "rice", quantity: 50 }],
      rations: [],
      slipCount: 0,
    }) as { stock: Record<string, number> };
    expect(data.stock).toEqual({ flour: 0, rice: 50, sugar: 0, oil: 0, daal: 0 });
  });

  it("D8-c: an unknown stock item is ignored", () => {
    const data = rowsToDeskData({
      families: [],
      stock: [{ item: "salt", quantity: 9 }],
      rations: [],
      slipCount: 0,
    }) as { stock: Record<string, number> };
    expect(data.stock).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("D8-d: a ration row becomes a slip, a date and a package", () => {
    const data = rowsToDeskData({
      families: [],
      stock: [],
      rations: [
        { slip: "1", cnic: "42101-1234567-1", given_on: "2026-12-14", flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 },
      ],
      slipCount: 1,
    }) as { rations: unknown[] };
    expect(data.rations).toEqual([
      {
        slip: "1",
        cnic: "42101-1234567-1",
        date: "2026-12-14",
        package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 },
      },
    ]);
  });

  it("D8-e: a database date object is written as YYYY-MM-DD", () => {
    const data = rowsToDeskData({
      families: [],
      stock: [],
      rations: [
        {
          slip: "1",
          cnic: "42101-1234567-1",
          given_on: new Date("2026-12-14T00:00:00.000Z"),
          flour: 10,
          rice: 5,
          sugar: 2,
          oil: 2,
          daal: 2,
        },
      ],
      slipCount: 1,
    }) as { rations: { date: string }[] };
    expect(data.rations[0].date).toBe("2026-12-14");
  });

  it("D8-f: the slip count and the saved shape survive the round trip", () => {
    const data = rowsToDeskData({ families: [], stock: [], rations: [], slipCount: 7 }) as {
      slipCount: number;
    };
    expect(data.slipCount).toBe(7);
  });
});
