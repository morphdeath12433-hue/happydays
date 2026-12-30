(function () {
  "use strict";
  if (window.__hdLocaleTimeLoaded) return;
  window.__hdLocaleTimeLoaded = true;

  var LONG_LANGS = ["de", "es", "fr"];
  var eventTimeZoneOverride = null;

  function getLocale() {
    try {
      var list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "ru-RU"];
      return String(list[0] || "ru-RU");
    } catch (e) { return "ru-RU"; }
  }
  function getLanguage(locale) {
    return String(locale || getLocale()).toLowerCase().split(/[-_]/)[0];
  }
  function isLongLanguage(locale) {
    return LONG_LANGS.indexOf(getLanguage(locale)) >= 0;
  }
  function validateTimeZone(tz) {
    if (!tz || typeof tz !== "string") return false;
    try {
      new Intl.DateTimeFormat("en-US", { timeZone: tz }).format(new Date());
      return true;
    } catch (e) { return false; }
  }
  function getDefaultTimeZone() {
    try {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (validateTimeZone(tz)) return tz;
    } catch (e) {}
    return "UTC";
  }
  function getEventTimeZone() {
    try {
      if (validateTimeZone(eventTimeZoneOverride)) return eventTimeZoneOverride;
      if (window.hdInviteData && validateTimeZone(window.hdInviteData.event_timezone)) return window.hdInviteData.event_timezone;
    } catch (e) {}
    return getDefaultTimeZone();
  }
  function setEventTimeZone(tz) {
    if (!tz) { eventTimeZoneOverride = null; return true; }
    if (validateTimeZone(tz)) { eventTimeZoneOverride = String(tz); return true; }
    return false;
  }
  function parseDateParts(value) {
    var s = String(value == null ? "" : value).trim();
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
    if (m) return { y: +m[1], m: +m[2], d: +m[3] };
    m = /^(\d{2})\.(\d{2})\.(\d{4})/.exec(s);
    if (m) return { y: +m[3], m: +m[2], d: +m[1] };
    return null;
  }
  function parseTimeParts(value) {
    var s = String(value == null ? "" : value).trim();
    if (!s) return null;
    var m = /^(\d{1,2})[:.](\d{2})/.exec(s);
    if (!m) return null;
    var h = +m[1], min = +m[2];
    if (h < 0 || h > 23 || min < 0 || min > 59) return null;
    return { h: h, m: min };
  }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function getEventTimeParts() {
    try {
      if (Array.isArray(window.infoRows)) {
        for (var i = 0; i < window.infoRows.length; i++) {
          var row = window.infoRows[i];
          if (row && /^время$/i.test(String(row.key || "").trim())) {
            var t = parseTimeParts(row.val);
            if (t) return t;
          }
        }
      }
    } catch (e) {}
    return null;
  }
  function partsInZone(date, timeZone) {
    var fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: timeZone,
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
    });
    var map = {};
    var parts = fmt.formatToParts(date);
    for (var i = 0; i < parts.length; i++) {
      if (parts[i].type !== "literal") map[parts[i].type] = parts[i].value;
    }
    return {
      y: +map.year, m: +map.month, d: +map.day,
      h: +map.hour % 24, min: +map.minute, s: +map.second
    };
  }
  function zoneOffsetMs(date, timeZone) {
    var p = partsInZone(date, timeZone);
    return Date.UTC(p.y, p.m - 1, p.d, p.h, p.min, p.s) - Math.floor(date.getTime() / 1000) * 1000;
  }
  function zonedTimeToUtc(dateStr, timeStr, timeZone) {
    var d = parseDateParts(dateStr);
    if (!d) return null;
    var t = parseTimeParts(timeStr) || { h: 12, m: 0 };
    var tz = validateTimeZone(timeZone) ? timeZone : getDefaultTimeZone();
    var wall = Date.UTC(d.y, d.m - 1, d.d, t.h, t.m, 0);
    var guess = wall;
    try {
      for (var i = 0; i < 3; i++) {
        var off = zoneOffsetMs(new Date(guess), tz);
        var next = wall - off;
        if (next === guess) break;
        guess = next;
      }
      if (isNaN(guess)) return null;
      return new Date(guess).toISOString();
    } catch (e) { return null; }
  }
  function getEventPayload() {
    var dateStr = "";
    try { dateStr = String((document.getElementById("eventDateInput") || {}).value || "").trim(); } catch (e) {}
    var timeParts = getEventTimeParts();
    var timeStr = timeParts ? pad2(timeParts.h) + ":" + pad2(timeParts.m) : null;
    var tz = getEventTimeZone();
    return {
      event_date: dateStr || null,
      event_time: timeStr,
      event_timezone: tz,
      event_start_utc: dateStr ? zonedTimeToUtc(dateStr, timeStr || "12:00", tz) : null
    };
  }
  function toDate(value) {
    if (value instanceof Date) return value;
    if (typeof value === "number") return new Date(value);
    var s = String(value == null ? "" : value).trim();
    if (!s) return null;
    var d = parseDateParts(s);
    if (d && /^\d{4}-\d{2}-\d{2}/.test(s) && /^\d{4}-\d{2}-\d{2}$/.test(s)) {
      return new Date(Date.UTC(d.y, d.m - 1, d.d, 12, 0, 0));
    }
    var dt = new Date(s);
    return isNaN(dt.getTime()) ? null : dt;
  }
  function formatDate(value, options) {
    options = options || {};
    var dt = toDate(value);
    if (!dt || isNaN(dt.getTime())) return String(value == null ? "" : value);
    var locale = options.locale || getLocale();
    var tz = options.timeZone;
    var isDateOnly = /\d{4}-\d{2}-\d{2}$/.test(String(value || "").trim()) || /^\d{2}\.\d{2}\.\d{4}$/.test(String(value || "").trim());
    if (!tz && isDateOnly) tz = "UTC";
    var intlOpts = {
      day: "2-digit", month: "2-digit", year: "numeric",
      timeZone: tz || undefined
    };
    if (options.month) intlOpts.month = options.month;
    if (options.weekday) intlOpts.weekday = options.weekday;
    if (options.year === false) delete intlOpts.year;
    try { return new Intl.DateTimeFormat(locale, intlOpts).format(dt); }
    catch (e) { return String(value == null ? "" : value); }
  }
  function formatTime(value, options) {
    options = options || {};
    var locale = options.locale || getLocale();
    var tz = options.timeZone;
    var dt;
    if (typeof value === "string" && /^\d{1,2}[:.]\d{2}$/.test(value.trim())) {
      var p = parseTimeParts(value);
      if (!p) return value;
      dt = new Date(Date.UTC(2000, 0, 1, p.h, p.m, 0));
      tz = "UTC";
    } else {
      dt = toDate(value);
      if (!dt || isNaN(dt.getTime())) return String(value == null ? "" : value);
      if (!tz) tz = getEventTimeZone();
    }
    try {
      return new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", timeZone: tz || undefined }).format(dt);
    } catch (e) { return String(value == null ? "" : value); }
  }
  function formatEventDateTime(value, options) {
    options = options || {};
    var dt = toDate(value);
    if (!dt || isNaN(dt.getTime())) return String(value == null ? "" : value);
    var locale = options.locale || getLocale();
    var tz = options.timeZone || getEventTimeZone();
    try {
      return new Intl.DateTimeFormat(locale, {
        day: "2-digit", month: "long", year: "numeric",
        hour: "2-digit", minute: "2-digit", timeZone: tz || undefined
      }).format(dt);
    } catch (e) { return String(value == null ? "" : value); }
  }
  function formatNumber(value, options) {
    options = options || {};
    var locale = options.locale || getLocale();
    var opts = {};
    for (var k in options) if (k !== "locale") opts[k] = options[k];
    try { return new Intl.NumberFormat(locale, opts).format(Number(value) || 0); }
    catch (e) { return String(value); }
  }
  function formatCurrency(amount, currency, options) {
    options = options || {};
    var locale = options.locale || getLocale();
    try {
      return new Intl.NumberFormat(locale, { style: "currency", currency: String(currency || "RUB"), maximumFractionDigits: options.maximumFractionDigits == null ? 2 : options.maximumFractionDigits }).format(Number(amount) || 0);
    } catch (e) {
      try { return new Intl.NumberFormat(locale, { style: "currency", currency: "USD" }).format(Number(amount) || 0); } catch (e2) { return String(amount) + " " + String(currency || ""); }
    }
  }
  function applyTextExpansion(locale) {
    try {
      var long = isLongLanguage(locale);
      document.documentElement.classList.toggle("hd-locale-long", long);
      document.documentElement.setAttribute("data-hd-locale-buffer", long ? "1.35" : "1");
      return long;
    } catch (e) { return false; }
  }
  function injectStyle() {
    try {
      if (document.getElementById("hdLocaleBufferCss")) return;
      var st = document.createElement("style");
      st.id = "hdLocaleBufferCss";
      st.textContent = "html.hd-locale-long{--hd-text-buffer:1.35}" +
        "html.hd-locale-long .hd-t-btn,html.hd-locale-long .hd-t-stepbtn,html.hd-locale-long .hd-t-chip,html.hd-locale-long .hd-t-switchrow,html.hd-locale-long .hd-t-mcard,html.hd-locale-long .hd-t-answer,html.hd-locale-long .hd-tn-item,html.hd-locale-long .hd-bn-item,html.hd-locale-long .hd-auth-btn,html.hd-locale-long .hd-shop-buy{min-height:calc(44px * 1.35);height:auto;line-height:1.35;white-space:normal;overflow-wrap:anywhere}" +
        "html.hd-locale-long .hd-t-title,html.hd-locale-long .hd-t-card,html.hd-locale-long .hd-t-help,html.hd-locale-long .hd-t-input,html.hd-locale-long .hd-t-answer,html.hd-locale-long .hd-t-mtitle,html.hd-locale-long .hd-t-mdesc{line-height:1.35;overflow-wrap:anywhere}" +
        "html.hd-locale-long .hd-t-btn,html.hd-locale-long .hd-t-stepbtn{padding-top:calc(8px * 1.35);padding-bottom:calc(8px * 1.35)}";
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
  }
  injectStyle();
  applyTextExpansion();
  try { window.addEventListener("languagechange", function () { applyTextExpansion(); }); } catch (e) {}

  var api = {
    getLocale: getLocale,
    getLanguage: getLanguage,
    isLongLanguage: isLongLanguage,
    validateTimeZone: validateTimeZone,
    getDefaultTimeZone: getDefaultTimeZone,
    getEventTimeZone: getEventTimeZone,
    setEventTimeZone: setEventTimeZone,
    parseDateParts: parseDateParts,
    parseTimeParts: parseTimeParts,
    zonedTimeToUtc: zonedTimeToUtc,
    getEventPayload: getEventPayload,
    formatDate: formatDate,
    formatEventDate: formatDate,
    formatTime: formatTime,
    formatEventDateTime: formatEventDateTime,
    formatNumber: formatNumber,
    formatCurrency: formatCurrency,
    applyTextExpansion: applyTextExpansion,
    getTextBuffer: function (locale) { return isLongLanguage(locale) ? 1.35 : 1; }
  };
  window.HDTime = api;
  window.HDI18n = api;
})();
