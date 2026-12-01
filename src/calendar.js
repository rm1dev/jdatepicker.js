import { isJalaliLeapYear, toGregorian, toJalali } from "jdate.js/core.js";

const weekdays = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const weekdayNames = {
  fa: {
    short: ["ی", "د", "س", "چ", "پ", "ج", "ش"],
    long: ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"],
  },
  en: {
    short: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    long: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  },
};

const monthNames = {
  fa: {
    fa: ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"],
    en: ["ژانویه", "فوریه", "مارس", "آوریل", "مه", "ژوئن", "ژوئیه", "اوت", "سپتامبر", "اکتبر", "نوامبر", "دسامبر"],
  },
  en: {
    fa: ["Farvardin", "Ordibehesht", "Khordad", "Tir", "Mordad", "Shahrivar", "Mehr", "Aban", "Azar", "Dey", "Bahman", "Esfand"],
    en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  },
};

function localDate(year, month, day) {
  const date = new Date(2000, 0, 1, 12);
  date.setFullYear(year, month - 1, day);
  return date;
}

function gregorianParts(date) {
  return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
}

function firstWeekday(startDay) {
  const day = weekdays.indexOf(startDay);
  return day < 0 ? 6 : day;
}

function pad(value, width = 2) {
  return String(value).padStart(width, "0");
}

export function dateKey(date) {
  const { year, month, day } = gregorianParts(date);
  return `${pad(year, 4)}-${pad(month)}-${pad(day)}`;
}

export function parseDateKey(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  if (year === 0) return null;
  const date = localDate(year, month, day);
  return dateKey(date) === value ? date : null;
}

export function addDays(date, amount) {
  const { year, month, day } = gregorianParts(date);
  return localDate(year, month, day + amount);
}

export function supportsCalendarDate(date, type) {
  const year = date.getFullYear();
  if (!Number.isFinite(year) || year < 1 || year > 9999) return false;
  if (type !== "fa") return true;
  const key = dateKey(date);
  return key >= "1921-03-21" && key <= "2100-03-20";
}

export function monthStart(date, type, offset = 0) {
  const gregorian = gregorianParts(date);
  if (type !== "fa") {
    const first = localDate(gregorian.year, gregorian.month + offset, 1);
    if (!supportsCalendarDate(first, type)) throw new RangeError("Month is outside the Gregorian calendar interval");
    return first;
  }

  const { year, month } = toJalali(gregorian);
  const monthIndex = month - 1 + offset;
  const yearDelta = Math.floor(monthIndex / 12);
  const normalizedMonth = monthIndex - yearDelta * 12 + 1;
  const first = toGregorian({ year: year + yearDelta, month: normalizedMonth, day: 1 });
  return localDate(first.year, first.month, first.day);
}

export function monthData(date, type, startDay) {
  const first = monthStart(date, type);
  const leading = (first.getDay() - firstWeekday(startDay) + 7) % 7;
  let length;

  if (type === "fa") {
    const { year, month } = toJalali(gregorianParts(first));
    if (month <= 6) length = 31;
    else if (month <= 11) length = 30;
    else length = isJalaliLeapYear(year) ? 30 : 29;
  } else {
    length = localDate(first.getFullYear(), first.getMonth() + 2, 0).getDate();
  }

  const days = Array.from({ length }, (_, index) => addDays(first, index));
  return { date: first, leading, days };
}

export function weekdayLabels(language, startDay) {
  const names = weekdayNames[language] ?? weekdayNames.en;
  const first = firstWeekday(startDay);
  return weekdays.map((_, offset) => {
    const index = (first + offset) % weekdays.length;
    return { short: names.short[index], long: names.long[index] };
  });
}

export function formatCalendarDate(date, type, language, kind = "full") {
  const gregorian = gregorianParts(date);
  const calendar = type === "fa" ? "fa" : "en";
  const locale = language === "fa" ? "fa" : "en";
  const { year, month, day } = calendar === "fa" ? toJalali(gregorian) : gregorian;
  const monthName = monthNames[locale][calendar][month - 1];
  const weekday = weekdayNames[locale].long[date.getDay()];
  let label;

  if (kind === "day") label = String(day);
  else if (kind === "year") label = String(year);
  else if (kind === "input") label = `${pad(year, 4)}/${pad(month)}/${pad(day)}`;
  else if (kind === "dayMonth") label = locale === "fa" ? `${day} ${monthName}` : `${monthName} ${day}`;
  else if (kind === "monthName") label = monthName;
  else if (kind === "month") label = `${monthName} ${year}`;
  else if (locale === "fa") label = `${weekday} ${day} ${monthName} ${year}`;
  else label = `${weekday}, ${monthName} ${day}, ${year}`;

  return locale === "fa" ? label.replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[digit]) : label;
}
