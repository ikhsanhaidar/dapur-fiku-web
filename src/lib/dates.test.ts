import { describe, expect, it } from "vitest";
import { availableDates, cutoffFor, formatDateChip, formatDateLong, nextDeadline } from "./dates";

const rules = { cutoffTime: "18:00", maxDaysAhead: 14, closedDates: [] as string[] };

describe("availableDates", () => {
  it("runs with a non-WIB device timezone", () => {
    expect(new Date().getTimezoneOffset()).not.toBe(-420);
  });

  it("before cutoff → first date is tomorrow", () => {
    const dates = availableDates(new Date("2026-12-18T10:59:00Z"), rules); // 17:59 WIB Jumat
    expect(dates[0]).toBe("2026-12-19");
    expect(dates).toHaveLength(14);
    expect(dates.at(-1)).toBe("2027-01-01");
  });

  it("exactly at cutoff → day after tomorrow", () => {
    const dates = availableDates(new Date("2026-12-18T11:00:00Z"), rules);
    expect(dates[0]).toBe("2026-12-20");
    expect(dates).toHaveLength(13);
  });

  it("uses the WIB day after midnight WIB", () => {
    const dates = availableDates(new Date("2026-12-18T17:30:00Z"), rules); // 00:30 WIB Sabtu 19 Des
    expect(dates[0]).toBe("2026-12-20");
  });

  it("removes closedDates", () => {
    const dates = availableDates(new Date("2026-12-18T10:59:00Z"), {
      ...rules,
      closedDates: ["2026-12-19", "2026-12-25"],
    });
    expect(dates).not.toContain("2026-12-19");
    expect(dates).not.toContain("2026-12-25");
    expect(dates[0]).toBe("2026-12-20");
  });
});

describe("cutoffFor / nextDeadline", () => {
  it("cutoff is the cutoff time WIB on the previous day", () => {
    expect(cutoffFor("2026-12-20", "18:00").toISOString()).toBe("2026-12-19T11:00:00.000Z");
    expect(cutoffFor("2027-01-01", "09:30").toISOString()).toBe("2026-12-31T02:30:00.000Z");
  });

  it("nextDeadline skips closed date", () => {
    const next = nextDeadline(new Date("2026-12-18T10:59:00Z"), { ...rules, closedDates: ["2026-12-19"] });
    expect(next?.date).toBe("2026-12-20");
    expect(next?.deadline.toISOString()).toBe("2026-12-19T11:00:00.000Z");
  });

  it("nextDeadline is null when everything is closed", () => {
    const next = nextDeadline(new Date("2026-12-18T10:59:00Z"), {
      ...rules,
      maxDaysAhead: 1,
      closedDates: ["2026-12-19"],
    });
    expect(next).toBeNull();
  });
});

describe("format", () => {
  it("formatDateLong", () => {
    expect(formatDateLong("2026-12-20")).toBe("Minggu, 20 Desember 2026");
  });

  it("formatDateChip", () => {
    expect(formatDateChip("2026-12-19")).toEqual({ weekday: "Sab", day: "19", month: "Des" });
  });
});
