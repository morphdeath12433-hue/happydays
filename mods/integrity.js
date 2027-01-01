(function(){
"use strict";
if(window.__hdIntegrityLoaded)return;
window.__hdIntegrityLoaded=!0;

/*
 * HappyDays: клиентская часть защиты (Этап А).
 * - В нативном приложении получает от плагина (Android: window.AndroidIntegrity, iOS: iOSIntegrity)
 *   SHA-256 отпечаток сертификата подписи, хеш assets/public и токен Play Integrity / App Attest,
 *   смешивает с одноразовым nonce от edge-функции hd-attest и отправляет вердикт на сервер.
 * - Мягкая деградация: при ответе сервера INTEGRITY_BLOCKED / INTEGRITY_REQUIRED показывает
 *   нейтральное окно с предложением скачать официальную версию из магазина.
 * - При ответе AD_SSV_REQUIRED запускает SSV-показ рекламы (AdService.runSsv) и повторяет публикацию.
 */
var EDGE_URL = "https://ocuxkbaiqtejdoxuydop.supabase.co/functions/v1/hd-attest";
var API_KEY = "sb_publishable_VR_4IZNa83NDoheAH5XGig_YrnikNYx";
var STORE_KEY = "hd_integrity_last_v1";
var CACHE_MS = 6 * 3600 * 1000;

function esc(s){
  return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
  });
}
function getSession(){
  try{ return JSON.parse(localStorage.getItem("hd_session_v1") || "null"); }catch(e){ return null; }
}
function getToken(){
  var s = getSession();
  return s && s.access_token ? String(s.access_token) : "";
}
function getUserId(){
  var s = getSession();
  return s && s.user && s.user.id ? String(s.user.id) : "";
}
function getPlatform(){
  try{
    if(window.Capacitor && typeof window.Capacitor.getPlatform === "function"){
      var p = window.Capacitor.getPlatform();
      if(p === "android" || p === "ios") return p;
    }
  }catch(e){}
  if(window.AndroidIntegrity) return "android";
  if(window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.iOSIntegrity) return "ios";
  return "web";
}
function isNative(){ return getPlatform() !== "web"; }

/* ---------- приём ответов нативного плагина ---------- */
var nativeWaiters = [];
function waitNative(timeoutMs){
  return new Promise(function(resolve){
    var done = false;
    var waiter = function(val){
      if(done) return;
      done = true;
      try{ clearTimeout(timer); }catch(e){}
      var i = nativeWaiters.indexOf(waiter);
      if(i >= 0) nativeWaiters.splice(i, 1);
      resolve(val);
    };
    var timer = setTimeout(function(){
      if(done) return;
      waiter({ok:false, error:"native_timeout"});
    }, timeoutMs || 20000);
    nativeWaiters.push(waiter);
  });
}
window.__hdIntegrityNativeResult = function(payload){
  var obj = payload;
  if(typeof payload === "string"){
    try{ obj = JSON.parse(payload); }catch(e){ obj = {ok:false, error:"bad_native_json"}; }
  }
  if(!obj || typeof obj !== "object") obj = {ok:false, error:"bad_native_result"};
  var w = nativeWaiters.shift();
  if(w) w(obj);
};

function getNativeInfo(platform){
  if(platform === "android"){
    try{
      var raw = window.AndroidIntegrity && typeof window.AndroidIntegrity.getInfo === "function" ? window.AndroidIntegrity.getInfo() : null;
      if(!raw) return Promise.resolve({ok:false, error:"native_unavailable"});
      var parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
      return Promise.resolve(parsed);
    }catch(e){
      return Promise.resolve({ok:false, error:"native_info_failed"});
    }
  }
  if(platform === "ios"){
    try{
      var pr = waitNative(12000);
      window.webkit.messageHandlers.iOSIntegrity.postMessage({action:"getInfo"});
      return pr;
    }catch(e){
      return Promise.resolve({ok:false, error:"native_unavailable"});
    }
  }
  return Promise.resolve({ok:false, error:"web"});
}

function getNativeToken(platform, nonce){
  if(platform === "android"){
    return new Promise(function(resolve){
      try{
        if(!window.AndroidIntegrity || typeof window.AndroidIntegrity.requestPlayIntegrity !== "function"){
          resolve({ok:false, error:"native_unavailable"});
          return;
        }
        waitNative(25000).then(function(r){
          resolve({token: r && r.ok && r.token ? String(r.token) : "", error: r && r.error ? String(r.error) : ""});
        });
        window.AndroidIntegrity.requestPlayIntegrity(nonce);
      }catch(e){
        resolve({token:"", error:"play_integrity_failed"});
      }
    });
  }
  if(platform === "ios"){
    return new Promise(function(resolve){
      try{
        waitNative(30000).then(function(r){
          resolve({
            attestation: r && r.ok && r.attestation ? String(r.attestation) : "",
            assertion: r && r.ok && r.assertion ? String(r.assertion) : "",
            keyId: r && r.keyId ? String(r.keyId) : "",
            error: r && r.error ? String(r.error) : ""
          });
        });
        window.webkit.messageHandlers.iOSIntegrity.postMessage({action:"attest", nonce: nonce});
      }catch(e){
        resolve({attestation:"", error:"app_attest_failed"});
      }
    });
  }
  return Promise.resolve({});
}

/* ---------- запрос к edge-функции hd-attest ---------- */
function callEdge(payload){
  return Promise.resolve().then(function(){
    if(typeof window.hdEnsureFreshSession === "function"){
      try{ return Promise.resolve(window.hdEnsureFreshSession()); }catch(e){ return null; }
    }
    return null;
  }).then(function(){
    var token = getToken();
    if(!token) return {ok:false, error:"AUTH_REQUIRED"};
    var ctrl = null, timer = null;
    try{
      if(typeof AbortController !== "undefined"){
        ctrl = new AbortController();
        timer = setTimeout(function(){ try{ ctrl.abort(); }catch(e){} }, 15000);
      }
    }catch(e){}
    var opts = {
      method: "POST",
      headers: { apikey: API_KEY, Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    };
    if(ctrl) opts.signal = ctrl.signal;
    return fetch(EDGE_URL, opts).then(function(r){
      return r.json().catch(function(){ return null; }).then(function(data){
        if(!r.ok) return {ok:false, status:r.status, error:(data && data.error) || ("HTTP " + r.status), data:data};
        return data || {ok:false, error:"empty"};
      });
    }).finally(function(){ if(timer) clearTimeout(timer); });
  }).catch(function(){ return {ok:false, error:"network"}; });
}

function readCache(){
  try{
    var c = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if(c && c.ts && c.res && c.res.ok && Date.now() - c.ts < CACHE_MS && c.userId === getUserId()) return c;
  }catch(e){}
  return null;
}
function saveCache(res){
  try{
    localStorage.setItem(STORE_KEY, JSON.stringify({ts: Date.now(), userId: getUserId(), res: {ok:true, verdict: res.verdict, reason: res.reason, blocked: !!res.blocked, expires_at: res.expires_at, store_url: res.store_url || ""}}));
  }catch(e){}
}

function attest(force){
  var platform = getPlatform();
  if(platform === "web") return Promise.resolve({ok:false, reason:"web"});
  if(!getToken()) return Promise.resolve({ok:false, reason:"no_session"});
  if(!force){
    var cached = readCache();
    if(cached) return Promise.resolve(cached.res);
  }
  if(window.__hdIntegrityAttestPromise && !force) return window.__hdIntegrityAttestPromise;

  var p = (function(){
    return getNativeInfo(platform).then(function(info){
      if(!info || !info.ok) return {ok:false, reason:(info && info.error) || "native_info_failed"};
      return callEdge({action:"challenge", platform: platform}).then(function(ch){
        if(!ch || !ch.ok || !ch.id || !ch.nonce) return {ok:false, reason:(ch && ch.error) || "challenge_failed"};
        return getNativeToken(platform, ch.nonce).then(function(tok){
          tok = tok || {};
          return callEdge({
            action: "verify",
            platform: platform,
            challenge_id: ch.id,
            nonce: ch.nonce,
            certSha256: info.certSha256 || "",
            assetsSha256: info.assetsSha256 || "",
            integrityToken: tok.token || "",
            attestation: tok.attestation || "",
            appVersion: String(info.versionName || window.HD_APP_VERSION || "")
          });
        });
      });
    }).then(function(res){
      res = res || {ok:false, reason:"unknown"};
      if(res.ok) saveCache(res);
      window.__hdIntegrityLast = {ts: Date.now(), res: res};
      return res;
    });
  })();

  window.__hdIntegrityAttestPromise = p;
  p.then(function(){ if(window.__hdIntegrityAttestPromise === p) window.__hdIntegrityAttestPromise = null; });
  return p;
}

/* ---------- мягкое уведомление о необходимости официальной версии ---------- */
function notice(payload){
  payload = payload || {};
  try{
    var prev = document.getElementById("hdIntegrityNotice");
    if(prev) prev.remove();
    var wrap = document.createElement("div");
    wrap.id = "hdIntegrityNotice";
    wrap.style.cssText = "position:fixed;inset:0;z-index:2147483000;background:rgba(9,13,22,.72);display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;font-family:Inter,-apple-system,'Segoe UI',Roboto,sans-serif;";
    var card = document.createElement("div");
    card.style.cssText = "width:100%;max-width:360px;background:#111827;color:#f8fafc;border:1px solid #334155;border-radius:18px;padding:20px 18px;box-shadow:0 20px 50px rgba(0,0,0,.45);text-align:center;";
    var msg = String(payload.message || "Скачайте официальную версию приложения из магазина");
    var url = String(payload.store_url || "");
    card.innerHTML =
      '<div style="font-size:34px;line-height:1;margin-bottom:8px;">📲</div>' +
      '<div style="font-size:15px;font-weight:800;margin-bottom:6px;">Нужна официальная версия</div>' +
      '<div style="font-size:12.5px;line-height:1.45;color:#cbd5e1;">' + esc(msg) + '</div>' +
      '<div style="display:flex;gap:8px;margin-top:14px;">' +
      (/^https?:\/\//i.test(url) ? '<a href="' + esc(url) + '" target="_blank" rel="noopener" style="flex:1;display:block;padding:11px 12px;border-radius:12px;background:#6366f1;color:#fff;font-size:13px;font-weight:800;text-decoration:none;">Скачать</a>' : '') +
      '<button type="button" id="hdIntegrityNoticeClose" style="flex:1;padding:11px 12px;border-radius:12px;border:1px solid #475569;background:transparent;color:#e2e8f0;font-size:13px;font-weight:700;">Понятно</button>' +
      '</div>';
    wrap.appendChild(card);
    document.body.appendChild(wrap);
    var close = function(){ try{ wrap.remove(); }catch(e){} };
    var btn = document.getElementById("hdIntegrityNoticeClose");
    if(btn) btn.onclick = close;
    wrap.onclick = function(e){ if(e.target === wrap) close(); };
  }catch(e){}
}

function runPublishSsv(){
  if(window.__hdPublishSsvBusy) return;
  var ad = window.AdService;
  if(!ad || typeof ad.runSsv !== "function"){
    if(typeof showToast === "function") showToast("Показ рекламы сейчас недоступен");
    return;
  }
  window.__hdPublishSsvBusy = true;
  if(typeof showToast === "function") showToast("Покажите рекламу, чтобы опубликовать праздник");
  Promise.resolve(ad.runSsv("event_publish")).then(function(r){
    window.__hdPublishSsvBusy = false;
    if(r && r.ok){
      try{ if(typeof window.tryPublish === "function") window.tryPublish(); }catch(e){}
    }else if(r && r.reason === "ads_disabled"){
      if(typeof showToast === "function") showToast("Реклама сейчас недоступна");
    }else{
      if(typeof showToast === "function") showToast("Показ рекламы не подтверждён. Попробуйте ещё раз");
    }
  }).catch(function(){ window.__hdPublishSsvBusy = false; });
}

function handleError(err){
  var code = String(err && (err.error || err) || "");
  if(code === "INTEGRITY_BLOCKED" || code === "INTEGRITY_REQUIRED"){
    notice(err || {});
    return true;
  }
  if(code === "AD_SSV_REQUIRED"){
    runPublishSsv();
    return true;
  }
  return false;
}

function scheduleStart(){
  var kick = function(delay, force){
    setTimeout(function(){
      if(!getToken()) return;
      attest(!!force).catch(function(){});
    }, delay);
  };
  kick(2500, false);
  try{
    document.addEventListener("hd-auth-changed", function(){ setTimeout(function(){ if(getToken()) attest(true).catch(function(){}); }, 1200); });
    document.addEventListener("visibilitychange", function(){
      if(document.hidden) return;
      if(!getToken()) return;
      var last = window.__hdIntegrityLast;
      if(!last || Date.now() - last.ts > 3600000) attest(false).catch(function(){});
    });
  }catch(e){}
}

window.HDIntegrity = {
  platform: getPlatform,
  isNative: isNative,
  attest: attest,
  notice: notice,
  handleError: handleError,
  runPublishSsv: runPublishSsv,
  status: function(){ return window.__hdIntegrityLast || null; }
};

if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", scheduleStart, {once:true});
else scheduleStart();
})();
