(() => {
  var __create = Object.create;
  var __getProtoOf = Object.getPrototypeOf;
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __toESM = (mod, isNodeMode, target) => {
    target = mod != null ? __create(__getProtoOf(mod)) : {};
    const to = isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target;
    for (let key of __getOwnPropNames(mod))
      if (!__hasOwnProp.call(to, key))
        __defProp(to, key, {
          get: () => mod[key],
          enumerable: true
        });
    return to;
  };
  var __moduleCache = /* @__PURE__ */ new WeakMap;
  var __toCommonJS = (from) => {
    var entry = __moduleCache.get(from), desc;
    if (entry)
      return entry;
    entry = __defProp({}, "__esModule", { value: true });
    if (from && typeof from === "object" || typeof from === "function")
      __getOwnPropNames(from).map((key) => !__hasOwnProp.call(entry, key) && __defProp(entry, key, {
        get: () => from[key],
        enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
      }));
    __moduleCache.set(from, entry);
    return entry;
  };
  var __commonJS = (cb, mod) => () => (mod || cb((mod = { exports: {} }).exports, mod), mod.exports);
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, {
        get: all[name],
        enumerable: true,
        configurable: true,
        set: (newValue) => all[name] = () => newValue
      });
  };

  // node_modules/jdate.js/core.js
  var require_core = __commonJS((exports) => {
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.parseDate = exports.isGregorianLeapYear = exports.isJalaliLeapYear = exports.toJalali = exports.toGregorian = undefined;
    var MS_PER_DAY = 86400000;
    var DAYS_PER_GREGORIAN_CYCLE = 146097;
    var DAYS_PER_JALALI_CYCLE = 12053;
    var MIN_JALALI_YEAR = 1300;
    var MAX_JALALI_YEAR = 1478;
    var GREGORIAN_MONTH_LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    function gregorianDay(year, month, day) {
      var cycles = Math.floor((year - 2000) / 400);
      var yearInCycle = year - cycles * 400;
      if (month < 1 || month > 12)
        return NaN;
      var firstOfMonth = new Date(0).setUTCFullYear(yearInCycle, month - 1, 1) / MS_PER_DAY;
      return firstOfMonth + cycles * DAYS_PER_GREGORIAN_CYCLE + day - 1;
    }
    function gregorianFromDay(serial) {
      var cycles = Math.floor(serial / DAYS_PER_GREGORIAN_CYCLE);
      var utc = new Date((serial - cycles * DAYS_PER_GREGORIAN_CYCLE) * MS_PER_DAY);
      return {
        year: utc.getUTCFullYear() + cycles * 400,
        month: utc.getUTCMonth() + 1,
        day: utc.getUTCDate()
      };
    }
    function jalaliLeapDaysBefore(year) {
      var elapsed = year - 1210;
      var cycles = Math.floor(elapsed / 33);
      var yearsInCycle = elapsed - cycles * 33;
      return 8 * cycles + Math.floor((yearsInCycle + 3) / 4);
    }
    var FIRST_JALALI_DAY = gregorianDay(1921, 3, 21);
    var FIRST_JALALI_LEAP_COUNT = jalaliLeapDaysBefore(MIN_JALALI_YEAR);
    function jalaliYearStart(year) {
      return FIRST_JALALI_DAY + (year - MIN_JALALI_YEAR) * 365 + jalaliLeapDaysBefore(year) - FIRST_JALALI_LEAP_COUNT;
    }
    var END_JALALI_DAY = jalaliYearStart(MAX_JALALI_YEAR + 1);
    function inRange(value, min, max) {
      return typeof value === "number" && value >= min && value <= max && Math.floor(value) === value;
    }
    function gregorianLeap(year) {
      return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    }
    function jalaliLeap(year) {
      return jalaliYearStart(year + 1) - jalaliYearStart(year) === 366;
    }
    function isGregorianLeapYear(year) {
      if (!inRange(year, 1, 9999))
        throw new RangeError("Gregorian year must be an integer in 1..9999");
      return gregorianLeap(year);
    }
    exports.isGregorianLeapYear = isGregorianLeapYear;
    function isJalaliLeapYear(year) {
      if (!inRange(year, MIN_JALALI_YEAR, MAX_JALALI_YEAR)) {
        throw new RangeError("Jalali year must be an integer in 1300..1478");
      }
      return jalaliLeap(year);
    }
    exports.isJalaliLeapYear = isJalaliLeapYear;
    function jalaliDay(year, month, day) {
      var startOfMonth = month <= 6 ? (month - 1) * 31 : 186 + (month - 7) * 30;
      return jalaliYearStart(year) + startOfMonth + day - 1;
    }
    function jalaliFromDay(serial) {
      var cycles = Math.floor((serial - FIRST_JALALI_DAY) / DAYS_PER_JALALI_CYCLE);
      var cycleYear = MIN_JALALI_YEAR + cycles * 33;
      var candidateYear = cycleYear + Math.floor((serial - jalaliYearStart(cycleYear)) / 365);
      var year = serial < jalaliYearStart(candidateYear) ? candidateYear - 1 : candidateYear;
      var dayOfYear = serial - jalaliYearStart(year);
      if (dayOfYear < 186) {
        return { year, month: Math.floor(dayOfYear / 31) + 1, day: dayOfYear % 31 + 1 };
      }
      var remaining = dayOfYear - 186;
      return { year, month: Math.floor(remaining / 30) + 7, day: remaining % 30 + 1 };
    }
    function civilDay(date, calendar) {
      if (date === null || typeof date !== "object")
        return NaN;
      var { year, month, day } = date;
      if (calendar === "gregorian") {
        if (!inRange(year, 1, 9999) || !inRange(month, 1, 12))
          return NaN;
        var length_1 = month === 2 && gregorianLeap(year) ? 29 : GREGORIAN_MONTH_LENGTHS[month - 1];
        return inRange(day, 1, length_1) ? gregorianDay(year, month, day) : NaN;
      }
      if (!inRange(year, MIN_JALALI_YEAR, MAX_JALALI_YEAR) || !inRange(month, 1, 12))
        return NaN;
      var length = month <= 6 ? 31 : month === 12 && !jalaliLeap(year) ? 29 : 30;
      return inRange(day, 1, length) ? jalaliDay(year, month, day) : NaN;
    }
    function toGregorian(date) {
      var serial = civilDay(date, "jalali");
      if (isNaN(serial))
        throw new RangeError("Invalid or unsupported Jalali date");
      return gregorianFromDay(serial);
    }
    exports.toGregorian = toGregorian;
    function toJalali(date) {
      var serial = civilDay(date, "gregorian");
      if (isNaN(serial) || serial < FIRST_JALALI_DAY || serial >= END_JALALI_DAY) {
        throw new RangeError("Invalid Gregorian date or date outside the Jalali conversion interval");
      }
      return jalaliFromDay(serial);
    }
    exports.toJalali = toJalali;
    var DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?(?:Z|([+-])(\d{2}):(\d{2})))?$/;
    function parseDate(input, calendar) {
      if (typeof input !== "string" || calendar !== "jalali" && calendar !== "gregorian")
        return NaN;
      var normalized = input.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, function(digit) {
        var code = digit.charCodeAt(0);
        return String(code >= 1776 ? code - 1776 : code - 1632);
      });
      var match = DATE_PATTERN.exec(normalized);
      if (!match)
        return NaN;
      var year = match[1], month = match[2], day = match[3], _a = match[4], hour = _a === undefined ? "0" : _a, _b = match[5], minute = _b === undefined ? "0" : _b, _c = match[6], second = _c === undefined ? "0" : _c, _d = match[7], fraction = _d === undefined ? "" : _d, sign = match[8], _e = match[9], offsetHour = _e === undefined ? "0" : _e, _f = match[10], offsetMinute = _f === undefined ? "0" : _f;
      var hours = Number(hour);
      var minutes = Number(minute);
      var seconds = Number(second);
      var offsetHours = Number(offsetHour);
      var offsetMinutes = Number(offsetMinute);
      if (hours > 23 || minutes > 59 || seconds > 59 || offsetHours > 23 || offsetMinutes > 59)
        return NaN;
      var serial = civilDay({ year: Number(year), month: Number(month), day: Number(day) }, calendar);
      var offset = (sign === "-" ? -1 : 1) * (offsetHours * 60 + offsetMinutes);
      var millis = Number((fraction + "000").slice(0, 3));
      return serial * MS_PER_DAY + ((hours * 60 + minutes - offset) * 60 + seconds) * 1000 + millis;
    }
    exports.parseDate = parseDate;
  });

  // src/jdatepicker.js
  var exports_jdatepicker = {};
  __export(exports_jdatepicker, {
    default: () => jdatepicker_default,
    JDatepicker: () => JDatepicker
  });

  // node_modules/jdate.js/dist/date.extensions.js
  String.prototype.cut = function(left, right, withBoth) {
    if (withBoth === undefined) {
      withBoth = false;
    }
    var str = this.slice(this.toLowerCase().indexOf(left.toString().toLowerCase())).substr(left.toString().length);
    var leftLen = str.slice(str.toLowerCase().indexOf(right.toString().toLowerCase())).toString().length;
    leftLen = leftLen ? -leftLen : str.toString().length;
    str = str.slice(0, leftLen);
    if (withBoth) {
      str = left + str + right;
    }
    return str;
  };
  String.prototype.trnumToFa = function() {
    return String.trnumToFa(this);
  };
  String.prototype.trnumToEn = function() {
    return String.trnumToEn(this);
  };
  String.trnumToFa = function(str) {
    if (typeof str === "number") {
      str = str.toString();
    }
    return str.replace(/0/g, "۰").replace(/1/g, "۱").replace(/2/g, "۲").replace(/3/g, "۳").replace(/4/g, "۴").replace(/5/g, "۵").replace(/6/g, "۶").replace(/7/g, "۷").replace(/8/g, "۸").replace(/9/g, "۹");
  };
  String.trnumToEn = function(str) {
    if (typeof str === "number") {
      str = str.toString();
    }
    return str.replace(/[۰٠]/g, "0").replace(/[۱١]/g, "1").replace(/[۲٢]/g, "2").replace(/[۳٣]/g, "3").replace(/[۴٤]/g, "4").replace(/[۵٥]/g, "5").replace(/[۶٦]/g, "6").replace(/[۷٧]/g, "7").replace(/[۸٨]/g, "8").replace(/[۹٩]/g, "9");
  };
  var jalaliMonths = [
    { long: "فروردین", short: "فر" },
    { long: "اردیبهشت", short: "ار" },
    { long: "خرداد", short: "خر" },
    { long: "تیر", short: "تی‍" },
    { long: "مرداد", short: "مر" },
    { long: "شهریور", short: "شه‍" },
    { long: "مهر", short: "مه‍" },
    { long: "آبان", short: "آب‍" },
    { long: "آذر", short: "آذر" },
    { long: "دی", short: "دی" },
    { long: "بهمن", short: "به‍" },
    { long: "اسفند", short: "اس‍" }
  ];
  var jalaliSeasons = [{ long: "بهار", short: "به‍" }, { long: "تابستان", short: "تا" }, { long: "پاییز", short: "پا" }, { long: "زمستان", short: "زم‍" }];
  var jalaliWeeks = [{ long: "شنبه", short: "شن‍" }, { long: "یکشنبه", short: "یک" }, { long: "دوشنبه", short: "دو" }, { long: "سه‌شنبه", short: "سه" }, { long: "چهارشنبه", short: "چه‍" }, { long: "پنج‌شنبه", short: "پن‍" }, { long: "جمعه", short: "جم‍" }];
  var monthNames = [{ long: "January", short: "Jan" }, { long: "February", short: "Feb" }, { long: "March", short: "Mar" }, { long: "April", short: "Apr" }, { long: "May", short: "May" }, { long: "June", short: "Jun" }, { long: "July", short: "Jul" }, { long: "August", short: "Aug" }, { long: "September", short: "Sep" }, { long: "October", short: "Oct" }, { long: "November", short: "Nov" }, { long: "December", short: "Dec" }];
  var seasonNames = [{ long: "Spring", short: "Spr" }, { long: "Summer", short: "Sum" }, { long: "Fall", short: "Fal" }, { long: "Winter", short: "Win" }];
  var weekNames = [{ long: "Sunday", short: "Sun" }, { long: "Monday", short: "Mon" }, { long: "Tuesday", short: "Tue" }, { long: "Wednesday", short: "Wed" }, { long: "Thursday", short: "Thu" }, { long: "Friday", short: "Fri" }, { long: "Saturday", short: "Sat" }];
  (function() {
    var MS_PER_DAY = 86400000;
    var DAYS_PER_GREGORIAN_CYCLE = 146097;
    var DAYS_PER_JALALI_CYCLE = 12053;
    var MIN_JALALI_YEAR = 1300;
    var MAX_JALALI_YEAR = 1478;
    var GREGORIAN_MONTH_LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    function gregorianDay(year, month, day) {
      var cycles = Math.floor((year - 2000) / 400);
      var yearInCycle = year - cycles * 400;
      if (month < 1 || month > 12)
        return NaN;
      var firstOfMonth = new Date(0).setUTCFullYear(yearInCycle, month - 1, 1) / MS_PER_DAY;
      return firstOfMonth + cycles * DAYS_PER_GREGORIAN_CYCLE + day - 1;
    }
    function gregorianFromDay(serial) {
      var cycles = Math.floor(serial / DAYS_PER_GREGORIAN_CYCLE);
      var utc = new Date((serial - cycles * DAYS_PER_GREGORIAN_CYCLE) * MS_PER_DAY);
      return {
        year: utc.getUTCFullYear() + cycles * 400,
        month: utc.getUTCMonth() + 1,
        day: utc.getUTCDate()
      };
    }
    function jalaliLeapDaysBefore(year) {
      var elapsed = year - 1210;
      var cycles = Math.floor(elapsed / 33);
      var yearsInCycle = elapsed - cycles * 33;
      return 8 * cycles + Math.floor((yearsInCycle + 3) / 4);
    }
    var FIRST_JALALI_DAY = gregorianDay(1921, 3, 21);
    var FIRST_JALALI_LEAP_COUNT = jalaliLeapDaysBefore(MIN_JALALI_YEAR);
    function jalaliYearStart(year) {
      return FIRST_JALALI_DAY + (year - MIN_JALALI_YEAR) * 365 + jalaliLeapDaysBefore(year) - FIRST_JALALI_LEAP_COUNT;
    }
    var END_JALALI_DAY = jalaliYearStart(MAX_JALALI_YEAR + 1);
    function inRange(value, min, max) {
      return typeof value === "number" && value >= min && value <= max && Math.floor(value) === value;
    }
    function gregorianLeap(year) {
      return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    }
    function jalaliLeap(year) {
      return jalaliYearStart(year + 1) - jalaliYearStart(year) === 366;
    }
    function isGregorianLeapYear(year) {
      if (!inRange(year, 1, 9999))
        throw new RangeError("Gregorian year must be an integer in 1..9999");
      return gregorianLeap(year);
    }
    function isJalaliLeapYear(year) {
      if (!inRange(year, MIN_JALALI_YEAR, MAX_JALALI_YEAR)) {
        throw new RangeError("Jalali year must be an integer in 1300..1478");
      }
      return jalaliLeap(year);
    }
    function jalaliDay(year, month, day) {
      var startOfMonth = month <= 6 ? (month - 1) * 31 : 186 + (month - 7) * 30;
      return jalaliYearStart(year) + startOfMonth + day - 1;
    }
    function jalaliFromDay(serial) {
      var cycles = Math.floor((serial - FIRST_JALALI_DAY) / DAYS_PER_JALALI_CYCLE);
      var cycleYear = MIN_JALALI_YEAR + cycles * 33;
      var candidateYear = cycleYear + Math.floor((serial - jalaliYearStart(cycleYear)) / 365);
      var year = serial < jalaliYearStart(candidateYear) ? candidateYear - 1 : candidateYear;
      var dayOfYear = serial - jalaliYearStart(year);
      if (dayOfYear < 186) {
        return { year, month: Math.floor(dayOfYear / 31) + 1, day: dayOfYear % 31 + 1 };
      }
      var remaining = dayOfYear - 186;
      return { year, month: Math.floor(remaining / 30) + 7, day: remaining % 30 + 1 };
    }
    function civilDay(date, calendar) {
      if (date === null || typeof date !== "object")
        return NaN;
      var { year, month, day } = date;
      if (calendar === "gregorian") {
        if (!inRange(year, 1, 9999) || !inRange(month, 1, 12))
          return NaN;
        var length_1 = month === 2 && gregorianLeap(year) ? 29 : GREGORIAN_MONTH_LENGTHS[month - 1];
        return inRange(day, 1, length_1) ? gregorianDay(year, month, day) : NaN;
      }
      if (!inRange(year, MIN_JALALI_YEAR, MAX_JALALI_YEAR) || !inRange(month, 1, 12))
        return NaN;
      var length = month <= 6 ? 31 : month === 12 && !jalaliLeap(year) ? 29 : 30;
      return inRange(day, 1, length) ? jalaliDay(year, month, day) : NaN;
    }
    function toGregorian(date) {
      var serial = civilDay(date, "jalali");
      if (isNaN(serial))
        throw new RangeError("Invalid or unsupported Jalali date");
      return gregorianFromDay(serial);
    }
    function toJalali(date) {
      var serial = civilDay(date, "gregorian");
      if (isNaN(serial) || serial < FIRST_JALALI_DAY || serial >= END_JALALI_DAY) {
        throw new RangeError("Invalid Gregorian date or date outside the Jalali conversion interval");
      }
      return jalaliFromDay(serial);
    }
    var DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?(?:Z|([+-])(\d{2}):(\d{2})))?$/;
    function parseDate(input, calendar) {
      if (typeof input !== "string" || calendar !== "jalali" && calendar !== "gregorian")
        return NaN;
      var normalized = input.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, function(digit) {
        var code = digit.charCodeAt(0);
        return String(code >= 1776 ? code - 1776 : code - 1632);
      });
      var match = DATE_PATTERN.exec(normalized);
      if (!match)
        return NaN;
      var year = match[1], month = match[2], day = match[3], _a = match[4], hour = _a === undefined ? "0" : _a, _b = match[5], minute = _b === undefined ? "0" : _b, _c = match[6], second = _c === undefined ? "0" : _c, _d = match[7], fraction = _d === undefined ? "" : _d, sign = match[8], _e = match[9], offsetHour = _e === undefined ? "0" : _e, _f = match[10], offsetMinute = _f === undefined ? "0" : _f;
      var hours = Number(hour);
      var minutes = Number(minute);
      var seconds = Number(second);
      var offsetHours = Number(offsetHour);
      var offsetMinutes = Number(offsetMinute);
      if (hours > 23 || minutes > 59 || seconds > 59 || offsetHours > 23 || offsetMinutes > 59)
        return NaN;
      var serial = civilDay({ year: Number(year), month: Number(month), day: Number(day) }, calendar);
      var offset = (sign === "-" ? -1 : 1) * (offsetHours * 60 + offsetMinutes);
      var millis = Number((fraction + "000").slice(0, 3));
      return serial * MS_PER_DAY + ((hours * 60 + minutes - offset) * 60 + seconds) * 1000 + millis;
    }
    Date.jalaliToGregorian = function(year, month, day) {
      var serial = jalaliDay(parseInt(String.trnumToEn(year)), parseInt(String.trnumToEn(month)) + 1, parseInt(String.trnumToEn(day)));
      var date = gregorianFromDay(serial);
      return { year: date.year, month: isNaN(serial) ? 11 : date.month - 1, date: date.day };
    };
    Date.gregorianToJalali = function(year, month, day) {
      var serial = gregorianDay(parseInt(String.trnumToEn(year)), parseInt(String.trnumToEn(month)) + 1, parseInt(String.trnumToEn(day)));
      var date = jalaliFromDay(serial);
      return { year: date.year, month: date.month - 1, date: date.day };
    };
    Date.parseJalali = function(string) {
      string = string.trnumToEn();
      var dateTime = Date.parse(string);
      if (Number.isNaN(dateTime)) {
        return NaN;
      } else if (dateTime > 0) {
        return dateTime;
      } else {
        var match = /^(\d|\d\d|\d\d\d\d)(?:([-\/])(\d{1,2})(?:\2(\d|\d\d|\d\d\d\d))?)?(([ T])(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?(Z|([+-])(\d{2})(?::?(\d{2}))?)?)?$/.exec(string);
        if (!match)
          return NaN;
        var date = [];
        date.separator = match[2];
        date.delimiter = match[6];
        date.year = +match[1];
        date.month = +match[3] - 1 || 0;
        date.date = +match[4] || 1;
        date.hours = +match[7] || 0;
        date.minutes = +match[8] || 0;
        date.seconds = +match[9] || 0;
        date.milliSeconds = +("0." + (match[10] || "0")) * 1000;
        date.isISO = date.separator != "/" && date.delimiter != " ";
        date.timeZone = match[11];
        date.isNonLocal = date.isISO && (date.timeZone || !match[5]);
        date.timeZoneOffset = (match[12] == "-" ? -1 : 1) * ((+match[13] || 0) * 60 + (+match[14] || 0));
        var gdt = Date.jalaliToGregorian(date.year, date.month, date.date);
        var gd = new Date(gdt.year, gdt.month, gdt.date, date.hours, date.minutes, date.seconds, date.milliSeconds);
        if (date.isNonLocal) {
          gd.setUTCMinutes(gd.getUTCMinutes() - gd.getTimezoneOffset() + date.timeZoneOffset);
        }
        return gd.getTime();
      }
    };
    Date.isLeapYear = function(year) {
      return gregorianLeap(year) ? 1 : 0;
    };
    Date.isJalaliLeapYear = function(year) {
      var numericYear = typeof year === "number" ? year : parseInt(year);
      return Math.floor(numericYear) === numericYear && jalaliLeap(numericYear) ? 1 : 0;
    };
  })();
  Date.realWeekNumber = function(weekNumber) {
    weekNumber = parseInt(String(weekNumber));
    return weekNumber == 6 ? 0 : weekNumber + 1;
  };
  Date.prototype.setJalali = function(year, month, date, hours, minutes, seconds) {
    if (arguments.length > 0) {
      var gd = undefined;
      if (arguments.length == 3) {
        gd = Date.jalaliToGregorian(year, month, date);
        this.setFullYear(gd.year, gd.month, gd.date);
      } else {
        month = month || 0;
        date = date || 1;
        hours = hours || 0;
        minutes = minutes || 0;
        seconds = seconds || 0;
        gd = Date.jalaliToGregorian(year, month, date);
        var ts = Date.parse("".concat(gd.year, "/").concat(gd.month + 1, "/").concat(gd.date, " ").concat(hours, ":").concat(minutes, ":").concat(seconds));
        this.setTime(ts);
      }
      this.jalali = { year, month, date };
      return this;
    } else {
      return NaN;
    }
  };
  Date.prototype.jalaliSync = function() {
    this.jalali = Date.gregorianToJalali(this.getFullYear(), this.getMonth(), this.getDate());
  };
  Date.prototype.getJalaliFullYear = function() {
    this.jalaliSync();
    return this.jalali.year;
  };
  Date.prototype.getJalaliMonth = function() {
    this.jalaliSync();
    return this.jalali.month;
  };
  Date.prototype.getJalaliDate = function() {
    this.jalaliSync();
    return this.jalali.date;
  };
  Date.prototype.getJalaliDay = function() {
    return this.getDay() == 6 ? 0 : this.getDay() + 1;
  };
  Date.prototype.getJalaliShortYear = function() {
    var jy = this.getJalaliFullYear();
    return jy >= 1300 && jy < 1400 ? parseInt(jy.toString().slice(2)) : parseInt(jy.toString().slice(1));
  };
  Date.prototype.getTimezone = function() {
    return this.toString().cut("GMT", " ");
  };
  Date.prototype.isJalaliLeapYear = function() {
    return Date.isJalaliLeapYear(this.getJalaliFullYear());
  };
  Date.prototype.isLeapYear = function() {
    return Date.isLeapYear(this.getFullYear());
  };
  Date.prototype.realWeekNumber = function() {
    return Date.realWeekNumber(this.getDay());
  };
  Date.prototype.echoFa = function(format) {
    this.jalaliSync();
    var jy = this.jalali.year, jm = this.jalali.month, jd = this.jalali.date, jw = this.realWeekNumber(), leapYear = Date.isJalaliLeapYear(jy), jyShort = jy >= 1300 && jy < 1400 ? parseInt(jy.toString().slice(2)) : parseInt(jy.toString().slice(1)), jtz = this.getTimezone();
    format = format || "l، j F Y - H:i:s";
    format = jdEncodeVars(format);
    format = format.replace(/{a}/g, this.getHours() < 12 ? "ق.ظ" : "ب.ظ");
    format = format.replace(/{b}/g, String(Math.trunc((jm + 1) / 3.1)));
    format = format.replace(/{d}/g, Number.ziroPad(jd));
    format = format.replace(/{f}/g, jalaliSeasons[Math.trunc((jm + 1) / 3.1)].long);
    format = format.replace(/{g}/g, String(this.getHours() <= 12 ? this.getHours() : this.getHours() - 12));
    format = format.replace(/{h}/g, this.getHours() <= 12 ? Number.ziroPad(this.getHours()) : Number.ziroPad(this.getHours() - 12));
    format = format.replace(/{i}/g, Number.ziroPad(this.getMinutes()));
    format = format.replace(/{j}/g, String(jd));
    format = format.replace(/{l}/g, jalaliWeeks[jw].long);
    format = format.replace(/{m}/g, Number.ziroPad(jm + 1));
    format = format.replace(/{n}/g, String(jm + 1));
    format = format.replace(/{s}/g, Number.ziroPad(this.getSeconds()));
    format = format.replace(/{t}/g, String(jm + 1 != 12 ? 31 - Math.trunc((jm + 1) / 6.5) : leapYear + 29));
    format = format.replace(/{u}/g, String(this.getMilliseconds()));
    format = format.replace(/{v}/g, Number.toPersianWords(jyShort));
    format = format.replace(/{w}/g, String(jw));
    format = format.replace(/{y}/g, String(jyShort));
    format = format.replace(/{A}/g, this.getHours() < 12 ? "قبل از ظهر" : "بعد از ظهر");
    format = format.replace(/{D}/g, jalaliWeeks[jw].short);
    format = format.replace(/{F}/g, jalaliMonths[jm].long);
    format = format.replace(/{G}/g, String(this.getHours()));
    format = format.replace(/{H}/g, Number.ziroPad(this.getHours()));
    format = format.replace(/{J}/g, Number.toPersianWords(jd));
    format = format.replace(/{L}/g, String(leapYear));
    format = format.replace(/{M}/g, jalaliMonths[jm].short);
    format = format.replace(/{O}/g, jtz);
    format = format.replace(/{V}/g, Number.toPersianWords(jy));
    format = format.replace(/{W}/g, String(this.getJalaliDay()));
    format = format.replace(/{Y}/g, String(jy));
    format = format.replace(/[{,}]/g, "");
    return format;
  };
  Date.prototype.echo = function(format) {
    this.jalaliSync();
    var gy = this.getFullYear(), gm = this.getMonth(), gd = this.getDate(), gw = this.realWeekNumber(), leapYear = Date.isLeapYear(gy), gyShort = parseInt(gy.toString().slice(2)), gtz = this.getTimezone();
    format = format || "l, F j, Y - H:i:s";
    format = jdEncodeVars(format);
    format = format.replace(/{a}/g, this.getHours() < 12 ? "AM" : "PM");
    format = format.replace(/{b}/g, String(Math.trunc((gm + 1) / 3.1)));
    format = format.replace(/{d}/g, Number.ziroPad(gd));
    format = format.replace(/{f}/g, seasonNames[Math.trunc((gm + 1) / 3.1)].long);
    format = format.replace(/{g}/g, String(this.getHours() <= 12 ? this.getHours() : this.getHours() - 12));
    format = format.replace(/{h}/g, this.getHours() <= 12 ? Number.ziroPad(this.getHours()) : Number.ziroPad(this.getHours() - 12));
    format = format.replace(/{i}/g, Number.ziroPad(this.getMinutes()));
    format = format.replace(/{j}/g, String(gd));
    format = format.replace(/{l}/g, weekNames[gw].long);
    format = format.replace(/{m}/g, Number.ziroPad(gm + 1));
    format = format.replace(/{n}/g, String(gm + 1));
    format = format.replace(/{s}/g, Number.ziroPad(this.getSeconds()));
    format = format.replace(/{t}/g, String(new Date(gy, gm + 1, 0).getDate()));
    format = format.replace(/{u}/g, String(this.getMilliseconds()));
    format = format.replace(/{v}/g, Number.toEnglishWords(gyShort));
    format = format.replace(/{w}/g, String(gw));
    format = format.replace(/{y}/g, String(gyShort));
    format = format.replace(/{A}/g, this.getHours() < 12 ? "Before Noon" : "After Noon");
    format = format.replace(/{D}/g, weekNames[gw].short);
    format = format.replace(/{F}/g, monthNames[gm].long);
    format = format.replace(/{G}/g, String(this.getHours()));
    format = format.replace(/{H}/g, Number.ziroPad(this.getHours()));
    format = format.replace(/{J}/g, Number.toEnglishWords(gd));
    format = format.replace(/{L}/g, String(leapYear));
    format = format.replace(/{M}/g, monthNames[gm].short);
    format = format.replace(/{O}/g, gtz);
    format = format.replace(/{V}/g, Number.toEnglishWords(gy));
    format = format.replace(/{W}/g, String(this.getDay()));
    format = format.replace(/{Y}/g, String(gy));
    format = format.replace(/[{,}]/g, "");
    return format;
  };
  function jdEncodeVars(str) {
    var chars = [
      "a",
      "b",
      "c",
      "d",
      "e",
      "f",
      "g",
      "h",
      "i",
      "j",
      "k",
      "l",
      "m",
      "n",
      "o",
      "p",
      "q",
      "r",
      "s",
      "t",
      "u",
      "v",
      "w",
      "x",
      "y",
      "z",
      "A",
      "B",
      "C",
      "D",
      "E",
      "F",
      "G",
      "H",
      "I",
      "J",
      "K",
      "L",
      "M",
      "N",
      "O",
      "P",
      "Q",
      "R",
      "S",
      "T",
      "U",
      "V",
      "W",
      "X",
      "Y",
      "Z"
    ];
    for (var _i = 0, chars_1 = chars;_i < chars_1.length; _i++) {
      var ch = chars_1[_i];
      str = str.replace(new RegExp(ch, "g"), "{".concat(ch, "}"));
    }
    return str;
  }
  Number.ziroPad = function(num) {
    var str = "";
    if (num < 10)
      str = "0" + num;
    else
      str = num.toString();
    return str;
  };
  Number.prototype.ziroPad = function() {
    return Number.ziroPad(this);
  };
  Number.toEnglishWords = function(number) {
    number = typeof number == "number" ? number : parseInt(number);
    var a = ["", "one ", "two ", "three ", "four ", "five ", "six ", "seven ", "eight ", "nine ", "ten ", "eleven ", "twelve ", "thirteen ", "fourteen ", "fifteen ", "sixteen ", "seventeen ", "eighteen ", "nineteen "], b = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
    if ((number = number.toString()).length <= 9) {
      var n = ("000000000" + number).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
      if (n) {
        var str = "";
        str += n[1] != 0 ? (a[Number(n[1])] || b[n[1][0]] + " " + a[n[1][1]]) + "crore " : "";
        str += n[2] != 0 ? (a[Number(n[2])] || b[n[2][0]] + " " + a[n[2][1]]) + "lakh " : "";
        str += n[3] != 0 ? (a[Number(n[3])] || b[n[3][0]] + " " + a[n[3][1]]) + "thousand " : "";
        str += n[4] != 0 ? (a[Number(n[4])] || b[n[4][0]] + " " + a[n[4][1]]) + "hundred " : "";
        str += n[5] != 0 ? (str != "" ? "and " : "") + (a[Number(n[5])] || b[n[5][0]] + " " + a[n[5][1]]) : "";
        return str.substring(0, 1).toUpperCase() + str.substring(1);
      } else {
        return String(number);
      }
    } else {
      return String(number);
    }
  };
  Number.toPersianWords = function(number, counter) {
    if (counter === undefined) {
      counter = false;
    }
    number = typeof number == "number" ? number : parseInt(number);
    var yekan = ["صفر", "یک", "دو", "سه", "چهار", "پنج", "شش", "هفت", "هشت", "نه"], dahgan = ["", "", "بیست", "سی", "چهل", "پنجاه", "شصت", "هفتاد", "هشتاد", "نود"], dahyek = ["ده", "یازده", "دوازده", "سیزده", "چهارده", "پانزده", "شانزده", "هفده", "هجده", "نوزده"], sadgan = ["", "یکصد", "دویست", "سیصد", "چهارصد", "پانصد", "ششصد", "هفتصد", "هشتصد", "نهصد"], basegan = ["", "هزار", "میلیون", "میلیارد", "تریلیون"];
    if (number == 0)
      return "صفر";
    var stotal = "";
    if (number.toString().length <= 3) {
      var d12 = number % 100, d3 = Math.trunc(number / 100);
      if (d3 != 0) {
        stotal = sadgan[d3] + " و ";
      }
      if (d12 >= 10 && d12 <= 19) {
        stotal = stotal + dahyek[d12 - 10];
      } else {
        var d2 = Math.trunc(d12 / 10);
        if (d2 != 0) {
          stotal = stotal + dahgan[d2] + " و ";
        }
        var d1 = Math.trunc(d12 % 10);
        if (d1 != 0) {
          stotal = stotal + yekan[d1] + " و ";
        }
        stotal = stotal.slice(0, stotal.length - 3);
      }
    } else {
      var padLen = Array.chunk(number.toString().split(""), 3);
      padLen = padLen[padLen.length - 1].length;
      switch (padLen) {
        case 1:
          padLen = 2;
          break;
        case 2:
          padLen = 1;
          break;
        default:
          padLen = 0;
      }
      number = number.toString().padStart(number.toString().length + padLen, "0");
      var L = Math.trunc(number.toString().length / 3 - 1), b = null;
      for (var i = 0;i <= L; i++) {
        b = parseInt(number.toString().substr(i * 3, 3));
        if (b != 0) {
          stotal = stotal + Number.toPersianWords(b) + " " + basegan[L - i] + " و ";
        }
      }
      stotal = stotal.slice(0, -4);
    }
    stotal = stotal.trim();
    if (!counter) {
      return stotal;
    } else {
      if (number == 1) {
        return "اول";
      } else if ("".concat(number).slice(-1) == "3" && number.toString().slice(-2) != "ده") {
        return stotal.toString().slice(0, -1) + "وم";
      } else if ("".concat(number).slice(-2) == "30") {
        return stotal + " ام";
      } else {
        return stotal + "م";
      }
    }
  };
  Array.chunk = function(myArray, chunk_size) {
    var index = 0;
    var arrayLength = myArray.length;
    var tempArray = [];
    for (index = 0;index < arrayLength; index += chunk_size) {
      tempArray.push(myArray.slice(index, index + chunk_size));
    }
    return tempArray;
  };

  // src/calendar.js
  var import_core = __toESM(require_core());
  var weekdays = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  var weekdayNames = {
    fa: {
      short: ["ی", "د", "س", "چ", "پ", "ج", "ش"],
      long: ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"]
    },
    en: {
      short: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      long: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
    }
  };
  var monthNames2 = {
    fa: {
      fa: ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"],
      en: ["ژانویه", "فوریه", "مارس", "آوریل", "مه", "ژوئن", "ژوئیه", "اوت", "سپتامبر", "اکتبر", "نوامبر", "دسامبر"]
    },
    en: {
      fa: ["Farvardin", "Ordibehesht", "Khordad", "Tir", "Mordad", "Shahrivar", "Mehr", "Aban", "Azar", "Dey", "Bahman", "Esfand"],
      en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
    }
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
  function dateKey(date) {
    const { year, month, day } = gregorianParts(date);
    return `${pad(year, 4)}-${pad(month)}-${pad(day)}`;
  }
  function parseDateKey(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value))
      return null;
    const [year, month, day] = value.split("-").map(Number);
    if (year === 0)
      return null;
    const date = localDate(year, month, day);
    return dateKey(date) === value ? date : null;
  }
  function addDays(date, amount) {
    const { year, month, day } = gregorianParts(date);
    return localDate(year, month, day + amount);
  }
  function supportsCalendarDate(date, type) {
    const year = date.getFullYear();
    if (!Number.isFinite(year) || year < 1 || year > 9999)
      return false;
    if (type !== "fa")
      return true;
    const key = dateKey(date);
    return key >= "1921-03-21" && key <= "2100-03-20";
  }
  function monthStart(date, type, offset = 0) {
    const gregorian = gregorianParts(date);
    if (type !== "fa") {
      const first2 = localDate(gregorian.year, gregorian.month + offset, 1);
      if (!supportsCalendarDate(first2, type))
        throw new RangeError("Month is outside the Gregorian calendar interval");
      return first2;
    }
    const { year, month } = import_core.toJalali(gregorian);
    const monthIndex = month - 1 + offset;
    const yearDelta = Math.floor(monthIndex / 12);
    const normalizedMonth = monthIndex - yearDelta * 12 + 1;
    const first = import_core.toGregorian({ year: year + yearDelta, month: normalizedMonth, day: 1 });
    return localDate(first.year, first.month, first.day);
  }
  function monthData(date, type, startDay) {
    const first = monthStart(date, type);
    const leading = (first.getDay() - firstWeekday(startDay) + 7) % 7;
    let length;
    if (type === "fa") {
      const { year, month } = import_core.toJalali(gregorianParts(first));
      if (month <= 6)
        length = 31;
      else if (month <= 11)
        length = 30;
      else
        length = import_core.isJalaliLeapYear(year) ? 30 : 29;
    } else {
      length = localDate(first.getFullYear(), first.getMonth() + 2, 0).getDate();
    }
    const days = Array.from({ length }, (_, index) => addDays(first, index));
    return { date: first, leading, days };
  }
  function weekdayLabels(language, startDay) {
    const names = weekdayNames[language] ?? weekdayNames.en;
    const first = firstWeekday(startDay);
    return weekdays.map((_, offset) => {
      const index = (first + offset) % weekdays.length;
      return { short: names.short[index], long: names.long[index] };
    });
  }
  function formatCalendarDate(date, type, language, kind = "full") {
    const gregorian = gregorianParts(date);
    const calendar = type === "fa" ? "fa" : "en";
    const locale = language === "fa" ? "fa" : "en";
    const { year, month, day } = calendar === "fa" ? import_core.toJalali(gregorian) : gregorian;
    const monthName = monthNames2[locale][calendar][month - 1];
    const weekday = weekdayNames[locale].long[date.getDay()];
    let label;
    if (kind === "day")
      label = String(day);
    else if (kind === "year")
      label = String(year);
    else if (kind === "input")
      label = `${pad(year, 4)}/${pad(month)}/${pad(day)}`;
    else if (kind === "dayMonth")
      label = locale === "fa" ? `${day} ${monthName}` : `${monthName} ${day}`;
    else if (kind === "monthName")
      label = monthName;
    else if (kind === "month")
      label = `${monthName} ${year}`;
    else if (locale === "fa")
      label = `${weekday} ${day} ${monthName} ${year}`;
    else
      label = `${weekday}, ${monthName} ${day}, ${year}`;
    return locale === "fa" ? label.replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[digit]) : label;
  }

  // src/prices.js
  var formatters = {
    fa: new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 20 }),
    en: new Intl.NumberFormat("en-US", { maximumFractionDigits: 20 })
  };
  function validColor(value) {
    if (typeof value !== "string")
      return;
    const color = value.trim();
    return color && globalThis.CSS?.supports("color", color) ? color : undefined;
  }
  function findPrice(prices, key) {
    if (typeof prices === "function")
      return prices(key);
    if (prices instanceof Map)
      return prices.get(key);
    if (prices && Object.hasOwn(prices, key))
      return prices[key];
  }
  function getDayPrice(prices, key, language, fallbackColor) {
    const entry = findPrice(prices, key);
    const value = typeof entry === "number" ? entry : entry?.price;
    if (!Number.isFinite(value))
      return null;
    const formatter = language === "fa" ? formatters.fa : formatters.en;
    return {
      text: formatter.format(value),
      color: validColor(entry?.color) ?? validColor(fallbackColor)
    };
  }

  // src/jdatepicker.js
  var messages = {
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
      confirmDate: "تأیید تاریخ"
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
      confirmDate: "Confirm date"
    }
  };
  var weekdays2 = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  var mobileQuery = "(max-width: 767px)";
  var nextPopupId = 0;
  function element(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    if (text !== undefined)
      node.textContent = text;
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

  class JDatepicker {
    constructor(options = {}) {
      options ??= {};
      this.options = {
        ...options,
        type: options.type === "fa" ? "fa" : "en",
        language: options.language === "fa" ? "fa" : "en",
        startDay: weekdays2.includes(options.startDay) ? options.startDay : "sat",
        absolute: options.absolute ?? true,
        twoMonths: options.twoMonths ?? true,
        range: options.range ?? true,
        defaultRange: options.defaultRange ?? false,
        allowCalendarSwitch: options.allowCalendarSwitch ?? true,
        minDate: parseDateKey(options.minDate) ? options.minDate : null
      };
      this.today = dateKey(new Date);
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
      if (start === null && end === null)
        return this.clear();
      const first = parseDateKey(start);
      const last = end === null ? null : parseDateKey(end);
      if (!first || end !== null && !last || last && end < start) {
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
      if (!host)
        throw new TypeError("JDatepicker requires a valid mount element.");
      this.unmount();
      this.host = host;
      this.after = after || host.matches("input");
      if (host.matches("input") && !this.inputs?.includes(host))
        this.bindInputs(host);
      this.mountCalendar();
      return this;
    }
    mountCalendar() {
      const popup = Boolean(this.options.absolute && this.inputs?.some(Boolean));
      const root = this.createRoot(popup);
      if (this.after)
        this.host.after(root);
      else
        this.host.replaceChildren(root);
      this.root = root;
      this.popup = popup;
      this.viewport = window.matchMedia(mobileQuery);
      this.mountEvents = new AbortController;
      const { signal } = this.mountEvents;
      root.addEventListener("click", (event) => this.handleClick(event), { signal });
      root.addEventListener("keydown", (event) => this.handleKey(event), { signal });
      root.addEventListener("scroll", (event) => {
        if (event.target?.classList?.contains("rmdp-scroll"))
          this.handleMobileScroll(event.target);
      }, { capture: true, passive: true, signal });
      this.viewport.addEventListener("change", () => this.resize(), { signal });
      if (popup) {
        root.id = `rmdp-popup-${++nextPopupId}`;
        window.addEventListener("resize", () => {
          this.positionPopup();
          this.fitPriceFontSize();
        }, { signal });
        window.addEventListener("scroll", (event) => {
          if (event.target === window || !root.contains(event.target))
            this.positionPopup();
        }, { capture: true, signal });
        document.addEventListener("pointerdown", (event) => {
          if (!root.contains(event.target) && !this.inputs.includes(event.target))
            this.closePopup();
        }, { signal });
        root.addEventListener("cancel", (event) => {
          event.preventDefault();
          this.closePopup(true);
        }, { signal });
      } else {
        window.addEventListener("resize", () => this.fitPriceFontSize(), { signal });
      }
      document.fonts?.ready?.then(() => {
        if (this.root && (!this.popup || this.root.open))
          this.fitPriceFontSize();
      });
      this.syncTriggers();
      this.render();
    }
    unmount() {
      if (this.popup)
        this.closePopup();
      this.mountEvents?.abort();
      this.root?.remove();
      this.root = null;
      this.popup = false;
      this.syncTriggers();
    }
    positionPopup() {
      if (!this.popup || !this.root.open || this.viewport.matches)
        return;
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
      if (open)
        this.root.close();
      this.resetMobileRange();
      this.render(undefined, true);
      if (open)
        this.showPopup();
    }
    destroy() {
      this.unmount();
      this.inputEvents?.abort();
      this.inputs = this.inputAttributes = this.host = null;
    }
    bindInputs(start, end) {
      if (this.popup)
        this.closePopup();
      this.inputEvents?.abort();
      this.inputs = [resolveElement(start), resolveElement(end)];
      this.inputAttributes = new Map;
      this.inputEvents = new AbortController;
      const { signal } = this.inputEvents;
      for (const [index, input] of this.inputs.entries()) {
        if (!input || this.inputAttributes.has(input))
          continue;
        const attributes = ["aria-haspopup", "aria-controls", "aria-expanded"].map((name) => [name, input.getAttribute(name)]);
        this.inputAttributes.set(input, attributes);
        signal.addEventListener("abort", () => {
          for (const [name, value] of attributes) {
            if (value === null)
              input.removeAttribute(name);
            else
              input.setAttribute(name, value);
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
          const activation = event.key === "ArrowDown" || input.readOnly && ["Enter", " "].includes(event.key);
          if (!activation || !this.root)
            return;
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
            if (value === null)
              input.removeAttribute(name);
            else
              input.setAttribute(name, value);
          }
        }
      }
    }
    activateInput(input, field) {
      if (!this.root)
        return;
      const activeField = this.options.range ? field : "start";
      if (!this.popup) {
        this.setPhase(activeField);
        this.root.scrollIntoView({ block: "nearest" });
        return;
      }
      if (this.root.open && input === this.trigger)
        return;
      this.trigger = input;
      if (!this.draft) {
        this.draft = {
          ...this.getRange(),
          withEnd: Boolean(this.options.range && (this.end || this.options.defaultRange))
        };
        const date = parseDateKey(this[activeField] ?? this.start);
        if (date && supportsCalendarDate(date, this.options.type))
          this.setView(date);
      }
      this.setPhase(activeField);
      if (!this.root.open)
        this.showPopup();
      else
        this.syncTriggers();
    }
    showPopup() {
      if (this.viewport.matches)
        this.root.showModal();
      else
        this.root.show();
      this.positionPopup();
      this.fitPriceFontSize();
      this.scrollActiveMonthIntoView();
      this.syncTriggers();
    }
    closePopup(restoreFocus = false) {
      if (!this.root?.open)
        return;
      this.root.close();
      this.draft = null;
      this.phase = this.options.range && this.end ? "complete" : this.options.range && this.start ? "end" : "start";
      this.syncTriggers();
      if (restoreFocus)
        this.trigger?.focus({ preventScroll: true });
    }
    setPhase(phase) {
      if (!this.options.range) {
        this.phase = "start";
        this.render();
        return;
      }
      const selection = this.draft ?? this;
      if (this.draft && phase === "end")
        this.draft.withEnd = true;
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
          withEnd: Boolean(this.options.range && (this.end || this.options.defaultRange))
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
        if (!input)
          return;
        const key = index === 0 ? this.start : this.end;
        const date = parseDateKey(key);
        input.value = date ? this.format(date, "input") : "";
        if (key)
          input.dataset.date = key;
        else
          delete input.dataset.date;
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
        if (!(error instanceof RangeError))
          throw error;
        return null;
      }
    }
    resetMobileRange() {
      const minMonth = this.options.minDate ? monthStart(parseDateKey(this.options.minDate), this.options.type) : null;
      const viewKey = dateKey(this.view);
      if (minMonth && viewKey >= dateKey(minMonth)) {
        let monthsAhead = 0;
        while (monthsAhead < 24) {
          const candidate = this.shiftedFrom(minMonth, monthsAhead);
          if (!candidate || dateKey(candidate) >= viewKey)
            break;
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
      if (!this.mobileBase)
        return false;
      const prev = this.shiftedFrom(this.mobileBase, this.mobileStartOffset - 1);
      if (!prev)
        return false;
      if (!this.options.minDate)
        return true;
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
        if (!prev)
          break;
        if (this.options.minDate) {
          const minMonth = monthStart(parseDateKey(this.options.minDate), this.options.type);
          if (dateKey(prev) < dateKey(minMonth))
            break;
        }
        this.mobileStartOffset -= 1;
        added += 1;
      }
      if (!added)
        return;
      this.renderInto(this.root);
      const anchored = anchorMonth && this.root.querySelector(`.rmdp-box[data-month="${anchorMonth}"]`);
      if (scroll && anchored) {
        scroll.scrollTop = prevScroll + (anchored.offsetTop - anchorOffset);
      }
    }
    loadMoreMobileMonths() {
      if (!this.viewport?.matches || !this.root)
        return;
      const body = this.root.querySelector(".rmdp-body");
      if (!body)
        return;
      const addedDates = [];
      for (let i = 0;i < 6; i += 1) {
        const next = this.shiftedFrom(this.mobileBase, this.mobileEndOffset + 1);
        if (!next)
          break;
        this.mobileEndOffset += 1;
        addedDates.push(next);
      }
      if (!addedDates.length)
        return;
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
      if (moreBtn && !this.hasMoreMobileMonths())
        moreBtn.remove();
    }
    handleMobileScroll(scrollEl) {
      if (!this.viewport?.matches || this._loadingMore)
        return;
      if (scrollEl.scrollTop + scrollEl.clientHeight < scrollEl.scrollHeight - 260)
        return;
      if (!this.hasMoreMobileMonths())
        return;
      this._loadingMore = true;
      try {
        this.loadMoreMobileMonths();
      } finally {
        this._loadingMore = false;
      }
    }
    scrollActiveMonthIntoView() {
      if (!this.root || !this.viewport?.matches)
        return;
      const scroll = this.root.querySelector(".rmdp-scroll");
      const target = this.root.querySelector(`.rmdp-box[data-month="${dateKey(this.view)}"]`);
      if (!scroll || !target)
        return;
      const firstBox = this.root.querySelector(".rmdp-box");
      scroll.scrollTop = target === firstBox ? 0 : Math.max(0, target.offsetTop - 8);
    }
    monthCreator() {
      if (this.viewport?.matches) {
        if (!this.mobileBase)
          this.resetMobileRange();
        const dates = [];
        for (let offset = this.mobileStartOffset;offset <= this.mobileEndOffset; offset += 1) {
          const date = this.shiftedFrom(this.mobileBase, offset);
          if (date)
            dates.push(date);
        }
        return dates.map((date) => monthData(date, this.options.type, this.options.startDay));
      }
      const offsets = this.options.twoMonths ? [0, 1] : [0];
      return offsets.map((offset) => this.shiftedMonth(offset)).filter(Boolean).map((date) => monthData(date, this.options.type, this.options.startDay));
    }
    shiftedMonth(offset) {
      return this.shiftedFrom(this.view, offset);
    }
    navigate(offset) {
      const date = this.shiftedMonth(offset);
      if (!date)
        return;
      this.setView(date);
      this.render(undefined, true);
    }
    toggleCalendar() {
      const type = this.options.type === "fa" ? "en" : "fa";
      if (!supportsCalendarDate(this.viewAnchor, type))
        this.viewAnchor = parseDateKey(this.today);
      this.options.type = type;
      this.setView(this.viewAnchor);
      this.resetMobileRange();
      this.syncInputs();
      this.render(undefined, true);
    }
    handleClick(event) {
      const button = event.target.closest("button");
      if (!button || button.disabled || !this.root.contains(button))
        return;
      if (button.dataset.date)
        this.choose(button.dataset.date);
      else if (button.dataset.action === "previous")
        this.navigate(-1);
      else if (button.dataset.action === "next")
        this.navigate(1);
      else if (button.dataset.action === "earlier-months")
        this.loadEarlierMobileMonths();
      else if (button.dataset.action === "more-months")
        this.loadMoreMobileMonths();
      else if (button.dataset.action === "toggle")
        this.toggleCalendar();
      else if (button.dataset.action === "today") {
        this.setView(parseDateKey(this.today));
        this.resetMobileRange();
        this.render(undefined, true);
      } else if (button.dataset.action === "close")
        this.closePopup(true);
      else if (button.dataset.action === "confirm") {
        const { start, end } = this.draft;
        this.closePopup(true);
        if (start !== this.start || end !== this.end)
          this.setRange(start, end);
      } else if (button.dataset.action === "clear") {
        if (this.draft) {
          this.draft = {
            start: null,
            end: null,
            withEnd: Boolean(this.options.range && this.options.defaultRange)
          };
          this.setPhase("start");
        } else
          this.clear();
      } else if (["start", "end"].includes(button.dataset.action))
        this.setPhase(button.dataset.action);
    }
    handleKey(event) {
      if (event.key === "Escape" && this.popup) {
        event.preventDefault();
        this.closePopup(true);
        return;
      }
      const key = event.target.dataset.date;
      if (!key || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
        return;
      const rtl = this.calendarDirection === "rtl";
      const deltas = { ArrowLeft: rtl ? 1 : -1, ArrowRight: rtl ? -1 : 1, ArrowUp: -7, ArrowDown: 7 };
      if (!Object.hasOwn(deltas, event.key))
        return;
      event.preventDefault();
      const date = addDays(parseDateKey(key), deltas[event.key]);
      if (!supportsCalendarDate(date, this.options.type) || !this.isSelectable(dateKey(date)))
        return;
      const months = this.monthCreator();
      const first = dateKey(months[0].date);
      const afterLast = this.shiftedFrom(months.at(-1).date, 1);
      this.focusKey = dateKey(date);
      if (this.focusKey < first || afterLast && this.focusKey >= dateKey(afterLast)) {
        this.setView(date);
      }
      this.render(this.focusKey);
    }
    createRoot(popup) {
      const root = popup ? element("dialog", "rmdp-container rmdp-popup") : element("section", "rmdp-container");
      if (popup)
        root.autofocus = true;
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
      if (!this.root)
        return;
      this.root.style.removeProperty("--rmdp-price-size");
      const prices = [...this.root.querySelectorAll(".rmdp-price:not(.is-empty)")].filter((node) => node.getClientRects().length > 0);
      if (!prices.length)
        return;
      const basePx = parseFloat(getComputedStyle(prices[0]).fontSize);
      if (!Number.isFinite(basePx) || basePx <= 0)
        return;
      let minRatio = 1;
      for (const node of prices) {
        const available = node.parentElement.clientWidth - 4;
        if (available > 0 && node.scrollWidth > available) {
          minRatio = Math.min(minRatio, available / node.scrollWidth);
        }
      }
      if (minRatio >= 1)
        return;
      let size = Math.max(6, Math.floor(basePx * minRatio * 0.96 * 10) / 10);
      this.root.style.setProperty("--rmdp-price-size", `${size}px`);
      for (let step = 0;step < 4 && size > 6; step += 1) {
        const overflows = prices.some((node) => {
          const available = node.parentElement.clientWidth - 4;
          return available > 0 && node.scrollWidth > available;
        });
        if (!overflows)
          break;
        size = Math.max(6, Math.round((size - 0.5) * 10) / 10);
        this.root.style.setProperty("--rmdp-price-size", `${size}px`);
      }
    }
    render(focusDate, resetScroll = false) {
      if (!this.root)
        return;
      const active = this.root.contains(document.activeElement) ? document.activeElement : null;
      const key = focusDate ?? (resetScroll ? undefined : active?.dataset.date);
      const scrollTop = resetScroll ? 0 : this.root.querySelector(".rmdp-scroll")?.scrollTop ?? 0;
      this.renderInto(this.root);
      this.positionPopup();
      this.fitPriceFontSize();
      if (resetScroll && this.viewport?.matches)
        this.scrollActiveMonthIntoView();
      else
        this.root.querySelector(".rmdp-scroll").scrollTop = scrollTop;
      if (!key && !active?.dataset.action)
        return;
      const navigated = resetScroll && this.viewport?.matches && ["previous", "next"].includes(active?.dataset.action);
      const selector = navigated ? '[data-date][tabindex="0"]' : key ? `[data-date="${key}"]` : `[data-action="${active.dataset.action}"]`;
      const target = this.root.querySelector(selector);
      if (target && !target.disabled && target.getClientRects().length)
        target.focus({ preventScroll: !focusDate });
      else
        this.root.querySelector('[data-date][tabindex="0"], [data-action="toggle"]')?.focus({ preventScroll: true });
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
      const message = !range ? start ? labels.completeDate : labels.selectDate : end ? labels.complete : this.phase === "end" ? labels.selectEnd : labels.selectStart;
      if (status.textContent !== message)
        status.textContent = message;
      const footer = element("div", "rmdp-footer");
      const fields = element("div", "rmdp-itemgroup");
      fields.append(this.renderField("start", start, labels, !range ? labels.date : labels.start));
      if (range) {
        if (start && end) {
          const separator = element("span", "rmdp-range-separator", "–");
          separator.setAttribute("aria-hidden", "true");
          fields.append(separator);
        }
        if (!popup || withEnd)
          fields.append(this.renderField("end", end, labels));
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
        confirm.append(element("span", "rmdp-confirm-desktop", labels.confirm), element("span", "rmdp-confirm-mobile", labels.confirmDate));
        confirm.disabled = !(start && (!range || !withEnd || end)) && !(this.start && !start);
        actions.append(confirm);
      }
      footer.append(fields, actions);
      for (const child of [...root.children])
        if (child !== status)
          child.remove();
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
      button.append(element("span", "rmdp-field-label", labelText), element("span", "rmdp-field-value", date ? this.format(date, "dayMonth") : labels.unset));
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
      title.append(element("span", "rmdp-month-name", this.formatGrid(month.date, "monthName")), element("span", "rmdp-month-year", this.formatGrid(month.date, "year")));
      const days = element("div", "rmdp-days");
      for (let index = 0;index < month.leading; index += 1) {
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
      if (key === this.today)
        day.setAttribute("aria-current", "date");
      day.append(element("span", "rmdp-day", this.formatGrid(date, "day")));
      if (price) {
        const label = element("span", "rmdp-price", price.text);
        if (price.color)
          label.style.setProperty("--rmdp-price-color", price.color);
        day.append(label);
      } else if (reservePriceSlot) {
        const spacer = element("span", "rmdp-price is-empty", " ");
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
    if (document.readyState === "loading")
      document.addEventListener("DOMContentLoaded", initialize, { once: true });
    else
      initialize();
  }
  var jdatepicker_default = JDatepicker;
})();
