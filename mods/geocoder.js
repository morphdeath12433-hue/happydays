(function () {
  "use strict";
  if (window.__hdGeocoderLoaded) return;
  window.__hdGeocoderLoaded = true;

  var COUNTRY_TZ = {
    RU: "Europe/Moscow", BY: "Europe/Minsk", KZ: "Asia/Almaty", UA: "Europe/Kyiv",
    UZ: "Asia/Tashkent", KG: "Asia/Bishkek", TJ: "Asia/Dushanbe", AM: "Asia/Yerevan",
    AZ: "Asia/Baku", MD: "Europe/Chisinau", GE: "Asia/Tbilisi",
    DE: "Europe/Berlin", FR: "Europe/Paris", ES: "Europe/Madrid", IT: "Europe/Rome",
    GB: "Europe/London", PT: "Europe/Lisbon", NL: "Europe/Amsterdam", BE: "Europe/Brussels",
    AT: "Europe/Vienna", CH: "Europe/Zurich", PL: "Europe/Warsaw", CZ: "Europe/Prague",
    SE: "Europe/Stockholm", NO: "Europe/Oslo", DK: "Europe/Copenhagen", FI: "Europe/Helsinki",
    TR: "Europe/Istanbul", IL: "Asia/Jerusalem", AE: "Asia/Dubai", IN: "Asia/Kolkata",
    CN: "Asia/Shanghai", JP: "Asia/Tokyo", KR: "Asia/Seoul", SG: "Asia/Singapore",
    US: "America/New_York", CA: "America/Toronto", MX: "America/Mexico_City",
    BR: "America/Sao_Paulo", AR: "America/Argentina/Buenos_Aires", AU: "Australia/Sydney"
  };

  function readConfig() {
    var cfg = {
      dadataToken: (typeof window.DADATA_TOKEN !== "undefined" && window.DADATA_TOKEN) || "",
      googlePlacesKey: "",
      mapboxToken: "",
      defaultProvider: "auto"
    };
    try { if (window.HD_GEO_CONFIG) for (var k in window.HD_GEO_CONFIG) cfg[k] = window.HD_GEO_CONFIG[k]; } catch (e) {}
    try {
      var saved = JSON.parse(localStorage.getItem("hd_geo_config_v1") || "null");
      if (saved && typeof saved === "object") for (var j in saved) cfg[j] = saved[j];
    } catch (e) {}
    return cfg;
  }
  var config = readConfig();

  function getLocale() { return (window.HDTime && window.HDTime.getLocale && window.HDTime.getLocale()) || (navigator.language || "ru-RU"); }
  function getLanguage() { return String(getLocale()).split(/[-_]/)[0] || "ru"; }
  function normQuery(q) {
    var s = String(q == null ? "" : q).trim();
    if (typeof window.normAddr === "function") { try { return window.normAddr(s); } catch (e) {} }
    return s.replace(/[,;]+/g, " ").replace(/\s+/g, " ");
  }
  function isCyrillicQuery(q) { return /[а-яё]/i.test(String(q || "")); }
  function timezoneFor(lat, lon, countryCode) {
    var cc = String(countryCode || "").toUpperCase();
    if (cc && COUNTRY_TZ[cc]) return COUNTRY_TZ[cc];
    if (window.HDTime && window.HDTime.validateTimeZone) {
      var tz = window.HDTime.getDefaultTimeZone();
      if (tz) return tz;
    }
    return "UTC";
  }
  function detectRegion(query, options) {
    options = options || {};
    if (options.region) return options.region;
    if (options.country) {
      var cc0 = String(options.country).toUpperCase();
      return ["RU", "BY", "KZ", "UA", "UZ", "KG", "TJ", "AM", "AZ", "MD", "GE"].indexOf(cc0) >= 0 ? "cis" : "world";
    }
    return isCyrillicQuery(query) ? "cis" : "world";
  }
  function providerFor(query, options) {
    options = options || {};
    if (options.provider) return options.provider;
    var region = detectRegion(query, options);
    if (region === "cis" && config.dadataToken) return "dadata";
    if (config.googlePlacesKey) return "google_places";
    if (config.mapboxToken) return "mapbox";
    if (config.dadataToken) return "dadata";
    return "none";
  }
  function normalizeSuggestion(item, provider) {
    var lat = item.lat != null ? String(item.lat) : "";
    var lon = item.lon != null ? String(item.lon) : "";
    var country = String(item.country || "").toUpperCase();
    var tz = item.timezone && window.HDTime && window.HDTime.validateTimeZone(item.timezone)
      ? item.timezone
      : (country ? timezoneFor(lat, lon, country) : "");
    return {
      value: String(item.value || ""),
      lat: lat,
      lon: lon,
      country: country,
      timezone: tz,
      provider: provider || item.provider || ""
    };
  }
  async function suggestDadata(query, options) {
    if (!config.dadataToken) return { ok: false, error: "DADATA_TOKEN_MISSING", provider: "dadata", suggestions: [] };
    var url = ["https", "://", "suggestions", ".", "dadata", ".", "ru", "/suggestions/api/4_1/rs/suggest/address"].join("");
    try {
      var res = await fetch(url, {
        method: "POST",
        mode: "cors",
        headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: "Token " + config.dadataToken },
        body: JSON.stringify({
          query: normQuery(query),
          count: (options && options.count) || 6,
          language: options && options.language ? options.language : undefined,
          locations_boost: [{ kladr_id: "78" }, { kladr_id: "47" }, { kladr_id: "77" }]
        })
      });
      if (!res.ok) return { ok: false, error: "HTTP " + res.status, provider: "dadata", suggestions: [] };
      var data = await res.json();
      var out = (data && data.suggestions || []).map(function (s) {
        var d = s.data || {};
        return normalizeSuggestion({
          value: s.value || s.unrestricted_value || "",
          lat: d.geo_lat || "",
          lon: d.geo_lon || "",
          country: d.country_iso_code || "",
          timezone: d.timezone || ""
        }, "dadata");
      });
      return { ok: true, provider: "dadata", suggestions: out };
    } catch (e) {
      return { ok: false, error: String(e && e.message || e), provider: "dadata", suggestions: [] };
    }
  }
  async function suggestGoogle(query, options) {
    if (!config.googlePlacesKey) return { ok: false, error: "GOOGLE_PLACES_KEY_MISSING", provider: "google_places", suggestions: [] };
    try {
      var res = await fetch("https://places.googleapis.com/v1/places:searchText", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": config.googlePlacesKey,
          "X-Goog-FieldMask": "places.formattedAddress,places.shortFormattedAddress,places.location,places.addressComponents"
        },
        body: JSON.stringify({ textQuery: normQuery(query), languageCode: getLanguage(), pageSize: (options && options.count) || 6 })
      });
      if (!res.ok) return { ok: false, error: "HTTP " + res.status, provider: "google_places", suggestions: [] };
      var data = await res.json();
      var out = (data && data.places || []).map(function (p) {
        var cc = "";
        var comps = p.addressComponents || [];
        for (var i = 0; i < comps.length; i++) {
          var types = comps[i].types || [];
          if (types.indexOf("country") >= 0) { cc = comps[i].shortText || comps[i].longText || ""; break; }
        }
        return normalizeSuggestion({
          value: p.formattedAddress || p.shortFormattedAddress || "",
          lat: p.location && p.location.latitude != null ? p.location.latitude : "",
          lon: p.location && p.location.longitude != null ? p.location.longitude : "",
          country: cc
        }, "google_places");
      }).filter(function (x) { return !!x.value; });
      return { ok: true, provider: "google_places", suggestions: out };
    } catch (e) {
      return { ok: false, error: String(e && e.message || e), provider: "google_places", suggestions: [] };
    }
  }
  async function suggestMapbox(query, options) {
    if (!config.mapboxToken) return { ok: false, error: "MAPBOX_TOKEN_MISSING", provider: "mapbox", suggestions: [] };
    try {
      var url = "https://api.mapbox.com/geocoding/v5/mapbox.places/" + encodeURIComponent(normQuery(query)) +
        ".json?access_token=" + encodeURIComponent(config.mapboxToken) +
        "&autocomplete=true&limit=" + encodeURIComponent(String((options && options.count) || 6)) +
        "&language=" + encodeURIComponent(getLanguage());
      var res = await fetch(url);
      if (!res.ok) return { ok: false, error: "HTTP " + res.status, provider: "mapbox", suggestions: [] };
      var data = await res.json();
      var out = (data && data.features || []).map(function (f) {
        var cc = "";
        var ctx = f.context || [];
        for (var i = 0; i < ctx.length; i++) {
          var id = String(ctx[i].id || "");
          if (id.indexOf("country.") === 0) { cc = id.slice(8); break; }
        }
        var c = Array.isArray(f.center) ? f.center : [];
        return normalizeSuggestion({
          value: f.place_name || f.text || "",
          lat: c.length > 1 ? c[1] : "",
          lon: c.length > 0 ? c[0] : "",
          country: cc
        }, "mapbox");
      }).filter(function (x) { return !!x.value; });
      return { ok: true, provider: "mapbox", suggestions: out };
    } catch (e) {
      return { ok: false, error: String(e && e.message || e), provider: "mapbox", suggestions: [] };
    }
  }
  async function suggest(query, options) {
    var q = String(query == null ? "" : query).trim();
    if (q.length < 3) return { ok: true, provider: "", suggestions: [] };
    options = options || {};
    var provider = providerFor(q, options);
    var result;
    if (provider === "google_places") result = await suggestGoogle(q, options);
    else if (provider === "mapbox") result = await suggestMapbox(q, options);
    else if (provider === "dadata") result = await suggestDadata(q, options);
    else result = { ok: false, error: "GEO_PROVIDER_NOT_CONFIGURED", suggestions: [] };
    if (!result.ok && options.fallback !== false) {
      var region = detectRegion(q, options);
      if (provider !== "dadata" && config.dadataToken && region === "cis") {
        var fb = await suggestDadata(q, options);
        if (fb.ok) return fb;
      }
      if (provider !== "mapbox" && config.mapboxToken) {
        var fb2 = await suggestMapbox(q, options);
        if (fb2.ok) return fb2;
      }
      if (provider !== "google_places" && config.googlePlacesKey) {
        var fb3 = await suggestGoogle(q, options);
        if (fb3.ok) return fb3;
      }
    }
    return result;
  }
  function setConfig(patch) {
    if (!patch || typeof patch !== "object") return config;
    for (var k in patch) config[k] = patch[k];
    try { localStorage.setItem("hd_geo_config_v1", JSON.stringify(config)); } catch (e) {}
    return config;
  }
  window.HDGeocoder = {
    suggest: suggest,
    geocode: suggest,
    providerFor: providerFor,
    detectRegion: detectRegion,
    timezoneFor: timezoneFor,
    getConfig: function () { return config; },
    setConfig: setConfig,
    countriesTimezone: COUNTRY_TZ
  };
  window.hdDadataSuggest = function (query, options) { return suggest(query, options); };
})();
