import { describe, expect, test } from "bun:test";
import {
  addDays,
  dateKey,
  formatCalendarDate,
  monthData,
  monthStart,
  parseDateKey,
  supportsCalendarDate,
  weekdayLabels,
} from "../src/calendar.js";

describe("calendar date keys", () => {
  test("preserves local civil days across daylight-saving transitions", () => {
    const date = parseDateKey("2024-03-10");
    expect(date.getHours()).toBe(12);
    expect(dateKey(addDays(date, -1))).toBe("2024-03-09");
    expect(dateKey(addDays(date, 1))).toBe("2024-03-11");
    expect(dateKey(parseDateKey("0001-01-01"))).toBe("0001-01-01");
  });

  test("rejects normalized overflow, non-date strings and invalid leap days", () => {
    for (const invalid of ["2024-02-30", "2023-02-29", "2024-00-01", "2024-12-00", "0000-01-01", "2024-2-29", 20240320]) {
      expect(parseDateKey(invalid)).toBeNull();
    }
  });
});

describe("calendar months", () => {
  test("uses the actual Gregorian leap day and selected weekday start", () => {
    const february = parseDateKey("2024-02-17");
    const month = monthData(february, "en", "mon");
    expect(dateKey(month.date)).toBe("2024-02-01");
    expect(month.leading).toBe(3);
    expect(month.days).toHaveLength(29);
    expect(dateKey(month.days.at(-1))).toBe("2024-02-29");
    expect(dateKey(monthStart(february, "en", -2))).toBe("2023-12-01");
  });

  test("handles Jalali leap Esfand and crosses Nowruz by exactly one month", () => {
    const esfand = parseDateKey("2025-03-20");
    const month = monthData(esfand, "fa", "sat");
    expect(month.days).toHaveLength(30);
    expect(dateKey(month.days.at(-1))).toBe("2025-03-20");
    const nowruz = monthStart(esfand, "fa", 1);
    expect(dateKey(nowruz)).toBe("2025-03-21");
    expect(dateKey(monthStart(nowruz, "fa", -1))).toBe(dateKey(month.date));
    expect(monthData(nowruz, "fa", "sat").days).toHaveLength(31);
    expect(monthData(parseDateKey("2024-03-19"), "fa", "sat").days).toHaveLength(29);
  });

  test("renders the final month supported by the Jalali dependency", () => {
    const finalDate = parseDateKey("2100-03-20");
    const month = monthData(finalDate, "fa", "sat");
    expect(dateKey(month.days.at(-1))).toBe("2100-03-20");
    expect(supportsCalendarDate(finalDate, "fa")).toBe(true);
    expect(supportsCalendarDate(addDays(finalDate, 1), "fa")).toBe(false);
    expect(() => monthStart(finalDate, "fa", 1)).toThrow(RangeError);
  });
});

describe("calendar localization", () => {
  test("independently formats calendar, language and weekday start", () => {
    const date = parseDateKey("2024-03-20");
    expect(formatCalendarDate(date, "fa", "fa", "input")).toBe("۱۴۰۳/۰۱/۰۱");
    expect(formatCalendarDate(date, "fa", "fa", "dayMonth")).toBe("۱ فروردین");
    expect(formatCalendarDate(date, "fa", "en", "month")).toBe("Farvardin 1403");
    expect(formatCalendarDate(date, "en", "fa", "month")).toBe("مارس ۲۰۲۴");
    expect(formatCalendarDate(date, "en", "fa", "dayMonth")).toBe("۲۰ مارس");
    expect(formatCalendarDate(date, "en", "en", "dayMonth")).toBe("March 20");
    expect(formatCalendarDate(date, "en", "en")).toBe("Wednesday, March 20, 2024");
    expect(weekdayLabels("fa", "sat")[0]).toEqual({ short: "ش", long: "شنبه" });
    expect(weekdayLabels("en", "mon").at(-1)).toEqual({ short: "Sun", long: "Sunday" });
  });
});
