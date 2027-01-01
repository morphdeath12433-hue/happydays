// @ts-nocheck
// HappyDays: нативный Telegram Login Widget (@happydays_topics_bot).
// Виджет передаёт подписанный профиль (имя, username, фото), Edge Function проверяет HMAC и выдаёт сессию.
(function () {
  var overlay = null;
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

  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === "style") n.style.cssText = attrs[k];
      else if (k === "className") n.className = attrs[k];
      else if (k === "text") n.textContent = attrs[k];
      else n.setAttribute(k, attrs[k]);
    }
    if (text != null) n.textContent = text;
    return n;
  }

  function ensureStyles() {
    if (document.getElementById("hdTgLoginCss")) return;
    var st = el("style", { id: "hdTgLoginCss" });
    st.textContent = [
      "#hdTgLoginOverlay{position:fixed;inset:0;z-index:2147483000;background:rgba(15,23,42,.56);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;font-family:system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;}",
      "#hdTgLoginOverlay .tg-card{width:100%;max-width:360px;background:#fff;color:#111827;border-radius:22px;padding:24px 22px 20px;box-shadow:0 24px 70px rgba(0,0,0,.35);text-align:center;box-sizing:border-box;}",
      "#hdTgLoginOverlay .tg-ico{width:64px;height:64px;border-radius:50%;background:#229ED9;display:flex;align-items:center;justify-content:center;margin:0 auto 14px;color:#fff;}",
      "#hdTgLoginOverlay .tg-title{font-size:20px;font-weight:800;line-height:1.2;margin:0 0 8px;}",
      "#hdTgLoginOverlay .tg-text{font-size:14px;line-height:1.45;color:#4b5563;margin:0 0 16px;}",
      "#hdTgLoginOverlay .tg-status{min-height:20px;font-size:13px;line-height:1.4;color:#6b7280;margin:0 0 14px;}",
      "#hdTgLoginOverlay .tg-slot{min-height:48px;display:flex;align-items:center;justify-content:center;margin:0 0 12px;}",
      "#hdTgLoginOverlay .tg-cancel{display:block;width:100%;height:42px;border:0;background:transparent;color:#6b7280;font-size:14px;font-weight:600;cursor:pointer;}"
    ].join("");
    document.head.appendChild(st);
  }

  function close() {
    if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
    overlay = null;
    busy = false;
  }

  function setStatus(text) {
    var n = document.getElementById("hdTgLoginStatus");
    if (n) n.textContent = text || "";
  }

  function buildOverlay() {
    ensureStyles();
    close();
    overlay = el("div", { id: "hdTgLoginOverlay", role: "dialog", "aria-modal": "true", "aria-label": "Вход через Telegram" });
    var card = el("div", { className: "tg-card" });
    var ico = el("div", { className: "tg-ico" });
    ico.innerHTML = '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M21.5 3.3 2.8 10.5c-1.1.4-1.1 1.1-.2 1.4l4.8 1.5 1.8 5.6c.2.6.4.8.8.8.4 0 .6-.2.9-.5l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.2-1.9Z" fill="currentColor"/></svg>';
    card.appendChild(ico);
    card.appendChild(el("div", { className: "tg-title", text: "Вход через Telegram" }));
    card.appendChild(el("div", { className: "tg-text", text: "Нажмите кнопку ниже и выберите аккаунт в Telegram. Имя и аватар подтянутся автоматически." }));
    var slot = el("div", { id: "hdTgWidgetSlot", className: "tg-slot" });
    card.appendChild(slot);
    card.appendChild(el("div", { id: "hdTgLoginStatus", className: "tg-status", text: "Загружаем Telegram…" }));
    var cancel = el("button", { type: "button", className: "tg-cancel", text: "Отмена" });
    cancel.addEventListener("click", close);
    card.appendChild(cancel);
    overlay.appendChild(card);
    overlay.addEventListener("click", function (ev) { if (ev.target === overlay) close(); });
    document.body.appendChild(overlay);
  }

  function loadWidget() {
    var slot = document.getElementById("hdTgWidgetSlot");
    if (!slot) return;
    slot.innerHTML = "";
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://telegram.org/js/telegram-widget.js?22";
    s.setAttribute("data-telegram-login", "happydays_topics_bot");
    s.setAttribute("data-size", "large");
    s.setAttribute("data-userpic", "true");
    s.setAttribute("data-radius", "16");
    s.setAttribute("data-onauth", "hdTelegramWidgetAuth(user)");
    s.onload = function () { if (overlay) setStatus("Выберите аккаунт Telegram…"); };
    s.onerror = function () { if (overlay) setStatus("Не удалось загрузить Telegram. Проверьте соединение и попробуйте снова."); };
    slot.appendChild(s);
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
    try { localStorage.setItem("hd_session_v1", JSON.stringify(session)); } catch (_e) {}
    close();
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
    if (!overlay || busy) return;
    if (!user || !user.hash) { setStatus("Не удалось получить данные Telegram. Попробуйте ещё раз."); return; }
    busy = true;
    setStatus("Проверяем аккаунт Telegram…");
    try {
      var r = await callEdge(user);
      var d = r.data || {};
      if (r.ok && d.ok && d.status === "ready" && d.access_token) {
        applySession(d);
        return;
      }
      if (d.error === "invalid_signature" || d.error === "auth_expired") {
        setStatus("Подпись Telegram не подтвердилась. Закройте окно и попробуйте снова.");
      } else {
        setStatus("Не удалось войти через Telegram. Попробуйте ещё раз.");
      }
    } catch (_e) {
      setStatus("Нет связи с сервером. Проверьте интернет и попробуйте снова.");
    }
    busy = false;
  };

  window.startTelegramLogin = function () {
    if (busy && overlay) return;
    buildOverlay();
    loadWidget();
  };
})();
