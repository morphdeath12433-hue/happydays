(function(){
"use strict";
var doc=document;
function css(){
  if(doc.getElementById("hdGuestPostPartyCss"))return;
  var st=doc.createElement("style");
  st.id="hdGuestPostPartyCss";
  st.textContent=
    ".hd-env-spinner{width:20px;height:20px;display:inline-block;vertical-align:-4px;margin-right:6px;animation:hdEnvPulse 1s ease-in-out infinite}"+
    "@keyframes hdEnvPulse{0%,100%{transform:scale(.9);opacity:.55}50%{transform:scale(1.16);opacity:1}}"+
    "body.hd-after-party #guestPollForm,body.hd-after-party #guestDeclineForm,body.hd-after-party #viewRsvpRow,body.hd-after-party #viewYes,body.hd-after-party #viewNo,body.hd-after-party #publicGuestNameRow,body.hd-after-party #hdNoLinkWrap,body.hd-after-party #viewSecretGuestsBox,body.hd-after-party #guestSelfName{display:none!important}"+
    "body:not(.show-rsvp-row) #hdNoLinkWrap,body:not(.show-rsvp-row) #viewRsvpRow{display:none!important}"+
    "#hdNoLinkWrap{display:flex;justify-content:center;margin-top:8px}"+
    "body.hd-no-moved #viewRsvpRow{display:none!important}"+
    "#hdNoLinkWrap #viewNo{display:inline-block;width:100%!important;max-width:100%!important;height:40px!important;box-sizing:border-box!important;margin:0!important;padding:11px!important;background:rgba(148,163,184,.16)!important;border:1px solid rgba(148,163,184,.45)!important;box-shadow:none!important;color:inherit!important;font-size:13.3333px!important;font-weight:700!important;line-height:16px!important;text-decoration:none!important;opacity:.62!important;transform:none!important}"+
    ".hd-final-success{margin:8px 0 0;font-size:12px;line-height:1.5;color:rgba(255,255,255,.9)}"+
    ".hd-final-success .hd-final-lead{font-size:15px;font-weight:800;color:#fff;margin-bottom:4px}"+
    ".hd-final-promo{display:inline-block;margin-top:9px;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.3);font-size:12px;font-weight:800;color:#fff;cursor:pointer}"+
    ".hd-final-promo:active{transform:scale(.97)}";
  doc.head.appendChild(st);
}
function bookButton(){
  var form=doc.getElementById("guestPollForm");
  if(!form)return null;
  var b=doc.getElementById("hdBookEveningBtn");
  if(!b)b=form.querySelector('button[onclick*="openFinalTicket"]');
  if(b&&b.id!=="hdBookEveningBtn")b.id="hdBookEveningBtn";
  return b;
}
function yesLabel(){
  var el=doc.getElementById("txtYes"),t="";
  if(el){
    t=String(el.value||"").trim();
    if(!t)t=String(el.placeholder||"").replace(/^Например:\s*/i,"").trim();
  }
  if(!t)t="Да, наливай!";
  return t.slice(0,13).trim();
}
function applyPrivacy(){
  var label=yesLabel();
  var locked=doc.getElementById("secretGuestsLocked");
  if(locked){
    var lt="Список гостей откроется после нажатия «"+label+"»";
    if(locked.textContent!==lt)locked.textContent=lt;
  }
  var sg=doc.getElementById("sgLocked");
  if(sg){
    var st="Откроется после «"+label+"»";
    if(sg.textContent!==st)sg.textContent=st;
  }
  var rows=doc.querySelectorAll("#viewInfoRows .info-row .info-v");
  for(var i=0;i<rows.length;i++){
    var v=rows[i],txt=String(v.textContent||"").trim(),k=v.parentElement&&v.parentElement.querySelector(".info-k");
    var kn=k?String(k.textContent||"").trim().toLowerCase():"";
    if((kn==="адрес"||kn==="место"||kn==="время")&&/^Скрыт до ответа/.test(txt)){
      var want="Скрыт до ответа «"+label+"»";
      if(txt!==want)v.textContent=want;
    }
  }
  var y=doc.getElementById("viewYes");
  if(y&&y.textContent&&y.textContent!==label&&!y.dataset.hdNoLimit){
    // подпись самой кнопки ограничена на вводе; здесь только страхуем длину
    if(y.textContent.length>13)y.textContent=y.textContent.slice(0,13);
  }
}
function enforceLimit(){
  var el=doc.getElementById("txtYes");
  if(el){
    if(el.maxLength!==13)el.maxLength=13;
    if(el.value.length>13)el.value=el.value.slice(0,13);
  }
  var w=doc.getElementById("wizYesText");
  if(w){
    if(w.maxLength!==13)w.maxLength=13;
    if(w.value.length>13)w.value=w.value.slice(0,13);
  }
}
function applyNoPlacement(){
  var poll=doc.getElementById("guestPollForm"),row=doc.getElementById("viewRsvpRow"),no=doc.getElementById("viewNo");
  if(!poll||!row||!no)return;
  var sa=doc.getElementById("chkSecretAddr"),sg=doc.getElementById("chkSecretGuests");
  var secretsOff=!(sa&&sa.checked)&&!(sg&&sg.checked);
  var isPoll=(typeof window.currentMode!=="undefined"?window.currentMode:"poll")==="poll";
  var decline=doc.getElementById("guestDeclineForm");
  var declineOpen=!!decline&&getComputedStyle(decline).display!=="none";
  var accepted=(typeof window.rsvpAccepted!=="undefined"&&!!window.rsvpAccepted);
  var after=doc.body.classList.contains("hd-after-party");
  var btn=bookButton();
  var wrap=doc.getElementById("hdNoLinkWrap");
  var should=isPoll&&secretsOff&&!declineOpen&&!accepted&&!after&&!!btn;
  if(should){
    if(!wrap){wrap=doc.createElement("div");wrap.id="hdNoLinkWrap";}
    if(wrap.parentNode!==btn.parentNode||wrap.previousElementSibling!==btn)btn.insertAdjacentElement("afterend",wrap);
    if(no.parentNode!==wrap)wrap.appendChild(no);
    no.classList.add("hd-no-link");
    doc.body.classList.add("hd-no-moved");
    var noHidden=no.style.display==="none"||getComputedStyle(no).display==="none";
    wrap.style.display=noHidden?"none":"flex";
  }else{
    if(no.parentNode!==row)row.appendChild(no);
    if(wrap&&wrap.parentNode)wrap.parentNode.removeChild(wrap);
    no.classList.remove("hd-no-link");
    doc.body.classList.remove("hd-no-moved");
  }
}
function enhanceFinal(){
  var ov=doc.getElementById("finalOverlay");
  if(!ov||ov.dataset.hdFinalEnhanced)return;
  ov.dataset.hdFinalEnhanced="1";
  var h3=ov.querySelector("h3");
  if(h3)h3.textContent="Урра, ты в списке!";
  var pill=ov.querySelector('span[style*="border-radius: 999px"]');
  if(pill)pill.textContent="Ответ отправлен";
  var block=doc.getElementById("hdFinalSuccessBlock");
  if(!block&&h3){
    block=doc.createElement("div");
    block.id="hdFinalSuccessBlock";
    block.className="hd-final-success";
    block.innerHTML='<div class="hd-final-lead">Организатор уже получил твой ответ.</div>'+
      '<div>Хочешь получать уведомления, если место или время изменятся?</div>';
    var promo=doc.createElement("button");
    promo.type="button";
    promo.className="hd-final-promo";
    promo.textContent="Скачай приложение HappyDays";
    promo.onclick=function(ev){
      ev.stopPropagation();
      if(typeof window.showToast==="function")window.showToast("Переход в магазин приложений для скачивания HappyDays");
    };
    block.appendChild(promo);
    h3.insertAdjacentElement("afterend",block);
  }
  var btns=ov.querySelectorAll("button");
  for(var i=0;i<btns.length;i++){
    var b=btns[i],oc=b.getAttribute("onclick")||"";
    if(oc.indexOf("downloadIcs")>=0){
      b.innerHTML='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;margin-right:6px;"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg><span>В календарь</span>';
    }else if(oc.indexOf("copySummary")>=0){
      b.innerHTML='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;margin-right:6px;"><rect x="8" y="8" width="11" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2"/></svg><span>Копировать</span>';
    }
  }
  var fw=doc.getElementById("finalWatermark");
  if(fw&&fw.dataset.hdFinalSvg!=="1"){
    fw.dataset.hdFinalSvg="1";
    var sp='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-2px;margin-right:4px"><path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></svg>';
    var ar='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-2px;margin:0 3px"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    fw.innerHTML=fw.innerHTML.replace(/✨/g,sp).replace(/→/g,ar);
  }
}
function applyAfterParty(){
  var p="upcoming";
  try{if(typeof window.getEventLifecycleInfo==="function")p=window.getEventLifecycleInfo().phase||"upcoming";}catch(e){}
  var after=p==="archive"||p==="expired";
  doc.body.classList.toggle("hd-after-party",after);
  if(after&&window.__hdPostPhase!==p){
    window.__hdPostPhase=p;
    try{if(typeof window.renderPartyAlbum==="function")window.renderPartyAlbum(true);}catch(e){}
  }else if(!after&&window.__hdPostPhase!==p){
    window.__hdPostPhase=p;
  }
}
function applyAll(){
  if(!doc.body)return;
  css();
  applyAfterParty();
  enforceLimit();
  applyPrivacy();
  applyNoPlacement();
  enhanceFinal();
}
var t=null;
function schedule(){
  if(t)return;
  t=setTimeout(function(){t=null;applyAll();},40);
}
doc.addEventListener("click",function(ev){
  var el=ev.target&&ev.target.closest?ev.target.closest('#viewYes,#hdBookEveningBtn,#guestPollForm button[onclick*="openFinalTicket"],#btnPublishInEditor,.btn-publish,#previewTopBar > button,[data-t="wiz-finish"]'):null;
  if(!el)return;
  if(el.id==="viewYes"||el.id==="hdBookEveningBtn"||el.id==="wiz-finish"&&false||el.matches('#guestPollForm button[onclick*="openFinalTicket"]')){
    window.__hdLastBookBtn=el;
  }
  if(el.id==="btnPublishInEditor"||el.classList.contains("btn-publish")||el.matches('#previewTopBar > button')||el.getAttribute("data-t")==="wiz-finish"){
    window.__hdLastPublishBtn=el;
  }
  setTimeout(applyAll,20);
},true);
["input","change"].forEach(function(ev){
  doc.addEventListener(ev,function(e){
    if(!e.target)return;
    enforceLimit();
    schedule();
  },true);
});
try{if(window.HD&&typeof window.HD.on==="function"){window.HD.on("updateAll",schedule,"guest_postparty");window.HD.on("acceptRsvp",schedule,"guest_postparty");}}catch(e){}
try{var os=window.syncLifecycleBanner;if(typeof os==="function"&&!os.__hdPost){var ns=function(){var r=os.apply(this,arguments);applyAll();return r;};ns.__hdPost=true;window.syncLifecycleBanner=ns;}}catch(e){}
if("loading"===doc.readyState)doc.addEventListener("DOMContentLoaded",applyAll);else applyAll();
setInterval(function(){if(!doc.hidden)applyAll();},1200);
})();
