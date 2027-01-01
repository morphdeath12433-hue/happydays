/* HappyDays: вход через VK ID (OneTap SDK 2.6.14, приложение 55010844).
   SDK грузится локально и только когда экран входа реально виден.
   После VK-авторизации Edge-функция hd-vk-auth проверяет токен и выдаёт сессию Supabase. */
(function () {
  "use strict";
  var VK_APP_ID = 55010844;
  var VK_REDIRECT_URL = "https://app.myhappydays.pro";
  var SDK_VERSION = "2.6.14";
  var scriptBase = "";
  try {
    var cur = document.currentScript;
    var src = cur && cur.src ? String(cur.src) : "";
    scriptBase = src.replace(/mods\/vk_auth\.js(?:[?#].*)?$/i, "");
  } catch (e) {}
  if (!scriptBase) {
    try {
      var scripts = document.getElementsByTagName("script");
      for (var i = 0; i < scripts.length; i++) {
        var s = scripts[i].src || "";
        if (/\/mods\/vk_auth\.js(?:[?#]|$)/i.test(s)) {
          scriptBase = s.replace(/mods\/vk_auth\.js(?:[?#].*)?$/i, "");
          break;
        }
      }
    } catch (e2) {}
  }
  if (!scriptBase) scriptBase = "/";

  var SDK_URL = scriptBase + "vendor/vkid-sdk.js?v=" + SDK_VERSION;
  var sdkPromise = null;
  var sdkConfigured = false;
  var loginBusy = false;

  function toast(message) {
    if (typeof window.showToast === "function") {
      try { window.showToast(message); } catch (e) {}
    }
  }

  function errText(err) {
    if (!err) return "";
    if (typeof err === "string") return err;
    return String(err.error_description || err.error || err.message || err.text || err.code || "");
  }

  function logWarn() {
    try { console.warn.apply(console, arguments); } catch (e) {}
  }

  function ensureCss() {
    if (document.getElementById("hdVkWidgetCss")) return;
    var st = document.createElement("style");
    st.id = "hdVkWidgetCss";
    st.textContent =
      ".hd-vk-widget{width:100%;max-width:100%;min-height:46px;display:flex;flex-direction:column;align-items:center;justify-content:center;box-sizing:border-box;}" +
      ".hd-vk-widget>div{max-width:100%;}" +
      ".hd-vk-widget iframe{max-width:100%!important;display:block;border:0;}" +
      ".hd-vk-widget .hd-vk-fallback{display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;height:46px!important;border-radius:12px!important;font-size:14px!important;font-weight:700!important;cursor:pointer!important;border:1px solid transparent!important;box-sizing:border-box!important;padding:0 18px!important;background:#0077FF!important;color:#fff!important;}" +
      ".hd-vk-widget .hd-vk-native-btn{display:flex!important;align-items:center!important;justify-content:flex-start!important;width:100%!important;height:46px!important;border-radius:12px!important;font-size:14px!important;font-weight:700!important;cursor:pointer!important;border:1px solid transparent!important;box-sizing:border-box!important;padding:0 18px!important;background:#0077FF!important;color:#fff!important;font-family:inherit!important;}" +
      ".hd-vk-widget .hd-vk-native-frame{display:block!important;width:100%!important;height:46px!important;border:0!important;border-radius:12px!important;background:transparent!important;}" +
      ".hd-vk-widget .hd-vk-native-ico{width:22px;height:22px;flex:0 0 22px;display:flex;align-items:center;justify-content:flex-start;margin-right:12px;}" +
      ".hd-vk-widget .hd-vk-native-ico svg{width:22px;height:22px;fill:#fff;display:block;}" +
      ".hd-vk-widget .hd-vk-note{font-size:11px;line-height:1.3;color:#6b7280;text-align:center;padding:6px 4px 0;}";
    document.head.appendChild(st);
  }

  function hasNativeVK() {
    return !!(window.AndroidAuth && typeof window.AndroidAuth.signInWithVK === "function");
  }

  function VK_LOGO_SVG() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.79 7.3H4.05c.13 6.24 3.25 9.99 8.72 9.99h.31v-3.57c2.01.2 3.53 1.67 4.14 3.57h2.84c-.78-2.84-2.83-4.41-4.11-5.01 1.28-.74 3.08-2.54 3.51-4.98h-2.58c-.56 1.98-2.22 3.78-3.8 3.95V7.3H10.5v6.92c-1.6-.4-3.62-2.34-3.71-6.92Z"/></svg>';
  }

  function mountNativeVK(container) {
    if (!container) return;
    ensureCss();
    try { container.dataset.oauthReplaced = "1"; } catch (e) {}
    container.classList.add("hd-vk-widget");
    container.setAttribute("data-vk-mounted", "native");
    container.innerHTML = "";
    var frame = document.createElement("iframe");
    frame.className = "hd-vk-native-frame";
    frame.title = "Войти через VK ID";
    frame.setAttribute("allow", "clipboard-write");
    frame.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    frame.src = "https://app.myhappydays.pro/vk-login.html?embed=1&parentOrigin=" + encodeURIComponent(location.origin) + "&v=20270101z0230";
    container.appendChild(frame);
  }

  function startNativeVK() {
    if (loginBusy) return;
    if (!hasNativeVK()) {
      toast("Обновите приложение, чтобы войти через VK ID");
      return;
    }
    loginBusy = true;
    try {
      window.AndroidAuth.signInWithVK();
    } catch (e) {
      loginBusy = false;
      logWarn("VK native login call error", errText(e));
      toast("Не удалось открыть VK ID. Попробуйте ещё раз.");
    }
  }

  function isGateVisible() {
    var gate = document.getElementById("authGate");
    if (!gate) return true;
    try {
      if (gate.style.display === "none") return false;
      var cs = window.getComputedStyle ? window.getComputedStyle(gate) : null;
      return !cs || cs.display !== "none";
    } catch (e) {
      return true;
    }
  }

  function loadSDK() {
    if (window.VKIDSDK) return Promise.resolve(window.VKIDSDK);
    if (sdkPromise) return sdkPromise;
    sdkPromise = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = SDK_URL;
      s.async = true;
      s.charset = "utf-8";
      s.onload = function () {
        if (window.VKIDSDK) resolve(window.VKIDSDK);
        else reject(new Error("VKIDSDK is not available"));
      };
      s.onerror = function () {
        sdkPromise = null;
        reject(new Error("VK ID SDK load failed"));
      };
      document.head.appendChild(s);
    });
    return sdkPromise;
  }

  function configureSDK(VKID) {
    if (sdkConfigured) return;
    VKID.Config.init({
      app: VK_APP_ID,
      redirectUrl: VK_REDIRECT_URL,
      responseMode: VKID.ConfigResponseMode.Callback,
      source: VKID.ConfigSource.LOWCODE,
      scope: ""
    });
    sdkConfigured = true;
  }

  function setFallback(container, note) {
    if (!container) return;
    container.setAttribute("data-vk-mounted", "fallback");
    container.innerHTML = "";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "hd-vk-fallback";
    btn.textContent = "Войти через VK ID";
    btn.addEventListener("click", function () {
      container.removeAttribute("data-vk-mounted");
      mountOneTap(container);
    });
    container.appendChild(btn);
    if (note) {
      var n = document.createElement("div");
      n.className = "hd-vk-note";
      n.textContent = note;
      container.appendChild(n);
    }
  }

  function mountOneTap(container) {
    if (!container) return;
    try { container.dataset.oauthReplaced = "1"; } catch (e) {}
    if (hasNativeVK()) {
      mountNativeVK(container);
      return;
    }
    ensureCss();
    container.classList.add("hd-vk-widget");
    if (container.getAttribute("data-vk-mounted") === "1" || container.getAttribute("data-vk-mounted") === "loading") return;
    if (!isGateVisible()) return;
    container.setAttribute("data-vk-mounted", "loading");
    container.innerHTML = "";
    loadSDK().then(function (VKID) {
      configureSDK(VKID);
      if (container.getAttribute("data-vk-mounted") !== "loading") return;
      var oneTap = new VKID.OneTap();
      oneTap
        .render({
          container: container,
          fastAuthEnabled: false,
          showAlternativeLogin: true,
          styles: { height: 46, borderRadius: 12 }
        })
        .on(VKID.WidgetEvents.ERROR, function (err) {
          var code = err && typeof err.code === "number" ? err.code : -1;
          logWarn("VK ID widget error", code, err && (err.text || ""));
          if (code === 0 || code === 1) {
            setFallback(container, "");
          } else if (code === 2) {
            toast("Не удалось войти через VK ID. Попробуйте ещё раз.");
          }
        })
        .on(VKID.OneTapInternalEvents.LOGIN_SUCCESS, function (payload) {
          if (!payload || !payload.code) {
            toast("VK ID не вернул код входа");
            return;
          }
          exchangeAndLogin(payload.code, payload.device_id || "");
        });
      container.setAttribute("data-vk-mounted", "1");
    }).catch(function (err) {
      logWarn("VK ID SDK load error", err && err.message || err);
      setFallback(container, "");
    });
  }

  function exchangeAndLogin(code, deviceId) {
    if (loginBusy) return;
    loginBusy = true;
    var VKID = window.VKIDSDK;
    if (!VKID) {
      loginBusy = false;
      toast("VK ID недоступен. Попробуйте ещё раз.");
      return;
    }
    toast("Вход через VK ID...");
    try {
      VKID.Auth.exchangeCode(code, deviceId)
        .then(function (data) {
          var token = data && (data.access_token || (data.data && data.data.access_token)) || "";
          if (!token) throw new Error(errText(data) || "empty_vk_token");
          return loginWithVKToken(token);
        })
        .then(function () {
          loginBusy = false;
        })
        .catch(function (err) {
          loginBusy = false;
          logWarn("VK ID login error", errText(err));
          toast("Не удалось войти через VK ID. Попробуйте ещё раз.");
        });
    } catch (e) {
      loginBusy = false;
      logWarn("VK ID exchange error", errText(e));
      toast("Не удалось войти через VK ID. Попробуйте ещё раз.");
    }
  }

  function loginWithVKToken(vkToken) {
    var cloud = window.HD_CLOUD || {};
    var url = String(cloud.url || "https://ocuxkbaiqtejdoxuydop.supabase.co").replace(/\/+$/, "");
    var key = cloud.key || "sb_publishable_VR_4IZNa83NDoheAH5XGig_YrnikNYx";
    var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { try { controller.abort(); } catch (e) {} }, 45000) : null;
    return fetch(url + "/functions/v1/hd-vk-auth", {
      method: "POST",
      headers: {
        "apikey": key,
        "Authorization": "Bearer " + key,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ access_token: vkToken }),
      signal: controller ? controller.signal : undefined
    }).then(function (res) {
      if (timer) clearTimeout(timer);
      return res.json().catch(function () { return null; }).then(function (data) {
        if (!res.ok || !data || !data.ok || !data.access_token) {
          throw new Error(String((data && (data.error || data.detail)) || ("HTTP " + res.status)));
        }
        applyVKSession(data);
      });
    }, function (err) {
      if (timer) clearTimeout(timer);
      throw err;
    });
  }

  function applyVKSession(data) {
    var u = data && data.user || {};
    var expSec = Number(data && data.expires_at);
    var expMs = expSec ? (expSec > 1e12 ? expSec : expSec * 1000) : Date.now() + 1000 * (Number(data && data.expires_in) || 3600);
    var session = {
      provider: "vk",
      mode: "oauth",
      access_token: data.access_token,
      refresh_token: data.refresh_token || null,
      expires_at: expMs,
      user: {
        id: String(u.id || ""),
        name: String(u.name || "Пользователь VK"),
        email: String(u.email || ""),
        avatar_url: String(u.avatar_url || ""),
        vk_id: String(u.vk_id || "")
      },
      created_at: Date.now()
    };
    localStorage.setItem("hd_session_v1", JSON.stringify(session));
    try {
      var vkUid = String(u.id || "");
      var vkAvatar = String(u.avatar_url || "");
      if (vkUid && vkAvatar) {
        var vkName = String(u.name || "").trim();
        ["hd_profile_v1", "hdtest_profile_v1"].forEach(function (pk) {
          try {
            var pr = JSON.parse(localStorage.getItem(pk) || "null");
            if (pr && typeof pr === "object") {
              if (vkName) pr.name = vkName;
              pr._uid = vkUid;
              pr._syncPending = false;
              localStorage.setItem(pk, JSON.stringify(pr));
            }
          } catch (ePr) {}
        });
      }
      if (vkUid && /^https?:\/\//i.test(vkAvatar)) {
        localStorage.setItem("hd_avatar_v1_" + vkUid, vkAvatar);
        localStorage.setItem("hd_avatar_v1_local", vkAvatar);
        document.dispatchEvent(new CustomEvent("hd-avatar-changed"));
      }
    } catch (eAv) {}
    try { if (typeof window.applySessionUI === "function") window.applySessionUI(); } catch (e) {}
    try { if (typeof window.switchScreen === "function") window.switchScreen(0); } catch (e) {}
    try { document.dispatchEvent(new CustomEvent("hd-auth-changed")); } catch (e) {}
    try { if (typeof window.hdRefreshProfileUI === "function") window.hdRefreshProfileUI(); } catch (e) {}
    toast("Вход выполнен");
    try {
      if (typeof window.hdSyncWalletFromServer === "function") {
        setTimeout(function () {
          try { window.hdSyncWalletFromServer(); } catch (e) {}
        }, 200);
      }
    } catch (e) {}
  }

  function enhanceAuthContainer(containerEl) {
    if (!containerEl || !containerEl.querySelector) return;
    if (containerEl.querySelector(".hd-vk-widget")) return;
    var vkBtn = containerEl.querySelector(".oauth-vk");
    if (!vkBtn || !vkBtn.parentNode) return;
    var mount = document.createElement("div");
    mount.className = "hd-vk-widget";
    mount.setAttribute("data-hd-vk-widget", "1");
    try { mount.dataset.oauthReplaced = "1"; } catch (e) {}
    vkBtn.parentNode.replaceChild(mount, vkBtn);
    mountOneTap(mount);
  }

  function mountAllWidgets() {
    if (!isGateVisible()) return;
    var mounts = document.querySelectorAll("[data-hd-vk-widget]");
    for (var i = 0; i < mounts.length; i++) {
      var st = mounts[i].getAttribute("data-vk-mounted");
      if (!st) mountOneTap(mounts[i]);
    }
  }

  function startVK() {
    if (hasNativeVK()) {
      startNativeVK();
      return;
    }
    var mount = document.querySelector("[data-hd-vk-widget]");
    if (mount) {
      if (mount.getAttribute("data-vk-mounted") !== "1") {
        mount.removeAttribute("data-vk-mounted");
        mountOneTap(mount);
      }
      return;
    }
    var gate = document.getElementById("authGate");
    if (gate) {
      var legacy = gate.querySelector(".oauth-vk") || gate.querySelector("#btnVk");
      if (legacy && legacy.parentNode) {
        if (!legacy.parentNode.dataset.oauthReplaced) {
          legacy.parentNode.dataset.oauthReplaced = "1";
          window.renderOfficialAuthButtons(legacy.parentNode);
        } else {
          enhanceAuthContainer(legacy.parentNode);
        }
        return;
      }
    }
    toast("Обновите страницу, чтобы войти через VK ID");
  }

  var embedBusy = false;
  window.addEventListener("message", function (ev) {
    try {
      if (!ev || ev.origin !== "https://app.myhappydays.pro") return;
      var d = ev.data || {};
      if (!d || d.type !== "hd-vk-token" || !d.access_token) return;
      if (embedBusy) return;
      embedBusy = true;
      loginWithVKToken(String(d.access_token)).then(function () {
        embedBusy = false;
        loginBusy = false;
      }).catch(function (err) {
        embedBusy = false;
        loginBusy = false;
        logWarn("VK embed login error", errText(err));
        toast("Не удалось войти через VK ID. Попробуйте ещё раз.");
      });
    } catch (e) {}
  });

  window.__hdNativeVkSession = function (data) {
    loginBusy = false;
    try {
      if (!data || !data.access_token) {
        toast("Не удалось войти через VK ID. Попробуйте ещё раз.");
        return;
      }
      applyVKSession(data);
    } catch (e) {
      logWarn("VK native session apply error", errText(e));
      toast("Не удалось войти через VK ID. Попробуйте ещё раз.");
    }
  };
  window.__hdNativeVkError = function (message) {
    loginBusy = false;
    var msg = String(message || "");
    if (msg === "cancelled") return;
    logWarn("VK native login error", msg);
    toast("Не удалось войти через VK ID. Попробуйте ещё раз.");
  };

  function hook() {
    if (window.__hdVkHooked) return;
    window.__hdVkHooked = true;
    try {
      window.OAUTH_CONFIG = window.OAUTH_CONFIG || {};
      window.OAUTH_CONFIG.vkClientId = String(VK_APP_ID);
    } catch (e) {}

    var origRender = window.renderOfficialAuthButtons;
    window.renderOfficialAuthButtons = function (containerEl) {
      if (typeof origRender === "function") {
        try { origRender.call(this, containerEl); } catch (e) { logWarn("renderOfficialAuthButtons error", e); }
      }
      enhanceAuthContainer(containerEl);
    };

    var origStart = window.startOfficialOAuth;
    window.startOfficialOAuth = function (provider) {
      if (String(provider || "").toLowerCase() === "vk") {
        startVK();
        return;
      }
      if (typeof origStart === "function") return origStart.apply(this, arguments);
    };

    var gate = document.getElementById("authGate");
    if (gate && typeof MutationObserver !== "undefined") {
      try {
        new MutationObserver(function () { mountAllWidgets(); }).observe(gate, { attributes: true, attributeFilter: ["style", "class"] });
      } catch (e) {}
    }
    if (gate) {
      var existing = gate.querySelector(".oauth-vk");
      if (existing && existing.parentNode) {
        enhanceAuthContainer(existing.parentNode);
      } else {
        var legacy = gate.querySelector("#btnVk");
        if (legacy && legacy.parentNode && !legacy.parentNode.dataset.oauthReplaced) {
          legacy.parentNode.dataset.oauthReplaced = "1";
          try { window.renderOfficialAuthButtons(legacy.parentNode); } catch (e) {}
        }
      }
    }
    mountAllWidgets();
  }

  hook();
})();
