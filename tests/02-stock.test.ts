import { describe, expect, it } from "vitest";
import { createRationDesk, packageFor } from "@/lib/ration-desk";

const EMPTY_STOCK = { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
const SMALL_PACKAGE = { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };
const LARGE_PACKAGE = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 };

describe("Feature 2: Stock", () => {
  it("R11-a: every item starts at 0", () => {
    const desk = createRationDesk();
    expect(desk.getStock()).toEqual(EMPTY_STOCK);
  });

  it("R12-a: 50 rice is added", () => {
    const desk = createRationDesk();
    const result = desk.addStock("rice", 50);
    expect(result).toMatchObject({ ok: true });
    expect(desk.getStock().rice).toBe(50);
  });

  it("R12-b: a quantity of 0 is refused", () => {
    const desk = createRationDesk();
    const result = desk.addStock("rice", 0);
    expect(result.ok).toBe(false);
    expect(desk.getStock()).toEqual(EMPTY_STOCK);
  });

  it("R12-c: a quantity of -5 is refused", () => {
    const desk = createRationDesk();
    const result = desk.addStock("rice", -5);
    expect(result.ok).toBe(false);
    expect(desk.getStock()).toEqual(EMPTY_STOCK);
  });

  it("R12-d: a quantity of 2.5 is refused", () => {
    const desk = createRationDesk();
    const result = desk.addStock("rice", 2.5);
    expect(result.ok).toBe(false);
    expect(desk.getStock()).toEqual(EMPTY_STOCK);
  });

  it("R12-e: an unknown item is refused", () => {
    const desk = createRationDesk();
    const result = desk.addStock("salt", 10);
    expect(result.ok).toBe(false);
    expect(desk.getStock()).toEqual(EMPTY_STOCK);
  });

  it("R13-a: a family of 4 gets the Small package", () => {
    expect(packageFor(4)).toEqual(SMALL_PACKAGE);
  });

  it("R13-b: a family of 5 gets the Large package", () => {
    expect(packageFor(5)).toEqual(LARGE_PACKAGE);
  });

  it("R14-a: an empty stock names all five items", () => {
    const desk = createRationDesk();
    expect(desk.getLowStockItems()).toEqual(["flour", "rice", "sugar", "oil", "daal"]);
  });

  it("R14-b: exactly one Small package each is not low", () => {
    const desk = createRationDesk();
    for (const [item, quantity] of Object.entries(SMALL_PACKAGE)) {
      desk.addStock(item, quantity);
    }
    expect(desk.getLowStockItems()).toEqual([]);
  });

  it("R14-c: rice below the Small amount is low", () => {
    const desk = createRationDesk({ stock: { ...SMALL_PACKAGE, rice: 4 } });
    expect(desk.getLowStockItems()).toEqual(["rice"]);
  });

  it("R15-a: a refused add leaves the stock unchanged", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 15);
    const result = desk.addStock("flour", -20);
    expect(result.ok).toBe(false);
    expect(desk.getStock().flour).toBe(15);
  });

  it("stock is saved and comes back after a refresh", () => {
    const desk = createRationDesk();
    desk.addStock("daal", 12);
    const restored = createRationDesk(desk.getData());
    expect(restored.getStock().daal).toBe(12);
  });
});
