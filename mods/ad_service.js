(function(){
"use strict";
if(window.__hdAdServiceLoaded)return;
window.__hdAdServiceLoaded=!0;

/*
 * Единственный конфиг-флаг для включения рекламы.
 * false — реклама выключена, AdService работает как безопасная заглушка (mock_disabled).
 * true  — AdService пытается вызвать подключённый провайдер (window.AdServiceProvider).
 */
var ADS_ENABLED = false;
window.ADS_ENABLED = ADS_ENABLED;

function isAdsEnabled(){
  return ADS_ENABLED === true || window.ADS_ENABLED === true;
}

function getProvider(){
  var p = window.AdServiceProvider;
  return p && typeof p === "object" ? p : null;
}

function normalizeResult(value, fallbackReason){
  if(value && typeof value === "object"){
    return value;
  }
  if(value === true || value === undefined){
    return { shown:true, reason:"provider_shown" };
  }
  return { shown:false, reason:fallbackReason || "provider_not_shown" };
}

function showInterstitial(placement){
  placement = String(placement == null ? "" : placement).trim() || "default";
  if(!isAdsEnabled()){
    return Promise.resolve({ shown:false, reason:"mock_disabled" });
  }
  var provider = getProvider();
  if(!provider || typeof provider.showInterstitial !== "function"){
    return Promise.resolve({ shown:false, reason:"provider_not_configured" });
  }
  return new Promise(function(resolve){
    var settled = false;
    function finish(result){
      if(settled)return;
      settled = true;
      resolve(normalizeResult(result, "provider_not_shown"));
    }
    try{
      var result = provider.showInterstitial(placement);
      if(result && typeof result.then === "function"){
        result.then(function(value){
          finish(value);
        }, function(err){
          finish({ shown:false, reason:"provider_error", error:String(err && err.message || err || "error") });
        });
      }else{
        finish(result);
      }
    }catch(err){
      finish({ shown:false, reason:"provider_error", error:String(err && err.message || err || "error") });
    }
  });
}

function renderBanner(containerId){
  if(!isAdsEnabled()){
    return { rendered:false, reason:"mock_disabled" };
  }
  var container = null;
  try{
    container = typeof containerId === "string" ? document.getElementById(containerId) : containerId;
  }catch(err){
    container = null;
  }
  if(!container){
    return { rendered:false, reason:"container_not_found" };
  }
  var provider = getProvider();
  if(!provider || typeof provider.renderBanner !== "function"){
    return { rendered:false, reason:"provider_not_configured" };
  }
  try{
    var result = provider.renderBanner(container, containerId);
    if(result && typeof result === "object"){
      return result;
    }
    return { rendered:!!result, reason:result ? "provider_rendered" : "provider_not_rendered" };
  }catch(err){
    return { rendered:false, reason:"provider_error", error:String(err && err.message || err || "error") };
  }
}

/*
 * SSV-показ рекламы для VIP 0 (Server-Side Verification).
 * 1) Сервер выдаёт одноразовый nonce (hd_ad_start) и возвращает ssv_url.
 * 2) Провайдер показывает rewarded-рекламу, передавая ssvCustomData = nonce (рекламная сеть вернёт его в SSV-callback).
 * 3) Клиент опрашивает hd_ad_status, пока edge-функция hd-ad-ssv не зафиксирует криптографически подтверждённый показ.
 * Провайдер должен реализовать window.AdServiceProvider.showRewarded({placement, ssvCustomData, ssvUrl}).
 */
function runSsv(placement){
  placement = String(placement == null ? "" : placement).trim() || "event_publish";
  return new Promise(function(resolve){
    if(typeof window.hdRpc !== "function"){ resolve({ok:false, reason:"no_rpc"}); return; }
    function poll(id){
      var attempts = 0;
      (function next(){
        attempts++;
        Promise.resolve(window.hdRpc("hd_ad_status", {p_id: id})).then(function(r){
          var d = r && r.data;
          if(d && d.ok === true){
            if(d.status === "verified"){ resolve({ok:true, id:id, status:"verified"}); return; }
            if(d.status === "expired" || d.status === "rejected"){ resolve({ok:false, id:id, reason:d.status}); return; }
          }
          if(attempts >= 30){ resolve({ok:false, id:id, reason:"timeout"}); return; }
          setTimeout(next, 2000);
        }).catch(function(){
          if(attempts >= 30){ resolve({ok:false, id:id, reason:"timeout"}); return; }
          setTimeout(next, 2000);
        });
      })();
    }
    Promise.resolve(window.hdRpc("hd_ad_start", {p_placement: placement})).then(function(r){
      var d = r && r.data;
      if(!d || !r.ok || d.ok !== true || !d.id){ resolve({ok:false, reason:(d && d.error) || "ad_start_failed"}); return; }
      var provider = getProvider();
      if(!provider || typeof provider.showRewarded !== "function"){
        resolve({ok:false, reason:"provider_not_configured", id:d.id, nonce:d.nonce, ssvUrl:d.ssv_url});
        return;
      }
      var shown = null;
      try{
        shown = provider.showRewarded({ placement: placement, ssvCustomData: d.nonce, ssvUrl: d.ssv_url });
      }catch(err){
        shown = Promise.reject(err);
      }
      Promise.resolve(shown).then(function(){ poll(d.id); }, function(){ poll(d.id); });
    }).catch(function(){ resolve({ok:false, reason:"network"}); });
  });
}

window.AdService = {
  showInterstitial: showInterstitial,
  renderBanner: renderBanner,
  runSsv: runSsv,
  isEnabled: isAdsEnabled
};
})();
