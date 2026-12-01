import { expect, test } from "bun:test";
import { dateKey } from "../src/calendar.js";
import JDatepicker from "../src/jdatepicker.js";

test("selects an ordered range across months and starts a fresh range", () => {
  const picker = new JDatepicker({ type: "fa", initialDate: "2026-12-01" });

  picker.choose("2027-01-02");
  expect(picker.getRange()).toEqual({ start: "2027-01-02", end: null });
  picker.choose("2026-12-30");
  expect(picker.getRange()).toEqual({ start: "2026-12-30", end: "2027-01-02" });

  picker.choose("2027-01-10");
  expect(picker.getRange()).toEqual({ start: "2027-01-10", end: null });
  picker.choose("2027-01-10");
  expect(picker.getRange()).toEqual({ start: "2027-01-10", end: "2027-01-10" });
});

test("preserves date keys across calendar switches and reports selection changes", () => {
  const changes = [];
  const picker = new JDatepicker({ type: "fa", onChange: (range) => changes.push(range) });
  const range = { start: "2026-12-30", end: "2027-01-02" };

  picker.setRange(range.start, range.end);
  const month = dateKey(picker._getDate());
  picker.toggleCalendar();
  expect(picker.getRange()).toEqual(range);
  expect(dateKey(picker._getDate())).toBe("2026-12-01");
  picker.toggleCalendar();
  expect(dateKey(picker._getDate())).toBe(month);
  expect(() => picker.setRange(range.end, range.start)).toThrow(RangeError);
  expect(() => picker.setRange("2026-02-29")).toThrow(RangeError);
  expect(picker.getRange()).toEqual(range);

  picker.clear();
  expect(changes).toEqual([range, { start: null, end: null }]);
});

test("supports single-month, single-date, defaultRange, and calendar-switch options", () => {
  const single = new JDatepicker({
    type: "fa",
    initialDate: "2026-12-01",
    twoMonths: false,
    range: false,
    allowCalendarSwitch: false,
  });

  expect(single.monthCreator()).toHaveLength(1);
  expect(single.options.allowCalendarSwitch).toBe(false);

  single.choose("2026-12-10");
  expect(single.getRange()).toEqual({ start: "2026-12-10", end: null });
  single.choose("2026-12-15");
  expect(single.getRange()).toEqual({ start: "2026-12-15", end: null });
  single.setRange("2026-12-05", "2026-12-12");
  expect(single.getRange()).toEqual({ start: "2026-12-05", end: null });

  const defaultRangePicker = new JDatepicker({
    type: "fa",
    initialDate: "2026-12-01",
    defaultRange: true,
  });
  expect(defaultRangePicker.monthCreator()).toHaveLength(2);
  defaultRangePicker.draft = { start: null, end: null, withEnd: defaultRangePicker.options.defaultRange };
  defaultRangePicker.phase = "start";
  defaultRangePicker.choose("2026-12-07");
  expect(defaultRangePicker.phase).toBe("end");
  defaultRangePicker.choose("2026-12-09");
  expect(defaultRangePicker.draft).toEqual({ start: "2026-12-07", end: "2026-12-09", withEnd: true });
  expect(defaultRangePicker.phase).toBe("complete");
});
