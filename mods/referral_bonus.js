!function(){
  "use strict";
  if(window.__hdReferralBonusLoaded)return;
  window.__hdReferralBonusLoaded=!0;
  var FRIENDS_KEY="hd_friend_birthdays_v1";
  var GUEST_KEY="hd_referral_guest_id_v1";
  function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
  function toast(msg){
    try{if(typeof window.showToast==="function"){window.showToast(msg);return;}}catch(e){}
    try{var t=document.createElement("div");t.textContent=msg;t.style.cssText="position:fixed;left:50%;bottom:80px;transform:translateX(-50%);background:rgba(17,24,39,.94);color:#fff;padding:10px 16px;border-radius:999px;font:700 13px Inter,system-ui,sans-serif;z-index:10099;max-width:90vw;text-align:center;";document.body.appendChild(t);setTimeout(function(){t.remove();},2800);}catch(e){}
  }
  function isNative(){
    try{return document.documentElement.classList.contains("hd-native-app")||!!(window.Capacitor&&typeof window.Capacitor.isNativePlatform==="function"&&window.Capacitor.isNativePlatform());}catch(e){return false;}
  }
  function guestSlug(){
    try{
      var m=/^\/invite\/([^\/?#]+)\/?$/.exec(location.pathname);
      if(m)return decodeURIComponent(m[1]);
      var q=new URLSearchParams(location.search);
      var id=q.get("id")||q.get("slug")||"";
      if(id)return id;
      if(window.hdInviteData&&(window.hdInviteData.slug||window.hdInviteData.id))return String(window.hdInviteData.slug||window.hdInviteData.id);
    }catch(e){}
    return "";
  }
  function isGuestPage(){
    try{
      if(/^\/invite\//.test(location.pathname))return true;
      if(new URLSearchParams(location.search).get("id"))return true;
      if(document.documentElement.classList.contains("guest-link"))return true;
      if(document.body&&document.body.classList.contains("guest-fullscreen-mode"))return true;
    }catch(e){}
    return false;
  }
  function guestKey(){
    var q={};try{q=new URLSearchParams(location.search);}catch(e){}
    var known=String(q.get("g")||q.get("guest")||q.get("to")||window.hdGuestName||window.hdGuestCode||"").trim();
    if(known)return known.slice(0,150);
    var id="";
    try{id=localStorage.getItem(GUEST_KEY)||"";}catch(e){}
    if(!id){id="dev-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,9);try{localStorage.setItem(GUEST_KEY,id);}catch(e){}}
    return id;
  }
  function addDownloadCta(){
    try{
      if(!isGuestPage()||isNative())return;
      if(document.getElementById("hdRefDownloadBtn"))return;
      var slug=guestSlug();
      if(!slug)return;
      var btn=document.createElement("button");
      btn.type="button";btn.id="hdRefDownloadBtn";
      btn.style.cssText="position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:10075;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:10px 18px;border:1px solid rgba(255,255,255,.28);border-radius:999px;background:linear-gradient(135deg,#8b5cf6,#6d28d9);color:#fff;font:800 13px Inter,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 10px 28px rgba(76,29,149,.38);cursor:pointer;max-width:calc(100vw - 28px);";
      btn.innerHTML='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0l-4-4m4 4l4-4M5 20h14"/></svg><span>Скачать приложение HappyDays</span>';
      btn.onclick=async function(){
        if(btn.disabled)return;btn.disabled=true;btn.style.opacity=".75";
        try{
          if(typeof window.hdRpc==="function"){
            var rpc=window.hdRpc("hd_referral_app_download",{p_slug:slug,p_guest:guestKey()});
            await Promise.race([Promise.resolve(rpc).catch(function(){}),new Promise(function(res){setTimeout(res,800);})]);
          }
        }catch(e){}
        var url="https://github.com/morphdeath12433-hue/happydays/releases/latest";
        try{
          var cached=sessionStorage.getItem("hd_referral_apk_url");
          if(cached)url=cached;
          else{
            var rr=await fetch("version.json?t="+Date.now(),{cache:"no-store"});
            if(rr&&rr.ok){var d=await rr.json();if(d&&d.apkUrl){url=d.apkUrl;try{sessionStorage.setItem("hd_referral_apk_url",url);}catch(e){}}}
          }
        }catch(e){}
        try{location.href=url;}catch(e){}
        setTimeout(function(){btn.disabled=false;btn.style.opacity="";},4000);
      };
      document.body.appendChild(btn);
    }catch(e){}
  }
  async function claimFirstHolidayBonus(){
    try{
      if(isGuestPage()||isNative()||typeof window.hdRpc!=="function")return null;
      var sess=null;try{sess=window.HD_CLOUD&&typeof window.HD_CLOUD.getSession==="function"?window.HD_CLOUD.getSession():null;}catch(e){}
      if(!sess||!sess.access_token)return null;
      var r=await window.hdRpc("hd_claim_first_holiday_bonus",{});
      if(r&&r.ok&&r.data&&r.data.ok&&r.data.awarded){
        toast("🎉 +10 ✨ за первый праздник!");
        try{if(typeof window.hdSyncWalletFromServer==="function")window.hdSyncWalletFromServer();}catch(e){}
        return r.data;
      }
      return r&&r.data?r.data:null;
    }catch(e){return null;}
  }
  window.hdClaimFirstHolidayBonus=claimFirstHolidayBonus;
  function readFriends(){
    try{var a=JSON.parse(localStorage.getItem(FRIENDS_KEY)||"[]");return Array.isArray(a)?a.filter(function(x){return x&&x.name&&x.birthday&&x.consent;}):[];}catch(e){return[];}
  }
  function writeFriends(a){try{localStorage.setItem(FRIENDS_KEY,JSON.stringify(a||[]));}catch(e){}}
  function parseBirthday(v){
    var s=String(v||"").trim();
    var m=/^(\d{1,2})[.\-\/](\d{1,2})(?:[.\-\/](\d{4}))?$/.exec(s);
    if(!m)return null;
    var d=+m[1],mo=+m[2];
    if(d<1||d>31||mo<1||mo>12)return null;
    return {d:d,m:mo,y:m[3]?+m[3]:0,text:("0"+d).slice(-2)+"."+("0"+mo).slice(-2)};
  }
  function daysUntil(b){
    var now=new Date();now.setHours(0,0,0,0);
    var target=new Date(now.getFullYear(),b.m-1,b.d,0,0,0,0);
    if(target<now)target=new Date(now.getFullYear()+1,b.m-1,b.d,0,0,0,0);
    return Math.round((target-now)/86400000);
  }
  window.hdGetFriendBirthdays=function(){
    return readFriends().map(function(x){var p=parseBirthday(x.birthday);if(!p)return null;return {id:x.id,name:x.name,birthday:p.text,daysUntil:daysUntil(p),consent:true};}).filter(Boolean).sort(function(a,b){return a.daysUntil-b.daysUntil;});
  };
  window.hdGetFriendBirthdayStories=function(){
    var arr=window.hdGetFriendBirthdays().filter(function(x){return x.daysUntil>=0&&x.daysUntil<=30;});
    return arr.map(function(x){
      var when=x.daysUntil===0?"Сегодня":(x.daysUntil===1?"Завтра":"Через "+x.daysUntil+" дн.");
      var label=x.name.length>13?x.name.slice(0,12)+"…":x.name;
      return {key:"bday:"+x.id+"-"+x.birthday,emoji:"🎂",label:label,title:"🎂 День рождения: "+x.name,text:when+" день рождения у "+x.name+" ("+x.birthday+").",bullets:["Напоминание добавлено с согласия друга.","Создайте приглашение или подготовьте поздравление заранее."],cta:"Создать приглашение",tab:"create"};
    });
  };
  function renderFriendsList(){
    var box=document.getElementById("hdFriendsBdayList");if(!box)return;
    var arr=window.hdGetFriendBirthdays();
    if(!arr.length){box.innerHTML='<div class="hd-t-help">Пока нет друзей. Добавьте день рождения друга — напоминание появится в карусели на главной.</div>';return;}
    box.innerHTML=arr.map(function(x){
      var d=x.daysUntil===0?"сегодня":"через "+x.daysUntil+" дн.";
      return '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid rgba(148,163,184,.2);font-size:13px;"><span><b>'+esc(x.name)+'</b> · '+esc(x.birthday)+' <span style="color:#6b7280;">('+d+')</span></span><button type="button" class="hd-friend-bday-del" data-id="'+esc(x.id)+'" aria-label="Удалить" style="border:0;background:transparent;color:#dc2626;font-size:20px;line-height:1;cursor:pointer;padding:4px 8px;">×</button></div>';
    }).join("");
  }
  function injectProfileCard(){
    try{
      var birth=document.getElementById("profBirthday");
      if(!birth||document.getElementById("hdFriendsBdayCard"))return;
      var card=birth.closest?birth.closest(".hd-t-card"):null;
      if(!card||!card.parentNode)return;
      var el=document.createElement("div");el.id="hdFriendsBdayCard";el.className="hd-t-card hd-shape-scope";
      el.innerHTML='<div class="hd-t-lbl">Дни рождения друзей</div><div class="hd-t-help" style="margin-bottom:8px;">Напоминания появляются в карусели на главной. Добавляйте только тех, кто согласился делиться датой рождения.</div><div id="hdFriendsBdayList"></div><button type="button" class="hd-t-btn soft mini" id="hdFriendBdayAddBtn" style="margin-top:10px;">＋ Добавить друга</button><div id="hdFriendBdayForm" style="display:none;margin-top:10px;"><div class="hd-t-field"><label for="hdFriendBdayName">Имя друга</label><input class="hd-t-input" id="hdFriendBdayName" type="text" maxlength="40" placeholder="Например: Аня"></div><div class="hd-t-field"><label for="hdFriendBdayDate">Дата рождения</label><input class="hd-t-input" id="hdFriendBdayDate" type="text" inputmode="numeric" maxlength="5" placeholder="ДД.ММ"></div><label style="display:flex;align-items:flex-start;gap:8px;font-size:12px;line-height:1.4;margin:8px 0;"><input type="checkbox" id="hdFriendBdayConsent" style="margin-top:2px;"><span>Друг согласился, что эта дата будет использоваться для напоминаний.</span></label><div style="display:flex;gap:8px;"><button type="button" class="hd-t-btn" id="hdFriendBdaySave" style="flex:1;">Сохранить</button><button type="button" class="hd-t-btn soft" id="hdFriendBdayCancel">Отмена</button></div></div>';
      card.parentNode.insertBefore(el,card.nextSibling);
      renderFriendsList();
    }catch(e){}
  }
  document.addEventListener("click",function(ev){
    var t=ev.target;if(!t||!t.closest)return;
    if(t.closest("#hdFriendBdayAddBtn")){
      var f=document.getElementById("hdFriendBdayForm");if(f)f.style.display="block";return;
    }
    if(t.closest("#hdFriendBdayCancel")){
      var f2=document.getElementById("hdFriendBdayForm");if(f2)f2.style.display="none";return;
    }
    if(t.closest("#hdFriendBdaySave")){
      var nameIn=document.getElementById("hdFriendBdayName"),dateIn=document.getElementById("hdFriendBdayDate"),consent=document.getElementById("hdFriendBdayConsent");
      var name=nameIn?nameIn.value.trim():"";var p=parseBirthday(dateIn?dateIn.value:"");
      if(!name){toast("Введите имя друга");return;}
      if(!p){toast("Укажите дату в формате ДД.ММ");return;}
      if(!consent||!consent.checked){toast("Нужно согласие друга на напоминание");return;}
      var arr=readFriends();arr.push({id:Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,7),name:name,birthday:p.text,consent:true});writeFriends(arr);
      try{document.dispatchEvent(new CustomEvent("hd-friend-birthdays-changed"));}catch(e){}
      renderFriendsList();var f3=document.getElementById("hdFriendBdayForm");if(f3)f3.style.display="none";toast("Напоминание добавлено");
      return;
    }
    var del=t.closest(".hd-friend-bday-del");
    if(del){
      var id=del.getAttribute("data-id")||"";var arr2=readFriends().filter(function(x){return x.id!==id;});writeFriends(arr2);
      try{document.dispatchEvent(new CustomEvent("hd-friend-birthdays-changed"));}catch(e){}
      renderFriendsList();return;
    }
  },false);
  try{new MutationObserver(function(){injectProfileCard();}).observe(document.documentElement,{childList:true,subtree:true});}catch(e){}
  function init(){
    setTimeout(addDownloadCta,900);
    try{injectProfileCard();}catch(e){}
    setTimeout(function(){
      if(isGuestPage()||isNative())return;
      var s=null;try{s=window.HD_CLOUD&&typeof window.HD_CLOUD.getSession==="function"?window.HD_CLOUD.getSession():null;}catch(e){}
      if(s&&s.access_token)claimFirstHolidayBonus();
    },1800);
    try{document.addEventListener("hd-session-changed",function(){setTimeout(claimFirstHolidayBonus,1200);});}catch(e){}
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
}();
