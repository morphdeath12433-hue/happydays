(function () {
  window.OAUTH_CONFIG = window.OAUTH_CONFIG || { vkClientId: "", yandexClientId: "" };
  var SESSION_KEY = "hd_session_v1";

  var stAuth = document.createElement("style");
  stAuth.id = "officialOAuthButtonsCss";
  stAuth.textContent = ".oauth-stack{display:flex;flex-direction:column;gap:10px;width:100%;max-width:310px;margin:14px auto 0;}.oauth-btn{display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;height:46px!important;border-radius:12px!important;font-size:14px!important;font-weight:700!important;cursor:pointer!important;border:1px solid transparent!important;box-sizing:border-box!important;padding:0 18px!important;}.oauth-vk{background:#0077FF!important;color:#fff!important;}.oauth-ya{background:#FC3F1D!important;color:#fff!important;}.oauth-google{background:#fff!important;color:#1f2937!important;border-color:#d1d5db!important;}.oauth-apple{background:#000!important;color:#fff!important;}.oauth-demo{background:#f1f5f9!important;color:#334155!important;border:1px dashed #94a3b8!important;height:40px!important;font-size:13px!important;}.hd-user-chip{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:700;color:#e2e8f0;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.16);border-radius:999px;padding:4px 8px;margin-left:6px;}.hd-user-chip button{background:none;border:none;color:#fca5a5;font-weight:800;cursor:pointer;font-size:11px;padding:0;}";
  document.head.appendChild(stAuth);

  function getSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); } catch (e) { return null; }
  }
  function setSession(s) {
    try { if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s)); else localStorage.removeItem(SESSION_KEY); } catch (e) {}
    applySessionUI();
  }
  function cloud() { return window.HD_CLOUD || { url: "", key: "" }; }
  function b64url(buf) {
    var bin = "";
    var bytes = new Uint8Array(buf);
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function randomStr(n) {
    var a = new Uint8Array(n), s = "";
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a);
    else for (var i = 0; i < n; i++) a[i] = Math.floor(Math.random() * 256);
    for (var j = 0; j < a.length; j++) s += ("0" + a[j].toString(16)).slice(-2);
    return s;
  }

  function applySessionUI() {
    var s = getSession();
    var gate = document.getElementById("authGate");
    var isGuest = false;
    try { isGuest = !!new URLSearchParams(location.search).get("id"); } catch (e) {}
    if (gate) gate.style.display = (s || isGuest) ? "none" : "flex";
    var chip = document.getElementById("hdUserChip");
    var header = document.querySelector("header");
    if (s && header) {
      if (!chip) {
        chip = document.createElement("span");
        chip.id = "hdUserChip";
        chip.className = "hd-user-chip";
        header.appendChild(chip);
      }
      var nm = (s.user && (s.user.name || s.user.email)) || (s.mode === "demo" ? "Тестовый вход" : "Пользователь");
      chip.innerHTML = "";
      var lbl = document.createElement("span");
      lbl.textContent = (s.mode === "demo" ? "🧪 " : "👤 ") + nm;
      var out = document.createElement("button");
      out.type = "button";
      out.textContent = "Выйти";
      out.onclick = function () {
        setSession(null);
        if (typeof window.hdLogout === "function") window.hdLogout();
        if (chip && chip.parentNode) chip.parentNode.removeChild(chip);
        var g = document.getElementById("authGate");
        if (g) g.style.display = "flex";
        if (typeof showToast === "function") showToast("Вы вышли из аккаунта");
      };
      chip.appendChild(lbl);
      chip.appendChild(out);
    } else if (!s && chip && chip.parentNode) {
      chip.parentNode.removeChild(chip);
    }
    try { document.dispatchEvent(new CustomEvent("hd-session-changed")); } catch (e) {}
    if (typeof window.hdRefreshProfileUI === "function") window.hdRefreshProfileUI();
  }

  // Нативный Google-вход в Android-приложении (без перехода на сайт в браузере).
  var GOOGLE_SERVER_CLIENT_ID = "277090745883-9b3l330i6lk4hgji5u1q34kvdkrdlmhs.apps.googleusercontent.com";
  window.HD_GOOGLE_SERVER_CLIENT_ID = GOOGLE_SERVER_CLIENT_ID;

  async function hdLoginWithGoogleIdToken(idToken, email) {
    var c = cloud();
    if (!c.url) { if (typeof showToast === "function") showToast("Supabase не настроен"); return; }
    try {
      var r = await fetch(c.url + "/auth/v1/token?grant_type=id_token", {
        method: "POST",
        headers: { apikey: c.key, "Content-Type": "application/json" },
        body: JSON.stringify({ provider: "google", id_token: idToken })
      });
      var d = null; try { d = await r.json(); } catch (e) {}
      if (!r.ok || !d || !d.access_token) {
        if (typeof showToast === "function") showToast("Не удалось войти через Google: " + ((d && (d.error_description || d.msg || d.error)) || ("HTTP " + r.status)));
        return;
      }
      var um = (d.user && d.user.user_metadata) || {};
      setSession({
        provider: "google", mode: "native",
        access_token: d.access_token, refresh_token: d.refresh_token || null,
        expires_at: Date.now() + (Number(d.expires_in) || 3600) * 1000,
        user: { id: (d.user && d.user.id) || "", name: um.full_name || um.name || email || (d.user && d.user.email) || "Пользователь", email: (d.user && d.user.email) || email || "" },
        created_at: Date.now()
      });
      var gate = document.getElementById("authGate"); if (gate) gate.style.display = "none";
      if (typeof switchScreen === "function") switchScreen(0);
      if (typeof showToast === "function") showToast("Вход выполнен");
      if (typeof window.hdSyncWalletFromServer === "function") window.hdSyncWalletFromServer();
      try { document.dispatchEvent(new CustomEvent("hd-auth-changed")); } catch (e) {}
    } catch (e) {
      if (typeof showToast === "function") showToast("Ошибка сети при входе через Google");
    }
  }
  window.hdLoginWithGoogleIdToken = hdLoginWithGoogleIdToken;

  async function hdFinishNativeOAuthSession(accessToken, refreshToken, expiresIn) {
    var c = cloud();
    if (!c.url || !accessToken) return;
    try {
      var um = {}, email = "";
      try {
        var ur = await fetch(c.url + "/auth/v1/user", { headers: { apikey: c.key, Authorization: "Bearer " + accessToken } });
        var u = null; try { u = await ur.json(); } catch (e) {}
        if (u && u.email) email = u.email;
        if (u && u.user_metadata) um = u.user_metadata;
      } catch (e) {}
      setSession({
        provider: "google", mode: "native",
        access_token: accessToken, refresh_token: refreshToken || null,
        expires_at: Date.now() + (Number(expiresIn) || 3600) * 1000,
        user: { id: "", name: um.full_name || um.name || email || "Пользователь", email: email },
        created_at: Date.now()
      });
      var gate = document.getElementById("authGate"); if (gate) gate.style.display = "none";
      if (typeof switchScreen === "function") switchScreen(0);
      if (typeof showToast === "function") showToast("Вход выполнен");
      if (typeof window.hdSyncWalletFromServer === "function") window.hdSyncWalletFromServer();
      try { document.dispatchEvent(new CustomEvent("hd-auth-changed")); } catch (e) {}
    } catch (e) {
      if (typeof showToast === "function") showToast("Ошибка входа через Google");
    }
  }
  window.__hdNativeOAuthSession = function (res) {
    try {
      if (res && res.access_token) hdFinishNativeOAuthSession(res.access_token, res.refresh_token, res.expires_in);
    } catch (e) {}
  };

  window.__hdNativeAuthResult = function (res) {
    try {
      if (!res || !res.ok || !res.idToken) {
        var errTxt = (res && res.error) ? String(res.error) : "";
        if ((errTxt.indexOf("error 10") !== -1 || errTxt.indexOf("DEVELOPER_ERROR") !== -1) && window.AndroidAuth && typeof window.AndroidAuth.signInWithGoogleWeb === "function") {
          if (typeof showToast === "function") showToast("Открываю окно входа Google…");
          window.AndroidAuth.signInWithGoogleWeb(GOOGLE_SERVER_CLIENT_ID, "http://localhost:8099/");
          return;
        }
        if (typeof showToast === "function") showToast("Не удалось войти через Google" + (errTxt ? (": " + errTxt) : ""));
        return;
      }
      hdLoginWithGoogleIdToken(res.idToken, res.email || "");
    } catch (e) {}
  };

  window.startOfficialOAuth = function (provider) {
    provider = String(provider || "").toLowerCase();
    var c = cloud();
    if (provider === "google" && window.AndroidAuth && typeof window.AndroidAuth.signInWithGoogle === "function") {
      try { sessionStorage.setItem("hd_oauth_provider", "google"); } catch (e) {}
      if (typeof showToast === "function") showToast("Выберите Google-аккаунт…");
      window.AndroidAuth.signInWithGoogle(GOOGLE_SERVER_CLIENT_ID);
      return;
    }
    if (provider === "google" && window.AndroidAuth && typeof window.AndroidAuth.signInWithGoogleWeb === "function") {
      try { sessionStorage.setItem("hd_oauth_provider", "google"); } catch (e) {}
      if (typeof showToast === "function") showToast("Выберите Google-аккаунт…");
      window.AndroidAuth.signInWithGoogleWeb(GOOGLE_SERVER_CLIENT_ID, "http://localhost:8099/");
      return;
    }
    if (provider === "demo" || provider === "test") {
      var demo = {
        provider: "demo", mode: "demo",
        access_token: null,
        user: { id: "demo_" + Date.now(), name: "Тестовый гость", email: "demo@happydays.local" },
        created_at: Date.now()
      };
      setSession(demo);
      var gate = document.getElementById("authGate");
      if (gate) gate.style.display = "none";
      if (typeof switchScreen === "function") switchScreen(0);
      if (typeof showToast === "function") showToast("🧪 Тестовый вход выполнен");
      return;
    }
    if (provider === "google" || provider === "apple") {
      if (!c.url) { if (typeof showToast === "function") showToast("Supabase не настроен"); return; }
      var redirect = location.origin + location.pathname;
      try { sessionStorage.setItem("hd_oauth_provider", provider); } catch (e) {}
      location.href = c.url + "/auth/v1/authorize?provider=" + encodeURIComponent(provider) + "&redirect_to=" + encodeURIComponent(redirect);
      return;
    }
    if (provider === "vk") {
      var vkId = (window.OAUTH_CONFIG && window.OAUTH_CONFIG.vkClientId) || "";
      if (!vkId) {
        if (typeof showToast === "function") showToast("VK ID не настроен: укажите OAUTH_CONFIG.vkClientId");
        return;
      }
      var redirectVk = location.origin + location.pathname;
      var verifier = randomStr(32);
      try { sessionStorage.setItem("hd_vk_verifier", verifier); sessionStorage.setItem("hd_oauth_provider", "vk"); } catch (e) {}
      function go(codeChallenge) {
        var state = randomStr(8);
        try { sessionStorage.setItem("hd_vk_state", state); } catch (e) {}
        location.href = "https://id.vk.com/authorize?response_type=code&client_id=" + encodeURIComponent(vkId) +
          "&redirect_uri=" + encodeURIComponent(redirectVk) + "&scope=email&state=" + encodeURIComponent(state) +
          "&code_challenge=" + encodeURIComponent(codeChallenge) + "&code_challenge_method=S256";
      }
      if (window.crypto && crypto.subtle && window.TextEncoder) {
        crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)).then(function (h) { go(b64url(h)); }).catch(function () { go(verifier); });
      } else go(verifier);
      return;
    }
    if (provider === "yandex") {
      var yaId = (window.OAUTH_CONFIG && window.OAUTH_CONFIG.yandexClientId) || "";
      if (!yaId) {
        if (typeof showToast === "function") showToast("Яндекс ID не настроен: укажите OAUTH_CONFIG.yandexClientId");
        return;
      }
      var redirectYa = location.origin + location.pathname;
      var st = randomStr(8);
      try { sessionStorage.setItem("hd_ya_state", st); sessionStorage.setItem("hd_oauth_provider", "yandex"); } catch (e) {}
      location.href = "https://oauth.yandex.ru/authorize?response_type=token&client_id=" + encodeURIComponent(yaId) +
        "&redirect_uri=" + encodeURIComponent(redirectYa) + "&state=" + encodeURIComponent(st);
      return;
    }
  };

  window.renderOfficialAuthButtons = function (containerEl) {
    if (!containerEl) return;
    containerEl.innerHTML = "";
    var st = document.createElement("div");
    st.className = "oauth-stack";
    var list = [
      ["oauth-btn oauth-vk", "Войти через VK ID", function () { startOfficialOAuth("vk"); }],
      ["oauth-btn oauth-ya", "Войти через Яндекс ID", function () { startOfficialOAuth("yandex"); }],
      ["oauth-btn oauth-google", "Войти через Google", function () { startOfficialOAuth("google"); }],
      ["oauth-btn oauth-apple", "Войти через Apple", function () { startOfficialOAuth("apple"); }]
    ];
    list.forEach(function (it) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = it[0];
      b.textContent = it[1];
      b.onclick = it[2];
      st.appendChild(b);
    });
    containerEl.appendChild(st);
  };

  function replaceLegacyAuthScreen() {
    document.querySelectorAll("button").forEach(function (btn) {
      if (btn.classList.contains("oauth-btn")) return;
      var t = (btn.textContent ? btn.textContent : "").trim();
      if (t.indexOf("Войти через VK ID") !== -1) {
        var box = btn.parentElement;
        if (box && !box.dataset.oauthReplaced) {
          box.dataset.oauthReplaced = "1";
          window.renderOfficialAuthButtons(box);
        }
      }
    });
  }

  function handleOAuthReturn() {
    try {
      var hp = new URLSearchParams(location.hash.replace(/^#/, ""));
      var sp = new URLSearchParams(location.search);
      var err = hp.get("error_description") || sp.get("error_description") || hp.get("error") || sp.get("error");
      if (err) {
        if (typeof showToast === "function") showToast("Ошибка входа: " + err);
        history.replaceState(null, "", location.pathname + location.search.replace(/([?&])error[^&]*/g, "$1").replace(/[?&]$/, ""));
        return false;
      }
      var provider = "";
      try { provider = sessionStorage.getItem("hd_oauth_provider") || ""; } catch (e) {}
      var at = hp.get("access_token") || sp.get("access_token");
      if (!at) {
        // VK authorization code flow
        var code = sp.get("code");
        if (code && provider === "vk" && window.OAUTH_CONFIG && window.OAUTH_CONFIG.vkClientId) {
          var verifier = "";
          try { verifier = sessionStorage.getItem("hd_vk_verifier") || ""; } catch (e) {}
          var redirectUri = location.origin + location.pathname;
          fetch("https://id.vk.com/oauth2/auth", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: "grant_type=authorization_code&client_id=" + encodeURIComponent(window.OAUTH_CONFIG.vkClientId) + "&code=" + encodeURIComponent(code) + "&code_verifier=" + encodeURIComponent(verifier) + "&redirect_uri=" + encodeURIComponent(redirectUri) + "&device_id=" + encodeURIComponent(sp.get("device_id") || "")
          }).then(function (r) { return r.json(); }).then(function (d) {
            if (d && d.access_token) {
              setSession({ provider: "vk", mode: "oauth", access_token: d.access_token, refresh_token: d.refresh_token || null, user: { id: d.user_id ? String(d.user_id) : "", name: "Пользователь VK" }, created_at: Date.now() });
              history.replaceState(null, "", location.pathname);
              var gate = document.getElementById("authGate"); if (gate) gate.style.display = "none";
              if (typeof switchScreen === "function") switchScreen(0);
              if (typeof showToast === "function") showToast("Вход через VK выполнен");
            } else if (typeof showToast === "function") showToast("Не удалось завершить вход VK");
          }).catch(function () { if (typeof showToast === "function") showToast("Ошибка обмена кода VK"); });
          return false;
        }
        return false;
      }
      if (provider === "yandex") {
        var ys = { provider: "yandex", mode: "oauth", access_token: at, refresh_token: hp.get("refresh_token") || null, user: { id: "", name: "Пользователь Яндекс" }, created_at: Date.now() };
        setSession(ys);
        fetch("https://login.yandex.ru/info?format=json", { headers: { Authorization: "OAuth " + at } }).then(function (r) { return r.json(); }).then(function (info) {
          var s = getSession(); if (s) { s.user = { id: info.id || "", name: info.display_name || info.real_name || info.login || "Пользователь Яндекс", email: info.default_email || "" }; setSession(s); } }).catch(function () {});
        history.replaceState(null, "", location.pathname);
        var gateY = document.getElementById("authGate"); if (gateY) gateY.style.display = "none";
        if (typeof switchScreen === "function") switchScreen(0);
        if (typeof showToast === "function") showToast("Вход через Яндекс выполнен");
        return true;
      }
      // Supabase session (google / apple / any supabase provider)
      var expIn = Number(hp.get("expires_in") || sp.get("expires_in") || 0) || 0;
      var sess = { provider: provider || "oauth", mode: "oauth", access_token: at, refresh_token: hp.get("refresh_token") || sp.get("refresh_token") || null, expires_at: Date.now() + (expIn ? expIn * 1000 : 3600 * 1000), user: { id: "", name: "Пользователь" }, created_at: Date.now() };
      setSession(sess);
      history.replaceState(null, "", location.pathname);
      var c = cloud();
      if (c.url) {
        fetch(c.url + "/auth/v1/user", { headers: { apikey: c.key, Authorization: "Bearer " + at } }).then(function (r) { return r.json(); }).then(function (u) {
          var s = getSession(); if (!s) return;
          if (u && (u.email || u.user_metadata)) {
            s.user = { id: u.id || "", name: (u.user_metadata && (u.user_metadata.full_name || u.user_metadata.name)) || u.email || "Пользователь", email: u.email || "" };
            setSession(s);
          }
        }).catch(function () {});
      }
      var gateS = document.getElementById("authGate"); if (gateS) gateS.style.display = "none";
      if (typeof switchScreen === "function") switchScreen(0);
      if (typeof showToast === "function") showToast("Вход выполнен");
      return true;
    } catch (e) { return false; }
  }

  var _authMo = new MutationObserver(replaceLegacyAuthScreen);
  _authMo.observe(document.body, { childList: true, subtree: true });
  setTimeout(replaceLegacyAuthScreen, 250);
  setTimeout(handleOAuthReturn, 300);
  setTimeout(async function () {
    try {
      if (window.hdHasRealSession && window.hdHasRealSession()) {
        var ok = true;
        if (window.hdEnsureFreshSession) ok = await window.hdEnsureFreshSession();
        if (!ok) setSession(null);
      }
    } catch (e) {}
    applySessionUI();
    if (window.hdHasRealSession && window.hdHasRealSession() && typeof window.hdSyncWalletFromServer === "function") {
      setTimeout(function () { window.hdSyncWalletFromServer(); }, 200);
    }
  }, 420);
  window.applySessionUI = applySessionUI;
})();
