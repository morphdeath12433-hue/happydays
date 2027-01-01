!function(){
  "use strict";
  if(window.__hdReferralBonusLoaded)return;
  window.__hdReferralBonusLoaded=!0;
  var CACHE_KEY="hd_friend_birthday_cache_v1";
  var GUEST_KEY="hd_referral_guest_id_v1";
  var outgoingList=[],incomingList=[],loadingFriends=false,loadedFriends=false,activeBdayTab="sharedMe";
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
        var url="https://s3.ru1.storage.beget.cloud/4ac5bef815f5-hd/app/happydays-latest.apk";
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

  // ---- Friends' birthdays: consent requests by account email ----
  function hasSession(){
    try{var s=window.HD_CLOUD&&typeof window.HD_CLOUD.getSession==="function"?window.HD_CLOUD.getSession():null;return !!(s&&s.access_token);}catch(e){return false;}
  }
  function parseBirthday(v){
    var s=String(v||"").trim();
    var m=/^(\d{1,2})[.\-\/](\d{1,2})(?:[.\-\/](\d{4}))?$/.exec(s);
    if(!m)return null;
    var d=+m[1],mo=+m[2];
    if(d<1||d>31||mo<1||mo>12)return null;
    return {d:d,m:mo,text:("0"+d).slice(-2)+"."+("0"+mo).slice(-2)};
  }
  function daysUntil(b){
    var now=new Date();now.setHours(0,0,0,0);
    var target=new Date(now.getFullYear(),b.m-1,b.d,0,0,0,0);
    if(target<now)target=new Date(now.getFullYear()+1,b.m-1,b.d,0,0,0,0);
    return Math.round((target-now)/86400000);
  }
  function readCache(){try{var a=JSON.parse(localStorage.getItem(CACHE_KEY)||"[]");return Array.isArray(a)?a:[];}catch(e){return[];}}
  function writeCache(a){try{localStorage.setItem(CACHE_KEY,JSON.stringify(a||[]));}catch(e){}}
  window.hdGetFriendBirthdays=function(){
    return readCache().map(function(x){var p=parseBirthday(x.birthday);if(!p)return null;return {id:x.id,name:x.name||x.email||"Друг",email:x.email||"",birthday:p.text,daysUntil:daysUntil(p),consent:true};}).filter(Boolean).sort(function(a,b){return a.daysUntil-b.daysUntil;});
  };
  window.hdGetFriendBirthdayStories=function(){
    var arr=window.hdGetFriendBirthdays().filter(function(x){return x.daysUntil>=0&&x.daysUntil<=30;});
    return arr.map(function(x){
      var when=x.daysUntil===0?"Сегодня":(x.daysUntil===1?"Завтра":"Через "+x.daysUntil+" дн.");
      var label=x.name.length>13?x.name.slice(0,12)+"…":x.name;
      return {key:"bday:"+x.id+"-"+x.birthday,emoji:"🎂",label:label,title:"🎂 День рождения: "+x.name,text:when+" день рождения у "+x.name+" ("+x.birthday+").",bullets:["Напоминание доступно с согласия друга.","Он может отозвать согласие в своём профиле в любой момент."],cta:"Создать приглашение",tab:"create"};
    });
  };
  function statusText(s){
    if(s==="pending")return "Ожидает подтверждения";
    if(s==="accepted")return "Согласие получено";
    if(s==="declined")return "Запрос отклонён";
    if(s==="revoked")return "Согласие отозвано";
    return s||"";
  }
  function bdayDeleteBtn(id,label){
    return '<button type="button" data-hd-bday-del="'+esc(id)+'" aria-label="'+esc(label||"Удалить")+'" style="flex:0 0 32px;width:32px;height:32px;border:1px solid rgba(148,163,184,.45);border-radius:10px;background:transparent;color:#dc2626;display:inline-flex;align-items:center;justify-content:center;padding:0;cursor:pointer;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
  }
  function renderFriendLists(){
    var listBox=document.getElementById("hdBdayList");
    if(!listBox)return;
    var tabs=document.querySelectorAll("[data-hd-bday-tab]");
    for(var ti=0;ti<tabs.length;ti++){var onTab=tabs[ti].getAttribute("data-hd-bday-tab")===activeBdayTab;tabs[ti].classList.toggle("active",onTab);tabs[ti].setAttribute("aria-pressed",onTab?"true":"false");}
    if(!hasSession()){
      listBox.innerHTML='<div class="hd-t-help">Войдите в аккаунт, чтобы отправлять запросы и подтверждать согласие.</div>';
      return;
    }
    if(loadingFriends&&!loadedFriends){listBox.innerHTML='<div class="hd-t-help">Загрузка…</div>';return;}
    var arr=activeBdayTab==="sharedMe"?outgoingList:incomingList;
    if(!arr.length){
      listBox.innerHTML=activeBdayTab==="sharedMe"?'<div class="hd-t-help">Вы ещё никому не отправляли запросы.</div>':'<div class="hd-t-help">Входящих запросов пока нет.</div>';
      return;
    }
    var rowStyle='flex:0 0 56px;height:56px;box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 10px;border:1px solid rgba(148,163,184,.25);border-radius:12px;background:rgba(148,163,184,.06);';
    var infoStyle='min-width:0;flex:1;';
    var nameStyle='display:block;font-size:13px;font-weight:800;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
    var subStyle='display:block;font-size:11px;color:#6b7280;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
    listBox.innerHTML=arr.map(function(r){
      var name=esc(r.name||r.email||"Друг"),email=esc(r.email||"");
      var rowInner="";
      if(activeBdayTab==="iShared"){
        var on=r.status==="accepted";
        var toggle='<button type="button" class="hd-t-switch'+(on?" on":"")+'" data-hd-bday-toggle="'+esc(r.id)+'" data-on="'+(on?"1":"0")+'" aria-pressed="'+(on?"true":"false")+'" aria-label="'+(on?"Отозвать согласие":"Разрешить показ дня рождения")+'" title="'+(on?"Отозвать согласие":"Разрешить показ дня рождения")+'"></button>';
        var sub=email+(r.status==="pending"?" · просит показывать ваш день рождения":" · "+statusText(r.status));
        rowInner='<div style="'+infoStyle+'"><b style="'+nameStyle+'">'+name+'</b><span style="'+subStyle+'">'+sub+'</span></div><div style="display:flex;align-items:center;gap:8px;flex:0 0 auto;">'+toggle+bdayDeleteBtn(r.id,"Удалить запрос")+'</div>';
      }else{
        var st=r.status==="accepted"&&r.birthday?"ДР "+esc(r.birthday):statusText(r.status);
        var sub2=email+(st?" · "+st:"");
        rowInner='<div style="'+infoStyle+'"><b style="'+nameStyle+'">'+name+'</b><span style="'+subStyle+'">'+sub2+'</span></div>'+bdayDeleteBtn(r.id,"Удалить напоминание");
      }
      return '<div class="hd-bday-row" data-hd-bday-row="'+esc(r.id)+'" style="'+rowStyle+'">'+rowInner+'</div>';
    }).join("");
  }
  async function refreshFriendBirthdays(){
    if(!hasSession()||typeof window.hdRpc!=="function"){renderFriendLists();return;}
    if(loadingFriends)return;
    loadingFriends=true;
    try{
      var r=await window.hdRpc("hd_birthday_requests_list",{});
      if(r&&r.ok&&r.data&&r.data.ok){
        outgoingList=Array.isArray(r.data.outgoing)?r.data.outgoing:[];
        incomingList=Array.isArray(r.data.incoming)?r.data.incoming:[];
        var accepted=outgoingList.filter(function(x){return x&&x.status==="accepted"&&x.birthday;}).map(function(x){return {id:x.id,name:x.name||x.email||"Друг",email:x.email||"",birthday:String(x.birthday||"").trim()};});
        writeCache(accepted);
        loadedFriends=true;
        try{document.dispatchEvent(new CustomEvent("hd-friend-birthdays-changed"));}catch(e){}
      }
    }catch(e){}
    loadingFriends=false;
    renderFriendLists();
  }
  window.hdRefreshFriendBirthdays=refreshFriendBirthdays;
  function injectProfileCard(){
    try{
      var birth=document.getElementById("profBirthday");
      if(!birth||document.getElementById("hdFriendsBdayCard"))return;
      var card=birth.closest?birth.closest(".hd-t-card"):null;
      if(!card||!card.parentNode)return;
      var el=document.createElement("div");el.id="hdFriendsBdayCard";el.className="hd-t-card hd-shape-scope";
      el.innerHTML='<div class="hd-t-lbl">Дни рождения друзей</div><div class="hd-t-help" style="margin-bottom:10px;">Введите email аккаунта HappyDays и отправьте запрос. В списке появится имя из профиля. Друг подтвердит согласие в своём профиле и сможет отозвать его в любой момент; дата берётся из его профиля в формате ДД.ММ.</div><div style="display:flex;gap:8px;align-items:center;"><input class="hd-t-input" id="hdBdayEmail" type="email" maxlength="80" placeholder="email друга" style="flex:1;min-width:0;"><button type="button" class="hd-t-btn mini" id="hdBdaySendBtn" style="flex:0 0 auto;white-space:nowrap;">Отправить запрос</button></div><div style="display:flex;gap:8px;margin-top:12px;"><button type="button" class="hd-t-btn soft mini hd-bday-tab" data-hd-bday-tab="iShared" style="flex:1;">Я поделился</button><button type="button" class="hd-t-btn soft mini hd-bday-tab active" data-hd-bday-tab="sharedMe" style="flex:1;">Со мной поделились</button></div><div id="hdBdayList" class="hd-bday-list" style="margin-top:10px;display:flex;flex-direction:column;gap:6px;max-height:304px;overflow-y:auto;overscroll-behavior:contain;padding-right:2px;"></div>';
      card.parentNode.insertBefore(el,card.nextSibling);
      renderFriendLists();
      if(hasSession())refreshFriendBirthdays();
    }catch(e){}
  }
  var bdayBusy=false;
  function withBusy(fn){if(bdayBusy)return;bdayBusy=true;Promise.resolve(fn()).catch(function(){}).then(function(){bdayBusy=false;});}
  async function sendRequest(){
    var inp=document.getElementById("hdBdayEmail");var email=inp?inp.value.trim():"";
    if(!email||email.indexOf("@")<2){toast("Введите email друга");return;}
    if(!hasSession()){toast("Войдите в аккаунт");return;}
    try{
      var r=await window.hdRpc("hd_birthday_request_send",{p_email:email});
      var d=r&&r.data||{};
      if(!r||!r.ok||!d.ok){
        var e=d.error||"";
        toast(e==="TARGET_NOT_FOUND"?"Пользователь с таким email не найден":e==="SELF_REQUEST"?"Нельзя отправить запрос самому себе":e==="BAD_EMAIL"?"Введите корректный email":e==="AUTH_REQUIRED"?"Войдите в аккаунт":"Не удалось отправить запрос");
        return;
      }
      if(inp)inp.value="";activeBdayTab="sharedMe";
      toast(d.already?"Запрос уже отправлен":"Запрос отправлен другу");
      await refreshFriendBirthdays();
    }catch(e){toast("Ошибка сети");}
  }
  document.addEventListener("click",function(ev){
    var t=ev.target;if(!t||!t.closest)return;
    if(t.closest("#hdBdaySendBtn")){withBusy(sendRequest);return;}
    var tabBtn=t.closest("[data-hd-bday-tab]");
    if(tabBtn){activeBdayTab=tabBtn.getAttribute("data-hd-bday-tab")||"sharedMe";renderFriendLists();return;}
    var toggle=t.closest("[data-hd-bday-toggle]");
    if(toggle){
      var id=toggle.getAttribute("data-hd-bday-toggle")||"";var wasOn=toggle.getAttribute("data-on")==="1";
      toggle.classList.toggle("on",!wasOn);toggle.setAttribute("aria-pressed",!wasOn?"true":"false");toggle.setAttribute("data-on",!wasOn?"1":"0");toggle.disabled=true;
      withBusy(async function(){
        try{
          var r=wasOn?await window.hdRpc("hd_birthday_request_revoke",{p_id:id}):await window.hdRpc("hd_birthday_request_respond",{p_id:id,p_accept:true});
          var d=r&&r.data||{};
          if(!r||!r.ok||!d.ok){
            toggle.classList.toggle("on",wasOn);toggle.setAttribute("aria-pressed",wasOn?"true":"false");toggle.setAttribute("data-on",wasOn?"1":"0");
            toast(d.error==="NO_BIRTHDAY"?"Сначала укажите день рождения в профиле (ДД.ММ)":"Не удалось изменить согласие");
          }else{
            toast(wasOn?"Согласие отозвано":"Согласие получено");
            await refreshFriendBirthdays();
          }
        }catch(e){toggle.classList.toggle("on",wasOn);toast("Ошибка сети");}
        toggle.disabled=false;
      });
      return;
    }
    var del=t.closest("[data-hd-bday-del]");
    if(del){
      var did=del.getAttribute("data-hd-bday-del")||"";
      withBusy(async function(){
        try{
          var r=await window.hdRpc("hd_birthday_request_delete",{p_id:did});
          if(r&&r.ok&&r.data&&r.data.ok){toast("Напоминание удалено");await refreshFriendBirthdays();}
          else toast("Не удалось удалить");
        }catch(e){toast("Ошибка сети");}
      });return;
    }
  },false);
  try{new MutationObserver(function(){injectProfileCard();}).observe(document.documentElement,{childList:true,subtree:true});}catch(e){}
  function init(){
    try{if(!document.getElementById("hdBdayStyle")){var st=document.createElement("style");st.id="hdBdayStyle";st.textContent=".hd-bday-tab{opacity:.7}.hd-bday-tab.active{background:#6366f1!important;color:#fff!important;border-color:#6366f1!important;opacity:1}";document.head.appendChild(st);}}catch(e){}
    setTimeout(addDownloadCta,900);
    try{injectProfileCard();}catch(e){}
    setTimeout(function(){
      if(isGuestPage()||isNative())return;
      if(hasSession()){claimFirstHolidayBonus();refreshFriendBirthdays();}
    },1800);
    try{document.addEventListener("hd-session-changed",function(){setTimeout(function(){claimFirstHolidayBonus();refreshFriendBirthdays();},1200);});}catch(e){}
    try{document.addEventListener("hd-wallet",function(){if(hasSession()&&!loadedFriends)refreshFriendBirthdays();});}catch(e){}
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
}();
