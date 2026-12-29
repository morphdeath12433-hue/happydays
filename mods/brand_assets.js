!function(){function e(){var e=document.querySelector("link[rel*='icon']");e||((e=document.createElement("link")).rel="icon",document.head.appendChild(e)),e.href="assets/icon.png";var t=document.querySelector("header, .header, .top-bar, nav");if(t&&!document.getElementById("hdBrandLogo")){function gl(){return document.body&&document.body.classList.contains("hd-dark")||document.documentElement.classList.contains("hd-dark")}var n=document.createElement("img");n.id="hdBrandLogo",n.src=gl()?"assets/logo-mail.png":"assets/logo-mail-light.png",n.alt="HappyDays",n.style.cssText="height:48px;width:auto;max-width:100%;object-fit:contain;margin:0;vertical-align:middle;border-radius:0;display:block;";var i=t.querySelector("h1, .logo, .brand, div");if(i){for(;i.firstChild;)i.removeChild(i.firstChild);i.appendChild(n)}try{window.hdSyncHeaderBrand&&window.hdSyncHeaderBrand()}catch(t){}var sl=function(){var im=document.getElementById("hdBrandLogo");if(im){var want=gl()?"assets/logo-mail.png":"assets/logo-mail-light.png";if(im.getAttribute("src")!==want)im.setAttribute("src",want)}};sl();try{new MutationObserver(sl).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});document.body&&new MutationObserver(sl).observe(document.body,{attributes:true,attributeFilter:["class"]})}catch(t){}}}"loading"===document.readyState?document.addEventListener("DOMContentLoaded",e):e();var t=String.fromCodePoint(128081),n=document.createElement("style");n.textContent=".hd-coin-real,#scratchCoinCursor{border-radius:50%!important;background:radial-gradient(circle at 32% 28%,#fef9c3 0%,#fde047 32%,#f59e0b 70%,#b45309 100%)!important;border:2.5px solid #fef08a!important;box-shadow:inset 0 0 0 2px #b45309,0 5px 14px rgba(0,0,0,0.45)!important;display:flex;align-items:center!important;justify-content:center!important;line-height:1!important;}",document.head.appendChild(n);var i=document.getElementById("selStartType"),o=0;setInterval(function(){var e=document.getElementById("scratchCanvas"),n=document.getElementById("scratchCoinCursor");if(n&&(e?"none"===e.style.display&&(n.style.display="none"):n.style.display="none"),i&&"scratch"===i.value){window.HD_PERF&&window.HD_PERF.remove("miniWipe");var a=document.getElementById("mWipeCv"),r=document.getElementById("mWipeTip");if(a&&window.HD_PERF&&window.__hdMiniWipeStart&&window.__hdMiniWipeStart(),a&&r){r.textContent!==t&&(r.className="hd-coin-real",r.textContent=t,r.style.width="22px",r.style.height="22px",r.style.fontSize="12px");var d=a.getContext("2d");o+=.045,7===Math.floor(o)&&(o=0,d.globalCompositeOperation="source-over",d.fillStyle="#eab308",d.fillRect(0,0,154,226));var l=77+42*Math.sin(2.2*o),c=36+24*o;d.globalCompositeOperation="destination-out",d.beginPath(),d.arc(l,c,16,0,6.28),d.fill(),r.style.left=l-11+"px",r.style.top=c-11+"px"}}},30)}(),function(){var e=window.setInterval;window.setInterval=function(t,n){return 30===n?e(function(){if(!document.hidden){var e=document.getElementById("screenEditor");e&&!e.classList.contains("active")||t()}},45):e(t,n)}}();
!function(){
  try{
    var qs=new URLSearchParams(location.search);
    if(window.__hdLaunchSplashDone)return;window.__hdLaunchSplashDone=true;
    if(window.AndroidNativeUi&&typeof window.AndroidNativeUi.hideLaunchSplash==="function"){
      setTimeout(function(){try{window.AndroidNativeUi.hideLaunchSplash()}catch(e){}} , qs.get("id")?1600:2600);
      return;
    }
    if(qs.get("id"))return;
    var css=document.createElement("style");css.id="hdLaunchSplashCss";
    css.textContent=[
      "#hdLaunchSplash{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:radial-gradient(circle at 50% 35%,#2e1065 0%,#0B0E17 62%);opacity:1;transition:opacity .38s ease;pointer-events:none;overflow:hidden;}",
      "#hdLaunchSplash.out{opacity:0;}",
      ".hd-launch-logo{position:relative;display:inline-flex;align-items:center;justify-content:center;padding:18px 22px;border-radius:26px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);overflow:hidden;animation:hdLaunchLogoIn .75s cubic-bezier(.2,.8,.2,1) both;}",
      ".hd-launch-logo img{display:block;max-width:78vw;max-height:150px;width:auto;height:auto;filter:drop-shadow(0 10px 26px rgba(0,0,0,.35));}",
      ".hd-launch-logo::after{content:\"\";position:absolute;top:-40%;bottom:-40%;left:-75%;width:42%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.75),transparent);transform:skewX(-18deg);animation:hdLaunchShine 1.15s ease-in-out .18s both;pointer-events:none;mix-blend-mode:screen;}",
      ".hd-launch-spark{display:inline-flex;align-items:center;gap:8px;font:800 13px/1.2 Inter,system-ui,sans-serif;letter-spacing:.4px;color:rgba(255,255,255,.86);text-transform:uppercase;animation:hdLaunchSubIn .8s ease .25s both;}",
      ".hd-launch-dot{width:6px;height:6px;border-radius:50%;background:#fde047;box-shadow:0 0 12px rgba(253,224,71,.8);animation:hdLaunchPulse 1s ease-in-out infinite;}",
      "@keyframes hdLaunchLogoIn{0%{opacity:0;transform:scale(.9)}100%{opacity:1;transform:scale(1)}}",
      "@keyframes hdLaunchShine{0%{left:-75%}100%{left:135%}}",
      "@keyframes hdLaunchSubIn{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}",
      "@keyframes hdLaunchPulse{0%,100%{opacity:.45;transform:scale(.85)}50%{opacity:1;transform:scale(1.2)}}"
    ].join("\n");
    (document.head||document.documentElement).appendChild(css);
    var el=document.createElement("div");el.id="hdLaunchSplash";el.setAttribute("aria-hidden","true");
    el.innerHTML='<div class="hd-launch-logo"><img src="assets/logo-mail.png" alt="HappyDays"></div><div class="hd-launch-spark"><span class="hd-launch-dot"></span>Праздник начинается здесь</div>';
    var shown=false;
    function show(){
      if(shown||!document.body)return;shown=true;document.body.appendChild(el);
      try{window.hdHaptic&&window.hdHaptic("launch")}catch(e){}
      setTimeout(function(){el.classList.add("out");setTimeout(function(){try{el.remove()}catch(e){}} ,450)},1450);
    }
    if(document.body)show();else document.addEventListener("DOMContentLoaded",show,{once:true});
  }catch(e){}
}();
