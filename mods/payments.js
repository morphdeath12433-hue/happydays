(function () {
  "use strict";
  if (window.__hdPaymentsLoaded) return;
  window.__hdPaymentsLoaded = true;

  var DEFAULT_CONFIG = {
    baseCurrency: "RUB",
    sparkRateRub: 1,
    stripePublishableKey: "",
    applePayMerchantId: "",
    googlePlayBilling: false,
    preferredCurrency: "",
    ppp: {
      RUB: { currency: "RUB", rate: 1, locale: "ru-RU", name: "Россия", digits: 0 },
      USD: { currency: "USD", rate: 0.034, locale: "en-US", name: "International (USD)", digits: 2 },
      EUR: { currency: "EUR", rate: 0.031, locale: "de-DE", name: "International (EUR)", digits: 2 },
      GBP: { currency: "GBP", rate: 0.028, locale: "en-GB", name: "United Kingdom", digits: 2 },
      KZT: { currency: "KZT", rate: 4.6, locale: "ru-KZ", name: "Казахстан", digits: 0 },
      BYN: { currency: "BYN", rate: 0.098, locale: "ru-BY", name: "Беларусь", digits: 2 },
      UAH: { currency: "UAH", rate: 1.35, locale: "uk-UA", name: "Украина", digits: 0 }
    }
  };
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  var config = clone(DEFAULT_CONFIG);
  try {
    if (window.HD_PAYMENT_CONFIG) {
      for (var k in window.HD_PAYMENT_CONFIG) {
        if (k === "ppp" && window.HD_PAYMENT_CONFIG.ppp) {
          for (var c in window.HD_PAYMENT_CONFIG.ppp) config.ppp[c] = window.HD_PAYMENT_CONFIG.ppp[c];
        } else config[k] = window.HD_PAYMENT_CONFIG[k];
      }
    }
    var saved = JSON.parse(localStorage.getItem("hd_payment_config_v1") || "null");
    if (saved && typeof saved === "object") {
      for (var s in saved) {
        if (s === "ppp" && saved.ppp) {
          for (var sc in saved.ppp) config.ppp[sc] = saved.ppp[sc];
        } else config[s] = saved[s];
      }
    }
  } catch (e) {}
  var currencyOverride = null;

  function getLocale() { return (window.HDI18n && window.HDI18n.getLocale && window.HDI18n.getLocale()) || (navigator.language || "ru-RU"); }
  function getTz() { return (window.HDTime && window.HDTime.getDefaultTimeZone && window.HDTime.getDefaultTimeZone()) || ""; }
  function detectCurrency() {
    if (currencyOverride && config.ppp[currencyOverride]) return currencyOverride;
    if (config.preferredCurrency && config.ppp[config.preferredCurrency]) return config.preferredCurrency;
    var channel = String(window.hdStoreChannel || "").toLowerCase();
    if (channel === "rustore") return "RUB";
    var tz = getTz();
    if (/^Europe\/(Moscow|Samara|Volgograd|Saratov|Ulyanovsk|Astrakhan|Kirov|Kaliningrad)$|^Asia\/(Yekaterinburg|Omsk|Novosibirsk|Barnaul|Tomsk|Krasnoyarsk|Irkutsk|Chita|Yakutsk|Vladivostok|Magadan|Kamchatka|Srednekolymsk|Sakhalin|Anadyr)$/.test(tz)) return "RUB";
    if (/^Europe\/(Berlin|Paris|Madrid|Rome|Lisbon|Amsterdam|Brussels|Vienna|Zurich|Warsaw|Prague|Stockholm|Oslo|Copenhagen|Helsinki|Athens|Dublin)$/.test(tz)) return "EUR";
    if (/^Europe\/London$/.test(tz)) return "GBP";
    if (/^Asia\/Almaty$|^Asia\/Aqtobe$|^Asia\/Atyrau$|^Asia\/Qyzylorda$|^Asia\/Oral$/.test(tz)) return "KZT";
    if (/^Europe\/Minsk$/.test(tz)) return "BYN";
    if (/^Europe\/Kyiv$|^Europe\/Kiev$/.test(tz)) return "UAH";
    if (/^America\//.test(tz)) return "USD";
    var lang = String(getLocale()).toLowerCase().split(/[-_]/)[0];
    if (lang === "ru") return "RUB";
    if (lang === "de" || lang === "fr" || lang === "es" || lang === "it" || lang === "pt" || lang === "nl") return "EUR";
    if (lang === "uk") return "UAH";
    if (lang === "kk") return "KZT";
    if (lang === "be") return "BYN";
    return config.ppp.USD ? "USD" : "RUB";
  }
  function getCurrency() { return detectCurrency(); }
  function getProfile(currency) {
    var c = currency || getCurrency();
    return config.ppp[c] || config.ppp.RUB;
  }
  function setCurrency(currency) {
    currencyOverride = currency && config.ppp[currency] ? currency : null;
    return getCurrency();
  }
  function getBasePackages() {
    if (Array.isArray(window.HD_SPARK_PACKAGES) && window.HD_SPARK_PACKAGES.length) return window.HD_SPARK_PACKAGES;
    return [
      { sparks: 100, bonus: 0, rub: 100, note: "" },
      { sparks: 300, bonus: 10, rub: 300, note: "" },
      { sparks: 600, bonus: 30, rub: 600, note: "" },
      { sparks: 1500, bonus: 100, rub: 1500, note: "Популярный", noteClass: "pop" },
      { sparks: 3000, bonus: 300, rub: 3000, note: "Выгодно", noteClass: "best" }
    ];
  }
  function formatAmount(amount, currency, profile) {
    if (currency === "RUB") return String(Math.round(amount)) + " ₽";
    var digits = profile && profile.digits != null ? profile.digits : 2;
    var num = digits === 0 ? Math.round(amount) : Math.round(amount * 100) / 100;
    if (window.HDI18n && window.HDI18n.formatCurrency) {
      return window.HDI18n.formatCurrency(num, currency, { locale: profile && profile.locale, maximumFractionDigits: digits });
    }
    try { return new Intl.NumberFormat((profile && profile.locale) || undefined, { style: "currency", currency: currency, minimumFractionDigits: digits, maximumFractionDigits: digits }).format(num); }
    catch (e) { return String(num) + " " + currency; }
  }
  function packagePrice(pkg, currency) {
    var cur = currency || getCurrency();
    var profile = getProfile(cur);
    var baseRub = Number(pkg && pkg.rub != null ? pkg.rub : pkg && pkg.sparks) || 0;
    var rate = cur === "RUB" ? Number(config.sparkRateRub) || 1 : Number(profile.rate) || 1;
    var raw = baseRub * rate;
    var digits = profile.digits != null ? profile.digits : 2;
    var amount = digits === 0 ? Math.round(raw) : Math.round(raw * 100) / 100;
    return {
      sparks: Number(pkg && pkg.sparks) || 0,
      bonus: Number(pkg && pkg.bonus) || 0,
      baseRub: baseRub,
      currency: cur,
      amount: amount,
      pppRate: rate,
      formatted: formatAmount(amount, cur, profile),
      profile: profile
    };
  }
  function formatPackage(pkg, currency) { return packagePrice(pkg, currency); }
  function getPackages(currency) { return getBasePackages().map(function (p) { return Object.assign({}, p, packagePrice(p, currency)); }); }
  function getGateways() {
    return [
      { id: "sbp_manual", title: "СБП / банковская карта (РФ)", currencies: ["RUB"] },
      { id: "apple_pay", title: "Apple Pay", currencies: ["RUB", "USD", "EUR", "GBP", "KZT", "BYN", "UAH"] },
      { id: "google_play_billing", title: "Google Play Billing", currencies: ["RUB", "USD", "EUR", "GBP", "KZT", "BYN", "UAH"] },
      { id: "stripe", title: "Stripe", currencies: ["RUB", "USD", "EUR", "GBP", "KZT", "BYN", "UAH"] }
    ];
  }
  function isGatewayAvailable(id, currency) {
    if (id === "sbp_manual") return currency === "RUB";
    if (id === "apple_pay") return !!config.applePayMerchantId || !!(window.HDPaymentHooks && typeof window.HDPaymentHooks.apple_pay === "function") || (window.ApplePaySession && !!config.applePayMerchantId);
    if (id === "google_play_billing") return !!(config.googlePlayBilling || window.AndroidBilling || (window.HDPaymentHooks && typeof window.HDPaymentHooks.google_play_billing === "function"));
    if (id === "stripe") return !!(config.stripePublishableKey || (window.HDPaymentHooks && typeof window.HDPaymentHooks.stripe === "function"));
    return false;
  }
  function getAvailableGateways(currency) {
    var cur = currency || getCurrency();
    return getGateways().filter(function (g) { return g.currencies.indexOf(cur) >= 0 && isGatewayAvailable(g.id, cur); });
  }
  function getPreferredGateway(currency) {
    var cur = currency || getCurrency();
    if (cur === "RUB" && isGatewayAvailable("sbp_manual", cur)) return "sbp_manual";
    var avail = getAvailableGateways(cur);
    return avail.length ? avail[0].id : "";
  }
  async function checkout(options) {
    options = options || {};
    var cur = options.currency || getCurrency();
    var pkg = options.package || { sparks: options.sparks || 0, rub: options.sparks || 0 };
    var price = packagePrice(pkg, cur);
    var gateway = options.gateway || getPreferredGateway(cur);
    if (cur === "RUB" && gateway === "sbp_manual") {
      return { ok: true, gateway: "sbp_manual", mode: "legacy_topup_request", currency: cur, amount: price.amount, formatted: price.formatted, sparks: price.sparks };
    }
    if (!gateway) return { ok: false, error: "GATEWAY_NOT_CONFIGURED", message: "Для вашего региона оплата пока не подключена", currency: cur, amount: price.amount, formatted: price.formatted };
    if (!isGatewayAvailable(gateway, cur)) return { ok: false, error: "GATEWAY_NOT_CONFIGURED", gateway: gateway, message: "Платёжный шлюз " + gateway + " пока не настроен", currency: cur, amount: price.amount, formatted: price.formatted };
    var hook = window.HDPaymentHooks && window.HDPaymentHooks[gateway];
    if (typeof hook === "function") {
      var r = await hook({ sparks: price.sparks, currency: cur, amount: price.amount, formatted: price.formatted, gateway: gateway, package: pkg });
      return r || { ok: false, error: "GATEWAY_ERROR", gateway: gateway, currency: cur, amount: price.amount, formatted: price.formatted };
    }
    try {
      if (gateway === "stripe" && window.Stripe && config.stripePublishableKey) {
        var stripe = window.Stripe(config.stripePublishableKey);
        if (stripe && typeof stripe.redirectToCheckout === "function" && options.stripeSessionId) {
          await stripe.redirectToCheckout({ sessionId: options.stripeSessionId });
          return { ok: true, gateway: gateway, mode: "stripe_checkout", currency: cur, amount: price.amount, formatted: price.formatted };
        }
      }
    } catch (e) {}
    return { ok: false, error: "PAYMENT_HOOK_NOT_CONFIGURED", gateway: gateway, currency: cur, amount: price.amount, formatted: price.formatted, message: "Для оплаты через " + gateway + " подключите платёжный шлюз" };
  }
  function getShopNote(defaultNote) {
    var cur = getCurrency();
    if (cur === "RUB") return defaultNote || "1 искра = 1 ₽.";
    var profile = getProfile(cur);
    var gateways = getAvailableGateways(cur).map(function (g) { return g.title; });
    var tail = gateways.length ? " Доступно: " + gateways.join(", ") + "." : " Международный платёжный шлюз пока не подключён.";
    return "Цены для региона «" + profile.name + "» рассчитаны по паритету покупательной способности (1 ✨ = 1 ₽ в РФ)." + tail;
  }
  function setConfig(patch) {
    if (!patch || typeof patch !== "object") return config;
    for (var k in patch) {
      if (k === "ppp" && patch.ppp) {
        for (var c in patch.ppp) config.ppp[c] = patch.ppp[c];
      } else config[k] = patch[k];
    }
    try { localStorage.setItem("hd_payment_config_v1", JSON.stringify(config)); } catch (e) {}
    return config;
  }
  window.HDPayments = {
    config: config,
    getCurrency: getCurrency,
    setCurrency: setCurrency,
    getProfile: getProfile,
    getPackages: getPackages,
    packagePrice: packagePrice,
    formatPackage: formatPackage,
    getGateways: getGateways,
    getAvailableGateways: getAvailableGateways,
    getPreferredGateway: getPreferredGateway,
    checkout: checkout,
    getShopNote: getShopNote,
    setConfig: setConfig,
    isGatewayAvailable: isGatewayAvailable
  };
})();
