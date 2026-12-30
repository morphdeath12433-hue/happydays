window.HD_ACTIVE_MODS=window.HD_ACTIVE_MODS||{};
(function(){
"use strict";
if(window.__hdProfileHubLoaded)return;
window.__hdProfileHubLoaded=!0;
var ENABLED=window.HD_ACTIVE_MODS.profile_hub!==false;
if(ENABLED)window.HD_ACTIVE_MODS.profile_hub=!0;
var CSS_ID="hdProfileHubCss";
var RECEIVED_KEY="hd_received_invites_v1";
var started=false,scheduled=false,mo=null,timer=null;
var openMenu=null,openMenuBtn=null,openMenuSlug="",menuCloseTimer=null;
var activeTab="own";
var textRestore=new Map();
var emojiRestore=[];
var rowRestore=[];
var PATHS={
  calendar:'<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  mail:'<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3.5 7l8.5 6.5L20.5 7"/>',
  check:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16.5 9.5"/>',
  cross:'<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
  pencil:'<path d="M4 20l1-4.5L16.5 4 20 7.5 8.5 19z"/>',
  link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2"/>',
  user:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20.5c0-3.8 3.1-6 7-6s7 2.2 7 6"/>',
  file:'<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M9.5 12h5M9.5 15.5h5"/>',
  spark:'<path d="M12 2.6l2.2 6.2 6.2 2.2-6.2 2.2L12 19.4l-2.2-6.2L3.6 11l6.2-2.2z"/><path d="M18.8 15.4l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
  chevron:'<path d="M9 6l6 6-6 6"/>'
};
var EMOJI_MAP={"📋":"file","✅":"check","❌":"cross","✏️":"pencil","✏":"pencil","🔗":"link","👤":"user","✨":"spark"};
function icon(name,size,cls){
  var s=Number(size)||18;
  return '<svg class="'+(cls||"hd-ph-ico")+'" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(PATHS[name]||PATHS.file)+'</svg>';
}
function moreDotsIcon(){
  return '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>';
}
function esc(v){
  return String(v==null?"":v).replace(/[&<>"']/g,function(ch){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch];});
}
function readJson(key,fallback){
  try{
    var raw=localStorage.getItem(key);
    if(!raw)return fallback;
    var val=JSON.parse(raw);
    return val==null?fallback:val;
  }catch(e){return fallback;}
}
function writeJson(key,val){
  try{localStorage.setItem(key,JSON.stringify(val));}catch(e){}
}
function injectCss(){
  if(document.getElementById(CSS_ID))return;
  var st=document.createElement("style");
  st.id=CSS_ID;
  st.textContent=".hd-prof-card{margin:0 0 12px;padding:14px;border-radius:22px;background:#fff;border:1px solid #e5e7eb;box-shadow:0 10px 30px rgba(15,23,42,.055)}"+
    "body.hd-dark .hd-prof-card{background:#111827;border-color:#1f2937;box-shadow:none}"+
    ".hd-prof-seg{display:grid!important;grid-template-columns:1fr 1fr!important;gap:4px!important;padding:4px!important;margin:0!important;border-radius:999px!important;background:#f1f5f9!important;border:1px solid #e5e7eb!important;box-shadow:none!important}"+
    ".hd-prof-seg-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:40px;padding:8px 10px;border:1px solid transparent;border-radius:999px;background:transparent;color:#64748b;font-family:inherit;font-size:12.5px;font-weight:800;line-height:1.15;cursor:pointer;white-space:normal;text-align:center;-webkit-tap-highlight-color:transparent;transition:background .15s ease,color .15s ease,box-shadow .15s ease}"+
    ".hd-prof-seg-btn.active{background:#eef2ff;color:#4338ca;border-color:#c7d2fe;box-shadow:0 1px 4px rgba(99,102,241,.12)}"+
    "body.hd-dark .hd-prof-seg{background:#0f172a!important;border-color:#1f2937!important}"+
    "body.hd-dark .hd-prof-seg-btn{color:#94a3b8}"+
    "body.hd-dark .hd-prof-seg-btn.active{background:#1e293b;color:#c7d2fe;border-color:#334155;box-shadow:0 1px 4px rgba(0,0,0,.25)}"+
    ".hd-prof-list{display:flex;flex-direction:column;gap:6px;margin:10px 0 0}"+
    ".hd-prof-item{display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;padding:6px 10px;min-height:44px;border-radius:12px;border:1px solid #e5e7eb;background:#fff;color:#111827;text-align:left;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;box-shadow:none}"+
    "body.hd-dark .hd-prof-item{background:#111827;border-color:#1f2937;color:#f1f5f9;box-shadow:none}"+
    ".hd-prof-item.invited{border-color:#ddd6fe;background:#faf5ff}"+
    "body.hd-dark .hd-prof-item.invited{background:rgba(99,102,241,.1);border-color:#4338ca}"+
    ".hd-prof-item-date{flex:0 0 58px;font-size:11px;font-weight:900;letter-spacing:.1px;color:#6366f1;font-variant-numeric:tabular-nums;white-space:nowrap}"+
    "body.hd-dark .hd-prof-item-date{color:#c7d2fe}"+
    ".hd-prof-item-body{min-width:0;flex:1;display:flex;flex-direction:column;gap:2px}"+
    ".hd-prof-item-title{font-size:12.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
    ".hd-prof-item-sub{font-size:10px;font-weight:600;color:#6b7280;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
    "body.hd-dark .hd-prof-item-sub{color:#94a3b8}"+
    ".hd-prof-item-ico{flex:0 0 auto;color:#94a3b8;display:inline-flex}"+
    ".hd-prof-own-row{display:flex;flex-direction:column;gap:5px}"+
    ".hd-prof-own-row .hd-prof-item{min-height:48px}"+
    ".hd-prof-own-card{padding:2px 4px 2px 10px;gap:6px;border-radius:14px}"+
    ".hd-prof-own-actions{display:flex;align-items:center;justify-content:center;flex:0 0 auto;margin-left:0}"+
    ".hd-prof-more{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;min-width:44px;min-height:44px;padding:0;margin:0;border:0;border-radius:999px;background:transparent;color:#64748b;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background-color .15s ease,color .15s ease,transform .08s ease}"+
    ".hd-prof-more svg{display:block;width:22px;height:22px;flex:0 0 22px;pointer-events:none}"+
    ".hd-prof-more:active{transform:scale(.94)}"+
    ".hd-prof-more:hover,.hd-prof-more[aria-expanded='true']{background:#eef2ff;color:#4338ca}"+
    "body.hd-dark .hd-prof-more{color:#94a3b8}"+
    "body.hd-dark .hd-prof-more:hover,body.hd-dark .hd-prof-more[aria-expanded='true']{background:#1e293b;color:#c7d2fe}"+
    ".hd-prof-menu{position:fixed;z-index:10040;width:196px;max-width:calc(100vw - 16px);padding:6px;border-radius:18px;background:#ffffff;border:1px solid #e5e7eb;box-shadow:0 16px 40px rgba(15,23,42,.18),0 2px 8px rgba(15,23,42,.08);box-sizing:border-box;display:flex;flex-direction:column;gap:2px;font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;opacity:1;transform:none;pointer-events:auto}"+
    "body.hd-dark .hd-prof-menu{background:#111827;border-color:#334155;box-shadow:0 18px 44px rgba(0,0,0,.5),0 2px 8px rgba(0,0,0,.3)}"+
    ".hd-prof-menu-item{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:0 12px;margin:0;box-sizing:border-box;border:0;border-radius:12px;background:transparent;color:#111827;font-family:inherit;font-size:14px;font-weight:700;line-height:1.2;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent}"+
    ".hd-prof-menu-item svg{display:block;flex:0 0 18px;width:18px;height:18px;color:#64748b;pointer-events:none}"+
    ".hd-prof-menu-item:hover,.hd-prof-menu-item:active{background:#f1f5f9}"+
    "body.hd-dark .hd-prof-menu-item{color:#f1f5f9}"+
    "body.hd-dark .hd-prof-menu-item svg{color:#94a3b8}"+
    "body.hd-dark .hd-prof-menu-item:hover,body.hd-dark .hd-prof-menu-item:active{background:#1e293b}"+
    ".hd-prof-menu-sep{height:1px;margin:4px 6px;background:#e5e7eb}"+
    "body.hd-dark .hd-prof-menu-sep{background:#334155}"+
    ".hd-prof-menu-item.danger{color:#dc2626;background:rgba(239,68,68,.07)}"+
    ".hd-prof-menu-item.danger svg{color:#dc2626}"+
    ".hd-prof-menu-item.danger:hover,.hd-prof-menu-item.danger:active{background:rgba(239,68,68,.14)}"+
    "body.hd-dark .hd-prof-menu-item.danger{color:#f87171;background:rgba(248,113,113,.10)}"+
    "body.hd-dark .hd-prof-menu-item.danger svg{color:#f87171}"+
    "body.hd-dark .hd-prof-menu-item.danger:hover,body.hd-dark .hd-prof-menu-item.danger:active{background:rgba(248,113,113,.18)}"+
    ".hd-prof-empty{padding:9px 12px;border-radius:12px;border:1px dashed #cbd5e1;color:#64748b;font-size:12px;line-height:1.4;background:#f8fafc}"+
    "body.hd-dark .hd-prof-empty{background:#0f172a;border-color:#334155;color:#94a3b8}"+
    ".hd-ph-ico{display:inline-block;vertical-align:-3px;flex:0 0 auto}"+
    ".hd-ph-inline-ico{display:inline-flex;align-items:center;justify-content:center;vertical-align:-2px;margin:0 2px;color:inherit}"+
    ".hd-ph-inline-ico svg{display:block}";
  document.head.appendChild(st);
}
function dateTs(d){
  var s=String(d||"").trim();
  var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if(m)return new Date(Number(m[1]),Number(m[2])-1,Number(m[3]),12).getTime();
  m=/^(\d{2})\.(\d{2})\.(\d{4})$/.exec(s);
  if(m)return new Date(Number(m[3]),Number(m[2])-1,Number(m[1]),12).getTime();
  return NaN;
}
function fmtDate(d){
  var s=String(d||"").trim();
  var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if(m)return m[3]+"."+m[2]+"."+m[1].slice(2);
  m=/^(\d{2})\.(\d{2})\.(\d{4})$/.exec(s);
  if(m)return m[1]+"."+m[2]+"."+m[3].slice(2);
  return s||"Дата не выбрана";
}
function sortEvents(list){
  var td=new Date();td.setHours(0,0,0,0);var today=td.getTime();
  function rank(ev){
    var t=dateTs(ev.date);
    if(isNaN(t))return 2;
    return t<today?1:0;
  }
  list.sort(function(x,y){
    var rx=rank(x),ry=rank(y);
    if(rx!==ry)return rx-ry;
    var tx=dateTs(x.date),ty=dateTs(y.date);
    if(isNaN(tx)&&isNaN(ty))return 0;
    if(rx===1)return ty-tx;
    return tx-ty;
  });
  return list;
}
function collectOwnEvents(){
  var out=[],seen={};
  function add(ev){
    if(!ev)return;
    var slug=String(ev.slug||ev.id||"").trim();
    if(!slug)return;
    var rawId=String(ev.id||"").trim();
    var existing=seen[slug]||(rawId&&seen[rawId])||null;
    if(existing){
      if(!existing.title&&(ev.title||ev.badge))existing.title=String(ev.title||ev.badge).trim();
      if(!existing.date&&(ev.date||ev.event_date))existing.date=String(ev.date||ev.event_date).trim();
      return;
    }
    var item={id:slug,slug:slug,rawId:rawId,title:String(ev.title||ev.badge||"Праздник").trim()||"Праздник",date:String(ev.date||ev.event_date||"").trim()};
    out.push(item);
    seen[slug]=item;
    if(rawId)seen[rawId]=item;
  }
  try{if(Array.isArray(window.hdCloudEventsPool))window.hdCloudEventsPool.forEach(add);}catch(e){}
  try{var saved=readJson("hd_my_events_v1",[]);if(Array.isArray(saved))saved.forEach(add);}catch(e){}
  try{if(typeof window.getOrganizerEventsPool==="function"){var gp=window.getOrganizerEventsPool();if(Array.isArray(gp))gp.forEach(add);}}catch(e){}
  return out;
}
function receivedEvents(){
  var own=collectOwnEvents(),ownSet={};
  own.forEach(function(ev){ownSet[ev.slug]=1;if(ev.rawId)ownSet[ev.rawId]=1;});
  var arr=readJson(RECEIVED_KEY,[]);
  if(!Array.isArray(arr))arr=[];
  var out=[],seen={};
  arr.forEach(function(ev){
    if(!ev)return;
    var slug=String(ev.slug||ev.id||"").trim();
    if(!slug||seen[slug]||ownSet[slug]||!Number(ev.verifiedAt))return;
    seen[slug]=1;
    out.push({id:slug,slug:slug,title:String(ev.title||"Праздник").trim()||"Праздник",date:String(ev.date||"").trim(),guest:String(ev.guest||"").trim(),code:String(ev.code||"").trim(),receivedAt:Number(ev.receivedAt)||0});
  });
  return sortEvents(out);
}
function rememberReceivedInvite(inv){
  if(!inv)return false;
  var slug=String(inv.slug||inv.id||"").trim();
  if(!slug)return false;
  var arr=readJson(RECEIVED_KEY,[]);
  if(!Array.isArray(arr))arr=[];
  var entry={slug:slug,title:String(inv.title||inv.badge||"Праздник").trim()||"Праздник",date:String(inv.date||inv.event_date||"").trim(),guest:String(inv.guest||inv.guest_name||window.hdGuestName||"").trim(),code:String(inv.code||inv.guest_code||window.hdGuestCode||"").trim(),receivedAt:Date.now(),verifiedAt:Date.now()};
  var idx=-1;
  for(var i=0;i<arr.length;i++){if(arr[i]&&String(arr[i].slug||arr[i].id||"")===slug){idx=i;break;}}
  if(idx>=0){
    var prev=arr[idx];
    entry.receivedAt=Number(prev.receivedAt)||entry.receivedAt;
    if(!entry.guest&&prev.guest)entry.guest=String(prev.guest);
    if(!entry.code&&prev.code)entry.code=String(prev.code);
    arr[idx]=entry;
  }else{
    arr.unshift(entry);
  }
  if(arr.length>60)arr.length=60;
  writeJson(RECEIVED_KEY,arr);
  schedule();
  return true;
}
function openReceivedInvite(slug,guest,code){
  slug=String(slug||"").trim();
  if(!slug)return false;
  if(window.hdGuestRouter&&typeof window.hdGuestRouter.open==="function"){try{if(window.hdGuestRouter.open(slug,guest,code))return true;}catch(e){}}
  var url="/invite/"+encodeURIComponent(slug);
  if(code)url+="?g="+encodeURIComponent(code);
  else if(guest)url+="?guest="+encodeURIComponent(guest);
  location.href=url;
  return true;
}
function forgetReceivedInvite(slug){
  slug=String(slug||"").trim();
  if(!slug)return false;
  var arr=readJson(RECEIVED_KEY,[]);
  if(!Array.isArray(arr))return false;
  var next=arr.filter(function(x){return String(x&&(x.slug||x.id)||"").trim()!==slug;});
  if(next.length===arr.length)return false;
  writeJson(RECEIVED_KEY,next);
  try{window.dispatchEvent(new CustomEvent("hd-received-invites-changed"));}catch(e){}
  try{schedule();}catch(e){}
  return true;
}
var invitesValidating=false,invitesValidatedAt=0;
function validateReceivedInvites(force){
  if(invitesValidating)return;
  if(!force&&Date.now()-invitesValidatedAt<12e4)return;
  if(typeof window.hdRpc!=="function")return;
  var arr=readJson(RECEIVED_KEY,[]);
  if(!Array.isArray(arr)||!arr.length){invitesValidatedAt=Date.now();return;}
  invitesValidating=true;
  var pending=arr.length,changed=false;
  function finish(){
    invitesValidating=false;invitesValidatedAt=Date.now();
    if(changed){try{window.dispatchEvent(new CustomEvent("hd-received-invites-changed"));}catch(e){}try{schedule();}catch(e){}}
  }
  arr.forEach(function(inv){
    (function(entry){
      var slug=String(entry&&(entry.slug||entry.id)||"").trim();
      if(!slug){if(--pending<=0)finish();return;}
      var timeout=new Promise(function(_,reject){setTimeout(function(){reject(new Error("TIMEOUT"));},8000);});
      Promise.race([Promise.resolve(window.hdRpc("hd_get_invitation",{p_slug:slug,p_guest:String(entry.code||"").trim()||null})),timeout]).then(function(r){
        var cur=readJson(RECEIVED_KEY,[]);
        if(!Array.isArray(cur))return;
        var missing=r&&(r.status===404||(r.ok&&!r.data)||(r.data&&r.data.ok===false&&r.data.error==="NOT_FOUND"));
        if(missing){
          var next=cur.filter(function(x){return String(x&&(x.slug||x.id)||"").trim()!==slug;});
          if(next.length!==cur.length){writeJson(RECEIVED_KEY,next);changed=true;}
          return;
        }
        if(r&&r.ok&&r.data&&typeof r.data==="object"){
          var d=r.data,idx=-1;
          for(var i=0;i<cur.length;i++){if(String(cur[i]&&(cur[i].slug||cur[i].id)||"").trim()===slug){idx=i;break;}}
          if(idx>=0){
            var e=cur[idx];
            if(!Number(e.verifiedAt)||e.title!==((d.title||d.badge||e.title)||"")||e.date!==((d.event_date||e.date)||"")){
              var upd=Object.assign({},e,{verifiedAt:Number(e.verifiedAt)||Date.now()});
              if(d.title||d.badge)upd.title=String(d.title||d.badge).trim()||upd.title;
              if(d.event_date)upd.date=String(d.event_date).trim();
              if(d.guest_name&&!upd.guest)upd.guest=String(d.guest_name).trim();
              cur[idx]=upd;writeJson(RECEIVED_KEY,cur);changed=true;
            }
          }
        }
      }).catch(function(){}).then(function(){if(--pending<=0)finish();});
    })(inv);
  });
}
window.hdRememberReceivedInvite=rememberReceivedInvite;
window.hdForgetReceivedInvite=forgetReceivedInvite;
window.hdValidateReceivedInvites=validateReceivedInvites;
window.hdGetReceivedInvites=receivedEvents;
window.hdGetOwnedEvents=function(){return sortEvents(collectOwnEvents());};
window.hdOpenReceivedInvite=openReceivedInvite;
function itemHtml(ev,invited){
  var slug=String(ev.slug||ev.id||"").trim();
  if(invited){
    var attrs=' data-hd-prof-open-invite="1" data-hd-prof-event="1" data-invited="1" data-slug="'+esc(slug)+'" data-guest="'+esc(ev.guest||"")+'" data-code="'+esc(ev.code||"")+'"';
    var sub="Вас пригласили"+(ev.guest?" как "+ev.guest:"");
    return '<button type="button" class="hd-prof-item invited"'+attrs+'>'+
      '<span class="hd-prof-item-date">'+esc(fmtDate(ev.date))+'</span>'+
      '<span class="hd-prof-item-body"><span class="hd-prof-item-title">'+esc(ev.title||"Праздник")+'</span><span class="hd-prof-item-sub">'+esc(sub)+'</span></span>'+
      '</button>';
  }
  return '<div class="hd-prof-own-row">'+
    '<div class="hd-prof-item hd-prof-own-card" role="button" tabindex="0" data-hd-prof-event="1" data-slug="'+esc(slug)+'">'+
      '<span class="hd-prof-item-date">'+esc(fmtDate(ev.date))+'</span>'+
      '<span class="hd-prof-item-body"><span class="hd-prof-item-title">'+esc(ev.title||"Праздник")+'</span><span class="hd-prof-item-sub">Вы организатор</span></span>'+
      '<span class="hd-prof-own-actions">'+
        '<button type="button" class="hd-prof-more" data-hd-prof-menu-trigger="1" data-slug="'+esc(slug)+'" aria-haspopup="menu" aria-expanded="false" aria-label="Действия с праздником" title="Действия">'+moreDotsIcon()+'</button>'+
      '</span>'+
    '</div>'+
  '</div>';
}
function listHtml(tab){
  var list=tab==="invited"?receivedEvents():sortEvents(collectOwnEvents());
  list=tab==="invited"?list.slice(0,5):list.slice(0,30);
  if(!list.length){
    return '<div class="hd-prof-empty">'+(tab==="invited"
      ?"Пока нет полученных приглашений. Когда вы откроете приглашение по ссылке, оно появится здесь."
      :"Пока нет созданных праздников. Создайте приглашение в разделе Создать.")+'</div>';
  }
  var html="";
  for(var i=0;i<list.length;i++)html+=itemHtml(list[i],tab==="invited");
  return html;
}
function updateRow(row){
  var list=row._hdProfList;
  if(!list||!list.parentNode){
    list=document.createElement("div");
    list.className="hd-prof-list";
    list.setAttribute("data-hd-prof-list","1");
    if(row.parentNode)row.parentNode.insertBefore(list,row.nextSibling);
    row._hdProfList=list;
  }
  var btns=row.querySelectorAll("[data-hd-prof-tab]");
  for(var i=0;i<btns.length;i++){
    var on=btns[i].getAttribute("data-hd-prof-tab")===activeTab;
    btns[i].classList.toggle("active",on);
    btns[i].setAttribute("aria-selected",on?"true":"false");
  }
  var html=listHtml(activeTab);
  if(list._hdHtml!==html){closeMenu();list.innerHTML=html;list._hdHtml=html;}
}
function enhanceProfile(){
  var view=document.getElementById("hdTView");
  if(!view)return;
  var poolBtn=view.querySelector('[data-hd-prof-tab="own"],[data-t="open-pool"]');
  if(!poolBtn)return;
  var row=poolBtn.parentNode;
  if(row&&row.getAttribute("data-hd-prof-actions")==="1"){updateRow(row);return;}
  if(!row)return;
  var rec={
    row:row,
    cls:row.className,
    style:row.getAttribute("style"),
    btnClass:poolBtn.className,
    btnHtml:poolBtn.innerHTML,
    btnDataT:poolBtn.getAttribute("data-t"),
    card:null,
    second:null,
    list:null
  };
  var card=document.createElement("div");
  card.className="hd-prof-card";
  if(row.parentNode)row.parentNode.insertBefore(card,row);
  card.appendChild(row);
  rec.card=card;
  row.className="hd-prof-seg";
  row.setAttribute("data-hd-prof-actions","1");
  row.setAttribute("role","tablist");
  row.setAttribute("aria-label","Праздники");
  poolBtn.className="hd-prof-seg-btn";
  poolBtn.setAttribute("data-hd-prof-tab","own");
  poolBtn.setAttribute("role","tab");
  poolBtn.removeAttribute("data-t");
  poolBtn.innerHTML=icon("calendar",18)+"<span>Я организую</span>";
  var second=document.createElement("button");
  second.type="button";
  second.className="hd-prof-seg-btn";
  second.setAttribute("data-hd-prof-tab","invited");
  second.setAttribute("role","tab");
  second.innerHTML=icon("mail",18)+"<span>Меня пригласили</span>";
  row.appendChild(second);
  rec.second=second;
  var list=document.createElement("div");
  list.className="hd-prof-list";
  list.setAttribute("data-hd-prof-list","1");
  card.appendChild(list);
  rec.list=list;
  row._hdProfList=list;
  rowRestore=rowRestore.filter(function(r){return r&&r.row&&(r.card?r.card.parentNode:r.row.parentNode);});
  rowRestore.push(rec);
  updateRow(row);
}
function replaceText(txt){
  if(!txt)return txt;
  return txt
    .replace(/Мои мероприятия/g,"Мои приглашения")
    .replace(/Мои праздники/g,"Мои приглашения")
    .replace(/опубликованных мероприятий/g,"опубликованных приглашений")
    .replace(/свои мероприятия/g,"свои приглашения")
    .replace(/загрузить мероприятия/g,"загрузить приглашения");
}
function transformPoolNode(node){
  var p=node.parentNode;
  if(!p)return;
  var tag=p.nodeName;
  if(tag==="SCRIPT"||tag==="STYLE"||tag==="TEXTAREA"||tag==="INPUT"||tag==="OPTION")return;
  if(p.closest&&p.closest("svg,[data-hd-ph-ico]"))return;
  var raw=node.nodeValue;
  if(!raw)return;
  var txt=replaceText(raw);
  var parts=txt.split(/(📋|✅|❌|✏️|✏|🔗|👤|✨)/);
  if(parts.length===1){
    if(txt!==raw){
      textRestore.set(node,{orig:raw,cur:txt});
      node.nodeValue=txt;
    }
    return;
  }
  var frag=document.createDocumentFragment();
  var nodes=[];
  for(var i=0;i<parts.length;i++){
    var part=parts[i];
    if(!part)continue;
    var key=EMOJI_MAP[part];
    if(key){
      var span=document.createElement("span");
      span.className="hd-ph-inline-ico";
      span.setAttribute("data-hd-ph-ico","1");
      span.innerHTML=icon(key,13);
      frag.appendChild(span);
      nodes.push(span);
    }else{
      var tn=document.createTextNode(part);
      frag.appendChild(tn);
      nodes.push(tn);
    }
  }
  p.replaceChild(frag,node);
  emojiRestore.push({parent:p,nodes:nodes,orig:raw});
}
function scanSubtree(root){
  if(!root)return;
  if(root.nodeType===3){transformPoolNode(root);return;}
  var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null,false);
  var nodes=[],n;
  while((n=walker.nextNode()))nodes.push(n);
  for(var i=0;i<nodes.length;i++)transformPoolNode(nodes[i]);
}
function enhancePool(){
  var pool=document.getElementById("screenPool");
  if(pool)scanSubtree(pool);
  var tab=document.getElementById("tabBtn0");
  if(tab)scanSubtree(tab);
}
function restorePool(){
  if(mo){mo.disconnect();}
  for(var i=emojiRestore.length-1;i>=0;i--){
    var rec=emojiRestore[i];
    if(!rec||!rec.parent||!rec.nodes||!rec.nodes.length)continue;
    var ok=true;
    for(var j=0;j<rec.nodes.length;j++){
      if(rec.nodes[j].parentNode!==rec.parent){ok=false;break;}
    }
    if(!ok)continue;
    rec.parent.insertBefore(document.createTextNode(rec.orig),rec.nodes[0]);
    for(var k=0;k<rec.nodes.length;k++){
      if(rec.nodes[k].parentNode===rec.parent)rec.parent.removeChild(rec.nodes[k]);
    }
  }
  emojiRestore.length=0;
  textRestore.forEach(function(rec,node){
    if(node&&node.parentNode&&node.nodeValue===rec.cur)node.nodeValue=rec.orig;
  });
  textRestore.clear();
}
function restoreProfile(){
  for(var i=rowRestore.length-1;i>=0;i--){
    var rec=rowRestore[i];
    if(!rec||!rec.row)continue;
    if(rec.row._hdProfList&&rec.row._hdProfList.parentNode)rec.row._hdProfList.parentNode.removeChild(rec.row._hdProfList);
    if(rec.list&&rec.list.parentNode)rec.list.parentNode.removeChild(rec.list);
    if(rec.second&&rec.second.parentNode)rec.second.parentNode.removeChild(rec.second);
    if(rec.card&&rec.card.parentNode){
      if(rec.row.parentNode===rec.card)rec.card.parentNode.insertBefore(rec.row,rec.card);
      rec.card.parentNode.removeChild(rec.card);
    }
    var first=rec.row.querySelector('[data-hd-prof-tab="own"]');
    if(first){
      first.className=rec.btnClass;
      first.innerHTML=rec.btnHtml;
      first.removeAttribute("data-hd-prof-tab");
      first.removeAttribute("role");
      first.removeAttribute("aria-selected");
      if(rec.btnDataT!=null)first.setAttribute("data-t",rec.btnDataT);
    }
    rec.row.className=rec.cls;
    if(rec.style==null)rec.row.removeAttribute("style");else rec.row.setAttribute("style",rec.style);
    rec.row.removeAttribute("data-hd-prof-actions");
    rec.row.removeAttribute("role");
    rec.row.removeAttribute("aria-label");
  }
  rowRestore.length=0;
}
function switchTab(tab){
  if(tab!=="own"&&tab!=="invited")return;
  activeTab=tab;
  var rows=document.querySelectorAll('[data-hd-prof-actions="1"]');
  for(var i=0;i<rows.length;i++)updateRow(rows[i]);
}
function schedule(){
  if(scheduled||!started)return;
  scheduled=true;
  if(typeof requestAnimationFrame==="function")requestAnimationFrame(run);
  else setTimeout(run,16);
}
function run(){
  scheduled=false;
  if(!started)return;
  enhanceProfile();
  enhancePool();
}
function stopClick(e){
  if(e.preventDefault)e.preventDefault();
  if(e.stopPropagation)e.stopPropagation();
  if(e.stopImmediatePropagation)e.stopImmediatePropagation();
}
function closeMenu(){
  if(menuCloseTimer){clearTimeout(menuCloseTimer);menuCloseTimer=null;}
  if(openMenuBtn){try{openMenuBtn.setAttribute("aria-expanded","false");}catch(e){}}
  openMenu=null;openMenuBtn=null;openMenuSlug="";
  var old=document.querySelectorAll("[data-hd-prof-menu-popup]");
  for(var i=0;i<old.length;i++){try{if(old[i].parentNode)old[i].parentNode.removeChild(old[i]);}catch(e){}}
}
function openMenuFor(btn,slug){
  slug=String(slug||"").trim();
  if(!btn||!slug)return;
  closeMenu();
  var menu=document.createElement("div");
  menu.className="hd-prof-menu";
  menu.setAttribute("role","menu");
  menu.setAttribute("data-hd-prof-menu-popup","1");
  menu.setAttribute("data-slug",slug);
  menu.innerHTML='<button type="button" class="hd-prof-menu-item" role="menuitem" data-hd-prof-menu-action="edit" data-slug="'+esc(slug)+'">'+icon("pencil",18)+'<span>Изменить</span></button>'+
    '<button type="button" class="hd-prof-menu-item" role="menuitem" data-hd-prof-menu-action="template" data-slug="'+esc(slug)+'">'+icon("file",18)+'<span>Шаблон</span></button>'+
    '<div class="hd-prof-menu-sep" role="separator"></div>'+
    '<button type="button" class="hd-prof-menu-item danger" role="menuitem" data-hd-prof-menu-action="delete" data-slug="'+esc(slug)+'">'+icon("cross",18)+'<span>Удалить</span></button>';
  document.body.appendChild(menu);
  btn.setAttribute("aria-expanded","true");
  openMenu=menu;openMenuBtn=btn;openMenuSlug=slug;
  function place(){
    if(!openMenu||openMenu!==menu)return;
    var r=btn.getBoundingClientRect();
    var mw=menu.offsetWidth||196;
    var mh=menu.offsetHeight||156;
    var gap=6,edge=8;
    var left=r.right-mw;
    if(left<edge)left=edge;
    if(left+mw>window.innerWidth-edge)left=window.innerWidth-edge-mw;
    var top=r.bottom+gap;
    var origin="top right";
    if(top+mh>window.innerHeight-edge&&r.top-gap-mh>=edge){
      top=r.top-gap-mh;
      origin="bottom right";
    }
    if(top<edge)top=edge;
    if(top+mh>window.innerHeight-edge)top=Math.max(edge,window.innerHeight-edge-mh);
    menu.style.left=Math.round(left)+"px";
    menu.style.top=Math.round(top)+"px";
    menu.style.transformOrigin=origin;
  }
  place();
  menu.classList.add("open");
}
function runMenuAction(action,slug){
  slug=String(slug||"").trim();
  if(!slug)return;
  if(action==="edit"){
    if(typeof window.hdEditInvitation==="function"){
      try{var ep=window.hdEditInvitation(slug);if(ep&&typeof ep.catch==="function")ep.catch(function(){});}catch(e){}
    }else if(typeof showToast==="function"){showToast("Редактирование сейчас недоступно");}
    return;
  }
  if(action==="template"){
    if(typeof window.loadTemplateFromProfile==="function")window.loadTemplateFromProfile(slug);
    return;
  }
  if(action==="delete"){
    if(typeof window.deleteEventFromProfile==="function"){
      try{var pr=window.deleteEventFromProfile(slug);if(pr&&typeof pr.then==="function")pr.then(function(){setTimeout(schedule,100);});else setTimeout(schedule,600);}catch(e){}
    }
  }
}
function onMenuKeyDown(e){
  if((e.key==="Escape"||e.key==="Esc")&&openMenu){try{e.preventDefault();}catch(_){}closeMenu();}
}
function onMenuViewportChange(){
  if(openMenu)closeMenu();
}
function onClick(e){
  var target=e.target;
  if(!target||!target.closest)return;
  var menuTrigger=target.closest("[data-hd-prof-menu-trigger]");
  if(menuTrigger){
    stopClick(e);
    if(openMenuBtn===menuTrigger)closeMenu();
    else openMenuFor(menuTrigger,menuTrigger.getAttribute("data-slug")||"");
    return;
  }
  var menuAction=target.closest("[data-hd-prof-menu-action]");
  if(menuAction){
    stopClick(e);
    var mAct=menuAction.getAttribute("data-hd-prof-menu-action")||"";
    var mSlug=menuAction.getAttribute("data-slug")||"";
    closeMenu();
    runMenuAction(mAct,mSlug);
    return;
  }
  if(openMenu&&!target.closest("[data-hd-prof-menu-popup]"))closeMenu();
  var tab=target.closest("[data-hd-prof-tab]");
  if(tab){
    stopClick(e);
    switchTab(tab.getAttribute("data-hd-prof-tab"));
    return;
  }
  var tplBtn=target.closest("[data-hd-prof-template]");
  if(tplBtn){
    stopClick(e);
    var tplSlug=tplBtn.getAttribute("data-slug")||"";
    if(typeof window.loadTemplateFromProfile==="function")window.loadTemplateFromProfile(tplSlug);
    return;
  }
  var delBtn=target.closest("[data-hd-prof-delete]");
  if(delBtn){
    stopClick(e);
    var delSlug=delBtn.getAttribute("data-slug")||"";
    if(typeof window.deleteEventFromProfile==="function"){
      try{var pr=window.deleteEventFromProfile(delSlug);if(pr&&typeof pr.then==="function")pr.then(function(){setTimeout(schedule,100);});else setTimeout(schedule,600);}catch(err){}
    }
    return;
  }
  var evBtn=target.closest("[data-hd-prof-event]");
  var invBtn=target.closest("[data-hd-prof-open-invite]");
  if(evBtn||invBtn){
    var node=evBtn||invBtn;
    var invited=node.getAttribute("data-invited")==="1"||!!node.getAttribute("data-hd-prof-open-invite");
    var slug=node.getAttribute("data-slug")||"";
    if(window.HD_ACTIVE_MODS&&window.HD_ACTIVE_MODS.event_sheet!==false&&typeof window.hdOpenEventSheet==="function"){
      var opened=window.hdOpenEventSheet(slug,{invited:invited,guest:node.getAttribute("data-guest")||"",code:node.getAttribute("data-code")||""});
      if(opened!==false){stopClick(e);return;}
    }
    if(invited){
      stopClick(e);
      openReceivedInvite(slug,node.getAttribute("data-guest"),node.getAttribute("data-code"));
      return;
    }
    if(evBtn&&slug){
      stopClick(e);
      try{window.activeDashboardEventId=slug;}catch(_){}
      if(typeof window.hdTestGo==="function")window.hdTestGo("dashboard");
      return;
    }
  }
}
function start(){
  if(started)return;
  started=true;
  window.HD_ACTIVE_MODS.profile_hub=!0;
  textRestore.clear();
  emojiRestore.length=0;
  rowRestore.length=0;
  injectCss();
  document.addEventListener("click",onClick,true);
  document.addEventListener("keydown",onMenuKeyDown);
  window.addEventListener("resize",onMenuViewportChange,{passive:true});
  window.addEventListener("scroll",onMenuViewportChange,true);
  if(document.body){
    mo=new MutationObserver(schedule);
    mo.observe(document.body,{childList:true,subtree:true,characterData:true});
  }
  timer=setInterval(function(){if(!document.hidden)schedule();},2500);
  schedule();
}
function stop(){
  started=false;
  scheduled=false;
  if(timer){clearInterval(timer);timer=null;}
  if(mo){mo.disconnect();mo=null;}
  closeMenu();
  document.removeEventListener("click",onClick,true);
  document.removeEventListener("keydown",onMenuKeyDown);
  window.removeEventListener("resize",onMenuViewportChange);
  window.removeEventListener("scroll",onMenuViewportChange,true);
  var css=document.getElementById(CSS_ID);
  if(css&&css.parentNode)css.parentNode.removeChild(css);
  restoreProfile();
  restorePool();
}
window.hdProfileHub={
  refresh:schedule,
  openInvited:function(){switchTab("invited");schedule();}
};
(function autoValidateInvites(n){
  setTimeout(function(){
    try{
      if(typeof window.hdRpc==="function"){validateReceivedInvites(true);}
      else if(n<25){autoValidateInvites(n+1);}
    }catch(e){if(n<25)autoValidateInvites(n+1);}
  },n?800:400);
})(0);
if(window.HD&&typeof HD.registerModule==="function"){
  HD.registerModule("profile_hub",{enabled:ENABLED,init:start,dispose:stop});
}else{
  if(ENABLED){
    if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);
    else start();
  }
}
})();
