window.HD_ACTIVE_MODS=window.HD_ACTIVE_MODS||{};
(function(){
"use strict";
if(window.__hdProfileHubLoaded)return;
window.__hdProfileHubLoaded=!0;
var ENABLED=window.HD_ACTIVE_MODS.profile_hub!==false;
if(ENABLED)window.HD_ACTIVE_MODS.profile_hub=!0;
var CSS_ID="hdProfileHubCss";
var MODAL_ID="hdGuestInvitesModal";
var started=false,scheduled=false,mo=null,modalOpen=false;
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
  spark:'<path d="M12 2.6l2.2 6.2 6.2 2.2-6.2 2.2L12 19.4l-2.2-6.2L3.6 11l6.2-2.2z"/><path d="M18.8 15.4l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>'
};
var EMOJI_MAP={"📋":"file","✅":"check","❌":"cross","✏️":"pencil","✏":"pencil","🔗":"link","👤":"user","✨":"spark"};
function icon(name,size,cls){
  var s=Number(size)||18;
  return '<svg class="'+(cls||"hd-ph-ico")+'" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(PATHS[name]||PATHS.file)+'</svg>';
}
function injectCss(){
  if(document.getElementById(CSS_ID))return;
  var st=document.createElement("style");
  st.id=CSS_ID;
  st.textContent=".hd-prof-choice{display:grid!important;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 12px!important}"+
    ".hd-prof-choice .hd-t-btn{width:100%;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:8px 10px;font-size:12.5px;line-height:1.15;text-align:center;white-space:normal}"+
    ".hd-ph-ico{display:inline-block;vertical-align:-3px;flex:0 0 auto}"+
    ".hd-ph-inline-ico{display:inline-flex;align-items:center;justify-content:center;vertical-align:-2px;margin:0 2px;color:inherit}"+
    ".hd-ph-inline-ico svg{display:block}"+
    "@media(max-width:350px){.hd-prof-choice{grid-template-columns:1fr}}"+
    "#hdGuestInvitesModal.hd-gi-overlay{position:fixed;inset:0;z-index:10096;display:none;align-items:flex-end;justify-content:center;background:rgba(15,23,42,.42);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}"+
    "#hdGuestInvitesModal.hd-gi-overlay.open{display:flex}"+
    "body.hd-dark #hdGuestInvitesModal.hd-gi-overlay{background:rgba(2,6,23,.6)}"+
    ".hd-gi-sheet{position:relative;width:100%;max-width:100%;box-sizing:border-box;padding:24px 20px calc(24px + env(safe-area-inset-bottom,0px));background:#fff;color:#111827;border-radius:20px 20px 0 0;text-align:center;box-shadow:0 -18px 48px rgba(15,23,42,.26);animation:hdGiUp .26s cubic-bezier(.2,.8,.2,1) both;font-family:Inter,-apple-system,'Segoe UI',Roboto,sans-serif}"+
    "body.hd-dark .hd-gi-sheet{background:#111827;color:#f1f5f9;border-top:1px solid #334155}"+
    "@keyframes hdGiUp{from{transform:translateY(100%)}to{transform:translateY(0)}}"+
    ".hd-gi-x{position:absolute;top:14px;right:14px;width:32px;height:32px;border:none;border-radius:50%;background:#f3f4f6;color:#374151;font-size:18px;font-weight:700;line-height:1;cursor:pointer;padding:0}"+
    "body.hd-dark .hd-gi-x{background:#1e293b;color:#cbd5e1}"+
    ".hd-gi-icon{width:54px;height:54px;border-radius:16px;margin:0 auto 12px;display:flex;align-items:center;justify-content:center;background:#eef2ff;color:#4f46e5}"+
    "body.hd-dark .hd-gi-icon{background:rgba(99,102,241,.2);color:#c7d2fe}"+
    ".hd-gi-sheet h3{font-size:18px;font-weight:800;margin:0 0 8px}"+
    ".hd-gi-sheet p{font-size:13px;line-height:1.45;color:#6b7280;margin:0 auto 16px;max-width:420px}"+
    "body.hd-dark .hd-gi-sheet p{color:#94a3b8}"+
    ".hd-gi-ok{width:100%;max-width:420px;justify-content:center;min-height:42px;border-radius:10px!important;background:#111827!important;color:#fff!important;border:1px solid #111827!important;box-shadow:none!important}"+
    "body.hd-dark .hd-gi-ok{background:#f8fafc!important;color:#0f172a!important;border-color:#f8fafc!important}"+
    "body.hd-gi-open{overflow:hidden!important}";
  document.head.appendChild(st);
}
function enhanceProfile(){
  var view=document.getElementById("hdTView");
  if(!view)return;
  var poolBtn=view.querySelector('[data-t="open-pool"]');
  if(!poolBtn)return;
  var row=poolBtn.parentNode;
  if(!row||row.getAttribute("data-hd-prof-actions")==="1")return;
  var rec={row:row,cls:row.className,btnHtml:poolBtn.innerHTML,second:null};
  row.className="hd-prof-choice";
  row.setAttribute("data-hd-prof-actions","1");
  poolBtn.innerHTML=icon("calendar",18)+"<span>Я организую</span>";
  var second=document.createElement("button");
  second.type="button";
  second.className="hd-t-btn secondary";
  second.setAttribute("data-t","hd-guest-invites");
  second.innerHTML=icon("mail",18)+"<span>Меня пригласили</span>";
  row.appendChild(second);
  rec.second=second;
  rowRestore.push(rec);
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
    if(!rec||!rec.row||!rec.row.parentNode)continue;
    var second=rec.second||rec.row.querySelector('[data-t="hd-guest-invites"]');
    if(second&&second.parentNode)second.parentNode.removeChild(second);
    var first=rec.row.querySelector('[data-t="open-pool"]');
    if(first)first.innerHTML=rec.btnHtml;
    rec.row.className=rec.cls;
    rec.row.removeAttribute("data-hd-prof-actions");
  }
  rowRestore.length=0;
}
function ensureModal(){
  if(document.getElementById(MODAL_ID))return;
  var m=document.createElement("div");
  m.id=MODAL_ID;
  m.className="hd-gi-overlay";
  m.setAttribute("aria-hidden","true");
  m.innerHTML='<div class="hd-gi-sheet" role="dialog" aria-modal="true" aria-labelledby="hdGiTitle"><button type="button" class="hd-gi-x" data-hd-gi-close aria-label="Закрыть">×</button><div class="hd-gi-icon">'+icon("mail",28)+'</div><h3 id="hdGiTitle">Меня пригласили</h3><p>Здесь появятся приглашения, в которых вы гость. Раздел уже готовится и станет доступен в одном из следующих обновлений.</p><button type="button" class="hd-t-btn hd-gi-ok" data-hd-gi-close>Понятно</button></div>';
  m.addEventListener("click",function(e){
    if(e.target===m)closeModal();
  });
  document.body.appendChild(m);
}
function openModal(){
  ensureModal();
  var m=document.getElementById(MODAL_ID);
  if(!m)return;
  m.classList.add("open");
  m.setAttribute("aria-hidden","false");
  document.body.classList.add("hd-gi-open");
  modalOpen=true;
}
function closeModal(){
  var m=document.getElementById(MODAL_ID);
  if(m){m.classList.remove("open");m.setAttribute("aria-hidden","true");}
  document.body.classList.remove("hd-gi-open");
  modalOpen=false;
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
function onClick(e){
  var t=e.target&&e.target.closest?e.target.closest('[data-t="hd-guest-invites"]'):null;
  if(t){
    e.preventDefault();
    if(e.stopPropagation)e.stopPropagation();
    openModal();
    return;
  }
  var close=e.target&&e.target.closest?e.target.closest("[data-hd-gi-close]"):null;
  if(close){
    e.preventDefault();
    closeModal();
  }
}
function onKey(e){
  if(e.key==="Escape"&&modalOpen)closeModal();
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
  document.addEventListener("keydown",onKey);
  if(document.body){
    mo=new MutationObserver(schedule);
    mo.observe(document.body,{childList:true,subtree:true,characterData:true});
  }
  schedule();
}
function stop(){
  started=false;
  scheduled=false;
  if(mo){mo.disconnect();mo=null;}
  document.removeEventListener("click",onClick,true);
  document.removeEventListener("keydown",onKey);
  closeModal();
  var m=document.getElementById(MODAL_ID);
  if(m&&m.parentNode)m.parentNode.removeChild(m);
  var css=document.getElementById(CSS_ID);
  if(css&&css.parentNode)css.parentNode.removeChild(css);
  restoreProfile();
  restorePool();
}
window.hdProfileHub={refresh:schedule,openInvited:openModal};
if(window.HD&&typeof HD.registerModule==="function"){
  HD.registerModule("profile_hub",{enabled:ENABLED,init:start,dispose:stop});
}else{
  if(ENABLED){
    if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);
    else start();
  }
}
})();
