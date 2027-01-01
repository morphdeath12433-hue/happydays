/* HappyDays: встроенный чат поддержки (Supabase + Telegram Topics). */
(function () {
  "use strict";
  if (window.__hdSupportChatLoaded) return;
  window.__hdSupportChatLoaded = true;

  var CATS = [
    { id: "question", title: "Вопрос", hint: "Как работает приложение" },
    { id: "bug", title: "Ошибка", hint: "Что-то не работает" },
    { id: "payment", title: "Оплата Искр", hint: "Помощь с оплатой" },
    { id: "idea", title: "Идея", hint: "Пожелание или улучшение" }
  ];
  var state = { category: "question", threadId: null, rows: [], attachments: [], busy: false, poll: null, threads: [] };

  function cloud() {
    return window.HD_CLOUD || { url: "https://ocuxkbaiqtejdoxuydop.supabase.co", key: "sb_publishable_VR_4IZNa83NDoheAH5XGig_YrnikNYx", headers: function () { return { apikey: this.key, "Content-Type": "application/json" }; } };
  }
  function headers() {
    try { return cloud().headers(); } catch (e) { return {}; }
  }
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }
  function toast(msg) {
    try { if (typeof window.showToast === "function") { window.showToast(msg); return; } } catch (e) {}
    console.log(msg);
  }
  function session() {
    try { return JSON.parse(localStorage.getItem("hd_session_v1") || "null"); } catch (e) { return null; }
  }
  function context() {
    var ua = navigator.userAgent || "";
    var device = "Браузер";
    var m = ua.match(/Android[^;]*;\s*([^;)]+?)(?:\s+Build|\))/i);
    if (m) device = m[1].trim();
    else if (/iPhone/i.test(ua)) device = "iPhone";
    else if (/iPad/i.test(ua)) device = "iPad";
    else if (/Windows/i.test(ua)) device = "ПК Windows";
    else if (/Macintosh/i.test(ua)) device = "Mac";
    var os = /Android\s([\d.]+)/i.exec(ua);
    os = os ? "Android " + os[1] : /iPhone OS ([\d_]+)/i.test(ua) ? "iOS " + RegExp.$1.replace(/_/g, ".") : /Windows NT/i.test(ua) ? "Windows" : /Mac OS X/i.test(ua) ? "macOS" : "Web";
    var s = session();
    var u = (s && (s.user || s)) || {};
    var prof = (function () { try { return window.hdGetLocalProfile ? window.hdGetLocalProfile() : {}; } catch (e) { return {}; } })();
    var w = window.hdWallet || {};
    var ver = "—";
    try {
      if (window.AndroidUpdater && typeof window.AndroidUpdater.getVersion === "function") ver = String(window.AndroidUpdater.getVersion() || "—");
      else if (window.HD_APP_VERSION) ver = String(window.HD_APP_VERSION);
    } catch (e) {}
    var vip = 0;
    try { vip = Number(typeof window.hdVipLevel === "function" ? window.hdVipLevel() : (w.vip_level || 0)) || 0; } catch (e) {}
    return {
      user_name: String(u.name || u.full_name || prof.name || "").trim(),
      user_email: String(u.email || s && s.email || "").trim(),
      device: device, os: os, app_version: ver, vip: vip,
      platform: /Android|iPhone|iPad/i.test(ua) ? "mobile" : "desktop",
      locale: navigator.language || "ru-RU",
      page: String(location.pathname + location.search).slice(0, 160)
    };
  }
  function rpc(name, payload) {
    return fetch(cloud().url + "/rest/v1/rpc/" + name, { method: "POST", headers: headers(), body: JSON.stringify(payload || {}) })
      .then(function (r) { return r.json().catch(function () { return null; }); });
  }
  function rest(path) {
    return fetch(cloud().url + "/rest/v1/" + path, { headers: headers() }).then(function (r) { return r.json().catch(function () { return null; }); });
  }
  function fmtTime(v) {
    try { return new Date(v).toLocaleString("ru-RU", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; }
  }

  function injectCss() {
    if (document.getElementById("hdSupportCss")) return;
    var st = document.createElement("style");
    st.id = "hdSupportCss";
    st.textContent = [
      "#hdSupportModal{position:fixed;inset:0;z-index:21000;display:none;align-items:flex-end;justify-content:center;background:rgba(2,6,23,.62);backdrop-filter:blur(6px);padding:0;font-family:Inter,-apple-system,Segoe UI,Roboto,sans-serif}",
      "#hdSupportModal.on{display:flex}",
      ".hd-sup-card{width:100%;max-width:520px;height:min(88vh,720px);background:#fff;color:#111827;border-radius:22px 22px 0 0;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 -12px 50px rgba(0,0,0,.28);border:1px solid #e5e7eb}",
      "body.hd-dark .hd-sup-card{background:#111827;color:#f1f5f9;border-color:#1f2937}",
      ".hd-sup-head{display:flex;align-items:center;gap:10px;padding:16px 16px 12px;border-bottom:1px solid rgba(148,163,184,.18)}",
      ".hd-sup-title{font-size:16px;font-weight:800;letter-spacing:-.02em;flex:1}",
      ".hd-sup-x{width:36px;height:36px;border-radius:50%;border:1px solid #e5e7eb;background:#f8fafc;color:#334155;font-size:20px;line-height:1;cursor:pointer}",
      "body.hd-dark .hd-sup-x{background:#1f2937;color:#e2e8f0;border-color:#334155}",
      ".hd-sup-cats{display:flex;gap:8px;padding:10px 14px;overflow-x:auto;border-bottom:1px solid rgba(148,163,184,.14);scrollbar-width:none}",
      ".hd-sup-cats::-webkit-scrollbar{display:none}",
      ".hd-sup-cat{flex:0 0 auto;border:1px solid #e5e7eb;background:#f8fafc;color:#475569;border-radius:999px;padding:8px 12px;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap}",
      ".hd-sup-cat.on{background:#6366f1;border-color:#6366f1;color:#fff}",
      "body.hd-dark .hd-sup-cat{background:#1f2937;border-color:#334155;color:#cbd5e1}",
      "body.hd-dark .hd-sup-cat.on{background:#6366f1;border-color:#6366f1;color:#fff}",
      ".hd-sup-body{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;background:#f8fafc}",
      "body.hd-dark .hd-sup-body{background:#0b1220}",
      ".hd-sup-empty{font-size:12px;color:#64748b;line-height:1.45;padding:12px;border-radius:14px;background:#eef2ff;color:#475569}",
      "body.hd-dark .hd-sup-empty{background:#172033;color:#cbd5e1}",
      ".hd-sup-msg{max-width:86%;padding:10px 12px;border-radius:16px;font-size:13px;line-height:1.42;white-space:pre-wrap;word-break:break-word}",
      ".hd-sup-msg.user{align-self:flex-end;background:#6366f1;color:#fff;border-bottom-right-radius:5px}",
      ".hd-sup-msg.support{align-self:flex-start;background:#fff;color:#111827;border:1px solid #e5e7eb;border-bottom-left-radius:5px}",
      "body.hd-dark .hd-sup-msg.support{background:#1f2937;color:#f1f5f9;border-color:#334155}",
      ".hd-sup-time{font-size:10px;opacity:.65;margin-top:4px;display:block}",
      ".hd-sup-att{display:block;max-width:190px;max-height:140px;border-radius:10px;margin-top:6px;object-fit:cover;cursor:pointer}",
      ".hd-sup-foot{padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));border-top:1px solid rgba(148,163,184,.18);background:#fff}",
      "body.hd-dark .hd-sup-foot{background:#111827}",
      ".hd-sup-row{display:flex;gap:8px;align-items:flex-end}",
      ".hd-sup-input{flex:1;min-height:42px;max-height:120px;resize:none;border:1px solid #d1d5db;border-radius:14px;padding:10px 12px;font-size:13px;line-height:1.35;background:#f8fafc;color:#111827;outline:none;font-family:inherit}",
      "body.hd-dark .hd-sup-input{background:#0b1220;border-color:#334155;color:#f1f5f9}",
      ".hd-sup-send{width:42px;height:42px;border-radius:50%;border:none;background:#6366f1;color:#fff;font-size:18px;cursor:pointer;flex:0 0 auto}",
      ".hd-sup-send:disabled{opacity:.45}",
      ".hd-sup-tools{display:flex;gap:8px;align-items:center;margin-bottom:8px;flex-wrap:wrap}",
      ".hd-sup-attach{border:1px solid #d1d5db;background:#f8fafc;color:#475569;border-radius:999px;padding:7px 11px;font-size:11px;font-weight:700;cursor:pointer}",
      "body.hd-dark .hd-sup-attach{background:#1f2937;border-color:#334155;color:#cbd5e1}",
      ".hd-sup-chip{font-size:11px;background:#eef2ff;color:#4338ca;border-radius:999px;padding:6px 9px;display:inline-flex;align-items:center;gap:6px}",
      "body.hd-dark .hd-sup-chip{background:#1e1b4b;color:#c7d2fe}",
      ".hd-sup-note{font-size:10px;color:#94a3b8;margin-top:6px;line-height:1.35}",
      "#hdSupportEntry,#hdShopSupportBtn{margin:10px 0 0;width:100%;border:1px solid #e5e7eb;background:#f8fafc;color:#334155;border-radius:14px;padding:12px 14px;font-size:13px;font-weight:800;cursor:pointer;text-align:left}",
      "body.hd-dark #hdSupportEntry,body.hd-dark #hdShopSupportBtn{background:#1f2937;border-color:#334155;color:#f1f5f9}"
    ].join("");
    document.head.appendChild(st);
  }

  function ensureModal() {
    var m = document.getElementById("hdSupportModal");
    if (m) return m;
    injectCss();
    m = document.createElement("div");
    m.id = "hdSupportModal";
    m.innerHTML =
      '<div class="hd-sup-card" role="dialog" aria-modal="true" aria-label="Поддержка">' +
        '<div class="hd-sup-head"><div class="hd-sup-title">Поддержка HappyDays</div><button type="button" class="hd-sup-x" id="hdSupClose" aria-label="Закрыть">×</button></div>' +
        '<div class="hd-sup-cats" id="hdSupCats"></div>' +
        '<div class="hd-sup-body" id="hdSupBody"></div>' +
        '<div class="hd-sup-foot">' +
          '<div class="hd-sup-tools"><label class="hd-sup-attach">📎 Прикрепить скриншот<input type="file" id="hdSupFile" accept="image/*" multiple hidden></label><span id="hdSupFiles"></span></div>' +
          '<div class="hd-sup-row"><textarea id="hdSupText" class="hd-sup-input" rows="1" maxlength="2000" placeholder="Опишите вопрос..."></textarea><button type="button" class="hd-sup-send" id="hdSupSend" aria-label="Отправить">➤</button></div>' +
          '<div class="hd-sup-note">Ответ придёт сюда же. Обычно отвечаем в течение дня.</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(m);
    renderCats(m);
    m.addEventListener("click", function (e) { if (e.target === m) close(); });
    m.querySelector("#hdSupClose").onclick = close;
    m.querySelector("#hdSupSend").onclick = send;
    m.querySelector("#hdSupText").addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
    });
    m.querySelector("#hdSupFile").addEventListener("change", onFiles);
    return m;
  }
  function renderCats(m) {
    var host = m.querySelector("#hdSupCats");
    host.innerHTML = CATS.map(function (c) {
      return '<button type="button" class="hd-sup-cat' + (state.category === c.id ? " on" : "") + '" data-cat="' + c.id + '" title="' + esc(c.hint) + '">' + esc(c.title) + "</button>";
    }).join("");
    host.onclick = function (e) {
      var b = e.target.closest("[data-cat]");
      if (!b) return;
      state.category = b.getAttribute("data-cat");
      var match = (state.threads || []).filter(function (t) { return t.category === state.category; })[0];
      state.threadId = match ? match.id : null;
      state.rows = [];
      renderCats(m);
      loadMessages();
    };
  }
  function renderFiles() {
    var box = document.getElementById("hdSupFiles");
    if (!box) return;
    box.innerHTML = state.attachments.map(function (a, i) { return '<span class="hd-sup-chip">' + esc(a.name || "Фото") + ' <b data-rm="' + i + '" style="cursor:pointer">×</b></span>'; }).join("");
    box.onclick = function (e) { var k = e.target.getAttribute && e.target.getAttribute("data-rm"); if (k != null) { state.attachments.splice(Number(k), 1); renderFiles(); } };
  }
  function renderFeed() {
    var body = document.getElementById("hdSupBody");
    if (!body) return;
    if (state.busy && !state.rows.length) { body.innerHTML = '<div class="hd-sup-empty">Загружаем переписку…</div>'; return; }
    if (!state.rows.length) {
      body.innerHTML = '<div class="hd-sup-empty">Здравствуйте! Выберите тему и опишите, что случилось. Можно приложить скриншот — мы ответим в этом чате.</div>';
      return;
    }
    body.innerHTML = state.rows.map(function (m) {
      var mine = m.sender_role === "user";
      var att = "";
      if (Array.isArray(m.attachments)) {
        m.attachments.forEach(function (a) { if (a && a.url) att += '<a href="' + esc(a.url) + '" target="_blank" rel="noopener"><img class="hd-sup-att" src="' + esc(a.url) + '" alt="Вложение" loading="lazy"></a>'; });
      }
      return '<div class="hd-sup-msg ' + (mine ? "user" : "support") + '">' + esc(m.body || "") + att + '<span class="hd-sup-time">' + esc(mine ? "Вы" : "Поддержка") + " · " + esc(fmtTime(m.created_at)) + "</span></div>";
    }).join("");
    body.scrollTop = body.scrollHeight;
  }
  function open(opts) {
    var m = ensureModal();
    if (opts && opts.category) state.category = opts.category;
    state.threadId = (opts && opts.threadId) || null;
    state.rows = [];
    state.attachments = [];
    renderCats(m);
    renderFiles();
    m.classList.add("on");
    document.body.style.overflow = "hidden";
    loadThreads().then(function () {
      if (!state.threadId) {
        var match = (state.threads || []).filter(function (t) { return t.category === state.category; })[0];
        if (match) state.threadId = match.id;
      }
      loadMessages();
    });
    clearInterval(state.poll);
    state.poll = setInterval(function () { if (m.classList.contains("on") && !state.busy) loadMessages(true); }, 4000);
  }
  function close() {
    var m = document.getElementById("hdSupportModal");
    if (m) m.classList.remove("on");
    document.body.style.overflow = "";
    clearInterval(state.poll);
  }
  function loadThreads() {
    var s = session();
    if (!s || !s.access_token) return Promise.resolve();
    return rest("support_threads?select=id,category,subject,last_message_at&order=last_message_at.desc&limit=30").then(function (rows) {
      state.threads = Array.isArray(rows) ? rows : [];
    }).catch(function () {});
  }
  function loadMessages(silent) {
    var s = session();
    if (!s || !s.access_token) { if (!silent) renderFeed(); return Promise.resolve(); }
    var p;
    if (state.threadId) {
      p = rest("support_messages?thread_id=eq." + encodeURIComponent(state.threadId) + "&select=id,sender_role,body,attachments,created_at&order=created_at.asc&limit=200").then(function (rows) {
        if (Array.isArray(rows)) {
          state.rows = rows;
          var maxId = 0;
          rows.forEach(function (x) { if (x && x.sender_role === "support" && Number(x.id) > maxId) maxId = Number(x.id); });
          if (maxId) { try { localStorage.setItem("hd_support_last_seen", String(maxId)); } catch (e) {} }
        }
      });
    } else {
      p = Promise.resolve();
    }
    return p.catch(function () {}).then(function () { renderFeed(); });
  }
  function onFiles(e) {
    var files = Array.prototype.slice.call(e.target.files || []);
    e.target.value = "";
    files.slice(0, 4 - state.attachments.length).forEach(function (f) {
      if (!/^image\//i.test(f.type || "")) { toast("Можно прикрепить только изображение"); return; }
      if (f.size > 25 * 1024 * 1024) { toast("Файл слишком большой"); return; }
      compress(f).then(function (dataUrl) {
        if (typeof window.hdUploadDataUrl !== "function") { toast("Загрузка вложений недоступна"); return; }
        return window.hdUploadDataUrl(dataUrl, "support", "shot").then(function (url) {
          if (!url) { toast("Не удалось загрузить скриншот"); return; }
          state.attachments.push({ url: url, type: "image", name: f.name || "screenshot.webp" });
          renderFiles();
        });
      }).catch(function () { toast("Не удалось подготовить скриншот"); });
    });
  }
  function compress(file) {
    return new Promise(function (resolve, reject) {
      var fr = new FileReader();
      fr.onload = function () {
        var img = new Image();
        img.onload = function () {
          var max = 1600, k = Math.min(1, max / Math.max(img.width || 1, img.height || 1));
          var c = document.createElement("canvas");
          c.width = Math.max(1, Math.round((img.width || 1) * k));
          c.height = Math.max(1, Math.round((img.height || 1) * k));
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          try { resolve(c.toDataURL("image/webp", 0.8)); } catch (e) { resolve(fr.result); }
        };
        img.onerror = reject;
        img.src = fr.result;
      };
      fr.onerror = reject;
      fr.readAsDataURL(file);
    });
  }
  function send() {
    if (state.busy) return;
    var inp = document.getElementById("hdSupText");
    var body = String(inp && inp.value || "").trim();
    if (!body && !state.attachments.length) { toast("Впишите сообщение"); return; }
    var s = session();
    if (!s || !s.access_token) { toast("Войдите в аккаунт, чтобы написать в поддержку"); return; }
    state.busy = true;
    var btn = document.getElementById("hdSupSend");
    if (btn) btn.disabled = true;
    var payload = {
      p_thread_id: state.threadId || null,
      p_category: state.category,
      p_body: body,
      p_attachments: state.attachments.slice(),
      p_context: context(),
      p_subject: body.slice(0, 80)
    };
    rpc("hd_support_send", payload).then(function (res) {
      if (!res || res.ok !== true) {
        toast(res && res.error === "AUTH_REQUIRED" ? "Сессия истекла — войдите заново" : "Не удалось отправить сообщение");
        return;
      }
      state.threadId = res.thread_id || state.threadId;
      state.attachments = [];
      if (inp) inp.value = "";
      if (state.threadId && !(state.threads || []).some(function (t) { return t.id === state.threadId; })) {
        state.threads.unshift({ id: state.threadId, category: state.category, subject: body.slice(0, 80), last_message_at: new Date().toISOString() });
      }
      renderFiles();
      return loadMessages();
    }).catch(function () { toast("Нет соединения. Попробуйте ещё раз"); })
      .then(function () { state.busy = false; if (btn) btn.disabled = false; });
  }

  function injectProfileEntry() {
    var pm = document.getElementById("hdProfileModal");
    if (!pm || pm.style.display === "none") return;
    if (document.getElementById("hdSupportEntry")) return;
    var card = pm.querySelector(".hd-profile-card");
    if (!card) return;
    var b = document.createElement("button");
    b.type = "button";
    b.id = "hdSupportEntry";
    b.textContent = "💬 Поддержка и идеи";
    b.onclick = function () { open(); };
    var del = card.querySelector("#hdAvatarDeleteBtn");
    if (del && del.parentNode) del.parentNode.insertBefore(b, del.nextSibling);
    else card.appendChild(b);
  }
  function injectShopEntry() {
    var c = document.getElementById("hdModalContent");
    if (!c || !c.classList.contains("hd-shop-sheet")) return;
    if (document.getElementById("hdShopSupportBtn")) return;
    if (!/администратор|СБП|перевод/i.test(c.textContent || "")) return;
    var b = document.createElement("button");
    b.type = "button";
    b.id = "hdShopSupportBtn";
    b.textContent = "💬 Написать в поддержку по оплате";
    b.onclick = function () { open({ category: "payment" }); };
    c.appendChild(b);
  }
  function scan() { injectProfileEntry(); injectShopEntry(); }
  function watch() {
    scan();
    var mo = new MutationObserver(scan);
    mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "class"] });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch); else watch();
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      var rm = document.getElementById("hdReportModal");
      if (rm) { closeReportMenu(); return; }
      var m = document.getElementById("hdSupportModal");
      if (m && m.classList.contains("on")) close();
    }
  });

  function checkIncoming() {
    var s = session();
    if (!s || !s.access_token || document.hidden) return;
    rest("support_messages?select=id,body,thread_id&sender_role=eq.support&order=id.desc&limit=1").then(function (rows) {
      if (!Array.isArray(rows) || !rows.length || !rows[0]) return;
      var latest = rows[0];
      var id = Number(latest.id) || 0;
      if (!id) return;
      var prev = 0;
      try { prev = Number(localStorage.getItem("hd_support_last_seen") || 0) || 0; } catch (e) {}
      if (!prev) { try { localStorage.setItem("hd_support_last_seen", String(id)); } catch (e) {} return; }
      if (id <= prev) return;
      try { localStorage.setItem("hd_support_last_seen", String(id)); } catch (e) {}
      var m = document.getElementById("hdSupportModal");
      if (m && m.classList.contains("on")) { if (latest.thread_id === state.threadId) loadMessages(); return; }
      toast("💬 Ответ поддержки: " + String(latest.body || "новое сообщение").replace(/\s+/g, " ").slice(0, 80));
    }).catch(function () {});
  }
  setTimeout(checkIncoming, 2500);
  setInterval(checkIncoming, 15000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) checkIncoming(); });

  window.hdOpenSupport = open;
  window.hdCloseSupport = close;
  var REPORT_REASONS = [
    { id: "drugs", label: "Пропаганда наркотиков" },
    { id: "extremism", label: "Экстремизм и терроризм" },
    { id: "violence", label: "Призывы к насилию и угрозы" },
    { id: "abuse", label: "Оскорбления, травля, разжигание ненависти" },
    { id: "minor", label: "Угроза безопасности ребёнку" },
    { id: "sexual", label: "Порнография и сексуальный контент" },
    { id: "fraud", label: "Мошенничество, спам, реклама" },
    { id: "weapons", label: "Оружие и взрывчатые вещества" },
    { id: "selfharm", label: "Самоповреждение и суицид" },
    { id: "privacy", label: "Персональные данные и доксинг" },
    { id: "other", label: "Другое" }
  ];
  function injectReportCss() {
    if (document.getElementById("hdReportCss")) return;
    var st = document.createElement("style");
    st.id = "hdReportCss";
    st.textContent = [
      "#hdReportModal{position:fixed;inset:0;z-index:22500;display:flex;align-items:flex-end;justify-content:center;background:rgba(2,6,23,.62);backdrop-filter:blur(6px);font-family:Inter,-apple-system,Segoe UI,Roboto,sans-serif}",
      ".hd-rep-card{width:100%;max-width:520px;max-height:88vh;overflow:auto;background:#fff;color:#111827;border-radius:22px 22px 0 0;padding:6px 14px 18px;box-shadow:0 -12px 50px rgba(0,0,0,.28);border:1px solid #e5e7eb}",
      "body.hd-dark .hd-rep-card{background:#111827;color:#f1f5f9;border-color:#1f2937}",
      ".hd-rep-handle{width:42px;height:4px;border-radius:999px;background:rgba(148,163,184,.45);margin:6px auto 14px}",
      ".hd-rep-title{font-size:16px;font-weight:800;letter-spacing:-.02em;margin:0 4px 4px}",
      ".hd-rep-sub{font-size:12px;line-height:1.4;opacity:.65;margin:0 4px 12px}",
      ".hd-rep-item{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;text-align:left;padding:13px 12px;border:1px solid #e5e7eb;background:#f8fafc;color:inherit;border-radius:14px;margin:0 0 8px;font-size:14px;font-weight:600;cursor:pointer;font-family:inherit}",
      "body.hd-dark .hd-rep-item{background:#1f2937;border-color:#334155}",
      ".hd-rep-item:active{transform:scale(.99)}",
      ".hd-rep-cancel{width:100%;min-height:46px;border-radius:999px;border:1px solid rgba(148,163,184,.35);background:transparent;color:inherit;font-weight:700;font-size:14px;cursor:pointer;margin-top:4px;font-family:inherit}"
    ].join("");
    document.head.appendChild(st);
  }
  function closeReportMenu() {
    var m = document.getElementById("hdReportModal");
    if (m && m.parentNode) m.parentNode.removeChild(m);
  }
  function sendReportRpc(ctx, mediaId, reason) {
    return rpc("hd_support_report_media", {
      p_media_id: String(mediaId),
      p_reason: "Жалоба на медиа из альбома: " + reason.label,
      p_context: ctx
    }).then(function (res) {
      if (res && res.ok) toast("Жалоба отправлена. Спасибо!");
      else toast(res && res.error === "NOT_FOUND" ? "Фото уже удалено из альбома" : "Не удалось отправить жалобу");
    }).catch(function () { toast("Нет соединения. Попробуйте ещё раз"); });
  }
  function submitReport(mediaId, kind, author, reason, extra) {
    closeReportMenu();
    try {
      var ctx = context();
      ctx.page = "album";
      ctx.reported_author = String(author || "").slice(0, 80);
      ctx.report_category = reason.id;
      ctx.report_category_title = reason.label;
      var act = typeof window.hdGetActiveEvent === "function" ? window.hdGetActiveEvent() : null;
      var slug = String(extra && extra.eventSlug || (act && act.slug) || "");
      var inv = String(extra && extra.eventId || (act && act.id) || "");
      var mediaUrl = String(extra && extra.dataUrl || "");
      if (inv) ctx.invitation_id = inv.slice(0, 64);
      if (extra && extra.name) ctx.media_name = String(extra.name).slice(0, 80);
      if (extra && extra.type) ctx.media_type = extra.type === "video" ? "video" : "image";
      var thumb = String(extra && extra.thumb || "");
      if (/^https?:\/\//i.test(thumb)) ctx.media_thumb = thumb.slice(0, 1500);
      var finish = function (url) {
        if (url) ctx.media_url = String(url).slice(0, 1500);
        sendReportRpc(ctx, mediaId, reason);
      };
      if (/^https?:\/\//i.test(mediaUrl)) { finish(mediaUrl); return; }
      if (/^data:/i.test(mediaUrl) && typeof window.hdUploadDataUrl === "function" && slug && inv) {
        try {
          toast("Загружаем медиа в облако…");
          window.hdUploadDataUrl(mediaUrl, "album", (extra && extra.name) || (extra && extra.type === "video" ? "video.mp4" : "photo.jpg"), { albumSlug: slug, albumInvitationId: inv })
            .then(function (url) { finish(url || ""); })
            .catch(function () { finish(""); });
          return;
        } catch (eUpload) {}
      }
      finish("");
    } catch (e) {
      toast("Не удалось отправить жалобу");
    }
  }
  function openReportMenu(mediaId, kind, author, extra) {
    try {
      if (!mediaId) return;
      closeReportMenu();
      injectReportCss();
      var m = document.createElement("div");
      m.id = "hdReportModal";
      m.setAttribute("role", "dialog");
      m.setAttribute("aria-modal", "true");
      m.setAttribute("aria-label", "Причина жалобы");
      var card = document.createElement("div");
      card.className = "hd-rep-card";
      card.innerHTML = '<div class="hd-rep-handle"></div><div class="hd-rep-title">Пожаловаться на медиа</div><div class="hd-rep-sub">Выберите причину — жалоба уйдёт модераторам HappyDays.</div>';
      REPORT_REASONS.forEach(function (r) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "hd-rep-item";
        b.setAttribute("data-reason", r.id);
        b.innerHTML = '<span>' + esc(r.label) + '</span><span aria-hidden="true" style="opacity:.45;font-size:18px;line-height:1;">›</span>';
        b.onclick = function (ev) { ev.stopPropagation(); submitReport(mediaId, kind, author, r, extra); };
        card.appendChild(b);
      });
      var cancel = document.createElement("button");
      cancel.type = "button";
      cancel.className = "hd-rep-cancel";
      cancel.textContent = "Отмена";
      cancel.onclick = function (ev) { ev.stopPropagation(); closeReportMenu(); };
      card.appendChild(cancel);
      m.appendChild(card);
      m.onclick = function (ev) { if (ev.target === m) closeReportMenu(); };
      document.body.appendChild(m);
    } catch (e) {
      toast("Не удалось открыть меню жалобы");
    }
  }
  window.hdReportContent = function (mediaId, kind, author, extra) {
    openReportMenu(mediaId, kind, author, extra);
  };
  window.hdBlockAuthor = function (author) {
    toast("Чтобы заблокировать автора, нажмите «Пожаловаться» на конкретном фото");
  };
})();
