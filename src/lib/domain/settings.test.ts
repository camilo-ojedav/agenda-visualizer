import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS, settingsInputSchema } from "./settings";

describe("settingsInputSchema", () => {
  it("applies defaults for an empty object", () => {
    const parsed = settingsInputSchema.parse({});
    expect(parsed).toEqual(DEFAULT_SETTINGS);
  });

  it("accepts the default settings", () => {
    expect(settingsInputSchema.safeParse(DEFAULT_SETTINGS).success).toBe(true);
  });

  it("rejects when endHour is not greater than startHour", () => {
    const result = settingsInputSchema.safeParse({
      startHour: 20,
      endHour: 20,
    });
    expect(result.success).toBe(false);
  });

  it("coerces numeric strings for hours", () => {
    const parsed = settingsInputSchema.parse({ startHour: "7", endHour: "22" });
    expect(parsed.startHour).toBe(7);
    expect(parsed.endHour).toBe(22);
  });

  it("keeps a pinned week start when provided", () => {
    const parsed = settingsInputSchema.parse({
      weekMode: "pinned",
      pinnedWeekStart: "2026-06-08",
    });
    expect(parsed.weekMode).toBe("pinned");
    expect(parsed.pinnedWeekStart).toBe("2026-06-08");
  });
});
