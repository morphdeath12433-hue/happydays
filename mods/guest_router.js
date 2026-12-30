!function(){
  "use strict";
  if(window.__hdGuestRouterLoaded)return;
  window.__hdGuestRouterLoaded=true;

  var ROUTE=/^\/invite\/([^\/?#]+)\/?$/;
  var overlay=null,frame=null,currentKey="";
  var calendarPending=false,calendarAt=0,calendarSawHidden=false;

  function dec(s){try{return decodeURIComponent(s);}catch(e){return s;}}
  function routeInfo(){
    var m=ROUTE.exec(location.pathname);
    if(!m)return null;
    var sp=new URLSearchParams(location.search);
    return {
      token:dec(m[1]),
      guest:String(sp.get("guest")||sp.get("to")||"").trim(),
      g:String(sp.get("g")||"").trim()
    };
  }
  function keyOf(r){return r.token+"|"+r.g+"|"+r.guest;}
  function iframeUrl(r){
    var u="/?id="+encodeURIComponent(r.token);
    if(r.g)u+="&g="+encodeURIComponent(r.g);
    else if(r.guest)u+="&guest="+encodeURIComponent(r.guest);
    return u+"&hd_embed=1";
  }
  function routeUrl(r){
    var u="/invite/"+encodeURIComponent(r.token);
    if(r.g)u+="?g="+encodeURIComponent(r.g);
    else if(r.guest)u+="?guest="+encodeURIComponent(r.guest);
    return u;
  }
  function ensureCss(){
    if(document.getElementById("hdGuestRouteCss"))return;
    var st=document.createElement("style");
    st.id="hdGuestRouteCss";
    st.textContent="#hdGuestRouteOverlay{position:fixed;inset:0;z-index:2147482000;background:#0b0f19;display:flex;align-items:stretch;justify-content:center;box-sizing:border-box}#hdGuestRouteOverlay[hidden]{display:none!important}#hdGuestRouteFrame{display:block;width:100%;height:100%;border:0;background:#0b0f19}html.hd-guest-route-open,html.hd-guest-route-open body{overflow:hidden!important;height:100%!important}#hdGuestRouteFrame{overscroll-behavior:contain}";
    document.head.appendChild(st);
  }
  function closeOverlay(){
    if(frame){try{frame.src="about:blank";}catch(e){} if(frame.parentNode)frame.parentNode.removeChild(frame);}
    if(overlay&&overlay.parentNode)overlay.parentNode.removeChild(overlay);
    overlay=null;frame=null;currentKey="";
    document.documentElement.classList.remove("hd-invite-route-pending","hd-guest-route-open");
  }
  function openOverlay(r){
    if(!r||!r.token)return;
    ensureCss();
    var k=keyOf(r);
    if(overlay&&frame&&currentKey===k)return;
    if(overlay)closeOverlay();
    document.documentElement.classList.remove("hd-invite-route-pending");
    document.documentElement.classList.add("hd-guest-route-open");
    overlay=document.createElement("div");
    overlay.id="hdGuestRouteOverlay";
    overlay.setAttribute("role","dialog");
    overlay.setAttribute("aria-modal","true");
    overlay.setAttribute("aria-label","Приглашение HappyDays");
    frame=document.createElement("iframe");
    frame.id="hdGuestRouteFrame";
    frame.title="Приглашение HappyDays";
    frame.setAttribute("allow","clipboard-write; autoplay; fullscreen");
    frame.setAttribute("referrerpolicy","same-origin");
    frame.src=iframeUrl(r);
    overlay.appendChild(frame);
    (document.body||document.documentElement).appendChild(overlay);
    currentKey=k;
  }
  function open(slug,guest,code){
    slug=String(slug||"").trim();
    if(!slug)return false;
    var r={token:slug,guest:String(guest||"").trim(),g:String(code||"").trim()};
    var url=routeUrl(r);
    try{
      if(routeInfo())history.replaceState({hdGuestRoute:true,token:r.token,guest:r.guest,g:r.g},"",url);
      else history.pushState({hdGuestRoute:true,token:r.token,guest:r.guest,g:r.g},"",url);
    }catch(e){}
    openOverlay(r);
    return true;
  }
  function goHome(){
    if(!overlay)return;
    try{
      if(history.state&&history.state.hdGuestRoute)history.back();
      else{history.replaceState({hdAppHome:true},"","/");closeOverlay();}
    }catch(e){closeOverlay();}
  }
  function handleBack(){
    if(!overlay)return false;
    goHome();
    return true;
  }
  function onPop(){
    var r=routeInfo();
    if(r)openOverlay(r);
    else closeOverlay();
  }
  function finishCalendarReturn(){
    if(!calendarPending)return;
    calendarPending=false;calendarSawHidden=false;
    if(overlay)goHome();
  }
  function onVisibilityChange(){
    if(document.hidden){if(calendarPending)calendarSawHidden=true;return;}
    if(calendarPending)setTimeout(function(){if(calendarPending&&!document.hidden)finishCalendarReturn();},120);
  }
  function onWindowFocus(){
    if(!calendarPending||document.hidden)return;
    if(calendarSawHidden||Date.now()-calendarAt>600)setTimeout(function(){if(calendarPending&&!document.hidden)finishCalendarReturn();},150);
  }
  function init(){
    ensureCss();
    window.addEventListener("popstate",onPop);
    window.addEventListener("message",function(ev){
      if(ev&&ev.origin&&ev.origin!==location.origin)return;
      var d=ev&&ev.data||{};
      if(d.type==="hd-guest-route-home")goHome();
      else if(d.type==="hd-guest-calendar-open"){
        calendarPending=true;calendarAt=Date.now();calendarSawHidden=!!document.hidden;
      }
    });
    window.addEventListener("blur",function(){if(calendarPending)calendarSawHidden=true;});
    window.addEventListener("focus",onWindowFocus);
    document.addEventListener("visibilitychange",onVisibilityChange);
    var r=routeInfo();
    if(r){
      var target=location.pathname+location.search+location.hash;
      if(!(history.state&&history.state.hdGuestRoute)){
        try{
          history.replaceState({hdAppHome:true},"","/");
          history.pushState({hdGuestRoute:true,token:r.token,guest:r.guest,g:r.g},"",target);
        }catch(e){}
      }
      document.documentElement.classList.add("hd-invite-route-pending");
      openOverlay(r);
    }
  }
  window.hdGuestRouteInfo=routeInfo;
  window.hdGuestRouter={
    open:open,
    handleBack:handleBack,
    isOpen:function(){return !!overlay;},
    close:handleBack,
    goHome:goHome
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
}();
