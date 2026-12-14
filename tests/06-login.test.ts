import { describe, expect, it } from "vitest";
import { canApprove, parseSupervisors, roleFor } from "@/lib/roles";

const SUPERVISORS = "boss@desk.test, Second@Desk.test";

describe("Feature 6: Login and roles", () => {
  it("A3-a: a listed email is a supervisor", () => {
    expect(roleFor("boss@desk.test", parseSupervisors(SUPERVISORS))).toBe("supervisor");
  });

  it("A3-b: any other email is a volunteer", () => {
    expect(roleFor("someone@desk.test", parseSupervisors(SUPERVISORS))).toBe("volunteer");
  });

  it("A3-c: capitals and spaces in the list do not matter", () => {
    expect(roleFor("second@desk.test", parseSupervisors(SUPERVISORS))).toBe("supervisor");
    expect(roleFor("  BOSS@desk.test ", parseSupervisors(SUPERVISORS))).toBe("supervisor");
  });

  it("A3-d: an empty list means volunteers only", () => {
    expect(parseSupervisors("")).toEqual([]);
    expect(roleFor("boss@desk.test", parseSupervisors(""))).toBe("volunteer");
  });

  it("A4-a: canApprove is true for a supervisor", () => {
    expect(canApprove("boss@desk.test", parseSupervisors(SUPERVISORS))).toBe(true);
  });

  it("A4-b: canApprove is false for a volunteer", () => {
    expect(canApprove("someone@desk.test", parseSupervisors(SUPERVISORS))).toBe(false);
  });

  it("A4-c: canApprove is false when nobody is signed in", () => {
    expect(canApprove("", parseSupervisors(SUPERVISORS))).toBe(false);
    expect(canApprove(null, parseSupervisors(SUPERVISORS))).toBe(false);
  });

  it("A3-e: a duplicated email still counts once", () => {
    expect(parseSupervisors("boss@desk.test, boss@desk.test")).toEqual(["boss@desk.test"]);
  });
});
