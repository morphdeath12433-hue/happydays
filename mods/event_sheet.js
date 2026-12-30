window.HD_ACTIVE_MODS=window.HD_ACTIVE_MODS||{};
(function(){
"use strict";
if(window.__hdEventSheetLoaded)return;
window.__hdEventSheetLoaded=!0;
var ENABLED=window.HD_ACTIVE_MODS.event_sheet!==false;
if(ENABLED)window.HD_ACTIVE_MODS.event_sheet=!0;
var CSS_ID="hdEventSheetCss";
var OVERLAY_ID="hdEventSheetOverlay";
var LIGHTBOX_ID="hdSelfieLightbox";
var started=false,el=null,sheet=null,bodyEl=null,titleEl=null,subEl=null,closeBtn=null;
var currentSlug="",currentInvited=false,currentOpts=null,mode="half",dragging=false,dragMoved=false,suppressClickUntil=0;
var sheetFullH=0,halfOffset=0,sheetOffset=0,dragStartY=0,dragStartOffset=0,dragLastY=0,dragRaf=0,refreshTimer=0,mouseMoveHandler=null,mouseUpHandler=null,dragCleanups=[];
var closing=false,openRaf=0,closeTimer=0;
function esc(v){
  return String(v==null?"":v).replace(/[&<>"']/g,function(ch){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch];});
}
function safeImg(u){
  u=String(u==null?"":u).trim();
  return /^(data:image\/|https?:\/\/)/i.test(u)?u:"";
}
function fmtDate(d){
  var s=String(d||"").trim();
  var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if(m)return m[3]+"."+m[2]+"."+m[1];
  m=/^(\d{2})\.(\d{2})\.(\d{4})$/.exec(s);
  if(m)return m[1]+"."+m[2]+"."+m[3];
  return s;
}
function readJson(key,fallback){
  try{var raw=localStorage.getItem(key);if(!raw)return fallback;var val=JSON.parse(raw);return val==null?fallback:val;}catch(e){return fallback;}
}
function findBySlug(list,slug){
  if(!Array.isArray(list)||!slug)return null;
  for(var i=0;i<list.length;i++){
    var ev=list[i];
    if(ev&&(String(ev.slug||ev.id||"")===String(slug)||String(ev.id||"")===String(slug)))return ev;
  }
  return null;
}
function ownEvents(){
  try{if(typeof window.hdGetOwnedEvents==="function"){var arr=window.hdGetOwnedEvents();if(Array.isArray(arr))return arr;}}catch(e){}
  var out=[],seen={};
  function add(ev){
    if(!ev)return;
    var slug=String(ev.slug||ev.id||"").trim();
    if(!slug)return;
    var raw=String(ev.id||"").trim();
    if(seen[slug]||(raw&&seen[raw]))return;
    var item={id:slug,slug:slug,rawId:raw,title:String(ev.title||ev.badge||"Праздник").trim()||"Праздник",date:String(ev.date||ev.event_date||"").trim()};
    out.push(item);seen[slug]=1;if(raw)seen[raw]=1;
  }
  try{if(Array.isArray(window.hdCloudEventsPool))window.hdCloudEventsPool.forEach(add);}catch(e){}
  try{var saved=readJson("hd_my_events_v1",[]);if(Array.isArray(saved))saved.forEach(add);}catch(e){}
  try{if(typeof window.getOrganizerEventsPool==="function"){var gp=window.getOrganizerEventsPool();if(Array.isArray(gp))gp.forEach(add);}}catch(e){}
  return out;
}
function receivedEvents(){
  try{if(typeof window.hdGetReceivedInvites==="function"){var arr=window.hdGetReceivedInvites();if(Array.isArray(arr))return arr;}}catch(e){}
  var own=ownEvents(),ownSet={};
  own.forEach(function(ev){ownSet[String(ev.slug||ev.id||"")]=1;if(ev.rawId)ownSet[String(ev.rawId)]=1;});
  var arr=readJson("hd_received_invites_v1",[]);
  if(!Array.isArray(arr))arr=[];
  var out=[],seen={};
  arr.forEach(function(ev){
    if(!ev)return;
    var slug=String(ev.slug||ev.id||"").trim();
    if(!slug||seen[slug]||ownSet[slug])return;
    seen[slug]=1;
    out.push({id:slug,slug:slug,title:String(ev.title||"Праздник").trim()||"Праздник",date:String(ev.date||"").trim(),guest:String(ev.guest||"").trim(),code:String(ev.code||"").trim()});
  });
  return out;
}
function guestPillHtml(name,selfie){
  var show=safeImg(selfie);
  if(show&&window.HD_ACTIVE_MODS&&window.HD_ACTIVE_MODS.guest_selfie===false)show="";
  return '<span class="hd-guest-pill'+(show?'':' no-selfie')+'">'+
    (show?'<button type="button" class="hd-guest-selfie-btn" aria-label="Открыть селфи гостя"><img src="'+esc(show)+'" alt=""></button>':'')+
    '<span>'+esc(name)+'</span></span>';
}
function guestResponses(slug){
  var resp={};
  try{resp=readJson("hd_dash_"+slug,{});}catch(e){}
  if(!resp||typeof resp!=="object")resp={};
  var invited=[];
  try{var gm=readJson("hd_event_guests_v1",{});if(gm&&Array.isArray(gm[slug]))invited=gm[slug];}catch(e){}
  function validName(nm){nm=String(nm==null?"":nm).trim();return !!nm&&!/^гость(\s*#\d+)?$/i.test(nm);}
  var map={},order=[];
  function add(name,rec,isInvited){
    if(!validName(name))return;
    var key=String(name).trim();
    if(!map[key]){map[key]={name:key,status:"wait",reason:"",note:"",selfie:"",invited:false};order.push(key);}
    var item=map[key];
    if(isInvited)item.invited=true;
    if(rec&&typeof rec==="object"){
      var st=String(rec.status||"").toLowerCase();
      if(st==="yes"||st==="accepted")item.status="yes";
      else if(st==="no"||st==="declined")item.status="no";
      else if(st==="wait")item.status="wait";
      if(rec.reason)item.reason=String(rec.reason);
      if(rec.note)item.note=String(rec.note);
      var sf=safeImg(rec.selfie||rec.selfie_url||"");
      if(sf)item.selfie=sf;
    }
  }
  Object.keys(resp).forEach(function(nm){add(nm,resp[nm],false);});
  invited.forEach(function(g){
    if(!g)return;
    var nm=typeof g==="string"?g:(g.name||"");
    if(!validName(nm))return;
    add(nm,{note:typeof g==="object"&&g.note?g.note:""},true);
  });
  var yes=0,no=0,wait=0,items=[];
  order.forEach(function(nm){
    var item=map[nm];
    if(item.status==="yes")yes++;else if(item.status==="no")no++;else wait++;
    items.push(item);
  });
  items.sort(function(a,b){
    function rank(s){return s==="yes"?0:s==="no"?1:2;}
    return rank(a.status)-rank(b.status);
  });
  var extra=0;items.forEach(function(g){if(!g.invited&&(g.status==="yes"||g.status==="no"))extra++;});
  return {items:items,yes:yes,no:no,wait:wait,total:items.length,answered:yes+no,extra:extra};
}
function ownHtml(ev){
  var r=guestResponses(ev.slug);
  var h='<div class="hd-sheet-date">'+esc(fmtDate(ev.date)||"Дата не выбрана")+'</div>';
  h+='<div class="hd-sheet-stats">'+
    '<div class="hd-sheet-stat ok"><b>'+r.yes+'</b><span>придут</span></div>'+
    '<div class="hd-sheet-stat wait"><b>'+r.wait+'</b><span>ждут</span></div>'+
    '<div class="hd-sheet-stat bad"><b>'+r.no+'</b><span>не смогут</span></div>'+
    '</div>';
  if(typeof window.hdRsvpProgressHtml==="function"){h+=window.hdRsvpProgressHtml(r.answered,r.total,r.extra,"sheet:"+ev.slug);}
  h+='<div class="hd-sheet-lbl">Гости и ответы</div>';
  if(!r.items.length){
    h+='<div class="hd-sheet-empty">Пока нет ответов гостей. Когда гости ответят, они появятся здесь.</div>';
  }else{
    h+='<div class="hd-sheet-guests">';
    r.items.forEach(function(g){
      var status=g.status==="yes"?"Идёт":g.status==="no"?"Не сможет":"Ожидает";
      var note=g.reason?('<div class="hd-sheet-note">'+esc(g.reason)+'</div>'):(g.note?('<div class="hd-sheet-note">'+esc(g.note)+'</div>'):'');
      h+='<div class="hd-sheet-guest"><div class="hd-sheet-guest-main">'+guestPillHtml(g.name,g.selfie)+'</div>'+
        '<span class="hd-sheet-status '+g.status+'">'+status+'</span>'+note+'</div>';
    });
    h+='</div>';
  }
  return h;
}
function invitedHtml(ev){
  var h='<div class="hd-sheet-invite-badge">Приглашение от другого организатора</div>';
  h+='<div class="hd-sheet-row"><span>Дата</span><b>'+esc(fmtDate(ev.date)||"Дата не выбрана")+'</b></div>';
  if(ev.guest)h+='<div class="hd-sheet-row"><span>Вы приглашены как</span><b>'+esc(ev.guest)+'</b></div>';
  h+='<div class="hd-sheet-invite-note">Откройте приглашение, чтобы посмотреть детали, ответить и посмотреть альбом.</div>';
  h+='<button type="button" class="hd-sheet-action" data-hd-sheet-open-invite="1">Открыть приглашение</button>';
  return h;
}
function injectCss(){
  if(document.getElementById(CSS_ID))return;
  var st=document.createElement("style");
  st.id=CSS_ID;
  st.textContent=".hd-sheet-overlay{position:fixed;inset:0;z-index:10100;display:none;align-items:flex-end;justify-content:center;background:rgba(11,14,23,.94);-webkit-backdrop-filter:none;backdrop-filter:none}"+
    ".hd-sheet-overlay.open{display:flex}"+
    "body.hd-sheet-open{overflow:hidden!important}"+
    ".hd-sheet{position:relative;width:100%;max-width:760px;height:93vh;min-height:300px;max-height:94vh;--sheet-y:0px;transform:translate3d(0,var(--sheet-y),0);will-change:transform;contain:layout style paint;background:#fff;color:#111827;border-radius:24px 24px 0 0;border-top:1px solid rgba(15,23,42,.08);box-shadow:none;display:flex;flex-direction:column;overflow:hidden;transition:transform .24s cubic-bezier(.2,.8,.2,1);font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;box-sizing:border-box}"+
    ".hd-sheet.dragging{transition:none}"+
    "body.hd-dark .hd-sheet{background:#111827;color:#f1f5f9;border-top:1px solid rgba(255,255,255,.08)}"+
    ".hd-sheet-grip{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:7px 0 3px;touch-action:none;cursor:grab}"+
    ".hd-sheet-grip span{display:block;width:42px;height:5px;border-radius:999px;background:#cbd5e1}"+
    "body.hd-dark .hd-sheet-grip span{background:#475569}"+
    ".hd-sheet-grip .hd-sheet-arrow{display:block;width:16px;height:16px;color:#94a3b8;opacity:.55;pointer-events:none;margin-top:-2px}"+
    "body.hd-dark .hd-sheet-grip .hd-sheet-arrow{color:#64748b}"+
    ".hd-sheet-head{flex:0 0 auto;display:flex;align-items:flex-start;gap:10px;padding:0 16px 10px;touch-action:none;user-select:none;-webkit-user-select:none}"+
    ".hd-sheet-headtext{min-width:0;flex:1 1 auto}"+
    ".hd-sheet-title{font-size:18px;font-weight:900;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
    ".hd-sheet-sub{font-size:11.5px;font-weight:600;color:#6b7280;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
    "body.hd-dark .hd-sheet-sub{color:#94a3b8}"+
    ".hd-sheet-close{flex:0 0 auto;width:32px;height:32px;padding:0;border:none;border-radius:50%;background:#f1f5f9;color:#475569;font-size:20px;line-height:1;cursor:pointer;display:grid;place-items:center}"+
    "body.hd-dark .hd-sheet-close{background:#1e293b;color:#cbd5e1}"+
    ".hd-sheet-body{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:2px 16px calc(env(safe-area-inset-bottom, 0px) + 24px)}"+
    ".hd-sheet-date{display:inline-flex;align-items:center;padding:4px 10px;border-radius:999px;background:#eef2ff;color:#4338ca;font-size:11px;font-weight:900;letter-spacing:.2px}"+
    "body.hd-dark .hd-sheet-date{background:rgba(99,102,241,.2);color:#c7d2fe}"+
    ".hd-sheet-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0 14px}"+
    ".hd-sheet-stat{padding:10px 6px;border-radius:14px;border:1px solid #e5e7eb;background:#f8fafc;text-align:center}"+
    "body.hd-dark .hd-sheet-stat{background:#0f172a;border-color:#1f2937}"+
    ".hd-sheet-stat b{display:block;font-size:20px;font-weight:900;line-height:1.1}"+
    ".hd-sheet-stat span{display:block;margin-top:3px;font-size:9.5px;font-weight:800;text-transform:uppercase;letter-spacing:.5px;color:#6b7280}"+
    "body.hd-dark .hd-sheet-stat span{color:#94a3b8}"+
    ".hd-sheet-stat.ok b{color:#16a34a}.hd-sheet-stat.bad b{color:#dc2626}.hd-sheet-stat.wait b{color:#64748b}"+
    ".hd-sheet-lbl{font-size:11px;font-weight:900;text-transform:uppercase;letter-spacing:.6px;color:#6b7280;margin:2px 0 8px}"+
    "body.hd-dark .hd-sheet-lbl{color:#94a3b8}"+
    ".hd-sheet-guests{display:flex;flex-direction:column}"+
    ".hd-sheet-guest{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 0;border-bottom:1px solid #f1f5f9}"+
    "body.hd-dark .hd-sheet-guest{border-color:#1f2937}"+
    ".hd-sheet-guest-main{min-width:0;flex:1 1 auto;display:flex;align-items:center}"+
    ".hd-sheet-status{font-size:10.5px;font-weight:800;padding:4px 8px;border-radius:999px;white-space:nowrap;background:#f1f5f9;color:#64748b}"+
    ".hd-sheet-status.yes{background:#dcfce7;color:#166534}.hd-sheet-status.no{background:#fee2e2;color:#b91c1c}"+
    "body.hd-dark .hd-sheet-status{background:#1e293b;color:#94a3b8}"+
    "body.hd-dark .hd-sheet-status.yes{background:rgba(34,197,94,.18);color:#86efac}"+
    "body.hd-dark .hd-sheet-status.no{background:rgba(239,68,68,.18);color:#fca5a5}"+
    ".hd-sheet-note{flex:1 1 100%;font-size:11px;line-height:1.4;color:#6b7280;padding-left:2px}"+
    "body.hd-dark .hd-sheet-note{color:#94a3b8}"+
    ".hd-sheet-empty{padding:11px 13px;border-radius:14px;border:1px dashed #cbd5e1;background:#f8fafc;color:#64748b;font-size:12px;line-height:1.45}"+
    "body.hd-dark .hd-sheet-empty{background:#0f172a;border-color:#334155;color:#94a3b8}"+
    ".hd-sheet-invite-badge{display:inline-flex;align-items:center;padding:5px 10px;border-radius:999px;background:#f5f3ff;border:1px solid #ddd6fe;color:#5b21b6;font-size:11px;font-weight:900}"+
    "body.hd-dark .hd-sheet-invite-badge{background:rgba(124,58,237,.16);border-color:#6d28d9;color:#ddd6fe}"+
    ".hd-sheet-row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:11px 0;border-bottom:1px solid #f1f5f9;font-size:12.5px;color:#6b7280}"+
    "body.hd-dark .hd-sheet-row{border-color:#1f2937;color:#94a3b8}"+
    ".hd-sheet-row b{color:#111827;font-weight:800;text-align:right}"+
    "body.hd-dark .hd-sheet-row b{color:#f1f5f9}"+
    ".hd-sheet-invite-note{font-size:12px;line-height:1.45;color:#6b7280;margin:12px 0 14px}"+
    "body.hd-dark .hd-sheet-invite-note{color:#94a3b8}"+
    ".hd-sheet-action{width:100%;min-height:44px;border:none;border-radius:14px;background:#6366f1;color:#fff;font-family:inherit;font-size:13.5px;font-weight:800;cursor:pointer}"+
    ".hd-sheet-action:active{transform:scale(.99)}"+
    ".hd-guest-pill{display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:2px 10px 2px 3px;border:1px solid #cbd5e1;border-radius:999px;background:#f8fafc;color:#111827;font-size:12px;font-weight:800;line-height:1.2;box-sizing:border-box}"+
    ".hd-guest-pill.no-selfie{padding-left:10px}"+
    "body.hd-dark .hd-guest-pill{background:#1e293b;border-color:#334155;color:#f1f5f9}"+
    ".hd-guest-pill>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"+
    ".hd-guest-selfie-btn{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;min-width:22px;padding:0;border:none;border-radius:50%;overflow:hidden;background:#e2e8f0;cursor:pointer;flex:0 0 22px;-webkit-tap-highlight-color:transparent}"+
    ".hd-guest-selfie-btn img{width:100%;height:100%;object-fit:cover;display:block;border-radius:50%}"+
    ".hd-guest-selfie-btn:active{transform:scale(.94)}"+
    "#hdSelfieLightbox{position:fixed;inset:0;z-index:10120;display:none;align-items:center;justify-content:center;padding:20px;background:rgba(11,14,23,.94);-webkit-backdrop-filter:none;backdrop-filter:none}"+
    "#hdSelfieLightbox.open{display:flex}"+
    "#hdSelfieLightbox img{max-width:92vw;max-height:86vh;width:auto;height:auto;border-radius:20px;border:1px solid rgba(255,255,255,.08);box-shadow:none;object-fit:contain;background:#0f172a}"+
    ".hd-selfie-close{position:absolute;top:max(14px,env(safe-area-inset-top,0px));right:14px;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(15,23,42,.6);color:#fff;font-size:22px;line-height:1;cursor:pointer;display:grid;place-items:center}";
  document.head.appendChild(st);
}
function initEl(){
  if(el)return;
  el=document.createElement("div");
  el.id=OVERLAY_ID;
  el.className="hd-sheet-overlay";
  el.setAttribute("aria-hidden","true");
  el.innerHTML='<div class="hd-sheet" role="dialog" aria-modal="true" aria-labelledby="hdSheetTitle">'+
    '<div class="hd-sheet-grip" data-hd-sheet-drag><span></span><svg class="hd-sheet-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></div>'+
    '<div class="hd-sheet-head" data-hd-sheet-drag><div class="hd-sheet-headtext"><div class="hd-sheet-title" id="hdSheetTitle"></div><div class="hd-sheet-sub"></div></div><button type="button" class="hd-sheet-close" aria-label="Закрыть">×</button></div>'+
    '<div class="hd-sheet-body"></div></div>';
  document.body.appendChild(el);
  sheet=el.querySelector(".hd-sheet");
  bodyEl=el.querySelector(".hd-sheet-body");
  titleEl=el.querySelector(".hd-sheet-title");
  subEl=el.querySelector(".hd-sheet-sub");
  closeBtn=el.querySelector(".hd-sheet-close");
  el.addEventListener("click",function(e){if(e.target===el)closeSheet();});
  closeBtn.addEventListener("click",function(e){e.preventDefault();closeSheet();});
  bodyEl.addEventListener("click",function(e){
    var b=e.target&&e.target.closest?e.target.closest("[data-hd-sheet-open-invite]"):null;
    if(!b)return;
    e.preventDefault();
    var ev=findBySlug(receivedEvents(),currentSlug)||findBySlug(ownEvents(),currentSlug)||{slug:currentSlug,guest:currentOpts&&currentOpts.guest||"",code:currentOpts&&currentOpts.code||""};
    openInvite(ev);
  });
  var dragNodes=el.querySelectorAll("[data-hd-sheet-drag]");
  for(var i=0;i<dragNodes.length;i++)bindDrag(dragNodes[i]);
}
function openInvite(ev){
  if(!ev)return;
  var slug=String(ev.slug||ev.id||"").trim();
  if(!slug)return;
  if(typeof window.hdOpenReceivedInvite==="function"){window.hdOpenReceivedInvite(slug,ev.guest||"",ev.code||"");return;}
  var url="/invite/"+encodeURIComponent(slug);
  if(ev.code)url+="?g="+encodeURIComponent(ev.code);
  else if(ev.guest)url+="?guest="+encodeURIComponent(ev.guest);
  location.href=url;
}
function openEventSheet(slug,opts){
  if(!started){return false;}
  slug=String(slug||"").trim();
  if(!slug)return false;
  opts=opts||{};
  initEl();
  var invited=!!opts.invited,ev=null;
  var ownList=ownEvents(),recList=receivedEvents();
  if(invited){
    ev=findBySlug(recList,slug)||findBySlug(ownList,slug);
    if(!ev)ev={slug:slug,title:"Приглашение",date:"",guest:opts.guest||"",code:opts.code||""};
    if(!ev.guest&&opts.guest)ev.guest=opts.guest;
    if(!ev.code&&opts.code)ev.code=opts.code;
    invited=true;
  }else{
    ev=findBySlug(ownList,slug);
    if(!ev){ev=findBySlug(recList,slug);if(ev)invited=true;}
    if(!ev)ev={slug:slug,title:"Праздник",date:"",guest:opts.guest||"",code:opts.code||""};
  }
  currentSlug=slug;
  currentInvited=invited;
  currentOpts=opts;
  titleEl.textContent=ev.title||"Праздник";
  var parts=[];
  if(ev.date)parts.push(fmtDate(ev.date));
  parts.push(invited?"Приглашение от другого организатора":"Вы организатор");
  subEl.textContent=parts.join(" - ");
  bodyEl.innerHTML=invited?invitedHtml(ev):ownHtml(ev);
  bodyEl.scrollTop=0;
  var wasOpen=el.classList.contains("open");
  var wasClosing=closing;
  if(closeTimer){clearTimeout(closeTimer);closeTimer=0;}
  if(openRaf){cancelAnimationFrame(openRaf);openRaf=0;}
  closing=false;
  sheet.classList.remove("full");
  if(sheet&&sheet.style)sheet.style.removeProperty("height");
  mode="half";
  if(!wasOpen||wasClosing){
    sheet.classList.add("dragging");
    el.classList.add("open");
    el.setAttribute("aria-hidden","false");
    document.body.classList.add("hd-sheet-open");
    if(window.hdPerf&&typeof window.hdPerf.notifyModal==="function"){try{window.hdPerf.notifyModal("sheet",true)}catch(e){}}
    measureSheet();
    applyOffset(sheetFullH||Math.round((window.innerHeight||document.documentElement.clientHeight||800)*0.93));
    try{void sheet.offsetHeight;}catch(e){}
    sheet.classList.remove("dragging");
    openRaf=requestAnimationFrame(function(){
      openRaf=0;
      if(el&&el.classList.contains("open")&&!closing){measureSheet();applyOffset(halfOffset);}
    });
  }else{
    measureSheet();
    applyOffset(halfOffset);
  }
  if(!invited&&typeof window.hdRefreshDashboardFromCloud==="function"){
    try{window.activeDashboardEventId=slug;window.hdRefreshDashboardFromCloud();}catch(e){}
    if(refreshTimer){clearTimeout(refreshTimer);refreshTimer=0;}
    refreshTimer=setTimeout(function(){
      refreshTimer=0;
      if(el&&el.classList.contains("open")&&currentSlug===slug&&!currentInvited){
        try{
          var nh=ownHtml(ev);
          if(nh!==bodyEl.innerHTML)bodyEl.innerHTML=nh;
        }catch(e){}
      }
    },900);
  }
  return true;
}
function openFullSummary(slug){
  if(!slug)return false;
  window.activeDashboardEventId=slug;
  try{if(typeof window.hdTestGo==="function"){window.hdTestGo("dashboard");return true;}}catch(e){}
  try{if(typeof window.openOrganizerDashboard==="function"){window.openOrganizerDashboard();return true;}}catch(e){}
  return false;
}
function measureSheet(){
  if(!sheet)return;
  var vh=window.innerHeight||document.documentElement.clientHeight||800;
  sheetFullH=Math.round(sheet.getBoundingClientRect().height||vh*0.93);
  var halfVisible=Math.max(300,Math.round(vh*0.54));
  if(halfVisible>sheetFullH)halfVisible=sheetFullH;
  halfOffset=Math.max(0,Math.round(sheetFullH-halfVisible));
}
function applyOffset(px){
  if(!sheet)return;
  px=Number(px)||0;
  if(px<0)px=0;
  if(sheetFullH>0&&px>sheetFullH)px=sheetFullH;
  sheetOffset=px;
  sheet.style.setProperty("--sheet-y",px.toFixed(1)+"px");
}
function cancelDragFrame(){
  if(dragRaf){try{cancelAnimationFrame(dragRaf)}catch(e){}dragRaf=0;}
}
function detachMouseDrag(){
  if(mouseMoveHandler){document.removeEventListener("mousemove",mouseMoveHandler);mouseMoveHandler=null;}
  if(mouseUpHandler){document.removeEventListener("mouseup",mouseUpHandler);mouseUpHandler=null;}
}
function onSheetResize(){
  if(!el||!el.classList.contains("open")||closing)return;
  measureSheet();
  if(mode==="full")applyOffset(0);else applyOffset(halfOffset);
}
function finishClose(){
  closeTimer=0;
  closing=false;
  if(!el)return;
  el.classList.remove("open");
  el.setAttribute("aria-hidden","true");
  if(sheet){sheet.classList.remove("full","dragging");sheet.style.removeProperty("--sheet-y");}
  document.body.classList.remove("hd-sheet-open");
  mode="half";
  sheetOffset=0;
}
function closeSheet(instant){
  if(!el)return;
  if(refreshTimer){clearTimeout(refreshTimer);refreshTimer=0;}
  cancelDragFrame();
  detachMouseDrag();
  dragging=false;
  dragMoved=false;
  if(!el.classList.contains("open")){
    if(instant===true)finishClose();
    return;
  }
  if(instant===true){
    if(closeTimer){clearTimeout(closeTimer);closeTimer=0;}
    if(openRaf){cancelAnimationFrame(openRaf);openRaf=0;}
    if(window.hdPerf&&typeof window.hdPerf.notifyModal==="function"){try{window.hdPerf.notifyModal("sheet",false)}catch(e){}}
    finishClose();
    return;
  }
  if(closing)return;
  closing=true;
  if(openRaf){cancelAnimationFrame(openRaf);openRaf=0;}
  measureSheet();
  if(sheet){
    sheet.classList.remove("dragging");
    sheet.classList.remove("full");
    applyOffset(sheetFullH||Math.round((window.innerHeight||document.documentElement.clientHeight||800)*0.93));
  }
  document.body.classList.remove("hd-sheet-open");
  if(window.hdPerf&&typeof window.hdPerf.notifyModal==="function"){try{window.hdPerf.notifyModal("sheet",false)}catch(e){}}
  mode="half";
  closeTimer=setTimeout(finishClose,260);
}
function ensureLightbox(){
  if(document.getElementById(LIGHTBOX_ID))return;
  var lb=document.createElement("div");
  lb.id=LIGHTBOX_ID;
  lb.innerHTML='<button type="button" class="hd-selfie-close" aria-label="Закрыть">×</button><img alt="Селфи гостя">';
  document.body.appendChild(lb);
  lb.addEventListener("click",function(e){
    if(e.target===lb||(e.target.closest&&e.target.closest(".hd-selfie-close")))closeLightbox();
  });
}
function openSelfieLightbox(src){
  src=safeImg(src);
  if(!src)return false;
  ensureLightbox();
  var lb=document.getElementById(LIGHTBOX_ID);
  var img=lb?lb.querySelector("img"):null;
  if(!img)return false;
  img.src=src;
  lb.classList.add("open");
  return true;
}
function closeLightbox(){
  var lb=document.getElementById(LIGHTBOX_ID);
  if(lb)lb.classList.remove("open");
}
function scheduleDrag(clientY){
  dragLastY=clientY;
  if(dragRaf)return;
  dragRaf=requestAnimationFrame(function(){
    dragRaf=0;
    if(!dragging||!sheet)return;
    var dy=dragLastY-dragStartY;
    if(Math.abs(dy)>4)dragMoved=true;
    applyOffset(dragStartOffset+dy);
  });
}
function beginDrag(clientY){
  if(dragging||!sheet)return;
  if(sheetFullH<=0)measureSheet();
  dragging=true;
  dragMoved=false;
  dragStartY=clientY;
  dragLastY=clientY;
  dragStartOffset=sheetOffset;
  sheet.classList.add("dragging");
  cancelDragFrame();
}
function endDrag(){
  if(!dragging)return;
  if(dragRaf){
    cancelDragFrame();
    var dyNow=dragLastY-dragStartY;
    if(Math.abs(dyNow)>4)dragMoved=true;
    applyOffset(dragStartOffset+dyNow);
  }
  dragging=false;
  detachMouseDrag();
  if(dragMoved)suppressClickUntil=Date.now()+450;
  if(!sheet)return;
  sheet.classList.remove("dragging");
  var vh=window.innerHeight||document.documentElement.clientHeight||800;
  var visible=sheetFullH-sheetOffset;
  var upDelta=dragStartOffset-sheetOffset;
  if(visible<vh*0.36){closeSheet();}
  else if(visible>vh*0.68||(dragMoved&&upDelta>70)){
    var slug=currentSlug,invited=currentInvited,opts=currentOpts||{},ev=null;
    if(invited){ev=findBySlug(receivedEvents(),slug)||findBySlug(ownEvents(),slug);}
    else{ev=findBySlug(ownEvents(),slug);}
    closeSheet();
    if(invited){openInvite(ev||{slug:slug,guest:opts.guest||"",code:opts.code||""});}
    else{openFullSummary(slug);}
  }
  else{applyOffset(halfOffset);sheet.classList.remove("full");mode="half";}
}
function bindDrag(node){
  var onTouchStart=function(e){
    if(dragging||!e.touches||e.touches.length!==1)return;
    if(e.target&&e.target.closest&&e.target.closest("button"))return;
    beginDrag(e.touches[0].clientY);
  };
  var onTouchMove=function(e){
    if(!dragging||!e.touches||!e.touches.length)return;
    scheduleDrag(e.touches[0].clientY);
  };
  var onTouchEnd=function(){if(dragging)endDrag();};
  var onMouseDown=function(e){
    if(dragging||e.button!==0)return;
    if(e.target&&e.target.closest&&e.target.closest("button"))return;
    beginDrag(e.clientY);
    mouseMoveHandler=function(ev){if(dragging)scheduleDrag(ev.clientY);};
    mouseUpHandler=function(){if(dragging)endDrag();};
    document.addEventListener("mousemove",mouseMoveHandler,{passive:true});
    document.addEventListener("mouseup",mouseUpHandler,{passive:true});
    try{e.preventDefault();}catch(_){}
  };
  node.addEventListener("touchstart",onTouchStart,{passive:true});
  node.addEventListener("touchmove",onTouchMove,{passive:true});
  node.addEventListener("touchend",onTouchEnd,{passive:true});
  node.addEventListener("touchcancel",onTouchEnd,{passive:true});
  node.addEventListener("mousedown",onMouseDown);
  dragCleanups.push(function(){
    node.removeEventListener("touchstart",onTouchStart);
    node.removeEventListener("touchmove",onTouchMove);
    node.removeEventListener("touchend",onTouchEnd);
    node.removeEventListener("touchcancel",onTouchEnd);
    node.removeEventListener("mousedown",onMouseDown);
  });
}
function stopClick(e){
  if(e.preventDefault)e.preventDefault();
  if(e.stopPropagation)e.stopPropagation();
  if(e.stopImmediatePropagation)e.stopImmediatePropagation();
}
function onDocClick(e){
  if(Date.now()<suppressClickUntil){stopClick(e);return;}
  var target=e.target;
  if(!target||!target.closest)return;
  var sb=target.closest(".hd-guest-selfie-btn");
  if(sb){
    var img=sb.querySelector("img");
    if(img&&img.src){stopClick(e);openSelfieLightbox(img.src);return;}
  }
  if(target.closest("#hdEventSheetOverlay")||target.closest("#hdSelfieLightbox"))return;
  if(target.closest("[data-hd-prof-menu-trigger],[data-hd-prof-menu-popup],[data-hd-prof-menu-action],[data-hd-prof-template],[data-hd-prof-delete]"))return;
  var tile=target.closest(".hd-home-eventtile,.hd-home-summary-card,[data-hd-prof-event],[data-t=\"open-dash\"],[data-t=\"hd-open-invite\"]");
  if(!tile)return;
  var slug=tile.getAttribute("data-slug")||"";
  if(!slug)return;
  var invited=tile.getAttribute("data-invited")==="1"||tile.getAttribute("data-t")==="hd-open-invite"||(tile.classList&&tile.classList.contains("invited"));
  var res=openEventSheet(slug,{invited:invited,guest:tile.getAttribute("data-guest")||"",code:tile.getAttribute("data-code")||""});
  if(res!==false)stopClick(e);
}
function onKey(e){
  if(e.key!=="Escape")return;
  var lb=document.getElementById(LIGHTBOX_ID);
  if(lb&&lb.classList.contains("open")){closeLightbox();return;}
  if(el&&el.classList.contains("open"))closeSheet();
}
function compressGuestSelfie(src,cb){
  try{
    if(!src||typeof cb!=="function")return;
    var str=String(src);
    if(str.indexOf("data:image/")!==0){cb(src);return;}
    if(str.length<12000){cb(src);return;}
    var img=new Image();
    img.onload=function(){
      try{
        var max=512;
        var w=img.naturalWidth||img.width||max;
        var h=img.naturalHeight||img.height||max;
        var scale=Math.min(1,max/Math.max(w,h));
        var cw=Math.max(1,Math.round(w*scale));
        var ch=Math.max(1,Math.round(h*scale));
        var c=document.createElement("canvas");
        c.width=cw;c.height=ch;
        var x=c.getContext("2d");
        if(!x){cb(src);return;}
        x.fillStyle="#111827";x.fillRect(0,0,cw,ch);
        x.drawImage(img,0,0,cw,ch);
        var out=(window.HDMediaOptimizer&&window.HDMediaOptimizer.isEnabled())?window.HDMediaOptimizer.canvasToDataUrl(c):c.toDataURL("image/jpeg",0.84);
        cb(out&&out.length<str.length?out:src);
      }catch(e){cb(src);}
    };
    img.onerror=function(){cb(src);};
    img.src=str;
  }catch(e){cb(src);}
}
window.hdCompressGuestSelfie=compressGuestSelfie;
window.hdOpenEventSheet=function(slug,opts){if(!ENABLED||!started)return false;return openEventSheet(slug,opts);};
window.hdOpenSelfieLightbox=function(src){if(!started)return false;return openSelfieLightbox(src);};
window.hdCloseSelfieLightbox=function(){if(!started)return false;closeLightbox();return true;};
window.hdEventSheet={refresh:function(){if(el&&el.classList.contains("open"))openEventSheet(currentSlug,currentOpts);},close:closeSheet};
function start(){
  if(started)return;
  started=true;
  window.HD_ACTIVE_MODS.event_sheet=!0;
  injectCss();
  document.addEventListener("click",onDocClick,true);
  document.addEventListener("keydown",onKey);
  window.addEventListener("resize",onSheetResize);
}
function stop(){
  if(!started)return;
  started=false;
  document.removeEventListener("click",onDocClick,true);
  document.removeEventListener("keydown",onKey);
  window.removeEventListener("resize",onSheetResize);
  if(refreshTimer){clearTimeout(refreshTimer);refreshTimer=0;}
  if(closeTimer){clearTimeout(closeTimer);closeTimer=0;}
  if(openRaf){cancelAnimationFrame(openRaf);openRaf=0;}
  closing=false;
  cancelDragFrame();
  detachMouseDrag();
  for(var di=0;di<dragCleanups.length;di++){try{dragCleanups[di]()}catch(_){}}
  dragCleanups=[];
  closeSheet(true);
  closeLightbox();
  var css=document.getElementById(CSS_ID);
  if(css&&css.parentNode)css.parentNode.removeChild(css);
  if(el&&el.parentNode)el.parentNode.removeChild(el);
  el=null;sheet=null;bodyEl=null;titleEl=null;subEl=null;closeBtn=null;
}
if(window.HD&&typeof HD.registerModule==="function"){
  HD.registerModule("event_sheet",{enabled:ENABLED,init:start,dispose:stop});
}else{
  if(ENABLED){
    if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);
    else start();
  }
}
})();
