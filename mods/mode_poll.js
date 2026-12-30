window.HD_ACTIVE_MODS=window.HD_ACTIVE_MODS||{};
if(window.HD_ACTIVE_MODS.mode_poll!==false){
window.HD_ACTIVE_MODS.mode_poll=!0;
!function(){var e=document.createElement("style");function t(){var e="undefined"!=typeof currentMode&&"poll"===currentMode,t=document.getElementById("guestPollForm");if(t)if(e){var n=!1;[{chk:"chkPollLoc",blk:"blkPollLoc"},{chk:"chkPollDate",blk:"blkPollDate"},{chk:"chkPollTime",blk:"blkPollTime"},{chk:"chkPollFood",blk:"blkPollFood"}].forEach(function(e){var t=document.getElementById(e.chk),o=document.getElementById(e.blk);if(o){var i=!t||!!t.checked;o.style.display=i?"block":"none",i&&(n=!0)}});var o=document.getElementById("blkSongReq"),i=document.getElementById("blkSelfie");o&&"none"!==o.style.display&&(n=!0),i&&"none"!==i.style.display&&(n=!0),t.style.display=n?"block":"none",window.hdPollFoodUpdateVisibility&&window.hdPollFoodUpdateVisibility()}else t.style.display="none"}function n(){var e=document.getElementById("chipsBuilder");e&&"undefined"!=typeof chips&&e.querySelectorAll(".list-item-row").forEach(function(e,t){e.querySelectorAll(".btn-edit").forEach(function(e){e.remove()});var n=e.querySelector("span:first-child");if(n){var o=document.createElement("input");o.type="text",o.maxLength=24,o.value=chips[t]?chips[t]:"",o.placeholder="Вариант",o.style.cssText="flex:1;min-width:90px;padding:4px 7px;font-size:12px;font-weight:700;",o.oninput=function(){var e=o.value.trim();if(e){var n=window.HD&&"function"==typeof HD.call?HD.call("processText",e):"function"==typeof processText?processText(e):void 0;chips[t]="string"==typeof n&&n?n:e}var i=document.querySelectorAll("#viewChipsList .guest-chip");i[t]&&(i[t].textContent=chips[t])},o.onblur=function(){window.renderChips(),window.HD&&"function"==typeof HD.call?HD.call("saveEditorDraftNow"):"function"==typeof saveEditorDraftNow&&saveEditorDraftNow()},o.onkeydown=function(e){"Enter"===e.key&&(e.preventDefault(),o.blur())},n.replaceWith(o)}})}if(e.id="alignPlaceChipsCss",e.textContent="#guestPollForm #viewChipsList{display:grid!important;grid-template-columns:repeat(3,1fr)!important;gap:8px!important;width:100%!important;align-items:stretch!important;}#guestPollForm #viewChipsList .guest-chip{display:flex!important;align-items:center!important;justify-content:center!important;text-align:center!important;width:100%!important;min-width:0!important;padding:8px 4px!important;font-size:11px!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;}",document.head.appendChild(e),document.addEventListener("change",function(e){e.target&&-1!==["chkPollLoc","chkPollDate","chkPollTime","chkPollFood","chkSongReq","chkSelfie"].indexOf(e.target.id)&&t()}),window.HD&&"function"==typeof HD.on)HD.registerModule("mode_poll",{init:function(){e&&!e.parentNode&&document.head.appendChild(e),HD.guard("renderChips",function(){var e=document.getElementById("chipsBuilder");return!(e&&e.contains(document.activeElement))},"mode_poll"),HD.on("updateAll",t,"mode_poll"),HD.on("setEventType",t,"mode_poll"),HD.on("renderChips",n,"mode_poll")},dispose:function(){e&&e.parentNode&&e.parentNode.removeChild(e);var t=document.getElementById("guestPollForm");t&&(t.style.display="")}});else{var o=window.updateAll;window.updateAll=function(){"function"==typeof o&&o(),t()};var i=window.setEventType;window.setEventType=function(e){"function"==typeof i&&i(e),t()};var l=window.renderChips;window.renderChips=function(){var e=document.getElementById("chipsBuilder");e&&e.contains(document.activeElement)||("function"==typeof l&&l(),n())}}document.getElementById("screenEditor")?(t(),"function"==typeof window.renderChips&&window.renderChips()):"loading"===document.readyState&&document.addEventListener("DOMContentLoaded",function(){t(),"function"==typeof window.renderChips&&window.renderChips()})}(),function(){function e(){document.querySelectorAll("#screenEditor label, #screenEditor div, #screenEditor span").forEach(function(e){0===e.children.length&&-1!==e.textContent.indexOf("Варианты мест")&&(e.textContent="Варианты мест")})}"loading"===document.readyState?document.addEventListener("DOMContentLoaded",e):e()}();
}

!function(){
  if(window.__hdPollLocSmartInit)return;window.__hdPollLocSmartInit=true;
  var lastHas=null,suppress=false,inSync=false;
  function byId(id){return document.getElementById(id)}
  function rows(){try{if(typeof infoRows!=="undefined"&&Array.isArray(infoRows))return infoRows}catch(e){}return Array.isArray(window.infoRows)?window.infoRows:[]}
  function savedAddress(){var a=rows();for(var i=0;i<a.length;i++){var r=a[i];if(r&&String(r.key||"").trim().toLowerCase()==="адрес"&&String(r.val||"").trim())return true}return false}
  function pendingAddress(){
    var k=byId("wizRowKey"),v=byId("wizRowVal");
    if(k&&v&&String(k.value||"").trim().toLowerCase()==="адрес"&&String(v.value||"").trim()!=="")return true;
    var k2=byId("newRowKey"),v2=byId("newRowVal");
    if(k2&&v2&&String(k2.value||"").trim().toLowerCase()==="адрес"&&String(v2.value||"").trim()!=="")return true;
    return false;
  }
  function hasAddress(){return savedAddress()||pendingAddress()}
  function isGuestPage(){try{return !!new URLSearchParams(location.search).get("id")}catch(e){return false}}
  function heading(){
    var b=byId("blkPollLoc");if(!b)return;var h=null;for(var i=0;i<b.children.length;i++){if(b.children[i].id!=="viewChipsList"){h=b.children[i];break}}if(!h)return;
    var cb=byId("chkPollLoc"),txt=(hasAddress()&&cb&&cb.checked)?"Куда пойдём дальше?":"Где будем отмечать?";
    if(h.textContent!==txt)h.textContent=txt;
  }
  function setLoc(checked,auto){
    var cb=byId("chkPollLoc");if(!cb)return;
    if(!!cb.checked===!!checked){heading();return}
    suppress=true;
    try{cb.checked=!!checked;try{cb.dispatchEvent(new Event("input",{bubbles:true}))}catch(e){}try{cb.dispatchEvent(new Event("change",{bubbles:true}))}catch(e){}}finally{suppress=false}
    if(auto)window.__hdPollLocManual=false;
    try{if(typeof window.updateAll==="function")window.updateAll()}catch(e){}
    heading();
  }
  function sync(initial){
    if(inSync)return;inSync=true;
    try{
      heading();
      if(isGuestPage()){lastHas=hasAddress();return}
      var cb=byId("chkPollLoc");if(!cb)return;
      var now=hasAddress();
      if(initial){
        lastHas=now;
        if(now)window.__hdPollLocManual=!!cb.checked;
        else if(!cb.checked)setLoc(true,true);
      }else if(lastHas===null){lastHas=now}
      else if(now&&!lastHas){if(!window.__hdPollLocManual&&cb.checked)setLoc(false,true)}
      else if(!now&&lastHas){window.__hdPollLocManual=false;if(!cb.checked)setLoc(true,true)}
      lastHas=now;heading();
    }finally{inSync=false}
  }
  window.hdPollLocSmartSync=function(initial){sync(!!initial)};
  document.addEventListener("change",function(e){
    var t=e.target;if(!t)return;
    if(t.id==="chkPollLoc"){if(!suppress)window.__hdPollLocManual=!!t.checked&&hasAddress();heading()}
  },true);
  function onAddrInput(e){
    var t=e.target;if(!t||!t.id)return;
    if(t.id==="wizRowVal"||t.id==="newRowVal"){var k=byId(t.id==="wizRowVal"?"wizRowKey":"newRowKey");if(k&&String(k.value||"").trim().toLowerCase()==="адрес")sync(false)}
  }
  document.addEventListener("input",function(e){onAddrInput(e)},true);
  document.addEventListener("change",function(e){
    var t=e.target;if(!t)return;
    if(t.id==="wizRowKey"||t.id==="newRowKey"){var v=byId(t.id==="wizRowKey"?"wizRowVal":"newRowVal");if(String(t.value||"").trim().toLowerCase()==="адрес"||v&&String(v.value||"").trim())sync(false)}
    else onAddrInput(e);
  },true);
  document.addEventListener("click",function(e){
    var el=e.target&&e.target.closest?e.target.closest('[data-t="wiz-addrow"],[data-t="wiz-delrow"],[data-t="wiz-next"],[data-t="wiz-prev"],[data-t="wiz-goto"],[data-t="wiz-quick"],button[onclick*="addInfoRow"],button[onclick*="delInfoRow"]'):null;
    if(el){setTimeout(function(){sync(false)},80);setTimeout(function(){sync(false)},260)}
  },true);
  function hookUpdate(){
    try{
      if(window.HD&&typeof HD.on==="function"){HD.on("updateAll",function(){sync(false)},"poll_smart")}
      else{
        var orig=window.updateAll;
        if(typeof orig==="function"&&!orig.__hdPollSmart){var w=function(){var r=orig.apply(this,arguments);sync(false);return r};w.__hdPollSmart=true;window.updateAll=w}
      }
    }catch(e){}
  }
  function boot(){
    hookUpdate();sync(true);
    setTimeout(function(){sync(false)},350);setTimeout(function(){sync(false)},1200);
    window.addEventListener("load",function(){sync(false)});
    var b=byId("blkPollLoc");
    if(b&&window.MutationObserver){try{new MutationObserver(function(){heading()}).observe(b,{childList:true,subtree:false})}catch(e){}}
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
}();
