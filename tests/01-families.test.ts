import { describe, expect, it } from "vitest";
import { createRationDesk, maskCnic } from "@/lib/ration-desk";
import type { Family, FamilyInput } from "@/lib/ration-desk";

function validInput(): FamilyInput {
  return {
    name: "Rashid Ali",
    cnic: "42101-1234567-1",
    phone: "03001234567",
    area: "Orangi",
    members: 4,
    income: 20000,
  };
}

function familiesOf(desk: ReturnType<typeof createRationDesk>): Family[] {
  return (desk.getData() as { families: Family[] }).families;
}

describe("Feature 1: Families", () => {
  it("R1-a: an empty name is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validInput(), name: "" });
    expect(result.ok).toBe(false);
    expect(desk.getFamily(validInput().cnic)).toBeUndefined();
  });

  it("R1-b: a name of only spaces is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validInput(), name: "   " });
    expect(result.ok).toBe(false);
    expect(desk.getFamily(validInput().cnic)).toBeUndefined();
  });

  it("R1-c: spaces around the name are trimmed", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validInput(), name: "  Rashid Ali  " });
    expect(result.ok).toBe(true);
    expect(desk.getFamily(validInput().cnic)?.name).toBe("Rashid Ali");
  });

  it("R2-a: a CNIC without its last digit is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validInput(), cnic: "42101-1234567" });
    expect(result.ok).toBe(false);
  });

  it("R2-b: a CNIC with an extra digit is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validInput(), cnic: "42101-1234567-11" });
    expect(result.ok).toBe(false);
  });

  it("R2-c: a CNIC typed without dashes is saved with dashes", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validInput(), cnic: "4210112345671" });
    expect(result.ok).toBe(true);
    expect(desk.getFamily("42101-1234567-1")?.cnic).toBe("42101-1234567-1");
  });

  it("R2-d: a CNIC typed with spaces is saved with dashes", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validInput(), cnic: "42101 1234567 1" });
    expect(result.ok).toBe(true);
    expect(desk.getFamily("42101-1234567-1")?.cnic).toBe("42101-1234567-1");
  });

  it("R3-a: a phone with 10 digits is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validInput(), phone: "0300123456" });
    expect(result.ok).toBe(false);
  });

  it("R3-b: a phone that does not start with 03 is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validInput(), phone: "04001234567" });
    expect(result.ok).toBe(false);
  });

  it("R3-c: an 11-digit phone starting with 03 is accepted", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validInput(), phone: "03001234567" });
    expect(result.ok).toBe(true);
  });

  it("R4-a: an area outside the five is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validInput(), area: "Gulshan" });
    expect(result.ok).toBe(false);
  });

  it("R5-a: 0 members is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validInput(), members: 0 });
    expect(result.ok).toBe(false);
  });

  it("R5-b: 21 members is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validInput(), members: 21 });
    expect(result.ok).toBe(false);
  });

  it("R5-c: 2.5 members is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validInput(), members: 2.5 });
    expect(result.ok).toBe(false);
  });

  it("R5-d: 1 member is accepted", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validInput(), members: 1 });
    expect(result.ok).toBe(true);
  });

  it("R5-e: 20 members is accepted", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validInput(), members: 20, income: 20000 });
    expect(result.ok).toBe(true);
  });

  it("R6-a: an income with a decimal part is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validInput(), income: 20000.5 });
    expect(result.ok).toBe(false);
  });

  it("R6-b: income 0 is accepted and eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validInput(), income: 0 });
    expect(result).toMatchObject({ ok: true, status: "eligible" });
  });

  it("R7-a: the same CNIC cannot be registered twice", () => {
    const desk = createRationDesk();
    desk.registerFamily(validInput());
    const second = desk.registerFamily(validInput());
    expect(second.ok).toBe(false);
    expect(familiesOf(desk)).toHaveLength(1);
  });

  it("R7-b: the same CNIC typed without dashes is still a duplicate", () => {
    const desk = createRationDesk();
    desk.registerFamily(validInput());
    const second = desk.registerFamily({ ...validInput(), cnic: "4210112345671" });
    expect(second.ok).toBe(false);
    expect(familiesOf(desk)).toHaveLength(1);
  });

  it("R8-a: exactly 8,000 per person is eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validInput(), members: 5, income: 40000 });
    expect(result).toMatchObject({ ok: true, status: "eligible" });
  });

  it("R8-b: 8,001 per person is review", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validInput(), members: 5, income: 40005 });
    expect(result).toMatchObject({ ok: true, status: "review" });
  });

  it("R8-c: exactly 12,000 per person is review", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validInput(), members: 5, income: 60000 });
    expect(result).toMatchObject({ ok: true, status: "review" });
  });

  it("R8-d: 12,001 per person is not eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validInput(), members: 5, income: 60005 });
    expect(result).toMatchObject({ ok: true, status: "not_eligible" });
  });

  it("R9-a: the CNIC is shown masked", () => {
    expect(maskCnic("42101-1234567-1")).toBe("42101-*******-1");
  });

  it("R10-a: a refused family is not saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validInput(), phone: "123" });
    expect(result.ok).toBe(false);
    expect(desk.getFamily(validInput().cnic)).toBeUndefined();
  });

  it("saved data brings families back, and two desks never share", () => {
    const desk = createRationDesk();
    desk.registerFamily(validInput());
    const saved = desk.getData();

    const second = createRationDesk(saved);
    expect(second.getFamily(validInput().cnic)?.name).toBe("Rashid Ali");

    second.registerFamily({ ...validInput(), cnic: "42101-7654321-2", name: "Sara Khan" });
    expect(familiesOf(desk)).toHaveLength(1);
  });
});
