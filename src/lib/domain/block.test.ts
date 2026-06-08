import { describe, expect, it } from "vitest";
import {
  availabilityHours,
  blockInputSchema,
  deriveStatus,
  minutesToTime,
  timeToMinutes,
  type AvailabilityBlock,
} from "./block";

describe("deriveStatus", () => {
  it("maps the two availability flags to a status", () => {
    expect(
      deriveStatus({ availableOnline: true, availablePresencial: true }),
    ).toBe("both");
    expect(
      deriveStatus({ availableOnline: true, availablePresencial: false }),
    ).toBe("online");
    expect(
      deriveStatus({ availableOnline: false, availablePresencial: true }),
    ).toBe("presencial");
    expect(
      deriveStatus({ availableOnline: false, availablePresencial: false }),
    ).toBe("busy");
  });
});

describe("blockInputSchema", () => {
  const base = {
    blockDate: "2026-06-08",
    startTime: "09:00",
    endTime: "10:30",
    availableOnline: true,
    availablePresencial: false,
    title: "Reunión",
    note: "",
  };

  it("accepts a valid block", () => {
    expect(blockInputSchema.safeParse(base).success).toBe(true);
  });

  it("rejects when end is before start", () => {
    const result = blockInputSchema.safeParse({
      ...base,
      startTime: "11:00",
      endTime: "10:00",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid time format", () => {
    expect(
      blockInputSchema.safeParse({ ...base, startTime: "25:00" }).success,
    ).toBe(false);
  });

  it("rejects an invalid date format", () => {
    expect(
      blockInputSchema.safeParse({ ...base, blockDate: "2026-6-8" }).success,
    ).toBe(false);
  });
});

describe("time helpers", () => {
  it("converts time to minutes and back", () => {
    expect(timeToMinutes("09:30")).toBe(570);
    expect(minutesToTime(570)).toBe("09:30");
    expect(minutesToTime(timeToMinutes("23:45"))).toBe("23:45");
  });
});

describe("availabilityHours", () => {
  const block: AvailabilityBlock = {
    id: "1",
    blockDate: "2026-06-08",
    startTime: "10:00",
    endTime: "12:00",
    availableOnline: true,
    availablePresencial: false,
    title: "",
    note: "",
    createdAt: "",
    updatedAt: "",
  };

  it("counts hours only for active dimensions", () => {
    expect(availabilityHours(block)).toEqual({ online: 2, presencial: 0 });
    expect(
      availabilityHours({ ...block, availablePresencial: true }),
    ).toEqual({ online: 2, presencial: 2 });
  });
});
