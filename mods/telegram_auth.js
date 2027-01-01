// @ts-nocheck
// HappyDays: вход через Telegram с подтверждением в приложении Telegram.
// Сценарий: создаём одноразовую ссылку -> открываем бота @happydays_topics_bot ->
// пользователь нажимает «Подтвердить вход» -> приложение получает сессию.
(function () {
  var attempt = 0;
  var pollTimer = null;
  var busy = false;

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

  function normalizeAvatar(v) {
    var s = String(v || "").trim();
    if (!/^https:\/\//i.test(s)) return "";
    s = s.replace(/^https:\/\/lh3\.googleusercontent\.com@(?=https?:\/\/)/i, "");
    return /^https:\/\//i.test(s) ? s : "";
  }

  async function callEdge(action, payload) {
    var c = cloud();
    var body = Object.assign({ action: action }, payload || {});
    var res = await fetch(c.url + "/functions/v1/hd-telegram-auth", {
      method: "POST",
      headers: { apikey: c.key, Authorization: "Bearer " + c.key, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
    });
    var data = null;
    try { data = await res.json(); } catch (_e) {}
    return { ok: res.ok, status: res.status, data: data || {} };
  }

  function applySession(d) {
    var u = d.user || {};
    var avatar = normalizeAvatar(u.avatar_url || u.tg_avatar || "");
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
        avatar_url: avatar, provider: "telegram",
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
    if (avatar) {
      try {
        var uidKey = String(session.user.id || session.user.email || "local");
        localStorage.setItem("hd_avatar_v1_" + uidKey, avatar);
        localStorage.setItem("hd_avatar_v1_local", avatar);
      } catch (_e) {}
    }
    var gate = document.getElementById("authGate");
    if (gate) gate.style.display = "none";
    try { document.dispatchEvent(new CustomEvent("hd-session-changed")); } catch (_e) {}
    try { document.dispatchEvent(new CustomEvent("hd-auth-changed")); } catch (_e) {}
    try { document.dispatchEvent(new CustomEvent("hd-avatar-changed")); } catch (_e) {}
    try { if (typeof window.hdRefreshProfileUI === "function") window.hdRefreshProfileUI(); } catch (_e) {}
    try { if (typeof window.switchScreen === "function") window.switchScreen(0); } catch (_e) {}
    try { if (typeof window.hdSyncWalletFromServer === "function") window.hdSyncWalletFromServer(); } catch (_e) {}
    if (avatar) {
      try {
        if (typeof window.hdRpc === "function") window.hdRpc("hd_set_my_avatar", { p_avatar: avatar }).catch(function () {});
      } catch (_e) {}
    }
    toast("Вход через Telegram выполнен");
  }

  function stopPolling() {
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
  }

  function startPolling(token, myAttempt) {
    var started = Date.now();
    var checking = false;
    stopPolling();
    var tick = async function () {
      if (myAttempt !== attempt) return;
      if (Date.now() - started > 10 * 60 * 1000) {
        stopPolling();
        busy = false;
        if (myAttempt === attempt) toast("Время ожидания входа истекло. Попробуйте ещё раз");
        return;
      }
      if (checking) return;
      checking = true;
      try {
        var r = await callEdge("check", { token: token });
        var d = r.data || {};
        if (myAttempt !== attempt) return;
        if (r.ok && d.ok && d.status === "ready" && d.access_token) {
          stopPolling();
          busy = false;
          applySession(d);
          return;
        }
        if (d.status === "expired" || d.status === "consumed" || d.error === "bad_token" || d.error === "auth_failed") {
          stopPolling();
          busy = false;
          toast(d.status === "consumed" ? "Ссылка для входа уже использована. Попробуйте ещё раз" : "Ссылка для входа устарела. Попробуйте ещё раз");
        }
      } catch (_e) {
        // Сетевой сбой при опросе не прерывает ожидание — попробуем через 1.5 с.
      } finally {
        checking = false;
      }
    };
    tick();
    pollTimer = setInterval(tick, 1500);
  }

  window.startTelegramLogin = async function () {
    attempt++;
    var myAttempt = attempt;
    stopPolling();
    busy = true;

    // Окно открываем синхронно в обработчике клика, чтобы браузер не заблокировал его
    // после асинхронного запроса одноразовой ссылки.
    var popup = null;
    try { popup = window.open("about:blank", "hd_tg_login", "width=520,height=720"); } catch (_e) {}

    try {
      var r = await callEdge("start", {});
      var d = r.data || {};
      if (!(r.ok && d.ok && d.token && d.deep_link)) throw new Error("start_failed");
      if (myAttempt !== attempt) return;

      var opened = false;
      try {
        if (popup && !popup.closed) {
          popup.location.href = d.deep_link;
          opened = true;
        }
      } catch (_e) {}
      if (!opened) {
        try {
          var w = window.open(d.deep_link, "_blank");
          opened = !!w;
        } catch (_e) {}
      }
      if (!opened) {
        try {
          var a = document.createElement("a");
          a.href = d.deep_link;
          a.target = "_blank";
          a.rel = "noopener";
          document.body.appendChild(a);
          a.click();
          a.remove();
          opened = true;
        } catch (_e) {}
      }
      toast("Открыли Telegram — нажмите «Подтвердить вход» в боте");
      startPolling(d.token, myAttempt);
    } catch (_e) {
      if (myAttempt === attempt) {
        busy = false;
        if (popup && !popup.closed) {
          try { popup.close(); } catch (_e2) {}
        }
        toast("Не удалось открыть Telegram. Попробуйте ещё раз");
      }
    }
  };

  window.addEventListener("pagehide", function () { stopPolling(); });
})();
