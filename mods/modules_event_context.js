window.HD_ACTIVE_MODS=window.HD_ACTIVE_MODS||{};
(function(){
"use strict";
if(window.__hdModulesEventContextLoaded)return;
window.__hdModulesEventContextLoaded=!0;
var ENABLED=window.HD_ACTIVE_MODS.modules_event_context!==false;
if(ENABLED)window.HD_ACTIVE_MODS.modules_event_context=!0;
var CSS_ID="hdModulesCtxCss";
var started=false,scheduled=false,mo=null;
var PATHS={
  layers:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12l9 5 9-5M3 16l9 5 9-5"/>',
  calendar:'<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'
};
function icon(name,size){
  var s=Number(size)||18;
  return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(PATHS[name]||PATHS.calendar)+'</svg>';
}
function esc(v){
  return String(v==null?"":v).replace(/[&<>"']/g,function(c){
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
  });
}
function injectCss(){
  if(document.getElementById(CSS_ID))return;
  var st=document.createElement("style");
  st.id=CSS_ID;
  st.textContent=".hd-event-ctx{margin:4px 0 12px;padding:13px 14px;border-radius:16px;border:1px solid #e5e7eb;background:#fff;box-shadow:0 6px 18px rgba(15,23,42,.05);color:#111827;font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}"+
    "body.hd-dark .hd-event-ctx{background:#111827;border-color:#334155;color:#f1f5f9;box-shadow:none}"+
    ".hd-event-ctx-top{display:flex;align-items:center;gap:11px}"+
    ".hd-event-ctx-ico{display:flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:12px;background:linear-gradient(135deg,#eef2ff,#e0e7ff);color:#6366f1;flex:0 0 38px}"+
    "body.hd-dark .hd-event-ctx-ico{background:rgba(99,102,241,.2);color:#c7d2fe}"+
    ".hd-event-ctx-body{min-width:0;flex:1}"+
    ".hd-event-ctx-lbl{font-size:10px;font-weight:800;letter-spacing:.5px;text-transform:uppercase;color:#6b7280}"+
    "body.hd-dark .hd-event-ctx-lbl{color:#94a3b8}"+
    ".hd-event-ctx-title{font-size:15px;font-weight:800;line-height:1.25;margin-top:1px;overflow-wrap:anywhere}"+
    ".hd-event-ctx-date{display:inline-flex;align-items:center;gap:4px;font-size:11.5px;font-weight:700;color:#6366f1;margin-top:3px}"+
    "body.hd-dark .hd-event-ctx-date{color:#c7d2fe}"+
    ".hd-event-ctx-note{font-size:11.5px;line-height:1.35;color:#6b7280;margin-top:8px}"+
    "body.hd-dark .hd-event-ctx-note{color:#94a3b8}";
  document.head.appendChild(st);
}
function fieldValue(id,fallback){
  try{
    if(id==="txtBadge"&&typeof window.valOrHint==="function")return window.valOrHint("txtBadge",fallback);
  }catch(e){}
  var el=document.getElementById(id);
  if(!el)return fallback;
  var v=String(el.value||"").trim();
  if(!v){
    v=String(el.placeholder||"").replace(/^Например:\s*/i,"").trim();
  }
  return v||fallback;
}
function formatDate(raw){ var s=String(raw||"").trim(); if(!s)return "Дата не выбрана"; var m=/^(\d{2})\.(\d{2})\.(\d{4})$/.exec(s); if(m)return s; var m4=/^(\d{4})-(\d{2})-(\d{2})/.exec(s); if(m4)return m4[3]+"."+m4[2]+"."+m4[1]; var d=new Date(s+"T12:00:00"); if(isNaN(d.getTime()))return s; return String(d.getDate()).padStart(2,"0")+"."+String(d.getMonth()+1).padStart(2,"0")+"."+d.getFullYear(); }
function getContext(){
  var dateEl=document.getElementById("eventDateInput");
  return {
    title:fieldValue("txtBadge","Новое приглашение"),
    date:formatDate(dateEl?dateEl.value:"")
  };
}
function render(){
  scheduled=false;
  if(!started)return;
  var view=document.getElementById("hdTView");
  if(!view)return;
  var hero=view.querySelector(".hd-t-mhero");
  if(!hero){
    var old=view.querySelector("[data-hd-event-ctx]");
    if(old&&old.parentNode)old.parentNode.removeChild(old);
    return;
  }
  var ctx=getContext();
  var el=view.querySelector("[data-hd-event-ctx]");
  if(!el){
    el=document.createElement("div");
    el.className="hd-event-ctx";
    el.setAttribute("data-hd-event-ctx","1");
    if(hero.parentNode)hero.parentNode.insertBefore(el,hero);
  }
  var html='<div class="hd-event-ctx-top"><span class="hd-event-ctx-ico">'+icon("layers",18)+'</span><div class="hd-event-ctx-body"><div class="hd-event-ctx-lbl">Событие для модулей</div><div class="hd-event-ctx-title">'+esc(ctx.title)+'</div><div class="hd-event-ctx-date">'+icon("calendar",13)+'<span>'+esc(ctx.date)+'</span></div></div></div><div class="hd-event-ctx-note">Выбранные модули применяются к этому приглашению.</div>';
  if(el.getAttribute("data-hd-ctx-html")!==html){
    el.innerHTML=html;
    el.setAttribute("data-hd-ctx-html",html);
  }
}
function schedule(){
  if(scheduled||!started)return;
  scheduled=true;
  if(typeof requestAnimationFrame==="function")requestAnimationFrame(render);
  else setTimeout(render,16);
}
function onFieldEvent(e){
  if(!e||!e.target)return;
  if(e.target.id==="txtBadge"||e.target.id==="eventDateInput")schedule();
}
function start(){
  if(started)return;
  started=true;
  injectCss();
  document.addEventListener("input",onFieldEvent,true);
  document.addEventListener("change",onFieldEvent,true);
  if(document.body){
    mo=new MutationObserver(schedule);
    mo.observe(document.body,{childList:true,subtree:true,characterData:true});
  }
  schedule();
}
function stop(){
  started=false;
  if(mo){mo.disconnect();mo=null;}
  document.removeEventListener("input",onFieldEvent,true);
  document.removeEventListener("change",onFieldEvent,true);
  var els=document.querySelectorAll("[data-hd-event-ctx]");
  for(var i=0;i<els.length;i++)if(els[i].parentNode)els[i].parentNode.removeChild(els[i]);
  var css=document.getElementById(CSS_ID);
  if(css&&css.parentNode)css.parentNode.removeChild(css);
}
window.hdModulesEventContext={refresh:schedule};
if(window.HD&&typeof HD.registerModule==="function"){
  HD.registerModule("modules_event_context",{enabled:ENABLED,init:start,dispose:stop});
}else{
  if(ENABLED){
    if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);
    else start();
  }
}
})();
