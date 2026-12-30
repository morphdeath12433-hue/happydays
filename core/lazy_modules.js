!function(){
  "use strict";
  if(window.__hdLazyLoaded)return;
  window.__hdLazyLoaded=true;
  var manifest={
    security_hub:{src:"chunks/security_hub.js",auth:true},
  };
  var loading={};
  function hasAuth(){
    try{var s=JSON.parse(localStorage.getItem("hd_session_v1")||"null");return !!(s&&s.access_token);}catch(e){return false;}
  }
  function load(name){
    var m=manifest[name]; if(!m)return Promise.resolve(false);
    if(loading[name])return loading[name];
    if(m.auth&&!hasAuth())return Promise.resolve(false);
    loading[name]=new Promise(function(resolve){
      var s=document.createElement("script");
      s.src=m.src+(m.src.indexOf("?")>=0?"&":"?")+"v="+encodeURIComponent(String(window.HD_APP_VERSION||"0.0179"))+"&chunk="+encodeURIComponent(name);
      s.defer=true;s.setAttribute("data-hd-chunk",name);
      s.onload=function(){try{document.dispatchEvent(new CustomEvent("hd-lazy-loaded",{detail:{name:name}}));}catch(e){}resolve(true);};
      s.onerror=function(){delete loading[name];resolve(false);};
      document.head.appendChild(s);
    });
    return loading[name];
  }
  window.hdLoadLazyModule=load;
  function onOpenDash(ev){
    var t=ev.target&&ev.target.closest?ev.target.closest('[data-t="open-dash"],[data-t="share-link"],[data-nav="dashboard"]'):null;
    if(t)load("security_hub");
  }
  document.addEventListener("click",onOpenDash,true);
  function wrapOpen(){
    if(window.__hdLazyOpenWrapped)return true;
    if(typeof window.openOrganizerDashboard!=="function")return false;
    var orig=window.openOrganizerDashboard;
    window.__hdLazyOpenWrapped=true;
    window.openOrganizerDashboard=function(){load("security_hub");return orig.apply(this,arguments);};
    return true;
  }
  if(!wrapOpen()){var n=0;var t=setInterval(function(){if(wrapOpen()||++n>40)clearInterval(t);},150);}
  try{if(/[?&]dash=/.test(location.search)||document.getElementById("screenDashboard")){setTimeout(function(){load("security_hub");},600);}}catch(e){}
}();
