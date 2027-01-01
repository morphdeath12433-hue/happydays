// @ts-nocheck
// HappyDays: вход через официальный Telegram Login (JS API, без промежуточного окна).
(function () {
  var busy = false;
  var scriptLoading = false;

  function cloud() {
    var c = window.HD_CLOUD || {};
    return {
      url: String(c.url || "https://ocuxkbaiqtejdoxuydop.supabase.co").replace(/\/+$/, ""),
      key: String(c.key || "sb_publishable_VR_4IZNa83NDoheAH5XGig_YrnikNYx"),
    };
  }

  function toast(text) {
    if (typeof window.showToast === "function") window.showToast(text);
  }

  function hasLoginApi() {
    return !!(window.Telegram && window.Telegram.Login && typeof window.Telegram.Login.auth === "function");
  }

  function loadTelegramScript(done) {
    if (hasLoginApi()) { if (done) done(true); return; }
    if (scriptLoading) { if (done) done(false); return; }
    scriptLoading = true;
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://telegram.org/js/telegram-widget.js?22";
    s.onload = function () { scriptLoading = false; if (done) done(hasLoginApi()); };
    s.onerror = function () { scriptLoading = false; if (done) done(false); };
    document.head.appendChild(s);
  }

  async function callEdge(user) {
    var c = cloud();
    var res = await fetch(c.url + "/functions/v1/hd-telegram-auth", {
      method: "POST",
      headers: { apikey: c.key, Authorization: "Bearer " + c.key, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ action: "widget", user: user }),
    });
    var data = null;
    try { data = await res.json(); } catch (_e) {}
    return { ok: res.ok, status: res.status, data: data || {} };
  }

  function applySession(d) {
    var u = d.user || {};
    var now = Date.now();
    var expiresIn = Number(d.expires_in) || 3600;
    var expiresAt = Number(d.expires_at) ? Number(d.expires_at) * 1000 : now + expiresIn * 1000;
    var session = {
      provider: "telegram", mode: "oauth",
      access_token: d.access_token,
      refresh_token: d.refresh_token || null,
      expires_at: expiresAt,
      user: {
        id: String(u.id || ""), name: String(u.name || "Пользователь"), email: String(u.email || ""),
        avatar_url: String(u.avatar_url || ""), provider: "telegram",
        telegram_id: String(u.telegram_id || ""), username: String(u.username || ""),
      },
      created_at: now,
    };
    try {
      Object.keys(localStorage).forEach(function (k) {
        if (/^(hd|hdtest)/i.test(k)) localStorage.removeItem(k);
      });
    } catch (_e) {}
    try {
      Object.keys(sessionStorage).forEach(function (k) {
        if (/^(hd|hdtest)/i.test(k)) sessionStorage.removeItem(k);
      });
    } catch (_e) {}
    try { localStorage.setItem("hd_session_v1", JSON.stringify(session)); } catch (_e) {}
    var gate = document.getElementById("authGate");
    if (gate) gate.style.display = "none";
    try { document.dispatchEvent(new CustomEvent("hd-session-changed")); } catch (_e) {}
    try { document.dispatchEvent(new CustomEvent("hd-auth-changed")); } catch (_e) {}
    try { if (typeof window.hdRefreshProfileUI === "function") window.hdRefreshProfileUI(); } catch (_e) {}
    try { if (typeof window.switchScreen === "function") window.switchScreen(0); } catch (_e) {}
    try { if (typeof window.hdSyncWalletFromServer === "function") window.hdSyncWalletFromServer(); } catch (_e) {}
    toast("Вход через Telegram выполнен");
  }

  window.hdTelegramWidgetAuth = async function (user) {
    if (busy) return;
    if (!user || !user.hash) { toast("Не удалось получить данные Telegram"); return; }
    busy = true;
    try {
      var r = await callEdge(user);
      var d = r.data || {};
      if (r.ok && d.ok && d.status === "ready" && d.access_token) {
        applySession(d);
        return;
      }
      if (d.error === "invalid_signature" || d.error === "auth_expired") {
        toast("Подпись Telegram не подтвердилась. Попробуйте ещё раз");
      } else {
        toast("Не удалось войти через Telegram");
      }
    } catch (_e) {
      toast("Нет связи с сервером. Попробуйте ещё раз");
    } finally {
      busy = false;
    }
  };

  window.startTelegramLogin = function () {
    if (busy) return;
    if (!hasLoginApi()) {
      loadTelegramScript(function (ok) {
        if (!ok) { toast("Не удалось загрузить Telegram. Обновите страницу"); return; }
        toast("Нажмите «Войти через Telegram» ещё раз");
      });
      return;
    }
    try {
      window.Telegram.Login.auth({ bot_id: 9018339179, request_access: "" }, function (user) {
        if (!user || user.error) { toast("Вход через Telegram отменён"); return; }
        window.hdTelegramWidgetAuth(user);
      });
    } catch (_e) {
      toast("Не удалось открыть Telegram. Попробуйте ещё раз");
    }
  };

  loadTelegramScript();
})();
