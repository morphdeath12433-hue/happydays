(function(){
"use strict";
if(window.__hdNavCapsuleLoaded)return;
window.__hdNavCapsuleLoaded=!0;

var CSS_ID="hdNavCapsuleCss";
function injectCss(){
  if(document.getElementById(CSS_ID))return;
  var css=[
    "html:not(.guest-link) body.hd-t-main #hdTView{padding-bottom:calc(88px + env(safe-area-inset-bottom,0px))!important}",
    "html:not(.guest-link) body.hd-t-main.hd-in-wizard #hdTView{padding-bottom:calc(142px + env(safe-area-inset-bottom,0px))!important}",
    "html:not(.guest-link) body.hd-t-main.hd-in-wizard #hdTView#hdTView{transform:none!important;will-change:auto!important;transition:none!important}",
    "html:not(.guest-link) body.hd-t-main:not(.guest-fullscreen-mode)::after{content:'';position:fixed;left:50%;right:auto;bottom:calc(4px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);width:calc(100% - 16px);max-width:752px;height:calc(66px + env(safe-area-inset-bottom,0px));border-radius:999px;background:linear-gradient(to top,#0B0F19 0%,#0B0F19 55%,rgba(11,15,25,0.85) 78%,rgba(11,15,25,0) 100%);z-index:68;pointer-events:none}",
    "html:not(.guest-link) body.hd-t-main:not(.guest-fullscreen-mode):not(.hd-dark)::after{background:linear-gradient(to top,#F8FAFC 0%,#F8FAFC 55%,rgba(248,250,252,0.85) 78%,rgba(248,250,252,0) 100%)}",
    "html:not(.guest-link) body.hd-t-main.hd-in-wizard:not(.guest-fullscreen-mode)::after{height:calc(142px + env(safe-area-inset-bottom,0px))}",
    "html:not(.guest-link) body.hd-t-main #hdTNav{position:fixed!important;left:50%!important;right:auto!important;bottom:calc(10px + env(safe-area-inset-bottom,0px))!important;transform:translateX(-50%)!important;width:calc(100% - 32px)!important;max-width:736px!important;height:54px!important;min-height:54px!important;max-height:54px!important;box-sizing:border-box!important;padding:4px!important;margin:0!important;border-radius:999px!important;background:rgba(19,24,38,0.96)!important;border:1px solid rgba(255,255,255,0.1)!important;box-shadow:0 10px 28px rgba(2,6,23,0.34)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;z-index:70!important;display:block!important;order:0!important;flex:none!important;overflow:visible!important}",
    "html:not(.guest-link) body.hd-t-main #hdTNav .hd-tn-inner{position:relative!important;display:grid!important;grid-template-columns:repeat(5,1fr)!important;align-items:center!important;justify-items:stretch!important;gap:4px!important;width:100%!important;max-width:none!important;height:100%!important;margin:0!important;padding:0!important;box-sizing:border-box!important}",
    "html:not(.guest-link) body.hd-t-main #hdTNav .hd-tn-active-pill{position:absolute!important;left:0!important;top:0!important;height:44px!important;border-radius:999px!important;background:rgba(139,92,246,0.24)!important;border:1px solid rgba(139,92,246,0.45)!important;box-sizing:border-box!important;pointer-events:none!important;z-index:0!important;transition:transform .24s cubic-bezier(.2,.8,.2,1),width .24s cubic-bezier(.2,.8,.2,1),opacity .15s ease!important}",
    "html:not(.guest-link) body.hd-t-main #hdTNav .hd-tn-item{position:relative!important;z-index:1!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:2px!important;width:100%!important;height:44px!important;min-height:44px!important;max-height:44px!important;min-width:0!important;margin:0!important;padding:0 2px!important;box-sizing:border-box!important;border:1px solid transparent!important;border-radius:999px!important;background:transparent!important;color:rgba(226,232,240,0.58)!important;font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif!important;font-size:9px!important;font-weight:700!important;line-height:1.05!important;letter-spacing:0!important;white-space:nowrap!important;cursor:pointer!important;-webkit-tap-highlight-color:transparent;box-shadow:none!important;transition:background-color .2s ease,border-color .2s ease,color .2s ease,transform .08s ease!important}",
    "html:not(.guest-link) body.hd-t-main #hdTNav .hd-tn-item:active{transform:scale(.96)!important}",
    "html:not(.guest-link) body.hd-t-main #hdTNav .hd-tn-item:focus-visible{outline:2px solid #818CF8!important;outline-offset:2px!important}",
    "html:not(.guest-link) body.hd-t-main #hdTNav .hd-tn-item.active{background:transparent!important;border-color:transparent!important;color:#F8FAFC!important}",
    "html:not(.guest-link) body.hd-t-main #hdTNav .hd-tn-ico{display:grid!important;place-items:center!important;width:21px!important;height:21px!important;min-width:21px!important;min-height:21px!important;flex:0 0 21px!important;padding:0!important;margin:0!important;background:transparent!important;border-radius:0!important;color:inherit!important}",
    "html:not(.guest-link) body.hd-t-main #hdTNav .hd-tn-ico svg{display:block!important;width:21px!important;height:21px!important;min-width:21px!important;min-height:21px!important;margin:0!important}",
    "html:not(.guest-link) body.hd-t-main #hdTNav .hd-tn-lbl{display:block!important;max-width:100%!important;margin:0!important;padding:0!important;font-family:inherit!important;font-size:inherit!important;font-weight:inherit!important;line-height:inherit!important;letter-spacing:0!important;white-space:nowrap!important;overflow:visible!important;text-overflow:clip!important;text-align:center!important;color:inherit!important}",
    "html:not(.guest-link) body.hd-t-main #hdTNav .hd-tn-item.hd-tn-create{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:1px!important;flex:0 0 auto!important;width:100%!important;min-width:0!important;max-width:none!important;height:44px!important;min-height:44px!important;max-height:44px!important;padding:2px 2px!important;margin:0!important;align-self:center!important;justify-self:stretch!important;border-radius:999px!important;border:1px solid rgba(255,255,255,0.16)!important;background:#8B5CF6!important;color:#ffffff!important;box-shadow:none!important;transform:none!important;outline:none!important}",
    "html:not(.guest-link) body.hd-t-main #hdTNav .hd-tn-item.hd-tn-create:active{transform:scale(.96)!important}",
    "html:not(.guest-link) body.hd-t-main #hdTNav .hd-tn-item.hd-tn-create.active{background:#8B5CF6!important;border-color:rgba(255,255,255,0.16)!important;color:#ffffff!important}",
    "html:not(.guest-link) body.hd-t-main #hdTNav .hd-tn-item.hd-tn-create .hd-tn-ico{width:19px!important;height:19px!important;min-width:19px!important;min-height:19px!important;flex:0 0 19px!important;background:transparent!important;color:#ffffff!important}",
    "html:not(.guest-link) body.hd-t-main #hdTNav .hd-tn-item.hd-tn-create .hd-tn-ico svg{width:19px!important;height:19px!important;min-width:19px!important;min-height:19px!important;stroke-width:2.4!important}",
    "html:not(.guest-link) body.hd-t-main #hdTNav .hd-tn-item.hd-tn-create .hd-tn-lbl{display:block!important;font-size:9px!important;font-weight:700!important;line-height:1!important;color:#ffffff!important}",
    "html:not(.guest-link) body.hd-t-main:not(.hd-dark) #hdTNav{background:rgba(255,255,255,0.96)!important;border:1px solid rgba(15,23,42,0.10)!important;box-shadow:0 10px 28px rgba(15,23,42,0.14)!important}",
    "html:not(.guest-link) body.hd-t-main:not(.hd-dark) #hdTNav .hd-tn-active-pill{background:rgba(139,92,246,0.14)!important;border:1px solid rgba(139,92,246,0.34)!important}",
    "html:not(.guest-link) body.hd-t-main:not(.hd-dark) #hdTNav .hd-tn-item:not(.hd-tn-create){color:rgba(71,85,105,0.82)!important}",
    "html:not(.guest-link) body.hd-t-main:not(.hd-dark) #hdTNav .hd-tn-item:not(.hd-tn-create).active{color:#6D28D9!important}",
    "html:not(.guest-link) body.hd-t-main #hdTView .hd-wiz-footer{position:fixed!important;left:50%!important;right:auto!important;bottom:calc(74px + env(safe-area-inset-bottom,0px))!important;transform:translateX(-50%)!important;width:calc(100vw - 32px)!important;max-width:736px!important;margin:0!important;padding:0!important;box-sizing:border-box!important;display:flex!important;align-items:center!important;gap:10px!important;grid-template-columns:none!important;z-index:69!important;background:transparent!important;pointer-events:none}",
    "html:not(.guest-link) body.hd-t-main #hdTView .hd-wiz-footer .hd-t-btn{display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:6px!important;height:44px!important;min-height:44px!important;max-height:44px!important;margin:0!important;padding:0 12px!important;box-sizing:border-box!important;border-radius:999px!important;font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif!important;font-size:14px!important;font-weight:800!important;line-height:1!important;white-space:nowrap!important;cursor:pointer!important;pointer-events:auto;-webkit-tap-highlight-color:transparent;transition:transform .08s ease,opacity .15s ease!important}",
    "html:not(.guest-link) body.hd-t-main #hdTView .hd-wiz-footer .hd-t-btn:active{transform:scale(.98)!important}",
    "html:not(.guest-link) body.hd-t-main #hdTView .hd-wiz-footer .hd-t-btn:focus-visible{outline:2px solid #818CF8!important;outline-offset:2px!important}",
    "html:not(.guest-link) body.hd-t-main #hdTView .hd-wiz-footer .hd-t-btn[data-t='wiz-prev'],html:not(.guest-link) body.hd-t-main #hdTView .hd-wiz-footer .hd-t-btn[data-t='wiz-preview']{flex:0 0 44px!important;width:44px!important;min-width:44px!important;max-width:44px!important;height:44px!important;min-height:44px!important;max-height:44px!important;padding:0!important;gap:0!important;border-radius:999px!important;background:rgba(19,24,38,0.96)!important;border:1px solid rgba(255,255,255,0.14)!important;color:#E2E8F0!important;box-shadow:0 8px 20px rgba(2,6,23,0.22)!important;font-size:0!important;line-height:0!important}",
    "html:not(.guest-link) body.hd-t-main #hdTView .hd-wiz-footer .hd-t-btn[data-t='wiz-prev']:disabled{opacity:.42!important}",
    "html:not(.guest-link) body.hd-t-main #hdTView .hd-wiz-footer .hd-t-btn[data-t='wiz-preview'] span{display:none!important}",
    "html:not(.guest-link) body.hd-t-main #hdTView .hd-wiz-footer .hd-t-btn[data-t='wiz-next'],html:not(.guest-link) body.hd-t-main #hdTView .hd-wiz-footer .hd-t-btn[data-t='wiz-finish']{flex:1 1 auto!important;width:auto!important;min-width:0!important;max-width:none!important;height:44px!important;min-height:44px!important;max-height:44px!important;padding:0 12px!important;border-radius:999px!important;background:linear-gradient(135deg,#6366F1,#8B5CF6)!important;border:1px solid rgba(255,255,255,0.16)!important;color:#ffffff!important;box-shadow:0 8px 20px rgba(99,102,241,0.28)!important}",
    "html:not(.guest-link) body.hd-t-main #hdTView .hd-wiz-footer .hd-t-btn svg{display:block!important;width:18px!important;height:18px!important;flex:0 0 18px!important;margin:0!important;color:currentColor!important}",
    "html:not(.guest-link) body.hd-t-main #hdTView .hd-wiz-footer .hd-t-btn[data-t='wiz-prev'] svg,html:not(.guest-link) body.hd-t-main #hdTView .hd-wiz-footer .hd-t-btn[data-t='wiz-preview'] svg{width:20px!important;height:20px!important;flex:0 0 20px!important}"
  ].join("\n");
  var st=document.createElement("style");
  st.id=CSS_ID;
  st.textContent=css;
  (document.head||document.documentElement).appendChild(st);
}

function isGuest(){
  try{
    if(document.documentElement.classList.contains("guest-link"))return true;
    if(new URLSearchParams(location.search).get("id"))return true;
  }catch(e){}
  return false;
}
function syncActivePill(nav){
  var inner=nav.querySelector(".hd-tn-inner");
  if(!inner)return;
  var pill=inner.querySelector(".hd-tn-active-pill");
  if(!pill){
    pill=document.createElement("span");
    pill.className="hd-tn-active-pill";
    pill.setAttribute("aria-hidden","true");
    inner.insertBefore(pill,inner.firstChild);
  }
  var active=inner.querySelector(".hd-tn-item.active");
  if(!active||inner.clientWidth<=0){
    pill.style.opacity="0";
    return;
  }
  pill.style.width=active.offsetWidth+"px";
  pill.style.transform="translateX("+active.offsetLeft+"px)";
  pill.style.opacity=active.classList.contains("hd-tn-create")?"0":"1";
}
function sync(){
  if(isGuest())return;
  injectCss();
  var nav=document.getElementById("hdTNav");
  if(!nav)return;
  try{syncActivePill(nav);}catch(e){}
  var prev=document.querySelector('#hdTView [data-t="wiz-prev"]');
  var footer=prev&&prev.closest?prev.closest(".hd-t-grid"):null;
  var inWizard=!!footer;
  try{
    if(inWizard){
      if(!footer.classList.contains("hd-wiz-footer"))footer.classList.add("hd-wiz-footer");
      if(!document.body.classList.contains("hd-in-wizard"))document.body.classList.add("hd-in-wizard");
      if(!nav.classList.contains("hd-wizard-on"))nav.classList.add("hd-wizard-on");
    }else{
      var olds=document.querySelectorAll(".hd-wiz-footer");
      for(var i=0;i<olds.length;i++)olds[i].classList.remove("hd-wiz-footer");
      if(document.body.classList.contains("hd-in-wizard"))document.body.classList.remove("hd-in-wizard");
      if(nav.classList.contains("hd-wizard-on"))nav.classList.remove("hd-wizard-on");
    }
  }catch(e){}
}

var timer=null;
function schedule(delay){
  if(timer)return;
  timer=setTimeout(function(){
    timer=null;
    sync();
  },typeof delay==="number"?delay:30);
}
function start(){
  injectCss();
  if(document.body){
    var mo=new MutationObserver(function(){schedule(30);});
    mo.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]});
    document.addEventListener("click",function(e){
      try{
        if(e.target&&e.target.closest&&e.target.closest("#hdTNav [data-hdt-nav], #hdTView [data-t='wiz-next'], #hdTView [data-t='wiz-prev'], #hdTView [data-t='wiz-preview'], #hdTView [data-t='wiz-finish'], #hdTView [data-t='wiz-goto']")){
          schedule(30);
          setTimeout(function(){if(!timer)sync();},120);
        }
      }catch(err){}
    },true);
    window.addEventListener("resize",function(){schedule(30);},{passive:true});
  }
  sync();
  setTimeout(sync,120);
  setTimeout(sync,500);
  setInterval(function(){if(!document.hidden)schedule(100);},1800);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});
else start();
})();
