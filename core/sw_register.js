(function(){
  function isNative(){try{return !!(window.AndroidUpdater||window.AndroidNativeUi||(window.Capacitor&&typeof window.Capacitor.isNativePlatform==="function"&&window.Capacitor.isNativePlatform())||document.documentElement.classList.contains("hd-native-app"));}catch(e){return false;}}
  function scrub(){try{if("serviceWorker" in navigator&&navigator.serviceWorker.getRegistrations){navigator.serviceWorker.getRegistrations().then(function(rs){for(var i=0;i<rs.length;i++){try{rs[i].unregister();}catch(e){}}}).catch(function(){});}}catch(e){}try{if(window.caches&&typeof window.caches.keys==="function"){window.caches.keys().then(function(ks){for(var i=0;i<ks.length;i++){try{window.caches.delete(ks[i]);}catch(e){}}}).catch(function(){});}}catch(e){}}
  try{if(isNative()){scrub();return;}}catch(e){}
  try{if(!("serviceWorker" in navigator))return;window.addEventListener("load",function(){try{navigator.serviceWorker.register("/sw.js").catch(function(){})}catch(e){}})}catch(e){}
})();
