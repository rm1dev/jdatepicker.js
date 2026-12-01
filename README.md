# JDatepicker.js

Jalali and Gregorian date range picker for the browser.

Run the sample with `bun install` and `bun run dev`. Run the regression tests with `bun test`.

## Browser setup

```html
<link rel="stylesheet" href="dist/jdatepicker.css">
<input id="checkin" aria-label="Check-in" readonly>
<input id="checkout" aria-label="Check-out" readonly>
<div id="calendar"></div>
<script src="dist/jdatepicker.min.js"></script>
<script>
  const picker = new JDatepicker({
    type: "fa",
    language: "fa",
    startDay: "sat",
    prices: {
      "2026-12-01": { price: 1850000, color: "#0f766e" },
      "2026-12-02": 0,
    },
    priceColor: "#1d4ed8",
    onChange({ start, end }) {
      // Use start and end as date-only keys in the booking flow.
    },
  });
  picker.bindInputs("#checkin", "#checkout").set("#calendar");
</script>
```

In a bundler, import `JDatepicker` from `jdatepicker.js`. Include the stylesheet with either setup.

- Use `type: "fa"` for Jalali or `"en"` for Gregorian. The `language` option controls the interface and input formatting. The Gregorian month grid uses English month names and numerals.
- `prices` accepts an object, a `Map` or a function that receives a Gregorian `YYYY-MM-DD` key. A day's value can be a number or an object with `price` and a CSS `color`. Missing prices leave the day unpriced. A valid per-day color takes precedence over `priceColor`.
- Use `minDate` with a Gregorian `YYYY-MM-DD` key to disable earlier days in the calendar.
- `getRange()` returns `{ start, end }` as Gregorian `YYYY-MM-DD` keys. Unselected endpoints are `null`. Bound inputs display formatted dates and expose their canonical keys through `data-date`.
- Call `setRange(start, end)` to set a range, or `clear()` to reset it. Both notify `onChange` and dispatch a bubbling `jdatepicker:change` event from a mounted calendar. Call `destroy()` to remove the calendar and its event listeners.
- With bound inputs, click either field or press Enter to open the picker. Confirm a start date by itself or add a return date before confirming. Dismissing the picker discards pending edits. Use `absolute: false` for an inline calendar.
- Desktop and tablet show two months side by side. The mobile picker opens full screen with stacked months and a fixed confirmation area. Scroll to the bottom for the month buttons or swipe horizontally.
- The Jalali conversion supports Gregorian dates from `1921-03-21` through `2100-03-20`.
