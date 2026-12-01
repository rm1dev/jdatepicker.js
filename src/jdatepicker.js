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

const messages = {
  fa: {
    calendar: "انتخاب تاریخ‌ها",
    calendarSingle: "انتخاب تاریخ",
    date: "تاریخ",
    start: "رفت",
    end: "برگشت",
    unset: "انتخاب کنید",
    selectStart: "تاریخ رفت را انتخاب کنید.",
    selectEnd: "تاریخ برگشت را انتخاب کنید.",
    selectDate: "تاریخ را انتخاب کنید.",
    complete: "بازهٔ سفر انتخاب شد.",
    completeDate: "تاریخ انتخاب شد.",
    fa: "تقویم شمسی",
    en: "تقویم میلادی",
    previous: "ماه قبل",
    next: "ماه بعد",
    previousMonths: "نمایش ماه‌های قبل",
    moreMonths: "نمایش ماه‌های بیشتر",
    clear: "پاک کردن تاریخ‌ها",
    clearDate: "پاک کردن تاریخ",
    today: "برو به امروز",
    close: "بستن تقویم",
    addEnd: "افزودن تاریخ برگشت",
    confirm: "تأیید",
    confirmDate: "تأیید تاریخ",
  },
  en: {
    calendar: "Choose travel dates",
    calendarSingle: "Choose a date",
    date: "Date",
    start: "Check-in",
    end: "Check-out",
    unset: "Select date",
    selectStart: "Choose a check-in date.",
    selectEnd: "Choose a check-out date.",
    selectDate: "Choose a date.",
    complete: "Travel dates selected.",
    completeDate: "Date selected.",
    fa: "Jalali calendar",
    en: "Gregorian calendar",
    previous: "Previous month",
    next: "Next month",
    previousMonths: "Show earlier months",
    moreMonths: "Show more months",
    clear: "Clear dates",
    clearDate: "Clear date",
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
      twoMonths: options.twoMonths ?? true,
      range: options.range ?? true,
      defaultRange: options.defaultRange ?? false,
      allowCalendarSwitch: options.allowCalendarSwitch ?? true,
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
    const resolvedEnd = this.options.range ? end : null;
    this.start = start;
    this.end = resolvedEnd;
    this.phase = resolvedEnd ? "complete" : this.options.range ? "end" : "start";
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
    root.addEventListener("scroll", (event) => {
      if (event.target?.classList?.contains("rmdp-scroll")) this.handleMobileScroll(event.target);
    }, { capture: true, passive: true, signal });
    this.viewport.addEventListener("change", () => this.resize(), { signal });
    if (popup) {
      root.id = `rmdp-popup-${++nextPopupId}`;
      window.addEventListener("resize", () => {
        this.positionPopup();
        this.fitPriceFontSize();
      }, { signal });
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
    } else {
      window.addEventListener("resize", () => this.fitPriceFontSize(), { signal });
    }
    document.fonts?.ready?.then(() => {
      if (this.root && (!this.popup || this.root.open)) this.fitPriceFontSize();
    });
    this.syncTriggers();
    this.render();
  }

  unmount() {
    if (this.popup) this.closePopup();
    this.mountEvents?.abort();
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
    const gap = 8;
    const width = this.root.offsetWidth;
    const preferred = this.root.dir === "rtl" ? input.right - width : input.left;
    const left = Math.max(gutter, Math.min(preferred, clientWidth - width - gutter));
    const content = this.root.querySelector(".rmdp-scroll");
    const height = this.root.offsetHeight - content.clientHeight + content.scrollHeight;
    const below = clientHeight - input.bottom - gutter - gap;
    const above = input.top - gutter - gap;
    const flip = height > below && above > below;
    const available = Math.max(0, flip ? above : below);
    this.root.style.setProperty("--rmdp-popup-left", `${left}px`);
    this.root.style.setProperty("--rmdp-popup-top", flip ? "auto" : `${input.bottom + gap}px`);
    this.root.style.setProperty("--rmdp-popup-bottom", flip ? `${clientHeight - input.top + gap}px` : "auto");
    this.root.style.setProperty("--rmdp-popup-height", `${available}px`);
  }

  resize() {
    const open = this.popup && this.root.open;
    if (open) this.root.close();
    this.resetMobileRange();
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
    const activeField = this.options.range ? field : "start";
    if (!this.popup) {
      this.setPhase(activeField);
      this.root.scrollIntoView({ block: "nearest" });
      return;
    }
    if (this.root.open && input === this.trigger) return;
    this.trigger = input;
    if (!this.draft) {
      this.draft = {
        ...this.getRange(),
        withEnd: Boolean(this.options.range && (this.end || this.options.defaultRange)),
      };
      const date = parseDateKey(this[activeField] ?? this.start);
      if (date && supportsCalendarDate(date, this.options.type)) this.setView(date);
    }
    this.setPhase(activeField);
    if (!this.root.open) this.showPopup();
    else this.syncTriggers();
  }

  showPopup() {
    if (this.viewport.matches) this.root.showModal();
    else this.root.show();
    this.positionPopup();
    this.fitPriceFontSize();
    this.scrollActiveMonthIntoView();
    this.syncTriggers();
  }

  closePopup(restoreFocus = false) {
    if (!this.root?.open) return;
    this.root.close();
    this.draft = null;
    this.phase = this.options.range && this.end ? "complete" : this.options.range && this.start ? "end" : "start";
    this.syncTriggers();
    if (restoreFocus) this.trigger?.focus({ preventScroll: true });
  }

  setPhase(phase) {
    if (!this.options.range) {
      this.phase = "start";
      this.render();
      return;
    }
    const selection = this.draft ?? this;
    if (this.draft && phase === "end") this.draft.withEnd = true;
    this.phase = phase === "end" && selection.start ? "end" : "start";
    this.render();
  }

  choose(key) {
    if (this.draft) {
      const draft = this.draft;
      if (this.options.range && this.phase === "end") {
        [draft.start, draft.end] = key < draft.start ? [key, draft.start] : [draft.start, key];
        this.phase = "complete";
      } else {
        draft.start = key;
        draft.end = null;
        this.phase = this.options.range && draft.withEnd ? "end" : "start";
      }
      this.focusKey = key;
      this.viewAnchor = parseDateKey(key);
      this.render();
      return;
    }
    if (!this.options.range) {
      this.start = key;
      this.end = null;
      this.phase = "start";
    } else if (this.phase !== "end" || !this.start) {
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
    if (this.draft) {
      this.draft = {
        ...this.getRange(),
        withEnd: Boolean(this.options.range && (this.end || this.options.defaultRange)),
      };
    }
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
    if (this.mobileBase) {
      const first = this.shiftedFrom(this.mobileBase, this.mobileStartOffset);
      const last = this.shiftedFrom(this.mobileBase, this.mobileEndOffset);
      const key = dateKey(this.view);
      if (!first || !last || key < dateKey(first) || key > dateKey(last)) {
        this.resetMobileRange();
      }
    }
  }

  isSelectable(key) {
    return !this.options.minDate || key >= this.options.minDate;
  }

  _getDate(offset = 0) {
    return this.shiftedMonth(offset);
  }

  shiftedFrom(base, offset) {
    try {
      return monthStart(base, this.options.type, offset);
    } catch (error) {
      if (!(error instanceof RangeError)) throw error;
      return null;
    }
  }

  resetMobileRange() {
    const minMonth = this.options.minDate
      ? monthStart(parseDateKey(this.options.minDate), this.options.type)
      : null;
    const viewKey = dateKey(this.view);
    if (minMonth && viewKey >= dateKey(minMonth)) {
      let monthsAhead = 0;
      while (monthsAhead < 24) {
        const candidate = this.shiftedFrom(minMonth, monthsAhead);
        if (!candidate || dateKey(candidate) >= viewKey) break;
        monthsAhead += 1;
      }
      if (monthsAhead <= 24) {
        this.mobileBase = minMonth;
        this.mobileStartOffset = 0;
        this.mobileEndOffset = Math.max(11, monthsAhead + 3);
        return;
      }
    }
    this.mobileBase = this.view;
    this.mobileStartOffset = 0;
    this.mobileEndOffset = 11;
  }

  hasEarlierMobileMonths() {
    if (!this.mobileBase) return false;
    const prev = this.shiftedFrom(this.mobileBase, this.mobileStartOffset - 1);
    if (!prev) return false;
    if (!this.options.minDate) return true;
    const minMonth = monthStart(parseDateKey(this.options.minDate), this.options.type);
    return dateKey(prev) >= dateKey(minMonth);
  }

  hasMoreMobileMonths() {
    return Boolean(this.mobileBase && this.shiftedFrom(this.mobileBase, this.mobileEndOffset + 1));
  }

  loadEarlierMobileMonths() {
    const scroll = this.root?.querySelector(".rmdp-scroll");
    const firstBox = this.root?.querySelector(".rmdp-box");
    const anchorMonth = firstBox?.dataset.month;
    const anchorOffset = firstBox?.offsetTop ?? 0;
    const prevScroll = scroll?.scrollTop ?? 0;

    let added = 0;
    while (added < 6) {
      const prev = this.shiftedFrom(this.mobileBase, this.mobileStartOffset - 1);
      if (!prev) break;
      if (this.options.minDate) {
        const minMonth = monthStart(parseDateKey(this.options.minDate), this.options.type);
        if (dateKey(prev) < dateKey(minMonth)) break;
      }
      this.mobileStartOffset -= 1;
      added += 1;
    }
    if (!added) return;
    this.renderInto(this.root);
    const anchored = anchorMonth && this.root.querySelector(`.rmdp-box[data-month="${anchorMonth}"]`);
    if (scroll && anchored) {
      scroll.scrollTop = prevScroll + (anchored.offsetTop - anchorOffset);
    }
  }

  loadMoreMobileMonths() {
    if (!this.viewport?.matches || !this.root) return;
    const body = this.root.querySelector(".rmdp-body");
    if (!body) return;
    const addedDates = [];
    for (let i = 0; i < 6; i += 1) {
      const next = this.shiftedFrom(this.mobileBase, this.mobileEndOffset + 1);
      if (!next) break;
      this.mobileEndOffset += 1;
      addedDates.push(next);
    }
    if (!addedDates.length) return;
    const gridLanguage = this.calendarLanguage;
    const weekdaysForView = weekdayLabels(gridLanguage, this.options.startDay);
    const months = addedDates.map((date) => monthData(date, this.options.type, this.options.startDay));
    const fragment = document.createDocumentFragment();
    for (const month of months) {
      fragment.append(this.renderMonth(month, weekdaysForView, gridLanguage, this.focusKey));
    }
    body.append(fragment);
    this.fitPriceFontSize();
    const moreBtn = this.root.querySelector('[data-action="more-months"]');
    if (moreBtn && !this.hasMoreMobileMonths()) moreBtn.remove();
  }

  handleMobileScroll(scrollEl) {
    if (!this.viewport?.matches || this._loadingMore) return;
    if (scrollEl.scrollTop + scrollEl.clientHeight < scrollEl.scrollHeight - 260) return;
    if (!this.hasMoreMobileMonths()) return;
    this._loadingMore = true;
    try {
      this.loadMoreMobileMonths();
    } finally {
      this._loadingMore = false;
    }
  }

  scrollActiveMonthIntoView() {
    if (!this.root || !this.viewport?.matches) return;
    const scroll = this.root.querySelector(".rmdp-scroll");
    const target = this.root.querySelector(`.rmdp-box[data-month="${dateKey(this.view)}"]`);
    if (!scroll || !target) return;
    const firstBox = this.root.querySelector(".rmdp-box");
    scroll.scrollTop = target === firstBox ? 0 : Math.max(0, target.offsetTop - 8);
  }

  monthCreator() {
    if (this.viewport?.matches) {
      if (!this.mobileBase) this.resetMobileRange();
      const dates = [];
      for (let offset = this.mobileStartOffset; offset <= this.mobileEndOffset; offset += 1) {
        const date = this.shiftedFrom(this.mobileBase, offset);
        if (date) dates.push(date);
      }
      return dates.map((date) => monthData(date, this.options.type, this.options.startDay));
    }
    const offsets = this.options.twoMonths ? [0, 1] : [0];
    return offsets.map((offset) => this.shiftedMonth(offset)).filter(Boolean)
      .map((date) => monthData(date, this.options.type, this.options.startDay));
  }

  shiftedMonth(offset) {
    return this.shiftedFrom(this.view, offset);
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
    this.resetMobileRange();
    this.syncInputs();
    this.render(undefined, true);
  }

  handleClick(event) {
    const button = event.target.closest("button");
    if (!button || button.disabled || !this.root.contains(button)) return;
    if (button.dataset.date) this.choose(button.dataset.date);
    else if (button.dataset.action === "previous") this.navigate(-1);
    else if (button.dataset.action === "next") this.navigate(1);
    else if (button.dataset.action === "earlier-months") this.loadEarlierMobileMonths();
    else if (button.dataset.action === "more-months") this.loadMoreMobileMonths();
    else if (button.dataset.action === "toggle") this.toggleCalendar();
    else if (button.dataset.action === "today") {
      this.setView(parseDateKey(this.today));
      this.resetMobileRange();
      this.render(undefined, true);
    } else if (button.dataset.action === "close") this.closePopup(true);
    else if (button.dataset.action === "confirm") {
      const { start, end } = this.draft;
      this.closePopup(true);
      if (start !== this.start || end !== this.end) this.setRange(start, end);
    } else if (button.dataset.action === "clear") {
      if (this.draft) {
        this.draft = {
          start: null,
          end: null,
          withEnd: Boolean(this.options.range && this.options.defaultRange),
        };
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

    const months = this.monthCreator();
    const first = dateKey(months[0].date);
    const afterLast = this.shiftedFrom(months.at(-1).date, 1);
    this.focusKey = dateKey(date);
    if (this.focusKey < first || (afterLast && this.focusKey >= dateKey(afterLast))) {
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

  fitPriceFontSize() {
    if (!this.root) return;
    this.root.style.removeProperty("--rmdp-price-size");
    const prices = [...this.root.querySelectorAll(".rmdp-price:not(.is-empty)")].filter(
      (node) => node.getClientRects().length > 0,
    );
    if (!prices.length) return;

    const basePx = parseFloat(getComputedStyle(prices[0]).fontSize);
    if (!Number.isFinite(basePx) || basePx <= 0) return;

    let minRatio = 1;
    for (const node of prices) {
      const available = node.parentElement.clientWidth - 4;
      if (available > 0 && node.scrollWidth > available) {
        minRatio = Math.min(minRatio, available / node.scrollWidth);
      }
    }
    if (minRatio >= 1) return;

    let size = Math.max(6, Math.floor(basePx * minRatio * 0.96 * 10) / 10);
    this.root.style.setProperty("--rmdp-price-size", `${size}px`);
    for (let step = 0; step < 4 && size > 6; step += 1) {
      const overflows = prices.some((node) => {
        const available = node.parentElement.clientWidth - 4;
        return available > 0 && node.scrollWidth > available;
      });
      if (!overflows) break;
      size = Math.max(6, Math.round((size - 0.5) * 10) / 10);
      this.root.style.setProperty("--rmdp-price-size", `${size}px`);
    }
  }

  render(focusDate, resetScroll = false) {
    if (!this.root) return;
    const active = this.root.contains(document.activeElement) ? document.activeElement : null;
    const key = focusDate ?? (resetScroll ? undefined : active?.dataset.date);
    const scrollTop = resetScroll ? 0 : this.root.querySelector(".rmdp-scroll")?.scrollTop ?? 0;
    this.renderInto(this.root);
    this.positionPopup();
    this.fitPriceFontSize();
    if (resetScroll && this.viewport?.matches) this.scrollActiveMonthIntoView();
    else this.root.querySelector(".rmdp-scroll").scrollTop = scrollTop;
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
    const { language, type, startDay, twoMonths, range, allowCalendarSwitch } = this.options;
    const labels = messages[language];
    const popup = root.matches("dialog");
    const { start, end, withEnd } = this.draft ?? this;
    const calendarLabel = range ? labels.calendar : labels.calendarSingle;
    root.lang = language;
    root.dir = language === "fa" ? "rtl" : "ltr";
    root.classList.toggle("rmdp-single-month", !twoMonths);
    root.classList.toggle("rmdp-single-date", !range);
    root.setAttribute("aria-label", calendarLabel);

    const header = element("div", "rmdp-header");
    if (popup) {
      const close = control("rmdp-close", "close");
      close.setAttribute("aria-label", labels.close);
      close.append(icon("back"), element("span", "rmdp-title", calendarLabel));
      header.append(close);
    }
    header.append(control("rmdp-link rmdp-today", "today", labels.today));
    if (allowCalendarSwitch) {
      const toggle = control("rmdp-link rmdp-chcal", "toggle");
      toggle.append(icon("calendar"), element("span", "rmdp-toggle-label", labels[type === "fa" ? "en" : "fa"]));
      header.append(toggle);
    }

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
    if (this.viewport?.matches) {
      if (this.hasEarlierMobileMonths()) {
        scroll.append(control("rmdp-link rmdp-load-months", "earlier-months", labels.previousMonths));
      }
      scroll.append(body);
      if (this.hasMoreMobileMonths()) {
        scroll.append(control("rmdp-link rmdp-load-months", "more-months", labels.moreMonths));
      }
    } else {
      scroll.append(body, nav);
    }

    const status = root.querySelector(".rmdp-status");
    const message = !range
      ? (start ? labels.completeDate : labels.selectDate)
      : end ? labels.complete : this.phase === "end" ? labels.selectEnd : labels.selectStart;
    if (status.textContent !== message) status.textContent = message;
    const footer = element("div", "rmdp-footer");
    const fields = element("div", "rmdp-itemgroup");
    fields.append(this.renderField("start", start, labels, !range ? labels.date : labels.start));
    if (range) {
      if (start && end) {
        const separator = element("span", "rmdp-range-separator", "–");
        separator.setAttribute("aria-hidden", "true");
        fields.append(separator);
      }
      if (!popup || withEnd) fields.append(this.renderField("end", end, labels));
      else {
        const addEnd = control("rmdp-link rmdp-add-end", "end");
        addEnd.append(icon("plus"), element("span", "rmdp-add-end-label", labels.addEnd));
        addEnd.classList.toggle("rmdp-no-start", !start);
        fields.append(addEnd);
      }
    }
    const clear = control("rmdp-link rmdp-clear", "clear", range ? labels.clear : labels.clearDate);
    clear.hidden = !start;
    const actions = element("div", "rmdp-actions");
    actions.append(clear);
    if (popup) {
      const confirm = control("rmdp-confirm", "confirm");
      confirm.append(
        element("span", "rmdp-confirm-desktop", labels.confirm),
        element("span", "rmdp-confirm-mobile", labels.confirmDate),
      );
      confirm.disabled = !(start && (!range || !withEnd || end)) && !(this.start && !start);
      actions.append(confirm);
    }
    footer.append(fields, actions);

    // Keep the live region mounted while month and selection controls update.
    for (const child of [...root.children]) if (child !== status) child.remove();
    status.before(header, mobileWeek, scroll);
    status.after(footer);
  }

  renderField(field, key, labels, labelText = labels[field]) {
    const date = parseDateKey(key);
    const button = control("rmdp-bordered", field);
    button.classList.toggle("is-active", this.phase === field);
    if (date) {
      button.title = this.format(date, "full");
      button.setAttribute("aria-label", `${labelText} ${button.title}`);
    }
    button.append(
      element("span", "rmdp-field-label", labelText),
      element("span", "rmdp-field-value", date ? this.format(date, "dayMonth") : labels.unset),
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
    const title = element("h3", "rmdp-month-title");
    title.title = this.formatGrid(month.date, "month");
    title.setAttribute("aria-label", title.title);
    title.append(
      element("span", "rmdp-month-name", this.formatGrid(month.date, "monthName")),
      element("span", "rmdp-month-year", this.formatGrid(month.date, "year")),
    );
    const days = element("div", "rmdp-days");
    for (let index = 0; index < month.leading; index += 1) {
      const blank = element("span", "rmdp-cell");
      blank.setAttribute("aria-hidden", "true");
      days.append(blank);
    }
    const { prices, priceColor } = this.options;
    const dayPrices = month.days.map((date) => {
      const key = dateKey(date);
      return this.isSelectable(key) ? getDayPrice(prices, key, this.calendarLanguage, priceColor) : null;
    });
    const reservePriceSlot = dayPrices.some(Boolean);
    month.days.forEach((date, index) => {
      days.append(this.renderDay(date, tabStop, dayPrices[index], reservePriceSlot));
    });
    box.append(title, this.renderWeek(weekdaysForView, language), days);
    return box;
  }

  renderDay(date, tabStop, price, reservePriceSlot = false) {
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

    if (price) {
      const label = element("span", "rmdp-price", price.text);
      if (price.color) label.style.setProperty("--rmdp-price-color", price.color);
      day.append(label);
    } else if (reservePriceSlot) {
      const spacer = element("span", "rmdp-price is-empty", "\u00a0");
      spacer.setAttribute("aria-hidden", "true");
      day.append(spacer);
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
