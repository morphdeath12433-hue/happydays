!function(){
  "use strict";
  var q=new URLSearchParams(location.search);
  if(!q.get("id"))return;
  var explicit=String(q.get("g")||q.get("guest")||q.get("to")||"").trim();
  function readProfile(){
    try{return JSON.parse(localStorage.getItem("hd_profile_v1")||localStorage.getItem("hdtest_profile_v1")||"{}")||{};}catch(e){return{};}
  }
  function readSession(){
    try{return JSON.parse(localStorage.getItem("hd_session_v1")||"null");}catch(e){return null;}
  }
  function norm(s){return String(s||"").trim().toLowerCase();}
  function profileName(){
    var p=readProfile();
    var n=String(p.name||"").trim();
    if(n)return n;
    try{if(typeof window.hdLocalProfileName==="function"){n=String(window.hdLocalProfileName()||"").trim();if(n)return n;}}catch(e){}
    var s=readSession(),u=s&&s.user||{};
    return String(u.name||u.full_name||"").trim();
  }
  function avatarUrl(p){
    try{
      var s=readSession();
      var uid=s&&s.user&&(s.user.id||s.user.email)||s&&s.email||"";
      var keys=[];
      if(uid)keys.push("hd_avatar_v1_"+uid);
      keys.push("hd_avatar_v1_local");
      for(var i=0;i<keys.length;i++){
        var v=localStorage.getItem(keys[i]);
        if(v&&/^(data:image\/|https?:\/\/|blob:)/i.test(v))return v;
      }
    }catch(e){}
    var a=p&&(p.avatar||p.avatar_url||p.avatarUrl||p.photo);
    return a&&/^(data:image\/|https?:\/\/|blob:)/i.test(String(a))?String(a):"";
  }
  function setInputs(name){
    var ids=["publicGuestNameInp","guestSelfName"];
    for(var i=0;i<ids.length;i++){
      var el=document.getElementById(ids[i]);
      if(el&&!String(el.value||"").trim()){
        el.value=name;
        try{el.dispatchEvent(new Event("input",{bubbles:true}));}catch(e){}
        try{el.dispatchEvent(new Event("change",{bubbles:true}));}catch(e){}
      }
    }
  }
  function renderAvatar(av,name){
    var row=document.getElementById("publicGuestNameRow");
    if(!row)return;
    var box=document.getElementById("hdGuestProfileBadge");
    if(!box){
      box=document.createElement("div");
      box.id="hdGuestProfileBadge";
      box.style.cssText="display:flex;align-items:center;gap:8px;margin:0 0 8px;";
      box.innerHTML='<div id="hdGuestProfileAvatarImg" style="width:34px;height:34px;border-radius:50%;overflow:hidden;flex:none;display:grid;place-items:center;background:#ede9fe;color:#5b21b6;font-size:14px;font-weight:800;border:2px solid rgba(139,92,246,.45)"></div><span style="font-size:11px;font-weight:700;opacity:.72">Из профиля HappyDays</span>';
      row.insertBefore(box,row.firstChild);
    }
    var holder=document.getElementById("hdGuestProfileAvatarImg");
    if(!holder)return;
    if(av){
      if(holder.getAttribute("data-src")!==av){
        holder.setAttribute("data-src",av);
        holder.innerHTML="";
        var img=new Image();
        img.alt="";
        img.style.cssText="width:100%;height:100%;object-fit:cover;display:block;";
        img.src=av;
        holder.appendChild(img);
      }
    }else{
      var ini=String(name||"").trim().charAt(0).toUpperCase()||"Я";
      if(holder.textContent!==ini)holder.textContent=ini;
    }
  }
  function apply(){
    try{
      var p=readProfile();
      var name=profileName();
      var active=String(window.hdGuestName||window._lastConfirmedName||"").trim();
      var allowName=!explicit&&!active&&name;
      if(allowName)setInputs(name);
      var showName=name||active||explicit;
      var same=!explicit||!name||norm(explicit)===norm(name);
      if(showName&&same){
        var av=avatarUrl(p);
        if(av||name)renderAvatar(av,name||active||explicit);
      }
    }catch(e){}
  }
  window.hdRefreshGuestProfileFill=apply;
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",apply);else apply();
  setTimeout(apply,300);setTimeout(apply,900);setTimeout(apply,1800);setTimeout(apply,3200);
  try{setInterval(function(){if(!document.hidden)apply();},900);}catch(e){}
}();
