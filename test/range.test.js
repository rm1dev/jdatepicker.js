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
