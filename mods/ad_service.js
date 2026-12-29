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

window.AdService = {
  showInterstitial: showInterstitial,
  renderBanner: renderBanner,
  isEnabled: isAdsEnabled
};
})();
