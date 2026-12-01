import { expect, test } from "bun:test";
import { getDayPrice } from "../src/prices.js";

const day = "2026-12-01";

test("groups prices and localizes separators and digits", () => {
  const prices = { [day]: { price: 12345.625 } };
  expect(getDayPrice(prices, day, "en")?.text).toBe("12,345.625");
  expect(getDayPrice(prices, day, "fa")?.text).toBe("۱۲٬۳۴۵٫۶۲۵");
});

test("retains zero and skips missing or non-numeric prices", () => {
  expect(getDayPrice(new Map([[day, 0]]), day, "en")?.text).toBe("0");
  expect(getDayPrice({}, day, "en")).toBeNull();
  for (const price of [null, Infinity, NaN, "1200"]) {
    expect(getDayPrice(() => ({ price }), day, "en")).toBeNull();
  }
});

test("applies a valid per-day color before falling back to the default", () => {
  const previous = globalThis.CSS;
  globalThis.CSS = {
    supports(property, value) {
      return property === "color" && ["#0f766e", "tomato"].includes(value);
    },
  };
  try {
    const prices = { [day]: { price: 1, color: "  tomato  " } };
    expect(getDayPrice(prices, day, "en", "#0f766e")?.color).toBe("tomato");
    prices[day].color = "not-a-color";
    expect(getDayPrice(prices, day, "en", "#0f766e")?.color).toBe("#0f766e");
    expect(getDayPrice(prices, day, "en", "not-a-color")?.color).toBeUndefined();
  } finally {
    if (previous === undefined) delete globalThis.CSS;
    else globalThis.CSS = previous;
  }
});
