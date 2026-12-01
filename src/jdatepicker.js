/**
 * Jalali and Gregorian date range picker
 * @author Reza Moghaddam [rm1.ir] @rm1_ir
 */

import "jdate.js";
import {
  addDays,
  dateKey,
  formatCalendarDate,
  monthData,
  monthStart,
  parseDateKey,
  supportsCalendarDate,
  weekdayLabels,
} from "./calendar.js";
import { getDayPrice } from "./prices.js";
import { bindMonthSwipe } from "./swipe.js";

const messages = {
  fa: {
    calendar: "انتخاب تاریخ‌ها",
    start: "رفت",
    end: "برگشت",
    unset: "انتخاب کنید",
    selectStart: "تاریخ رفت را انتخاب کنید.",
    selectEnd: "تاریخ برگشت را انتخاب کنید.",
    complete: "بازهٔ سفر انتخاب شد.",
    fa: "تقویم شمسی",
    en: "تقویم میلادی",
    previous: "ماه قبل",
    next: "ماه بعد",
    clear: "پاک کردن تاریخ‌ها",
    today: "برو به امروز",
    close: "بستن تقویم",
    addEnd: "افزودن تاریخ برگشت",
    confirm: "تأیید",
    confirmDate: "تأیید تاریخ",
  },
  en: {
    calendar: "Choose travel dates",
    start: "Check-in",
    end: "Check-out",
    unset: "Select date",
    selectStart: "Choose a check-in date.",
    selectEnd: "Choose a check-out date.",
    complete: "Travel dates selected.",
    fa: "Jalali calendar",
    en: "Gregorian calendar",
    previous: "Previous month",
    next: "Next month",
    clear: "Clear dates",
    today: "Go to today",
    close: "Close calendar",
    addEnd: "Add return date",
    confirm: "Confirm",
    confirmDate: "Confirm date",
  },
};

const weekdays = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const mobileQuery = "(max-width: 767px)";
let nextPopupId = 0;

function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function control(className, action, text) {
  const button = element("button", className, text);
  button.type = "button";
  button.dataset.action = action;
  return button;
}

function icon(name) {
  const node = element("span", `rmdp-icon rmdp-icon-${name}`);
  node.setAttribute("aria-hidden", "true");
  return node;
}

function resolveElement(target) {
  return typeof target === "string" ? document.querySelector(target) : target?.nodeType === 1 ? target : target?.[0];
}

export class JDatepicker {
  constructor(options = {}) {
    options ??= {};
    this.options = {
      ...options,
      type: options.type === "fa" ? "fa" : "en",
      language: options.language === "fa" ? "fa" : "en",
      startDay: weekdays.includes(options.startDay) ? options.startDay : "sat",
      absolute: options.absolute ?? true,
      minDate: parseDateKey(options.minDate) ? options.minDate : null,
    };
    this.today = dateKey(new Date());
    const initial = parseDateKey(options.initialDate) ?? parseDateKey(this.today);
    this.viewAnchor = supportsCalendarDate(initial, this.options.type) ? initial : parseDateKey(this.today);
    this.view = monthStart(this.viewAnchor, this.options.type);
    this.focusKey = dateKey(this.viewAnchor);
    this.start = null;
    this.end = null;
    this.phase = "start";
  }

  getRange() {
    return { start: this.start, end: this.end };
  }

  setRange(start, end = null) {
    if (start === null && end === null) return this.clear();
    const first = parseDateKey(start);
    const last = end === null ? null : parseDateKey(end);
    if (!first || (end !== null && !last) || (last && end < start)) {
      throw new RangeError("Expected an ordered date range in YYYY-MM-DD format.");
    }
    this.start = start;
    this.end = end;
    this.phase = end ? "complete" : "end";
    this.focusKey = start;
    if (supportsCalendarDate(first, this.options.type)) {
      this.viewAnchor = first;
      this.view = monthStart(first, this.options.type);
    }
    this.updateSelection();
    return this;
  }

  clear() {
    this.start = null;
    this.end = null;
    this.phase = "start";
    this.updateSelection();
    return this;
  }

  set(target) {
    return this.mount(target, false);
  }

  setAfter(target) {
    return this.mount(target, true);
  }

  mount(target, after) {
    const host = resolveElement(target);
    if (!host) throw new TypeError("JDatepicker requires a valid mount element.");
    this.unmount();
    this.host = host;
    this.after = after || host.matches("input");
    if (host.matches("input") && !this.inputs?.includes(host)) this.bindInputs(host);
    this.mountCalendar();
    return this;
  }

  mountCalendar() {
    const popup = Boolean(this.options.absolute && this.inputs?.some(Boolean));
    const root = this.createRoot(popup);
    if (this.after) this.host.after(root);
    else this.host.replaceChildren(root);
    this.root = root;
    this.popup = popup;
    this.viewport = window.matchMedia(mobileQuery);
    this.mountEvents = new AbortController();
    const { signal } = this.mountEvents;
    root.addEventListener("click", (event) => this.handleClick(event), { signal });
    root.addEventListener("keydown", (event) => this.handleKey(event), { signal });
    this.viewport.addEventListener("change", () => this.resize(), { signal });
    this.disposeSwipe = bindMonthSwipe(root, (direction) => this.navigate(direction));
    if (popup) {
      root.id = `rmdp-popup-${++nextPopupId}`;
      window.addEventListener("resize", () => this.positionPopup(), { signal });
      window.addEventListener("scroll", (event) => {
        if (event.target === window || !root.contains(event.target)) this.positionPopup();
      }, { capture: true, signal });
      document.addEventListener("pointerdown", (event) => {
        if (!root.contains(event.target) && !this.inputs.includes(event.target)) this.closePopup();
      }, { signal });
      root.addEventListener("cancel", (event) => {
        event.preventDefault();
        this.closePopup(true);
      }, { signal });
    }
    this.syncTriggers();
    this.render();
  }

  unmount() {
    if (this.popup) this.closePopup();
    this.mountEvents?.abort();
    this.disposeSwipe?.();
    this.root?.remove();
    this.root = null;
    this.popup = false;
    this.syncTriggers();
  }

  positionPopup() {
    if (!this.popup || !this.root.open || this.viewport.matches) return;
    const input = this.trigger.getBoundingClientRect();
    const { clientWidth, clientHeight } = document.documentElement;
    const gutter = 12;
    const width = this.root.offsetWidth;
    const preferred = this.root.dir === "rtl" ? input.right - width : input.left;
    const left = Math.max(gutter, Math.min(preferred, clientWidth - width - gutter));
    const content = this.root.querySelector(".rmdp-scroll");
    const height = this.root.offsetHeight - content.clientHeight + content.scrollHeight;
    const below = clientHeight - input.bottom - gutter;
    const above = input.top - gutter;
    const flip = height > below && above > below;
    const available = Math.max(0, flip ? above : below);
    this.root.style.setProperty("--rmdp-popup-left", `${left}px`);
    this.root.style.setProperty("--rmdp-popup-top", flip ? "auto" : `${input.bottom}px`);
    this.root.style.setProperty("--rmdp-popup-bottom", flip ? `${clientHeight - input.top}px` : "auto");
    this.root.style.setProperty("--rmdp-popup-height", `${available}px`);
  }

  resize() {
    const open = this.popup && this.root.open;
    if (open) this.root.close();
    this.render(undefined, true);
    if (open) this.showPopup();
  }

  destroy() {
    this.unmount();
    this.inputEvents?.abort();
    this.inputs = this.inputAttributes = this.host = null;
  }

  bindInputs(start, end) {
    if (this.popup) this.closePopup();
    this.inputEvents?.abort();
    this.inputs = [resolveElement(start), resolveElement(end)];
    this.inputAttributes = new Map();
    this.inputEvents = new AbortController();
    const { signal } = this.inputEvents;
    for (const [index, input] of this.inputs.entries()) {
      if (!input || this.inputAttributes.has(input)) continue;
      const attributes = ["aria-haspopup", "aria-controls", "aria-expanded"]
        .map((name) => [name, input.getAttribute(name)]);
      this.inputAttributes.set(input, attributes);
      signal.addEventListener("abort", () => {
        for (const [name, value] of attributes) {
          if (value === null) input.removeAttribute(name);
          else input.setAttribute(name, value);
        }
      }, { once: true });
      const activate = () => this.activateInput(input, index === 0 ? "start" : "end");
      input.addEventListener("click", activate, { signal });
      input.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && this.popup && this.root.open) {
          event.preventDefault();
          this.closePopup(true);
          return;
        }
        const activation = event.key === "ArrowDown" || (input.readOnly && ["Enter", " "].includes(event.key));
        if (!activation || !this.root) return;
        event.preventDefault();
        activate();
        const target = this.root.querySelector('[data-date][tabindex="0"]') ?? this.root.querySelector(".rmdp-chcal");
        target?.focus();
      }, { signal });
    }
    if (this.root && this.popup !== Boolean(this.options.absolute && this.inputAttributes.size)) {
      this.unmount();
      this.mountCalendar();
    }
    this.syncInputs();
    this.syncTriggers();
    return this;
  }

  syncTriggers() {
    for (const [input, attributes] of this.inputAttributes ?? []) {
      if (this.popup) {
        input.setAttribute("aria-haspopup", "dialog");
        input.setAttribute("aria-controls", this.root.id);
        input.setAttribute("aria-expanded", String(this.root.open && input === this.trigger));
      } else {
        for (const [name, value] of attributes) {
          if (value === null) input.removeAttribute(name);
          else input.setAttribute(name, value);
        }
      }
    }
  }

  activateInput(input, field) {
    if (!this.root) return;
    if (!this.popup) {
      this.setPhase(field);
      this.root.scrollIntoView({ block: "nearest" });
      return;
    }
    if (this.root.open && input === this.trigger) return;
    this.trigger = input;
    if (!this.draft) {
      this.draft = { ...this.getRange(), withEnd: Boolean(this.end) };
      const date = parseDateKey(this[field] ?? this.start);
      if (date && supportsCalendarDate(date, this.options.type)) this.setView(date);
    }
    this.setPhase(field);
    if (!this.root.open) this.showPopup();
    else this.syncTriggers();
  }

  showPopup() {
    if (this.viewport.matches) this.root.showModal();
    else this.root.show();
    this.positionPopup();
    this.syncTriggers();
  }

  closePopup(restoreFocus = false) {
    if (!this.root?.open) return;
    this.root.close();
    this.draft = null;
    this.phase = this.end ? "complete" : this.start ? "end" : "start";
    this.syncTriggers();
    if (restoreFocus) this.trigger?.focus({ preventScroll: true });
  }

  setPhase(phase) {
    const selection = this.draft ?? this;
    if (this.draft && phase === "end") this.draft.withEnd = true;
    this.phase = phase === "end" && selection.start ? "end" : "start";
    this.render();
  }

  choose(key) {
    if (this.draft) {
      const draft = this.draft;
      if (this.phase === "end") {
        [draft.start, draft.end] = key < draft.start ? [key, draft.start] : [draft.start, key];
      } else {
        draft.start = key;
        draft.end = null;
        if (draft.withEnd) this.phase = "end";
      }
      this.focusKey = key;
      this.viewAnchor = parseDateKey(key);
      this.render();
      return;
    }
    if (this.phase !== "end" || !this.start) {
      this.start = key;
      this.end = null;
      this.phase = "end";
    } else {
      [this.start, this.end] = key < this.start ? [key, this.start] : [this.start, key];
      this.phase = "complete";
    }
    this.focusKey = key;
    this.updateSelection();
  }

  updateSelection() {
    if (this.draft) this.draft = { ...this.getRange(), withEnd: Boolean(this.end) };
    this.render();
    this.syncInputs();
    const range = this.getRange();
    this.root?.dispatchEvent(new CustomEvent("jdatepicker:change", { detail: range, bubbles: true }));
    this.options.onChange?.(range);
  }

  syncInputs() {
    this.inputs?.forEach((input, index) => {
      if (!input) return;
      const key = index === 0 ? this.start : this.end;
      const date = parseDateKey(key);
      input.value = date ? this.format(date, "input") : "";
      if (key) input.dataset.date = key;
      else delete input.dataset.date;
    });
  }

  format(date, kind) {
    const { type, language } = this.options;
    return formatCalendarDate(date, supportsCalendarDate(date, type) ? type : "en", language, kind);
  }

  formatGrid(date, kind) {
    return formatCalendarDate(date, this.options.type, this.calendarLanguage, kind);
  }

  setView(date) {
    this.viewAnchor = date;
    this.view = monthStart(date, this.options.type);
    this.focusKey = dateKey(date);
  }

  isSelectable(key) {
    return !this.options.minDate || key >= this.options.minDate;
  }

  _getDate(offset = 0) {
    return this.shiftedMonth(offset);
  }

  monthCreator() {
    return [0, 1].map((offset) => this.shiftedMonth(offset)).filter(Boolean)
      .map((date) => monthData(date, this.options.type, this.options.startDay));
  }

  shiftedMonth(offset) {
    try {
      return monthStart(this.view, this.options.type, offset);
    } catch (error) {
      if (!(error instanceof RangeError)) throw error;
      return null;
    }
  }

  navigate(offset) {
    const date = this.shiftedMonth(offset);
    if (!date) return;
    this.setView(date);
    this.render(undefined, true);
  }

  toggleCalendar() {
    const type = this.options.type === "fa" ? "en" : "fa";
    if (!supportsCalendarDate(this.viewAnchor, type)) this.viewAnchor = parseDateKey(this.today);
    this.options.type = type;
    this.setView(this.viewAnchor);
    this.syncInputs();
    this.render(undefined, true);
  }

  handleClick(event) {
    const button = event.target.closest("button");
    if (!button || button.disabled || !this.root.contains(button)) return;
    if (button.dataset.date) this.choose(button.dataset.date);
    else if (button.dataset.action === "previous") this.navigate(-1);
    else if (button.dataset.action === "next") this.navigate(1);
    else if (button.dataset.action === "toggle") this.toggleCalendar();
    else if (button.dataset.action === "today") {
      this.setView(parseDateKey(this.today));
      this.render(undefined, true);
    } else if (button.dataset.action === "close") this.closePopup(true);
    else if (button.dataset.action === "confirm") {
      const { start, end } = this.draft;
      this.closePopup(true);
      if (start !== this.start || end !== this.end) this.setRange(start, end);
    } else if (button.dataset.action === "clear") {
      if (this.draft) {
        this.draft = { start: null, end: null, withEnd: false };
        this.setPhase("start");
      } else this.clear();
    } else if (["start", "end"].includes(button.dataset.action)) this.setPhase(button.dataset.action);
  }

  handleKey(event) {
    if (event.key === "Escape" && this.popup) {
      event.preventDefault();
      this.closePopup(true);
      return;
    }
    const key = event.target.dataset.date;
    if (!key || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const rtl = this.calendarDirection === "rtl";
    const deltas = { ArrowLeft: rtl ? 1 : -1, ArrowRight: rtl ? -1 : 1, ArrowUp: -7, ArrowDown: 7 };
    if (!Object.hasOwn(deltas, event.key)) return;
    event.preventDefault();
    const date = addDays(parseDateKey(key), deltas[event.key]);
    if (!supportsCalendarDate(date, this.options.type) || !this.isSelectable(dateKey(date))) return;

    const first = dateKey(this.view);
    const next = this.shiftedMonth(2);
    this.focusKey = dateKey(date);
    if (this.focusKey < first || (next && this.focusKey >= dateKey(next))) {
      this.setView(date);
    }
    this.render(this.focusKey);
  }

  createRoot(popup) {
    const root = popup ? element("dialog", "rmdp-container rmdp-popup") : element("section", "rmdp-container");
    if (popup) root.autofocus = true;
    const status = element("p", "rmdp-status");
    status.setAttribute("role", "status");
    status.setAttribute("aria-atomic", "true");
    root.append(status);
    return root;
  }

  getHTML() {
    const root = this.createRoot(false);
    this.renderInto(root);
    return root.outerHTML;
  }

  render(focusDate, resetScroll = false) {
    if (!this.root) return;
    const active = this.root.contains(document.activeElement) ? document.activeElement : null;
    const key = focusDate ?? (resetScroll ? undefined : active?.dataset.date);
    const scrollTop = resetScroll ? 0 : this.root.querySelector(".rmdp-scroll")?.scrollTop ?? 0;
    this.renderInto(this.root);
    this.positionPopup();
    this.root.querySelector(".rmdp-scroll").scrollTop = scrollTop;
    if (!key && !active?.dataset.action) return;
    const navigated = resetScroll && this.viewport?.matches && ["previous", "next"].includes(active?.dataset.action);
    const selector = navigated ? '[data-date][tabindex="0"]' : key ? `[data-date="${key}"]` : `[data-action="${active.dataset.action}"]`;
    const target = this.root.querySelector(selector);
    if (target && !target.disabled && target.getClientRects().length) target.focus({ preventScroll: !focusDate });
    else this.root.querySelector('[data-date][tabindex="0"], [data-action="toggle"]')?.focus({ preventScroll: true });
  }

  get calendarDirection() {
    return this.calendarLanguage === "fa" ? "rtl" : "ltr";
  }

  get calendarLanguage() {
    return this.options.type === "en" ? "en" : this.options.language;
  }

  renderInto(root) {
    const { language, type, startDay } = this.options;
    const labels = messages[language];
    const popup = root.matches("dialog");
    const { start, end, withEnd } = this.draft ?? this;
    root.lang = language;
    root.dir = language === "fa" ? "rtl" : "ltr";
    root.setAttribute("aria-label", labels.calendar);

    const header = element("div", "rmdp-header");
    if (popup) {
      const close = control("rmdp-close", "close");
      close.setAttribute("aria-label", labels.close);
      close.append(icon("back"), element("span", "rmdp-title", labels.calendar));
      header.append(close);
    }
    const toggle = control("rmdp-link rmdp-chcal", "toggle");
    toggle.append(icon("calendar"), element("span", "rmdp-toggle-label", labels[type === "fa" ? "en" : "fa"]));
    header.append(control("rmdp-link rmdp-today", "today", labels.today), toggle);

    const gridLanguage = this.calendarLanguage;
    const weekdaysForView = weekdayLabels(gridLanguage, startDay);
    const mobileWeek = this.renderWeek(weekdaysForView, gridLanguage);
    mobileWeek.classList.add("rmdp-mobile-week");
    mobileWeek.dir = this.calendarDirection;
    mobileWeek.lang = gridLanguage;

    const scroll = element("div", "rmdp-scroll");
    const body = element("div", "rmdp-body");
    body.dir = this.calendarDirection;
    body.lang = gridLanguage;
    const nav = element("div", "rmdp-nav");
    nav.dir = this.calendarDirection;
    nav.lang = language;
    for (const [action, offset] of [["previous", -1], ["next", 1]]) {
      const button = control("rmdp-nav-button", action);
      button.setAttribute("aria-label", labels[action]);
      button.append(icon("chevron"));
      button.disabled = !this.shiftedMonth(offset);
      nav.append(button);
    }
    const months = this.monthCreator();
    root.style.setProperty("--rmdp-week-rows", Math.max(...months.map(({ leading, days }) => Math.ceil((leading + days.length) / 7))));
    const selectableKeys = months.flatMap(({ days }) => days.map(dateKey)).filter((key) => this.isSelectable(key));
    const tabStop = selectableKeys.includes(this.focusKey) ? this.focusKey : selectableKeys[0];
    for (const month of months) {
      body.append(this.renderMonth(month, weekdaysForView, gridLanguage, tabStop));
    }
    scroll.append(body, nav);

    const status = root.querySelector(".rmdp-status");
    const message = end ? labels.complete : this.phase === "end" ? labels.selectEnd : labels.selectStart;
    if (status.textContent !== message) status.textContent = message;
    const footer = element("div", "rmdp-footer");
    const fields = element("div", "rmdp-itemgroup");
    fields.append(this.renderField("start", start, labels));
    if (!popup || withEnd) fields.append(this.renderField("end", end, labels));
    else {
      const addEnd = control("rmdp-link rmdp-add-end", "end");
      addEnd.append(icon("plus"), element("span", "rmdp-add-end-label", labels.addEnd));
      addEnd.classList.toggle("rmdp-no-start", !start);
      fields.append(addEnd);
    }
    const clear = control("rmdp-link rmdp-clear", "clear", labels.clear);
    clear.hidden = !start;
    const actions = element("div", "rmdp-actions");
    actions.append(clear);
    if (popup) {
      const confirm = control("rmdp-confirm", "confirm");
      confirm.append(
        element("span", "rmdp-confirm-desktop", labels.confirm),
        element("span", "rmdp-confirm-mobile", labels.confirmDate),
      );
      confirm.disabled = !(start && (!withEnd || end)) && !(this.start && !start);
      actions.append(confirm);
    }
    footer.append(fields, actions);

    // Keep the live region mounted while month and selection controls update.
    for (const child of [...root.children]) if (child !== status) child.remove();
    status.before(header, mobileWeek, scroll);
    status.after(footer);
  }

  renderField(field, key, labels) {
    const date = parseDateKey(key);
    const button = control("rmdp-bordered", field);
    button.classList.toggle("is-active", this.phase === field);
    button.append(
      element("span", "rmdp-field-label", labels[field]),
      element("span", "rmdp-field-value", date ? this.format(date, "input") : labels.unset),
    );
    return button;
  }

  renderWeek(weekdaysForView, language) {
    const week = element("div", "rmdp-week");
    for (const { short, long } of weekdaysForView) {
      const day = element("abbr", "rmdp-col", language === "en" ? short[0] : short);
      day.title = long;
      week.append(day);
    }
    return week;
  }

  renderMonth(month, weekdaysForView, language, tabStop) {
    const box = element("div", "rmdp-box");
    box.dataset.month = dateKey(month.date);
    const title = element("h3", "rmdp-month-title", this.formatGrid(month.date, "monthName"));
    title.title = this.formatGrid(month.date, "month");
    title.setAttribute("aria-label", title.title);
    const days = element("div", "rmdp-days");
    for (let index = 0; index < month.leading; index += 1) {
      const blank = element("span", "rmdp-cell");
      blank.setAttribute("aria-hidden", "true");
      days.append(blank);
    }
    for (const date of month.days) days.append(this.renderDay(date, tabStop));
    box.append(title, this.renderWeek(weekdaysForView, language), days);
    return box;
  }

  renderDay(date, tabStop) {
    const key = dateKey(date);
    const selection = this.draft ?? this;
    const start = key === selection.start;
    const end = key === selection.end;
    const inRange = Boolean(selection.end && key >= selection.start && key <= selection.end);
    const cell = element("span", "rmdp-cell");
    cell.classList.toggle("is-in-range", inRange);
    cell.classList.toggle("is-range-start", start);
    cell.classList.toggle("is-range-end", end);

    const day = element("button", "rmdp-day-button");
    day.type = "button";
    day.dataset.date = key;
    day.disabled = !this.isSelectable(key);
    day.classList.toggle("is-weekend", date.getDay() === 5);
    day.tabIndex = key === tabStop ? 0 : -1;
    day.setAttribute("aria-pressed", String(start || end || inRange));
    if (key === this.today) day.setAttribute("aria-current", "date");
    day.append(element("span", "rmdp-day", this.formatGrid(date, "day")));

    const { prices, priceColor } = this.options;
    const price = day.disabled ? null : getDayPrice(prices, key, this.calendarLanguage, priceColor);
    if (price) {
      const label = element("span", "rmdp-price", price.text);
      if (price.color) label.style.setProperty("--rmdp-price-color", price.color);
      day.append(label);
    }
    day.setAttribute("aria-label", [this.formatGrid(date, "full"), price?.text].filter(Boolean).join("، "));
    cell.append(day);
    return cell;
  }
}

if (typeof window !== "undefined") {
  window.JDatepicker = JDatepicker;
  const initialize = () => {
    for (const host of document.querySelectorAll('[data-module="rm-datepicker"]')) {
      new JDatepicker().setAfter(host);
    }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initialize, { once: true });
  else initialize();
}

export default JDatepicker;
