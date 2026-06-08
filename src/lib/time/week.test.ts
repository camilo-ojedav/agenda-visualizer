import { describe, expect, it } from "vitest";
import {
  addDaysIso,
  isValidIso,
  parseIso,
  weekDays,
  weekStartIso,
} from "./week";

describe("weekStartIso", () => {
  it("returns the Monday of the week (Wednesday input)", () => {
    // 2024-01-03 is a Wednesday; that week's Monday is 2024-01-01.
    expect(weekStartIso("2024-01-03")).toBe("2024-01-01");
  });

  it("returns the previous Monday for a Sunday", () => {
    // 2024-01-07 is a Sunday.
    expect(weekStartIso("2024-01-07")).toBe("2024-01-01");
  });

  it("keeps Monday as the same day", () => {
    expect(weekStartIso("2024-01-01")).toBe("2024-01-01");
  });

  it("always lands on a Monday and contains the input date", () => {
    const input = "2026-06-10";
    const start = weekStartIso(input);
    expect(parseIso(start).getUTCDay()).toBe(1);
    expect(start <= input).toBe(true);
    expect(addDaysIso(start, 6) >= input).toBe(true);
  });
});

describe("addDaysIso", () => {
  it("crosses month boundaries", () => {
    expect(addDaysIso("2026-01-31", 1)).toBe("2026-02-01");
  });

  it("goes backwards across year boundaries", () => {
    expect(addDaysIso("2026-01-01", -1)).toBe("2025-12-31");
  });
});

describe("weekDays", () => {
  it("returns 7 days including the weekend", () => {
    const days = weekDays("2024-01-01", true);
    expect(days).toHaveLength(7);
    expect(days[0]).toBe("2024-01-01");
    expect(days[6]).toBe("2024-01-07");
  });

  it("returns 5 days when excluding the weekend", () => {
    const days = weekDays("2024-01-01", false);
    expect(days).toHaveLength(5);
    expect(days[4]).toBe("2024-01-05");
  });
});

describe("isValidIso", () => {
  it("accepts valid ISO dates", () => {
    expect(isValidIso("2026-06-08")).toBe(true);
  });

  it("rejects malformed or empty values", () => {
    expect(isValidIso("2026-6-8")).toBe(false);
    expect(isValidIso("")).toBe(false);
    expect(isValidIso(null)).toBe(false);
    expect(isValidIso(undefined)).toBe(false);
  });
});
