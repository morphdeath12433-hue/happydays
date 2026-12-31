(function(){
"use strict";
if(window.__hdStoriesHeaderLoaded)return;
window.__hdStoriesHeaderLoaded=!0;

var CSS_ID="hdStoriesHeaderCss";
var SEEN_ALBUM_KEY="hd_sh_album_seen_v1";
var SEEN_ONBOARD_KEY="hd_sh_onboard_seen_v1";
var ONBOARD=[
  {
    key:"how",
    emoji:"✨",
    label:"Как это работает",
    title:"✨ Как это работает",
    text:"HappyDays помогает собрать гостей без переписок в мессенджерах.",
    bullets:[
      "Создайте приглашение в мастере: формат, открытие, оформление и гости.",
      "Отправьте гостям ссылку — они ответят «Да» или «Нет» и оставят пожелания.",
      "Ответы, сводка организатора и ближайшие праздники появятся в «Событиях»."
    ],
    cta:"Создать приглашение",
    tab:"create"
  },
  {
    key:"wishlist",
    emoji:"🎁",
    label:"Фишки вишлиста",
    title:"🎁 Фишки вишлиста",
    text:"Список желаний защищает от дубликатов подарков и сохраняет сюрприз.",
    bullets:[
      "Добавляйте подарки с названием, ссылкой на проверенный маркетплейс и фото.",
      "Гость нажимает «Забрать» — карточка остаётся в списке с пометкой «Уже выбрали».",
      "Гость может предложить свой вариант из модального окна «Свой вариант»."
    ],
    cta:"Открыть модули",
    tab:"modules"
  },
  {
    key:"role",
    emoji:"🤫",
    label:"Тайная роль",
    title:"🤫 Тайная роль",
    text:"Скрытые роли добавляют вечеринке интригу и помогают вовлечь гостей.",
    bullets:[
      "Например: «Главный по тостам», «Тайный диджей» или «Папарацци вечеринки».",
      "Роли можно менять и дополнять в разделе «Модули» — гости не знают чужие задания.",
      "Покажите роль гостю в приглашении или на карточке праздника."
    ],
    cta:"Открыть модули",
    tab:"modules"
  },
  {
    key:"next_holiday",
    emoji:"🎉",
    label:"Следующий праздник",
    title:"🎉 Запланировать следующий праздник",
    text:"Не ждите повода — подготовьте следующее приглашение заранее, чтобы гости получили его вовремя.",
    bullets:[
      "Продумайте формат, оформление и список гостей заранее.",
      "Отправьте ссылку гостям и соберите ответы в одном месте.",
      "Все ваши праздники и сводка останутся под рукой."
    ],
    cta:"Запланировать следующий праздник",
    tab:"create"
  }
];
var GRADS=[
  ["#ede9fe","#c4b5fd","#5b21b6"],
  ["#ffe4e6","#fda4af","#9f1239"],
  ["#fef3c7","#fcd34d","#92400e"],
  ["#dbeafe","#93c5fd","#1e40af"],
  ["#dcfce7","#86efac","#166534"],
  ["#fae8ff","#f0abfc","#86198f"]
];
var MONTHS=["ЯНВ","ФЕВ","МАР","АПР","МАЙ","ИЮН","ИЮЛ","АВГ","СЕН","ОКТ","НОЯ","ДЕК"];

var state={
  open:false,
  progress:0,
  activeTab:"home",
  events:[],
  albumLatest:{},
  albumNew:{},
  onboardSeen:{},
  ready:false,
  sheetKey:null,
  sheetHistory:false
};
var header=null,topEl=null,leftEl=null,rightEl=null,stackBtn=null,panelEl=null,trackEl=null;
var brandWrap=null,titleEl=null,pillEl=null,pillAvatar=null,pillBalance=null,pillVip=null,pillName=null,themeBtn=null;
var fileInput=null,sheetEl=null;
var lastSig="",lastPillSig="",lastTrackHtml="",bodyObs=null,rafPending=false,initTimer=null,resizeObs=null;
var progress=0,progressRaf=0,pendingProgress=null,activePull=null,headerPad=4,previewRaf=0,pendingPreview=null;

function esc(v){
  return String(v==null?"":v).replace(/[&<>"']/g,function(ch){
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch];
  });
}
function readJson(key,fallback){
  try{var raw=localStorage.getItem(key);if(!raw)return fallback;var v=JSON.parse(raw);return v==null?fallback:v;}catch(e){return fallback;}
}
function writeJson(key,val){
  try{localStorage.setItem(key,JSON.stringify(val));}catch(e){}
}
function isGuest(){
  try{
    if(document.documentElement.classList.contains("guest-link"))return true;
    if(new URLSearchParams(location.search).get("id"))return true;
    if(document.body&&document.body.classList.contains("guest-fullscreen-mode"))return true;
  }catch(e){}
  return false;
}
function isShell(){
  return !!(document.body&&document.body.classList.contains("hd-t-main"));
}
function injectCss(){
  if(document.getElementById(CSS_ID))return;
  var css=[
    "html:not(.guest-link) body.hd-t-main{padding-top:0!important;overscroll-behavior-y:contain}",
    "html:not(.guest-link){overscroll-behavior-y:contain}",
    "html:not(.guest-link) #hdTView{overscroll-behavior-y:contain}",
    "html:not(.guest-link) body.hd-t-main:not(.guest-fullscreen-mode) #appRoot{flex:0 0 auto!important;height:auto!important;min-height:0!important;padding-bottom:6px!important;box-sizing:border-box!important}",
    "html:not(.guest-link) header.hd-sh{--hd-sh-bg:#ffffff;--hd-sh-text:#111827;--hd-sh-muted:#6B7280;--hd-sh-line:#E6E8F0;--hd-sh-soft:#F4F5F9;--hd-sh-fade:rgba(255,255,255,0);--hd-sh-ring-seen:rgba(15,23,42,0.2);--p:0;position:relative!important;top:auto!important;left:auto!important;right:auto!important;z-index:60!important;display:block!important;box-sizing:border-box!important;width:100%!important;height:calc(max(4px,env(safe-area-inset-top,0px)) + 40px)!important;min-height:0!important;padding:max(4px,env(safe-area-inset-top,0px)) 0 0 0!important;background:#ffffff!important;border-bottom:0!important;box-shadow:none!important;color:#111827!important;font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif!important;transition:background-color .2s ease,height .24s cubic-bezier(0.2,0.8,0.2,1)}",
    "html:not(.guest-link) body.hd-dark header.hd-sh{--hd-sh-bg:#0B0F19;--hd-sh-text:#F8FAFC;--hd-sh-muted:#94A3B8;--hd-sh-line:#232A3D;--hd-sh-soft:#1E293B;--hd-sh-fade:rgba(11,15,25,0);--hd-sh-ring-seen:rgba(255,255,255,0.2);background:#0B0F19!important;color:#F8FAFC!important}",
    "html:not(.guest-link) header.hd-sh::before{content:'';position:absolute;left:0;right:0;top:0;height:calc(max(4px,env(safe-area-inset-top,0px)) + 40px);background:var(--hd-sh-bg);z-index:2;pointer-events:none}",
    "html:not(.guest-link) header.hd-sh::after{content:'';position:absolute;left:0;right:0;top:0;height:calc(max(4px,env(safe-area-inset-top,0px)) + 40px + 96px * var(--p,0) + 16px);background:linear-gradient(to bottom,var(--hd-sh-bg) 0%,var(--hd-sh-bg) calc(100% - 16px),var(--hd-sh-fade) 100%);z-index:0;pointer-events:none;opacity:var(--p,0);will-change:opacity;transition:opacity .24s cubic-bezier(0.2,0.8,0.2,1),height .24s cubic-bezier(0.2,0.8,0.2,1)}",
    "html:not(.guest-link) header.hd-sh[data-mode='internal']{background:linear-gradient(to bottom,#ffffff 0%,rgba(255,255,255,0.3) 100%)!important}",
    "html:not(.guest-link) body.hd-dark header.hd-sh[data-mode='internal']{background:linear-gradient(to bottom,#0B0F19 0%,rgba(11,15,25,0.3) 100%)!important}",
    "html:not(.guest-link) header.hd-sh[data-mode='internal']::before,html:not(.guest-link) header.hd-sh[data-mode='internal']::after{display:none!important}",
    "html:not(.guest-link) body.hd-t-preview header.hd-sh,html:not(.guest-link) body.hd-t-preview #appRoot > header{display:none!important}",
    "html:not(.guest-link) body.hd-t-main.hd-sh-internal:not(.guest-fullscreen-mode) #appRoot{height:0!important;min-height:0!important;padding-bottom:0!important;overflow:visible!important}",
    "html:not(.guest-link) body.hd-sh-internal header.hd-sh[data-mode='internal']{position:fixed!important;left:0!important;right:0!important;top:0!important;width:100%!important;height:calc(max(4px,env(safe-area-inset-top,0px)) + 40px)!important}",
    "html:not(.guest-link) body.hd-sh-internal #hdTView{padding-top:calc(max(4px,env(safe-area-inset-top,0px)) + 62px)!important}",
    "header.hd-sh .screen-tabs,header.hd-sh .wallet,header.hd-sh #hdThemeToggleBtn,header.hd-sh #hdBrandTitle{display:none!important}",
    "header.hd-sh > .hd-sh-top{position:relative!important;z-index:3!important;display:flex!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;width:100%!important;max-width:760px!important;height:44px!important;min-height:44px!important;max-height:44px!important;margin:0 auto!important;padding:0 calc(16px + env(safe-area-inset-right,0px)) 0 calc(16px + env(safe-area-inset-left,0px))!important;box-sizing:border-box!important;overflow:visible!important;flex:0 0 auto!important}",
    "header.hd-sh .hd-sh-left{position:relative!important;display:flex!important;align-items:center!important;gap:0!important;min-width:0!important;flex:0 1 auto!important;overflow:hidden!important}",
    "header.hd-sh .hd-sh-right{display:flex!important;align-items:center!important;gap:6px!important;margin-left:auto!important;flex:0 0 auto!important}",
    "header.hd-sh .hd-sh-stack{position:relative!important;display:flex!important;align-items:center!important;justify-content:flex-start!important;flex:0 0 auto!important;width:48px!important;min-width:0!important;height:44px!important;min-height:44px!important;padding:0!important;margin:0!important;border:0!important;background:transparent!important;cursor:pointer!important;overflow:hidden!important;opacity:calc(1 - var(--p,0) * 2)!important;will-change:opacity;transition:opacity .24s cubic-bezier(0.2,0.8,0.2,1)!important;-webkit-tap-highlight-color:transparent}",
    "header.hd-sh .hd-sh-stack:focus-visible{outline:2px solid #818CF8;outline-offset:2px}",
    "header.hd-sh .hd-sh-stack:active .hd-sh-minis{opacity:.85}",
    "header.hd-sh[data-stories='open'] .hd-sh-stack{pointer-events:none!important}",
    "header.hd-sh .hd-sh-minis{display:flex;align-items:center;justify-content:flex-start;width:48px;height:22px;flex:0 0 48px}",
    "header.hd-sh .hd-sh-mini{position:relative;display:grid;place-items:center;width:22px;height:22px;min-width:22px;border-radius:50%;margin-left:-9px;border:2px solid var(--hd-sh-bg)!important;box-sizing:border-box;overflow:hidden;background:#ede9fe;color:#5b21b6;font-size:9px;font-weight:800;line-height:1;font-family:inherit;will-change:transform;transition:transform .24s cubic-bezier(0.2,0.8,0.2,1)!important}",
    "header.hd-sh .hd-sh-mini:first-child{margin-left:0;transform:scale(calc(1 + var(--hd-sh-l,0) * 0.5))}",
    "header.hd-sh .hd-sh-mini:nth-child(2){transform:translate3d(0,calc(var(--hd-sh-l,0) * 20px),0) scale(calc(1 + var(--hd-sh-l,0) * 0.5))}",
    "header.hd-sh .hd-sh-mini:nth-child(3){transform:translate3d(0,calc(var(--hd-sh-l,0) * 40px),0) scale(calc(1 + var(--hd-sh-l,0) * 0.5))}",
    "header.hd-sh .hd-sh-mini .hd-sh-mini-in{display:grid;place-items:center;width:100%;height:100%;border-radius:50%;overflow:hidden}",
    "header.hd-sh .hd-sh-mini img{width:100%;height:100%;object-fit:cover;display:block}",
    "header.hd-sh .hd-sh-title{display:block!important;margin-left:8px!important;font-family:inherit!important;font-size:18px!important;font-weight:800!important;line-height:1!important;letter-spacing:-0.03em!important;color:var(--hd-sh-text)!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;transform:translate3d(calc(var(--hd-sh-e,0) * 40px),calc(var(--hd-sh-l,0) * 40px),0);transform-origin:left center;opacity:calc(1 - var(--hd-sh-e,0));will-change:transform,opacity;transition:transform .24s cubic-bezier(0.2,0.8,0.2,1),opacity .24s cubic-bezier(0.2,0.8,0.2,1)!important;}",
    "header.hd-sh .hd-sh-title-big{position:absolute!important;left:0!important;top:0!important;display:flex!important;align-items:center!important;height:44px!important;margin:0!important;padding:0!important;font-family:inherit!important;font-size:18px!important;font-weight:800!important;line-height:1!important;letter-spacing:-0.03em!important;color:var(--hd-sh-text)!important;white-space:nowrap!important;pointer-events:none!important;opacity:var(--hd-sh-e,0);transform:translate3d(0,calc((var(--hd-sh-e,0) - 1) * 28px),0) scale(calc(0.8 + var(--hd-sh-e,0) * 0.38));transform-origin:left center;will-change:transform,opacity;transition:transform .24s cubic-bezier(0.2,0.8,0.2,1),opacity .24s cubic-bezier(0.2,0.8,0.2,1)!important}",
    "header.hd-sh.is-dragging,header.hd-sh.is-dragging *{transition:none!important}",
    "header.hd-sh.is-dragging::after,header.hd-sh.is-dragging .hd-sh-title,header.hd-sh.is-dragging .hd-sh-title-big{transition:none!important}",
    "html:not(.guest-link) header.hd-sh[data-mode='home']{height:calc(max(4px,env(safe-area-inset-top,0px)) + 40px + 96px * var(--p,0))!important}",
    "header.hd-sh[data-mode='home'] .hd-sh-left{overflow:visible!important}",
    "header.hd-sh.hd-sh-preview .hd-sh-left,header.hd-sh.hd-sh-preview .hd-sh-stack{overflow:visible!important}",
    "header.hd-sh.hd-sh-preview .hd-sh-stack{opacity:1!important}",
    "header.hd-sh.hd-sh-preview .hd-sh-track{opacity:0!important;transform:translate3d(0,-96px,0)!important;transition:none!important}",
    "html:not(.guest-link) body.hd-t-main:not(.guest-fullscreen-mode) #hdTView{transform:none!important}",
    "header.hd-sh #hdTabTitle{display:none!important;align-items:center;min-width:0;max-width:100%;padding:0!important;margin:0!important;font-family:inherit;font-size:20px;font-weight:800;letter-spacing:-.2px;line-height:1.15;color:var(--hd-sh-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:0;height:44px}",
    "header.hd-sh[data-mode='internal'] #hdTabTitle{display:flex!important}",
    "header.hd-sh[data-mode='internal'] .hd-sh-title,header.hd-sh[data-mode='internal'] .hd-sh-title-big,header.hd-sh[data-mode='internal'] .hd-sh-stack,header.hd-sh[data-mode='internal'] .hd-sh-track{display:none!important}",
    "header.hd-sh[data-mode='home'] #hdTabTitle{display:none!important}",
    "header.hd-sh .hd-sh-pill{position:relative!important;display:inline-flex!important;align-items:center!important;justify-content:flex-start!important;height:36px!important;min-height:36px!important;min-width:132px!important;max-width:168px!important;width:fit-content!important;padding:4px 6px 4px 4px!important;gap:3px!important;border-radius:999px!important;border:1px solid rgba(255,255,255,0.16)!important;background-color:#1F2430!important;background-image:linear-gradient(rgba(255,255,255,0.08),rgba(255,255,255,0.08))!important;color:#F8FAFC!important;font-family:inherit!important;font-size:12px!important;font-weight:800!important;line-height:1!important;white-space:nowrap!important;box-sizing:border-box!important;-webkit-tap-highlight-color:transparent;box-shadow:0 4px 12px rgba(15,23,42,.18)!important;transition:background .2s ease,border-color .2s ease,box-shadow .2s ease}",
    "header.hd-sh .hd-sh-pill.is-premium{border:1.5px solid #F59E0B!important;background-color:#2A2114!important;background-image:linear-gradient(135deg,rgba(245,158,11,0.34) 0%,rgba(245,158,11,0.16) 46%,rgba(251,191,36,0.28) 100%)!important;color:#FFF7E6!important;box-shadow:0 6px 18px rgba(245,158,11,.22)!important}",
    "header.hd-sh .hd-sh-pill button{appearance:none;-webkit-appearance:none;border:0;background:transparent;margin:0;font-family:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}",
    "header.hd-sh .hd-sh-pill button:active{transform:scale(.93)}",
    "header.hd-sh .hd-sh-pill button:focus-visible{outline:2px solid #818CF8;outline-offset:2px}",
    "header.hd-sh .hd-sh-pill-avatar{position:relative!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:0 0 24px!important;width:24px!important;height:24px!important;min-width:24px!important;border:0!important;padding:0!important;border-radius:50%!important;overflow:visible!important;background:transparent!important;color:#fff;font-size:10px!important;font-weight:800!important;line-height:1!important;cursor:pointer!important}",
    "header.hd-sh .hd-sh-pill-avatar::after{content:\"\";position:absolute;inset:-6px;border-radius:50%}",
    "header.hd-sh .hd-sh-pill-avatar-media{display:grid;place-items:center;width:100%;height:100%;border-radius:50%;overflow:hidden;background:linear-gradient(135deg,#6366f1,#a855f7);color:#fff;box-sizing:border-box;font-size:10px;line-height:1;letter-spacing:-.2px}",
    "header.hd-sh .hd-sh-pill-avatar-media img{width:100%;height:100%;object-fit:cover;display:block}",
    "header.hd-sh .hd-sh-pill-crown{display:none;position:absolute;left:50%;top:-6px;width:16px;height:12px;transform:translateX(-50%) rotate(-4deg);pointer-events:none;filter:drop-shadow(0 1px 2px rgba(120,53,15,.55));z-index:2}",
    "header.hd-sh .hd-sh-pill-crown svg{display:block;width:16px;height:12px}",
    "header.hd-sh .hd-sh-pill.is-premium .hd-sh-pill-crown{display:block}",
    "header.hd-sh .hd-sh-pill.is-premium .hd-sh-pill-avatar-media{border:1.5px solid #FBBF24!important;box-shadow:0 0 0 2px rgba(245,158,11,.22)!important}",
    "header.hd-sh .hd-sh-pill-text{display:flex!important;align-items:center!important;flex:1 1 auto!important;min-width:0!important;gap:4px!important;font-size:12px!important}",
    "header.hd-sh .hd-sh-bal{position:relative!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:1 1 auto!important;min-width:0!important;gap:2px!important;border:0!important;background:transparent!important;padding:0!important;margin:0!important;cursor:pointer!important;font-family:inherit!important;font-size:12px!important;font-weight:800!important;line-height:1!important;color:#F8FAFC!important;font-variant-numeric:tabular-nums!important;text-align:center!important}",
    "header.hd-sh .hd-sh-bal::after{content:\"\";position:absolute;inset:-8px -2px;border-radius:999px}",
    "header.hd-sh .hd-sh-spark{font-size:11px;line-height:1;color:#FDE047;flex:0 0 auto}",
    "header.hd-sh .hd-sh-pill-dot{display:none!important}",
    "header.hd-sh .hd-sh-vip{position:relative!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:0 0 auto!important;flex-shrink:0!important;padding:3px 6px!important;border-radius:999px!important;background:rgba(255,255,255,0.12)!important;border:1px solid rgba(255,255,255,0.14)!important;color:#E5E7EB!important;font-family:inherit!important;font-size:12px!important;font-weight:800!important;line-height:1!important;white-space:nowrap!important;cursor:pointer!important;appearance:none!important;-webkit-appearance:none!important}",
    "header.hd-sh .hd-sh-vip::after{content:\"\";position:absolute;inset:-8px -4px;border-radius:999px}",
    "header.hd-sh .hd-sh-pill.is-premium .hd-sh-bal{color:#FFF7E6!important}",
    "header.hd-sh .hd-sh-pill.is-premium .hd-sh-pill-dot{color:rgba(255,247,230,.58)!important}",
    "header.hd-sh .hd-sh-pill.is-premium .hd-sh-vip{background:rgba(245,158,11,0.22)!important;border-color:rgba(253,230,138,0.38)!important;color:#FDE68A!important}",
    "body.hd-dark header.hd-sh .hd-sh-pill:not(.is-premium){background-color:#202635!important;background-image:linear-gradient(rgba(255,255,255,0.08),rgba(255,255,255,0.08))!important;border-color:rgba(255,255,255,0.14)!important}",
    "header.hd-sh[data-tab='profile'] .hd-sh-pill{display:none!important}",
    "header.hd-sh #hdThemePill{position:relative!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:0 0 36px!important;width:36px!important;height:36px!important;min-width:36px!important;min-height:36px!important;padding:0!important;margin:0!important;border-radius:50%!important;border:1px solid transparent!important;background:var(--hd-sh-soft)!important;color:#6366f1!important;cursor:pointer!important;box-shadow:none!important;outline:none!important;-webkit-appearance:none;appearance:none;-webkit-tap-highlight-color:transparent;transition:transform .08s ease,background-color .2s ease,color .2s ease}",
    "header.hd-sh #hdThemePill::before{content:none!important}",
    "header.hd-sh #hdThemePill svg{display:block!important;width:18px!important;height:18px!important}",
    "header.hd-sh #hdThemePill:active{transform:scale(.94)}",
    "header.hd-sh #hdThemePill:focus-visible{outline:2px solid #818CF8!important;outline-offset:2px!important}",
    "body.hd-dark header.hd-sh #hdThemePill{background:rgba(255,255,255,.06)!important;color:#fbbf24!important;border-color:rgba(255,255,255,.06)!important}",
    "header.hd-sh .hd-sh-track{position:absolute!important;top:calc(max(4px,env(safe-area-inset-top,0px)) + 40px)!important;left:0!important;right:0!important;z-index:1!important;display:flex!important;align-items:flex-start!important;justify-content:flex-start!important;gap:12px!important;width:100%!important;max-width:760px!important;margin:0 auto!important;padding:8px calc(16px + env(safe-area-inset-right,0px)) 8px calc(16px + env(safe-area-inset-left,0px))!important;box-sizing:border-box!important;overflow-x:auto!important;overflow-y:hidden!important;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;scrollbar-width:none;height:96px!important;max-height:none!important;opacity:1!important;transform:translate3d(0,calc((var(--p,0) - 1) * 96px),0)!important;will-change:transform;pointer-events:none;transition:transform .24s cubic-bezier(0.2,0.8,0.2,1)!important}",
    "header.hd-sh .hd-sh-track::-webkit-scrollbar{display:none}",
    "header.hd-sh[data-stories='open'][data-mode='home'] .hd-sh-track{pointer-events:auto}",
    "header.hd-sh.is-dragging .hd-sh-track{transition:none!important}",
    "header.hd-sh .hd-sh-story{display:flex;flex-direction:column;align-items:center;gap:4px;flex:0 0 68px;width:68px;min-height:0;height:auto;padding:0;margin:0;border:0;background:transparent;color:var(--hd-sh-text);font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;border-radius:14px;box-sizing:border-box}",
    "header.hd-sh .hd-sh-story:focus-visible{outline:2px solid #818CF8;outline-offset:2px}",
    "header.hd-sh .hd-sh-story:active .hd-sh-circle{transform:scale(.95)}",
    "header.hd-sh .hd-sh-story.is-mine{position:sticky!important;left:0!important;z-index:5!important;flex:0 0 74px!important;width:74px!important;padding-right:6px!important;background:var(--hd-sh-bg)!important;box-sizing:border-box!important}",
    "header.hd-sh .hd-sh-story.is-mine::before{content:\"\";position:absolute;top:0;bottom:0;left:-16px;width:16px;background:var(--hd-sh-bg);pointer-events:none;z-index:0}",
    "header.hd-sh .hd-sh-circle{position:relative;display:flex!important;align-items:center!important;justify-content:center!important;width:62px!important;height:62px!important;min-width:62px!important;border-radius:50%;box-sizing:border-box;background:var(--hd-sh-bg);transition:transform .1s ease,border-color .2s ease,box-shadow .2s ease,background .2s ease}",
    "header.hd-sh .hd-sh-story.is-unseen .hd-sh-circle,header.hd-sh .hd-sh-story.is-mine .hd-sh-circle{border:2px solid #8B5CF6;padding:1.5px}",
    "header.hd-sh .hd-sh-story.is-seen .hd-sh-circle{border:1.5px solid var(--hd-sh-ring-seen);padding:2px}",
    "header.hd-sh .hd-sh-circle-in{display:flex!important;align-items:center!important;justify-content:center!important;width:55px!important;height:55px!important;min-width:55px!important;max-width:55px!important;max-height:55px!important;border-radius:50%;overflow:hidden;background:#fff;color:#5b21b6;box-sizing:border-box;padding:0!important;margin:0!important;line-height:1!important;text-align:center!important}",
    "header.hd-sh .hd-sh-mine-in{background:linear-gradient(135deg,#6366f1,#a855f7);color:#fff;font-size:16px;font-weight:900}",
    "header.hd-sh .hd-sh-mine-in img{width:100%;height:100%;object-fit:cover;display:block}",
    "header.hd-sh .hd-sh-mine-plus{position:absolute;right:0;bottom:0;display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:#8B5CF6;border:2px solid var(--hd-sh-bg);color:#fff;box-sizing:border-box;pointer-events:none}",
    "header.hd-sh .hd-sh-mine-plus svg{display:block;width:12px;height:12px}",
    "header.hd-sh .hd-sh-event-date{display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;height:100%;line-height:1;gap:1px;text-align:center;margin:0!important;padding:0!important}",
    "header.hd-sh .hd-sh-event-day{display:block;font-size:18px;font-weight:900;letter-spacing:-.4px;line-height:1}",
    "header.hd-sh .hd-sh-event-mon{display:block;font-size:7px;font-weight:900;letter-spacing:.4px;text-transform:uppercase;opacity:.8;line-height:1}",
    "header.hd-sh .hd-sh-event-letter{display:flex;align-items:center;justify-content:center;width:100%;height:100%;font-size:20px;font-weight:900;line-height:1}",
    "header.hd-sh .hd-sh-story-emoji{display:flex!important;align-items:center!important;justify-content:center!important;width:100%;height:100%;font-size:24px;line-height:1;margin:0!important;padding:0!important}",
    "header.hd-sh .hd-sh-story-lbl{display:block;width:74px;max-width:74px;margin-left:-6px;margin-right:-6px;box-sizing:border-box;font-family:inherit;font-size:11px;font-weight:700;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center;color:var(--hd-sh-text)}",
    "header.hd-sh .hd-sh-story.is-onboard .hd-sh-circle-in{background:linear-gradient(145deg,#faf5ff,#ede9fe 55%,#fef3c7);color:#5b21b6}",
    "header.hd-sh .hd-sh-story.is-onboard.is-seen .hd-sh-circle-in{filter:saturate(.7);opacity:.85}",
    "body.hd-dark header.hd-sh .hd-sh-story.is-seen .hd-sh-circle-in{filter:saturate(.75);opacity:.9}",
    "@media (max-width:380px){header.hd-sh > .hd-sh-top{padding-left:calc(12px + env(safe-area-inset-left,0px))!important;padding-right:calc(12px + env(safe-area-inset-right,0px))!important}header.hd-sh .hd-sh-right{gap:4px!important}}",
    "",
    "#hdStoriesSheet{position:fixed;inset:0;z-index:10096;display:flex;align-items:flex-end;justify-content:center;padding:0;background:rgba(2,6,23,.68);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px);opacity:0;visibility:hidden;pointer-events:none;transition:opacity .2s ease,visibility 0s linear .22s;font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}",
    "#hdStoriesSheet.open{opacity:1;visibility:visible;pointer-events:auto;transition:opacity .2s ease,visibility 0s}",
    "#hdStoriesSheet .hd-sh-sheet-card{position:relative;width:100%;max-width:480px;max-height:88vh;overflow-y:auto;background:#ffffff;color:#111827;border:1px solid #E6E8F0;border-bottom:0;border-radius:26px 26px 0 0;box-shadow:0 -14px 40px rgba(2,6,23,.22);padding:8px 18px calc(20px + env(safe-area-inset-bottom,0px));box-sizing:border-box;transform:translate3d(0,var(--sheet-y,100%),0);will-change:transform;contain:layout style paint;transition:transform .22s cubic-bezier(.2,.8,.2,1)}",
    "#hdStoriesSheet.open .hd-sh-sheet-card{--sheet-y:0px}",
    "#hdStoriesSheet.hd-sh-dragging{background:rgba(11,14,23,.94);-webkit-backdrop-filter:none!important;backdrop-filter:none!important;transition:none}",
    "#hdStoriesSheet.hd-sh-dragging .hd-sh-sheet-card{transition:none}",
    "#hdStoriesSheet .hd-sh-sheet-grab{display:flex;flex-direction:column;align-items:center;gap:3px;padding:2px 0 12px;touch-action:none;cursor:grab}",
    "#hdStoriesSheet .hd-sh-sheet-handle{width:42px;height:4px;border-radius:999px;background:#cbd5e1}",
    "#hdStoriesSheet .hd-sh-sheet-arrow{width:16px;height:16px;color:#94a3b8;display:block}",
    "#hdStoriesSheet .hd-sh-sheet-close{position:absolute;top:10px;right:12px;display:grid;place-items:center;width:44px;height:44px;border:0;border-radius:50%;background:transparent;color:#64748b;cursor:pointer;padding:0}",
    "#hdStoriesSheet .hd-sh-sheet-close:focus-visible{outline:2px solid #818CF8;outline-offset:2px}",
    "#hdStoriesSheet .hd-sh-sheet-close svg{width:22px;height:22px;display:block}",
    "#hdStoriesSheet .hd-sh-sheet-icon{display:grid;place-items:center;width:58px;height:58px;border-radius:50%;background:linear-gradient(145deg,#ede9fe,#fef3c7);font-size:28px;margin:2px 0 10px}",
    "#hdStoriesSheet .hd-sh-sheet-title{margin:0 34px 8px 0;font-size:20px;font-weight:900;line-height:1.2;letter-spacing:-.2px}",
    "#hdStoriesSheet .hd-sh-sheet-text{margin:0 0 12px;font-size:13.5px;line-height:1.5;color:#475569}",
    "#hdStoriesSheet .hd-sh-sheet-list{margin:0 0 16px;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px}",
    "#hdStoriesSheet .hd-sh-sheet-list li{display:flex;align-items:flex-start;gap:8px;font-size:12.5px;line-height:1.45;color:#334155}",
    "#hdStoriesSheet .hd-sh-sheet-list li::before{content:'';flex:0 0 7px;width:7px;height:7px;margin-top:5px;border-radius:50%;background:linear-gradient(135deg,#6366f1,#f59e0b)}",
    "#hdStoriesSheet .hd-sh-sheet-cta{display:flex;align-items:center;justify-content:center;width:100%;min-height:48px;padding:12px 16px;border:0;border-radius:16px;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;font-family:inherit;font-size:14px;font-weight:800;cursor:pointer;box-shadow:0 8px 20px rgba(99,102,241,.28);-webkit-tap-highlight-color:transparent}",
    "#hdStoriesSheet .hd-sh-sheet-cta:focus-visible{outline:2px solid #818CF8;outline-offset:2px}",
    "#hdStoriesSheet .hd-sh-sheet-cta:active{transform:scale(.98)}",
    ".hd-sh-toast{position:fixed;left:50%;bottom:calc(92px + env(safe-area-inset-bottom,0px));z-index:10100;transform:translateX(-50%);max-width:calc(100vw - 32px);padding:10px 14px;border-radius:14px;background:rgba(15,23,42,.94);color:#fff;font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;font-size:12.5px;font-weight:700;line-height:1.35;text-align:center;box-shadow:0 10px 26px rgba(2,6,23,.28);pointer-events:none;opacity:0;transition:opacity .18s ease}",
    ".hd-sh-toast.show{opacity:1}"
  ].join("\n");
  var st=document.createElement("style");
  st.id=CSS_ID;
  st.textContent=css;
  (document.head||document.documentElement).appendChild(st);
}
function haptic(kind){
  try{
    if(typeof window.hdHaptic==="function"){window.hdHaptic(kind||"light");return;}
    if(window.AndroidNativeUi&&typeof window.AndroidNativeUi.haptic==="function"){window.AndroidNativeUi.haptic(kind||"light");return;}
    if(navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive)){navigator.vibrate(kind==="medium"?25:10);}
  }catch(e){}
}
function toast(msg){
  try{
    if(typeof window.showToast==="function"){window.showToast(msg);return;}
  }catch(e){}
  var el=document.getElementById("hdShToast");
  if(!el){el=document.createElement("div");el.id="hdShToast";el.className="hd-sh-toast";document.body.appendChild(el);}
  el.textContent=msg;
  el.classList.add("show");
  clearTimeout(el._t);
  el._t=setTimeout(function(){el.classList.remove("show");},2200);
}
function dateTs(d){
  var s=String(d||"").trim();
  var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if(m)return new Date(Number(m[1]),Number(m[2])-1,Number(m[3]),12).getTime();
  m=/^(\d{2})\.(\d{2})\.(\d{4})$/.exec(s);
  if(m)return new Date(Number(m[3]),Number(m[2])-1,Number(m[1]),12).getTime();
  var t=Date.parse(s);return isNaN(t)?NaN:t;
}
function fmtEventParts(d){
  var s=String(d||"").trim();
  var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if(m)return {day:String(Number(m[3])),mon:MONTHS[Math.max(0,Math.min(11,Number(m[2])-1))]||""};
  m=/^(\d{2})\.(\d{2})\.(\d{4})$/.exec(s);
  if(m)return {day:String(Number(m[1])),mon:MONTHS[Math.max(0,Math.min(11,Number(m[2])-1))]||""};
  return null;
}
function slugOf(ev){
  return String(ev&&(ev.slug||ev.id)||"").replace(/^\/+|\/+$/g,"");
}
function sortEvents(list){
  var td=new Date();td.setHours(0,0,0,0);var today=td.getTime();
  function rank(ev){var t=dateTs(ev.date);return isNaN(t)?2:(t<today?1:0);}
  return list.sort(function(a,b){
    var ra=rank(a),rb=rank(b);if(ra!==rb)return ra-rb;
    var ta=dateTs(a.date),tb=dateTs(b.date);
    if(isNaN(ta)&&isNaN(tb))return 0;
    if(ra===1)return tb-ta;
    return ta-tb;
  });
}
function getOwnedEvents(){
  var out=[],seen={};
  function add(ev){
    if(!ev)return;
    var slug=slugOf(ev);
    if(!slug)return;
    var rawId=String(ev.rawId||ev.invitation_id||ev.uuid||"").trim();
    var key=slug+"|"+(rawId||"");
    if(seen[slug]||seen[key])return;
    seen[slug]=1;seen[key]=1;
    out.push({
      id:slug,
      slug:slug,
      rawId:rawId,
      title:String(ev.title||ev.badge||ev.name||"Праздник").trim()||"Праздник",
      date:String(ev.date||ev.event_date||"").trim()
    });
  }
  try{
    if(typeof window.hdGetOwnedEvents==="function"){
      var own=window.hdGetOwnedEvents();
      if(Array.isArray(own))own.forEach(add);
    }
  }catch(e){}
  if(!out.length){
    try{if(Array.isArray(window.hdCloudEventsPool))window.hdCloudEventsPool.forEach(add);}catch(e){}
    try{var saved=readJson("hd_my_events_v1",[]);if(Array.isArray(saved))saved.forEach(add);}catch(e){}
  }
  return sortEvents(out);
}
function getActiveEvent(events){
  events=events||state.events;
  if(!events.length)return null;
  var activeId=String(window.activeDashboardEventId||"").trim();
  if(activeId){
    for(var i=0;i<events.length;i++){
      var ev=events[i];
      if(ev.slug===activeId||ev.id===activeId||ev.rawId===activeId)return ev;
    }
  }
  var td=new Date();td.setHours(0,0,0,0);var today=td.getTime();
  var upcoming=events.filter(function(e){var t=dateTs(e.date);return !isNaN(t)&&t>=today;});
  if(upcoming.length)return sortEvents(upcoming)[0];
  return events[0]||null;
}
function getBalance(){
  try{
    var w=window.hdWallet;
    if(w&&w.balance!=null&&isFinite(Number(w.balance)))return Number(w.balance);
  }catch(e){}
  var b=document.getElementById("balanceDisplay");
  if(b){
    var m=String(b.textContent||"").replace(/\s+/g,"").match(/-?\d+(?:[.,]\d+)?/);
    if(m)return Number(m[0].replace(",","."))||0;
  }
  try{if(typeof window.balance!=="undefined"&&isFinite(Number(window.balance)))return Number(window.balance);}catch(e){}
  return 0;
}
function formatBalance(n){
  n=Math.max(0,Number(n)||0);
  if(n>=100000)return Math.round(n/1000)+"к";
  if(n>=10000)return (Math.round(n/100)/10).toFixed(1).replace(/\.0$/,"")+"к";
  if(n>=1000)return (Math.round(n/100)/10).toFixed(1).replace(/\.0$/,"")+"к";
  return String(Math.round(n));
}
function getVipState(){
  try{
    if(typeof window.hdVipInfo==="function"){
      var info=window.hdVipInfo();
      if(info&&isFinite(Number(info.level))){
        return {level:Math.max(0,Math.round(Number(info.level))),total:Number(info.total)||0,next:info.next==null?null:Number(info.next)};
      }
    }
  }catch(e){}
  var tiers=[0,400,800,1400,2500,4800,6000,7000,8000,9000,10000];
  var level=0,total=0;
  try{
    var w=window.hdWallet||{};
    var v=w.vip_level!=null?w.vip_level:(w.vipLevel!=null?w.vipLevel:(w.vip!=null?w.vip:null));
    if(v!=null&&v!==""&&isFinite(Number(v)))level=Math.max(0,Math.round(Number(v)));
    if(w.donated_total!=null)total=Number(w.donated_total)||0;
  }catch(e){}
  if(!total){
    try{
      var dd=document.getElementById("donatedDisplay");
      if(dd){var n=parseInt(String(dd.textContent||"").replace(/\D/g,""),10);if(isFinite(n))total=n;}
      if(!total&&typeof window.donatedTotal!=="undefined")total=Number(window.donatedTotal)||0;
    }catch(e){}
  }
  if(!level&&total){
    for(var i=1;i<tiers.length;i++){if(total>=tiers[i])level=i;else break;}
  }
  return {level:level,total:total,next:level<10?tiers[level+1]:null};
}
function getVipLevel(){return getVipState().level;}
function getSession(){
  try{return JSON.parse(localStorage.getItem("hd_session_v1")||"null");}catch(e){return null;}
}
function getProfileName(){
  try{
    var p=window.hdGetLocalProfile?window.hdGetLocalProfile():readJson("hd_profile_v1",readJson("hdtest_profile_v1",{}));
    if(p&&String(p.name||"").trim())return String(p.name).trim();
  }catch(e){}
  var s=getSession();
  if(s){
    var u=s.user||{};
    var n=u.name||u.full_name||u.email||s.email||"";
    if(!n&&s.mode==="demo")n="Тестовый вход";
    return String(n||"Пользователь").trim();
  }
  return "Гость";
}
function initialsOf(name){
  var t=String(name||"").trim().split(/\s+/).filter(Boolean);
  if(!t.length)return "👤";
  return t.length===1?t[0].slice(0,2).toUpperCase():(t[0].slice(0,1)+t[1].slice(0,1)).toUpperCase();
}
function isPremiumUser(){
  try{ if(typeof window.hdIsPremiumUser==="function") return !!window.hdIsPremiumUser(); }catch(e){}
  try{
    var w=window.hdWallet||{};
    if(w.premium_until){var t=new Date(w.premium_until).getTime();if(isFinite(t))return t>Date.now();}
    if(w.is_premium)return true;
  }catch(e){}
  return false;
}
function getAvatarUrl(){
  try{
    var s=getSession();
    var uid=s&&s.user&&(s.user.id||s.user.email)||s&&s.email||"local";
    var keys=["hd_avatar_v1_"+uid,"hd_avatar_v1_local"];
    for(var i=0;i<keys.length;i++){
      var v=localStorage.getItem(keys[i]);
      if(v&&/^(data:image\/|https?:\/\/|blob:)/i.test(v))return v;
    }
  }catch(e){}
  return "";
}
function getSeenAlbum(){var v=readJson(SEEN_ALBUM_KEY,{});return v&&typeof v==="object"?v:{};}
function saveSeenAlbum(v){writeJson(SEEN_ALBUM_KEY,v||{});}
function getSeenOnboard(){var v=readJson(SEEN_ONBOARD_KEY,{});return v&&typeof v==="object"?v:{};}
function saveSeenOnboard(v){writeJson(SEEN_ONBOARD_KEY,v||{});}

function iconSvg(name,size){
  var s=Number(size)||22;
  var p="";
  if(name==="plus")p='<path d="M12 5v14M5 12h14"/>';
  else if(name==="close")p='<path d="M6 6l12 12M18 6L6 18"/>';
  else if(name==="chevd")p='<path d="M6 9l6 6 6-6"/>';
  else if(name==="spark")p='<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>';
  return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
}

function activeTab(){
  try{
    var active=document.querySelector("#hdTNav .hd-tn-item.active");
    if(active){
      var k=active.getAttribute("data-hdt-nav")||"";
      if(k==="dashboard"||k==="pool")return "profile";
      return k||"home";
    }
  }catch(e){}
  return "home";
}
function isHomeTab(){return state.activeTab==="home";}
function tabTitle(tab){
  if(tab==="create")return "Создать";
  if(tab==="modules")return "Модули";
  if(tab==="responses")return "События";
  if(tab==="profile")return "Профиль";
  if(tab==="preview")return "Просмотр";
  return titleEl&&titleEl.textContent?titleEl.textContent.trim():"Главная";
}

function ensureHeader(){
  if(isGuest()||!isShell())return false;
  header=document.querySelector("header");
  if(!header)return false;
  if(header.getAttribute("data-hd-stories")==="1"){
    return true;
  }
  injectCss();
  header.classList.add("hd-sh");
  header.setAttribute("data-hd-stories","1");
  header.setAttribute("data-mode","home");
  header.setAttribute("data-stories","closed");
  header.style.setProperty("--p","0");
  header.style.setProperty("--hd-sh-e","0");
  header.style.setProperty("--hd-sh-l","0");
  var initialView=document.getElementById("hdTView");if(initialView)initialView.style.setProperty("--p","0");

  var logo=document.getElementById("hdBrandLogo");
  brandWrap=logo&&logo.parentElement?logo.parentElement:null;
  if(brandWrap&&brandWrap.parentNode){brandWrap.parentNode.removeChild(brandWrap);}
  brandWrap=null;

  leftEl=document.createElement("div");
  leftEl.className="hd-sh-left";

  stackBtn=document.createElement("button");
  stackBtn.type="button";
  stackBtn.id="hdStoriesToggle";
  stackBtn.className="hd-sh-stack";
  stackBtn.setAttribute("aria-label","Открыть ленту Stories");
  stackBtn.setAttribute("aria-expanded","false");
  stackBtn.innerHTML='<span class="hd-sh-minis"></span>';
  stackBtn.addEventListener("click",function(ev){
    ev.stopPropagation();
    if(!isHomeTab())return;
    var next=!(state.open&&progress>0.5);
    setStoriesOpen(next);
    if(next)haptic("light");
  });
  leftEl.appendChild(stackBtn);

  var brandTitle=document.createElement("div");
  brandTitle.className="hd-sh-title";
  brandTitle.textContent="HappyDays";
  leftEl.appendChild(brandTitle);

  var brandTitleBig=document.createElement("div");
  brandTitleBig.className="hd-sh-title-big";
  brandTitleBig.setAttribute("aria-hidden","true");
  brandTitleBig.textContent="HappyDays";
  leftEl.appendChild(brandTitleBig);

  titleEl=document.getElementById("hdTabTitle");
  if(!titleEl){
    titleEl=document.createElement("div");
    titleEl.id="hdTabTitle";
    titleEl.className="hd-tab-title";
    titleEl.textContent="Главная";
  }
  leftEl.appendChild(titleEl);

  pillEl=document.createElement("div");
  pillEl.id="hdStoriesProfilePill";
  pillEl.className="hd-sh-pill";
  pillEl.setAttribute("role","group");
  pillEl.setAttribute("aria-label","Профиль и кошелёк");
  pillEl.innerHTML='<button type="button" class="hd-sh-pill-avatar" id="hdShPillAvatar" aria-label="Открыть профиль" title="Профиль"><span class="hd-sh-pill-avatar-media" id="hdShPillAvatarMedia">Г</span><span class="hd-sh-pill-crown" aria-hidden="true"><svg viewBox="0 0 24 18" width="18" height="14" xmlns="http://www.w3.org/2000/svg"><path d="M2.5 14.5L1.5 5.5l5.5 3.2L12 2l5 6.7 5.5-3.2-1 9z" fill="url(#hdCrownGrad)"/><rect x="3" y="15" width="18" height="2.2" rx="1.1" fill="#F59E0B"/><defs><linearGradient id="hdCrownGrad" x1="12" y1="2" x2="12" y2="15" gradientUnits="userSpaceOnUse"><stop stop-color="#FEF3C7"/><stop offset=".5" stop-color="#FBBF24"/><stop offset="1" stop-color="#F59E0B"/></linearGradient></defs></svg></span></button><span class="hd-sh-pill-text"><button type="button" class="hd-sh-bal" id="hdShPillBalanceBtn" aria-label="Пополнить баланс" title="Пополнить баланс"><span class="hd-sh-spark" aria-hidden="true">✨</span><span id="hdShPillBalance">0</span></button><button type="button" class="hd-sh-vip" id="hdShPillVip" aria-label="Открыть VIP-привилегии" title="VIP 0">VIP 0</button></span>';
  function closePillMenu(){closeStoriesSheet();setStoriesOpen(false);}
  pillEl.querySelector("#hdShPillAvatar").addEventListener("click",function(ev){
    ev.stopPropagation();
    closePillMenu();
    try{
      if(typeof window.hdOpenProfileModal==="function"){window.hdOpenProfileModal();return;}
      var nav=document.querySelector('#hdTNav [data-hdt-nav="profile"]');if(nav)nav.click();
    }catch(e){}
  });
  pillEl.querySelector("#hdShPillBalanceBtn").addEventListener("click",function(ev){
    ev.stopPropagation();
    closePillMenu();
    try{
      if(typeof window.hdOpenTopup==="function"){window.hdOpenTopup();return;}
      if(typeof window.hdOpenShop==="function"){window.hdOpenShop();return;}
      if(typeof window.openWallet==="function"){window.openWallet();return;}
      var btn=document.querySelector('[data-t="wallets"]');if(btn)btn.click();
    }catch(e){}
  });
  pillEl.querySelector("#hdShPillVip").addEventListener("click",function(ev){
    ev.stopPropagation();
    closePillMenu();
    try{
      if(typeof window.hdVipOpenModal==="function"){window.hdVipOpenModal();return;}
      if(typeof window.hdOpenTopup==="function"){window.hdOpenTopup();return;}
    }catch(e){}
  });

  rightEl=document.createElement("div");
  rightEl.className="hd-sh-right";
  rightEl.appendChild(pillEl);

  themeBtn=document.getElementById("hdThemePill");
  if(!themeBtn){
    themeBtn=document.createElement("button");
    themeBtn.type="button";
    themeBtn.id="hdThemePill";
    themeBtn.className="hd-theme-pill";
    themeBtn.innerHTML=iconSvg("moon",21);
    themeBtn.addEventListener("click",function(){
      var hidden=document.getElementById("hdThemeToggleBtn");
      if(hidden){hidden.click();}
      else{
        var dark=!document.body.classList.contains("hd-dark");
        document.body.classList.toggle("hd-dark",dark);
        document.documentElement.classList.toggle("hd-dark",dark);
        try{localStorage.setItem("hd_editor_theme",dark?"dark":"light");}catch(e){}
      }
    });
  }
  rightEl.appendChild(themeBtn);

  topEl=document.createElement("div");
  topEl.className="hd-sh-top";
  topEl.appendChild(leftEl);
  topEl.appendChild(rightEl);

  header.insertBefore(topEl,header.firstChild);
  trackEl=document.createElement("div");
  trackEl.id="hdStoriesTrack";
  trackEl.className="hd-sh-track";
  trackEl.setAttribute("role","list");
  trackEl.setAttribute("aria-label","Stories");
  trackEl.addEventListener("click",onTrackClick);
  header.insertBefore(trackEl,topEl.nextSibling);

  pillAvatar=document.getElementById("hdShPillAvatar");
  pillBalance=document.getElementById("hdShPillBalance");
  pillVip=document.getElementById("hdShPillVip");
  state.ready=true;
  lastSig="";lastPillSig="";lastTrackHtml="";
  syncHeader(false);
  refreshEvents(true);
  return true;
}

function updatePill(){
  if(!pillEl)return;
  var name=getProfileName();
  var bal=getBalance();
  var vipState=getVipState();
  var vip=vipState.level;
  var av=getAvatarUrl();
  var prem=isPremiumUser();
  var balTxt=(typeof window.hdFormatBalance==="function"?window.hdFormatBalance(bal):formatBalance(bal));
  var sig=[name,balTxt,vip,vipState.total,av,prem?"premium":"normal"].join("|");
  if(sig===lastPillSig)return;
  lastPillSig=sig;
  pillEl.classList.toggle("is-premium",!!prem);
  var media=document.getElementById("hdShPillAvatarMedia");
  if(media){
    if(av)media.innerHTML='<img src="'+esc(av)+'" alt="">';
    else media.textContent=initialsOf(name);
  }
  if(pillBalance)pillBalance.textContent=balTxt;
  if(pillVip){
    pillVip.textContent="VIP "+vip;
    pillVip.classList.toggle("on",vip>0);
    pillVip.title=vip>0?("VIP "+vip):(vipState.next?"VIP 0 - до VIP 1 осталось "+(vipState.next-vipState.total)+" ✨":"VIP 0");
    pillVip.setAttribute("aria-label","Открыть VIP-привилегии");
  }
  var avatarBtn=document.getElementById("hdShPillAvatar");
  if(avatarBtn){avatarBtn.title=prem?"Профиль - Премиум":"Профиль";avatarBtn.setAttribute("aria-label",prem?"Профиль, Премиум":"Профиль");}
  var balBtn=document.getElementById("hdShPillBalanceBtn");
  if(balBtn){balBtn.title="Пополнить баланс";balBtn.setAttribute("aria-label","Баланс "+balTxt+" искр. Пополнить баланс");}
  pillEl.setAttribute("aria-label","Профиль и кошелёк: "+balTxt+" искр, VIP "+vip+(prem?", Премиум":""));
}
function buildStories(){
  var items=[];
  state.events.forEach(function(ev,idx){
    var slug=slugOf(ev);
    items.push({kind:"event",key:slug,ev:ev,idx:idx,unseen:!!state.albumNew[slug]});
  });
  ONBOARD.forEach(function(o){
    var seen=!!state.onboardSeen[o.key];
    items.push({kind:"onboard",key:o.key,o:o,unseen:!seen});
  });
  if(typeof window.hdGetFriendBirthdayStories==="function"){
    try{
      var _bdays=window.hdGetFriendBirthdayStories();
      if(Array.isArray(_bdays))_bdays.forEach(function(o){
        var _seen=!!state.onboardSeen[o.key];
        items.push({kind:"onboard",key:o.key,o:o,unseen:!_seen});
      });
    }catch(e){}
  }
  items.forEach(function(it,i){it._ord=i;});
  items.sort(function(a,b){
    var ua=a.unseen?0:1,ub=b.unseen?0:1;
    return ua!==ub?ua-ub:a._ord-b._ord;
  });
  return items;
}
function updateStack(){
  if(!stackBtn)return;
  var wrap=stackBtn.querySelector(".hd-sh-minis");
  if(!wrap)return;
  var name=getProfileName();
  var av=getAvatarUrl();
  var items=[{kind:"moment",av:av,name:name}];
  var stories=buildStories();
  for(var i=0;i<stories.length&&items.length<3;i++){
    var it=stories[i];
    if(it.kind==="event"){
      var g=GRADS[it.idx%GRADS.length];
      var parts=fmtEventParts(it.ev.date);
      items.push({kind:"event",grad:g,icon:parts?parts.day:((it.ev.title||"П").trim().charAt(0).toUpperCase()||"П")});
    }else{
      items.push({kind:"onboard",icon:it.o.emoji});
    }
  }
  var fallback=["✨","🎁","🤫"];
  while(items.length<3)items.push({kind:"onboard",icon:fallback[(items.length-1)%fallback.length]});
  items=items.slice(0,3);
  var html="";
  items.forEach(function(it){
    if(it.kind==="moment"){
      if(it.av)html+='<span class="hd-sh-mini"><span class="hd-sh-mini-in"><img src="'+esc(it.av)+'" alt=""></span></span>';
      else html+='<span class="hd-sh-mini" style="background:linear-gradient(135deg,#6366f1,#a855f7);color:#fff"><span class="hd-sh-mini-in">'+esc(initialsOf(it.name))+'</span></span>';
    }else if(it.kind==="event"){
      var g=it.grad||GRADS[0];
      html+='<span class="hd-sh-mini" style="background:linear-gradient(145deg,'+g[1]+','+g[0]+');color:'+g[2]+'"><span class="hd-sh-mini-in">'+esc(it.icon)+'</span></span>';
    }else{
      html+='<span class="hd-sh-mini" style="background:linear-gradient(145deg,#ede9fe,#fef3c7);color:#5b21b6"><span class="hd-sh-mini-in">'+esc(it.icon)+'</span></span>';
    }
  });
  wrap.innerHTML=html;
  stackBtn.setAttribute("aria-label","Открыть ленту Stories");
  stackBtn.setAttribute("aria-expanded",state.open?"true":"false");
}
function myStoryButton(){
  var name=getProfileName(),av=getAvatarUrl();
  var inner=av?'<img src="'+esc(av)+'" alt="">':esc(initialsOf(name));
  return '<button type="button" class="hd-sh-story is-mine" data-kind="moment" role="listitem" aria-label="Моя история — добавить момент" title="Моя история"><span class="hd-sh-circle"><span class="hd-sh-circle-in hd-sh-mine-in">'+inner+'</span><span class="hd-sh-mine-plus" aria-hidden="true">'+iconSvg("plus",12)+'</span></span><span class="hd-sh-story-lbl">Моя история</span></button>';
}
function eventButton(ev,idx){
  var slug=slugOf(ev);
  var g=GRADS[idx%GRADS.length];
  var parts=fmtEventParts(ev.date);
  var inner=parts?'<span class="hd-sh-event-date"><span class="hd-sh-event-day">'+esc(parts.day)+'</span><span class="hd-sh-event-mon">'+esc(parts.mon)+'</span></span>':'<span class="hd-sh-event-letter">'+esc((ev.title||"П").trim().charAt(0).toUpperCase()||"П")+'</span>';
  var hasNew=!!state.albumNew[slug];
  return '<button type="button" class="hd-sh-story hd-sh-story-event '+(hasNew?"is-unseen":"is-seen")+'" data-kind="event" data-key="'+esc(slug)+'" role="listitem" aria-label="'+esc(ev.title)+(hasNew?", есть новые кадры в общем альбоме":"")+'" title="'+esc(ev.title)+'"><span class="hd-sh-circle"><span class="hd-sh-circle-in" style="background:linear-gradient(145deg,'+g[1]+','+g[0]+');color:'+g[2]+'">'+inner+'</span></span><span class="hd-sh-story-lbl">'+esc(ev.title)+'</span></button>';
}
function onboardButton(o){
  var seen=!!state.onboardSeen[o.key];
  return '<button type="button" class="hd-sh-story is-onboard '+(seen?"is-seen":"is-unseen")+'" data-kind="onboard" data-key="'+esc(o.key)+'" role="listitem" aria-label="'+esc(o.title)+'" title="'+esc(o.title)+'"><span class="hd-sh-circle"><span class="hd-sh-circle-in"><span class="hd-sh-story-emoji" aria-hidden="true">'+esc(o.emoji)+'</span></span></span><span class="hd-sh-story-lbl">'+esc(o.label)+'</span></button>';
}
function renderTrack(){
  updateStack();
  updatePill();
  if(trackEl){
    var items=buildStories();
    var html=myStoryButton();
    items.forEach(function(it){
      if(it.kind==="event")html+=eventButton(it.ev,it.idx);
      else html+=onboardButton(it.o);
    });
    if(html!==lastTrackHtml){
      var sl=trackEl.scrollLeft||0;
      trackEl.innerHTML=html;
      lastTrackHtml=html;
      try{trackEl.scrollLeft=sl;}catch(e){}
    }
  }
}
function syncHeader(force){
  if(!state.ready||!header)return;
  var tab=activeTab();
  var changed=tab!==state.activeTab;
  state.activeTab=tab;
  var mode=tab==="home"?"home":"internal";
  if(mode==="internal"){
    state.open=false;
    if(progressRaf){try{cancelAnimationFrame(progressRaf);}catch(e){}progressRaf=0;}
    pendingProgress=null;
    clearPreview(false);
    if(progress>0||header.getAttribute("data-stories")!=="closed")setStoriesProgress(0,false);
  }
  if(header.getAttribute("data-mode")!==mode)header.setAttribute("data-mode",mode);
  if(header.getAttribute("data-tab")!==tab)header.setAttribute("data-tab",tab);
  try{
    var internalMode=mode==="internal";
    if(document.body&&document.body.classList.contains("hd-sh-internal")!==internalMode)document.body.classList.toggle("hd-sh-internal",internalMode);
  }catch(e){}
  if(mode==="internal"){
    var label=tabTitle(tab);
    if(titleEl&&titleEl.textContent!==label)titleEl.textContent=label;
  }
  if(force||changed){
    renderTrack();
  }else{
    updatePill();
  }
  if(stackBtn)stackBtn.setAttribute("aria-expanded",(mode==="home"&&state.open)?"true":"false");
  syncOffset();
  ensureObservingView();
}
function applyFadeScale(p){
  if(!header)return;
  var pad=headerPad||4;
  var v=Math.max(0,Math.min(1,isFinite(p)?Number(p):0));
  var sc=(pad+64+96*v)/(pad+160);
  var str=String(Math.round(sc*10000)/10000);
  if(header.style.getPropertyValue("--hd-sh-scale")!==str)header.style.setProperty("--hd-sh-scale",str);
}
function syncOffset(){
  if(!header||!isShell()||isGuest())return;
  try{
    var pt=parseFloat(getComputedStyle(header).paddingTop);
    if(isFinite(pt))headerPad=Math.max(4,pt);
  }catch(e){}
  applyFadeScale(progress);
  try{
    if(document.body.style.paddingTop&&document.body.style.paddingTop!=="0px")document.body.style.paddingTop="0px";
  }catch(e){}
}
function setHeaderDragging(on){
  on=!!on;
  if(header)header.classList.toggle("is-dragging",on);
  if(trackEl)trackEl.classList.toggle("is-dragging",on);
  var v=document.getElementById("hdTView");
  if(v)v.classList.toggle("is-dragging",on);
}
function setStoriesProgress(p,animate,e){
  p=Math.max(0,Math.min(1,isFinite(p)?Number(p):0));
  var textE=(typeof e==="number"&&isFinite(e))?Math.max(0,Math.min(1,e)):p;
  progress=p;
  state.progress=p;
  if(!header)return;
  if(animate){
    setHeaderDragging(false);
    void header.offsetHeight;
  }else{
    setHeaderDragging(true);
  }
  var val=String(Math.round(p*10000)/10000);
  header.style.setProperty("--p",val);
  header.style.setProperty("--hd-sh-e",String(Math.round(textE*1000)/1000));
  var ladder=Math.max(0,Math.min(1,p/0.42));
  header.style.setProperty("--hd-sh-l",String(Math.round(ladder*1000)/1000));
  applyFadeScale(p);
  var v=document.getElementById("hdTView");
  if(v)v.style.setProperty("--p",val);
  var visualOpen=p>=0.999;
  var st=visualOpen?"open":"closed";
  if(header.getAttribute("data-stories")!==st)header.setAttribute("data-stories",st);
  if(stackBtn)stackBtn.setAttribute("aria-expanded",visualOpen?"true":"false");
}
function queueStoriesProgress(p,e){
  var pp=Math.max(0,Math.min(1,isFinite(p)?Number(p):0));
  pendingProgress={p:pp,e:(typeof e==="number"&&isFinite(e))?Math.max(0,Math.min(1,e)):null};
  if(progressRaf)return;
  progressRaf=requestAnimationFrame(function(){
    progressRaf=0;
    if(pendingProgress===null)return;
    var v=pendingProgress;pendingProgress=null;
    setStoriesProgress(v.p,false,v.e===null?undefined:v.e);
  });
}
function setPreviewClass(on){
  if(!header)return;
  on=!!on;
  if(header.classList.contains("hd-sh-preview")!==on)header.classList.toggle("hd-sh-preview",on);
}
function clearPreview(open){
  if(!header)return;
  if(previewRaf){try{cancelAnimationFrame(previewRaf);}catch(e){}previewRaf=0;}
  pendingPreview=null;
  header.classList.remove("hd-sh-preview");
}
function setStoriesOpen(open){
  open=!!open;
  if(!isHomeTab())open=false;
  state.open=open;
  if(progressRaf){try{cancelAnimationFrame(progressRaf);}catch(e){}progressRaf=0;}
  pendingProgress=null;
  if(previewRaf){try{cancelAnimationFrame(previewRaf);}catch(e){}previewRaf=0;}
  pendingPreview=null;
  if(header){
    setStoriesProgress(open?1:0,true);
    header.classList.remove("hd-sh-preview");
  }
  syncOffset();
}
function markOnboardSeen(key){
  state.onboardSeen[key]=1;
  var raw=getSeenOnboard();raw[key]=Date.now();saveSeenOnboard(raw);
  renderTrack();
}
function markAlbumSeen(slug,latest){
  if(!slug)return;
  var seen=getSeenAlbum();
  seen[slug]=Math.max(Date.now()+500,Number(latest)||0);
  saveSeenAlbum(seen);
  state.albumNew[slug]=false;
  renderTrack();
}

function openEventBySlug(slug){
  var ev=null;
  for(var i=0;i<state.events.length;i++){if(slugOf(state.events[i])===slug){ev=state.events[i];break;}}
  markAlbumSeen(slug,state.albumLatest[slug]||0);
  setStoriesOpen(false);
  try{
    if(ev&&typeof window.hdOpenEventSheet==="function"){
      var opened=window.hdOpenEventSheet(ev.slug||ev.id,{invited:false});
      if(opened!==false)return;
    }
  }catch(e){}
  try{
    if(ev){
      window.activeDashboardEventId=ev.rawId||ev.slug||ev.id;
      if(typeof window.hdTestGo==="function"){window.hdTestGo("profile");return;}
      var nav=document.querySelector('#hdTNav [data-hdt-nav="profile"]');if(nav)nav.click();
    }
  }catch(e){}
}
function navigateTab(tab){
  closeStoriesSheet();
  setStoriesOpen(false);
  try{
    if(typeof window.hdTestGo==="function"){window.hdTestGo(tab);return;}
    var nav=document.querySelector('#hdTNav [data-hdt-nav="'+tab+'"]');
    if(nav)nav.click();
  }catch(e){}
}

function buildSheet(){
  if(sheetEl)return;
  sheetEl=document.createElement("div");
  sheetEl.id="hdStoriesSheet";
  sheetEl.setAttribute("role","dialog");
  sheetEl.setAttribute("aria-modal","true");
  sheetEl.setAttribute("aria-hidden","true");
  sheetEl.innerHTML='<div class="hd-sh-sheet-card" id="hdStoriesSheetCard" role="document">'+
    '<div class="hd-sh-sheet-grab" id="hdStoriesSheetGrab"><span class="hd-sh-sheet-handle"></span>'+iconSvg("chevd",16).replace('<svg ','<svg class="hd-sh-sheet-arrow" ')+'</div>'+
    '<button type="button" class="hd-sh-sheet-close" id="hdStoriesSheetClose" aria-label="Закрыть">'+iconSvg("close",22)+'</button>'+
    '<div id="hdStoriesSheetBody"></div></div>';
  document.body.appendChild(sheetEl);
  sheetEl.addEventListener("click",function(e){if(e.target===sheetEl)closeStoriesSheet();});
  sheetEl.querySelector("#hdStoriesSheetClose").addEventListener("click",closeStoriesSheet);
  var grab=sheetEl.querySelector("#hdStoriesSheetGrab");
  var sy=0,dyCur=0,dragging=false,rafDrag=0;
  function setDragY(y){
    dyCur=y;
    if(rafDrag)return;
    rafDrag=requestAnimationFrame(function(){
      rafDrag=0;
      var card=sheetEl.querySelector("#hdStoriesSheetCard");
      if(card)card.style.setProperty("--sheet-y",Math.max(0,dyCur)+"px");
    });
  }
  function endDrag(){
    dragging=false;
    if(rafDrag){cancelAnimationFrame(rafDrag);rafDrag=0;}
    sheetEl.classList.remove("hd-sh-dragging");
    var card=sheetEl.querySelector("#hdStoriesSheetCard");
    var shouldClose=dyCur>70;
    dyCur=0;
    if(!card)return;
    if(shouldClose){closeStoriesSheet();}
    else{card.style.removeProperty("--sheet-y");}
  }
  grab.addEventListener("touchstart",function(e){if(e.touches&&e.touches[0]&&e.touches.length===1){sy=e.touches[0].clientY;dyCur=0;dragging=true;sheetEl.classList.add("hd-sh-dragging");}},{passive:true});
  grab.addEventListener("touchmove",function(e){
    if(!dragging||!e.touches||!e.touches[0])return;
    var dy=e.touches[0].clientY-sy;
    if(dy>0)setDragY(dy);
  },{passive:true});
  grab.addEventListener("touchend",function(){if(dragging)endDrag();},{passive:true});
  grab.addEventListener("touchcancel",function(){if(dragging){dyCur=0;endDrag();}},{passive:true});
}
function openStoriesSheet(key){
  buildSheet();
  var item=null;
  for(var i=0;i<ONBOARD.length;i++){if(ONBOARD[i].key===key){item=ONBOARD[i];break;}}
  if(!item&&typeof window.hdGetFriendBirthdayStories==="function"){
    try{var _dyn=window.hdGetFriendBirthdayStories();if(Array.isArray(_dyn))for(var j=0;j<_dyn.length;j++){if(_dyn[j].key===key){item=_dyn[j];break;}}}catch(e){}
  }
  if(!item)return;
  state.sheetKey=key;
  var body=sheetEl.querySelector("#hdStoriesSheetBody");
  var lis=item.bullets.map(function(b){return "<li>"+esc(b)+"</li>";}).join("");
  body.innerHTML='<div class="hd-sh-sheet-icon" aria-hidden="true">'+esc(item.emoji)+'</div>'+
    '<h2 class="hd-sh-sheet-title">'+esc(item.title)+'</h2>'+
    '<p class="hd-sh-sheet-text">'+esc(item.text)+'</p>'+
    '<ul class="hd-sh-sheet-list">'+lis+'</ul>'+
    '<button type="button" class="hd-sh-sheet-cta" id="hdStoriesSheetCta">'+esc(item.cta)+'</button>';
  body.querySelector("#hdStoriesSheetCta").addEventListener("click",function(){navigateTab(item.tab);});
  var sheetCard=sheetEl.querySelector("#hdStoriesSheetCard");
  if(sheetCard)sheetCard.style.removeProperty("--sheet-y");
  sheetEl.classList.remove("hd-sh-dragging");
  void sheetEl.offsetHeight;
  sheetEl.classList.add("open");
  sheetEl.setAttribute("aria-hidden","false");
  markOnboardSeen(key);
  try{
    if(!state.sheetHistory){
      state.sheetHistory=true;
      history.pushState({hdStoriesSheet:1},"");
    }
  }catch(e){}
}
function closeStoriesSheet(noHistory){
  if(!sheetEl||!sheetEl.classList.contains("open")){state.sheetKey=null;return;}
  var sheetCard=sheetEl.querySelector("#hdStoriesSheetCard");
  if(sheetCard)sheetCard.style.removeProperty("--sheet-y");
  sheetEl.classList.remove("hd-sh-dragging");
  sheetEl.classList.remove("open");
  sheetEl.setAttribute("aria-hidden","true");
  state.sheetKey=null;
  try{
    if(!noHistory&&state.sheetHistory){
      state.sheetHistory=false;
      history.back();
    }else{
      state.sheetHistory=false;
    }
  }catch(e){state.sheetHistory=false;}
}
window.addEventListener("popstate",function(){
  if(sheetEl&&sheetEl.classList.contains("open")){
    state.sheetHistory=false;
    closeStoriesSheet(true);
  }
});
document.addEventListener("keydown",function(e){
  if(e.key==="Escape"&&sheetEl&&sheetEl.classList.contains("open"))closeStoriesSheet(true);
});

function onTrackClick(e){
  var btn=e.target&&e.target.closest?e.target.closest(".hd-sh-story"):null;
  if(!btn)return;
  var kind=btn.getAttribute("data-kind");
  var key=btn.getAttribute("data-key")||"";
  if(kind==="moment"){openMomentPicker();}
  else if(kind==="event"){openEventBySlug(key);}
  else if(kind==="onboard"){openStoriesSheet(key);}
}

function readLocalAlbum(cb){
  try{
    if(!window.indexedDB){cb([]);return;}
    var req=indexedDB.open("HD_PartyMediaDB",1);
    req.onupgradeneeded=function(e){var db=e.target.result;if(!db.objectStoreNames.contains("media_items"))db.createObjectStore("media_items",{keyPath:"id"});};
    req.onsuccess=function(e){
      var db=e.target.result;
      if(!db.objectStoreNames.contains("media_items")){cb([]);return;}
      try{
        var g=db.transaction("media_items","readonly").objectStore("media_items").getAll();
        g.onsuccess=function(){cb(Array.isArray(g.result)?g.result:[]);};
        g.onerror=function(){cb([]);};
      }catch(err){cb([]);}
    };
    req.onerror=function(){cb([]);};
  }catch(err){cb([]);}
}
function refreshAlbumBadges(){
  var evs=state.events.slice(0,8);
  if(!evs.length){
    var hadBadges=(state.albumLatest&&Object.keys(state.albumLatest).length)||(state.albumNew&&Object.keys(state.albumNew).length);
    state.albumLatest={};state.albumNew={};
    if(hadBadges)renderTrack();
    return;
  }
  var latest={};
  function put(key,ts){if(!key||!ts)return;if(!latest[key]||ts>latest[key])latest[key]=ts;}
  var promises=[];
  try{
    if(window.HD_CLOUD&&window.HD_CLOUD.url&&typeof window.HD_CLOUD.headers==="function"){
      var ctrl=typeof AbortController!=="undefined"?new AbortController():null;
      var timer=setTimeout(function(){try{if(ctrl)ctrl.abort();}catch(e){}},5000);
      var opts={headers:window.HD_CLOUD.headers()};
      if(ctrl)opts.signal=ctrl.signal;
      promises.push(fetch(window.HD_CLOUD.url+"/rest/v1/event_album_media?select=id,event_slug,created_at,expire_ts&order=created_at.desc&limit=300",opts).then(function(r){
        clearTimeout(timer);if(!r.ok)throw new Error("cloud "+r.status);return r.json();
      }).then(function(rows){
        if(Array.isArray(rows))rows.forEach(function(row){
          var ts=Date.parse(row.created_at||"")||0;
          var exp=Number(row.expire_ts)||0;
          if(exp&&exp<=Date.now())return;
          if(ts&&Date.now()-ts>=864e5)return;
          put(String(row.event_slug||""),ts);
        });
      }).catch(function(){clearTimeout(timer);}));
    }
  }catch(e){}
  promises.push(new Promise(function(resolve){
    readLocalAlbum(function(rows){
      rows.forEach(function(row){
        if(!row)return;
        var exp=Number(row.expireTs)||0;
        if(exp&&exp<=Date.now())return;
        var t=Number(row.createdAt)||0;
        if(t&&Date.now()-t>=864e5)return;
        var eid=String(row.eventId||"");
        evs.forEach(function(ev){
          if(eid&&(eid===ev.slug||eid===ev.id||(ev.rawId&&eid===ev.rawId)))put(ev.slug||ev.id,t);
        });
      });
      resolve();
    });
  }));
  Promise.all(promises).then(function(){
    state.albumLatest=latest;
    var seen=getSeenAlbum();
    var nw={};
    evs.forEach(function(ev){
      var key=ev.slug||ev.id;
      var ts=latest[key]||0;
      if(ts>0&&ts>(Number(seen[key])||0))nw[key]=true;
    });
    function badgeSig(obj){
      return Object.keys(obj||{}).filter(function(k){return !!obj[k];}).sort().join("|");
    }
    var changed=badgeSig(nw)!==badgeSig(state.albumNew);
    state.albumNew=nw;
    if(changed)renderTrack();
  }).catch(function(){});
}

function refreshEvents(resetOpen){
  var evs=getOwnedEvents();
  var sig=evs.map(function(e){return e.slug+"|"+e.rawId+"|"+e.title+"|"+e.date;}).join(";");
  var changed=sig!==state._evSig;
  state.events=evs;
  state._evSig=sig;
  state.onboardSeen=getSeenOnboard();
  if(changed||resetOpen){
    if(changed)state.albumNew={};
    renderTrack();
    refreshAlbumBadges();
  }else{
    updatePill();
  }
}

function openMomentPicker(){
  var ev=getActiveEvent(state.events);
  if(!ev){
    toast("Сначала создайте праздник — он станет активным для моментов");
    return;
  }
  if(window.HD_ACTIVE_MODS&&window.HD_ACTIVE_MODS.party_album===false){
    toast("Модуль «Фото/видео альбом гостей» выключен");
    return;
  }
  if(!fileInput){
    fileInput=document.createElement("input");
    fileInput.type="file";
    fileInput.accept="image/*,video/*";
    fileInput.id="hdStoriesMomentInput";
    fileInput.style.display="none";
    document.body.appendChild(fileInput);
    fileInput.addEventListener("change",function(){
      var f=fileInput.files&&fileInput.files[0];
      try{fileInput.value="";}catch(e){}
      if(!f)return;
      var isVideo=!!(f.type&&f.type.indexOf("video")===0);
      handleMomentFile(f,isVideo,ev);
    });
  }
  fileInput._eventSlug=ev.slug||ev.id;
  fileInput._event=ev;
  try{fileInput.value="";}catch(e){}
  try{fileInput.click();}catch(e){toast("Не удалось открыть выбор файла");}
}
function readFileAsDataUrl(file,cb){
  try{
    var fr=new FileReader();
    fr.onload=function(){cb(String(fr.result||""));};
    fr.onerror=function(){cb("");};
    fr.readAsDataURL(file);
  }catch(e){cb("");}
}
function handleMomentFile(file,isVideo,ev){
  ev=ev||fileInput&&fileInput._event||getActiveEvent(state.events);
  if(!ev)return;
  var err=typeof window.hdMediaSizeError==="function"?window.hdMediaSizeError(file&&file.size,isVideo?"video":"image"):"";
  if(err){toast(err);return;}
  function save(dataUrl){
    if(!dataUrl){toast("Не удалось прочитать файл");return;}
    saveMomentData(dataUrl,isVideo,file.name||(isVideo?"moment.mp4":"moment.jpg"),ev);
  }
  if(!isVideo&&window.HDWM&&typeof window.HDWM.imageBlobToDataUrl==="function"){
    window.HDWM.imageBlobToDataUrl(file,function(dataUrl){
      if(dataUrl)save(dataUrl);else readFileAsDataUrl(file,save);
    });
  }else{
    readFileAsDataUrl(file,save);
  }
}
function saveLocalMedia(item,cb){
  try{
    if(!window.indexedDB){cb(false);return;}
    var req=indexedDB.open("HD_PartyMediaDB",1);
    req.onupgradeneeded=function(e){var db=e.target.result;if(!db.objectStoreNames.contains("media_items"))db.createObjectStore("media_items",{keyPath:"id"});};
    req.onsuccess=function(e){
      var db=e.target.result;
      try{
        var tx=db.transaction("media_items","readwrite");
        tx.objectStore("media_items").put(item);
        tx.oncomplete=function(){cb(true);};
        tx.onerror=function(){cb(false);};
      }catch(err){cb(false);}
    };
    req.onerror=function(){cb(false);};
  }catch(err){cb(false);}
}
function saveMomentData(dataUrl,isVideo,name,ev){
  ev=ev||getActiveEvent(state.events);
  if(!ev){toast("Сначала создайте праздник");return false;}
  if(!dataUrl){toast("Не удалось прочитать файл");return false;}
  var now=Date.now();
  var key=ev.slug||ev.id;
  var eventId=ev.rawId||ev.slug||ev.id;
  var expireTs=now+864e5;
  try{
    if(typeof window.getEventLifecycleInfo==="function"){
      var lc=window.getEventLifecycleInfo();
      if(lc&&Number(lc.expireTs)>now)expireTs=Math.min(expireTs,Number(lc.expireTs));
    }
  }catch(e){}
  var author=getProfileName()||"Организатор";
  var item={
    id:"m"+now+"_"+Math.floor(9999*Math.random()),
    eventId:eventId,
    eventSlug:key,
    type:isVideo?"video":"image",
    name:name||(isVideo?"moment.mp4":"moment.jpg"),
    dataUrl:dataUrl,
    thumb:"",
    author:author,
    createdAt:now,
    expireTs:expireTs
  };
  saveLocalMedia(item,function(ok){
    if(!ok)toast("Не удалось сохранить момент на устройстве");
    try{document.dispatchEvent(new CustomEvent("hd-album-media-saved",{detail:{id:item.id}}));}catch(e){}
    var seen=getSeenAlbum();
    seen[key]=now+1000;
    saveSeenAlbum(seen);
    if(!state.albumLatest[key]||now>state.albumLatest[key])state.albumLatest[key]=now;
    state.albumNew[key]=false;
    renderTrack();
    toast("Кадр добавлен в общий альбом «"+ev.title+"»");
  });
  try{
    var uuidRe=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if(ev.rawId&&uuidRe.test(ev.rawId)&&window.HD_CLOUD&&window.HD_CLOUD.url&&typeof window.HD_CLOUD.headers==="function"){
      var _hdCtx={albumSlug:key,albumInvitationId:ev.rawId};
      var _hdUp=(typeof window.hdUploadDataUrl==="function")?window.hdUploadDataUrl(dataUrl,"album",item.name,_hdCtx):Promise.resolve("");
      _hdUp.then(function(mediaUrl){
        if(!mediaUrl)return;
        return fetch(window.HD_CLOUD.url+"/rest/v1/event_album_media",{
          method:"POST",
          headers:window.HD_CLOUD.headers({Prefer:"return=minimal"}),
          body:JSON.stringify({
            id:item.id,
            invitation_id:ev.rawId,
            event_slug:key,
            author:author,
            media_type:isVideo?"video":"image",
            name:item.name,
            data_url:mediaUrl,
            thumb_url:null,
            created_at:now,
            expire_ts:expireTs
          })
        });
      }).catch(function(){});
    }
  }catch(e){}
  return true;
}

function ensureObservingView(){
  try{
    var view=document.getElementById("hdTView")||document.body;
    if(!view||view.getAttribute("data-hd-sh-pull")==="1")return;
    view.setAttribute("data-hd-sh-pull","1");
    function topNow(){
      var t=0;
      try{t=Math.max(t,view.scrollTop||0);}catch(e){}
      try{t=Math.max(t,window.scrollY||0,document.documentElement.scrollTop||0);}catch(e){}
      return t;
    }
    function openPullP(dy){
      dy=Math.max(0,Number(dy)||0);
      return Math.max(0,Math.min(1,dy/(345+dy*0.4025)));
    }
    function closePullP(dy){
      var up=Math.max(0,-(Number(dy)||0));
      return Math.max(0,Math.min(1,1-up/(322+up*0.4025)));
    }
    function openFirstStory(){
      if(!trackEl)return false;
      var first=trackEl.querySelector(".hd-sh-story.is-onboard")||trackEl.querySelector(".hd-sh-story:not(.is-mine)");
      if(!first)return false;
      try{first.click();return true;}catch(e){return false;}
    }
    function startPull(e,source){
      if(!isHomeTab()||!state.ready||!e.touches||e.touches.length!==1){activePull=null;return;}
      var t=e.touches[0];
      activePull={source:source,sy:t.clientY,sx:t.clientX,startTop:topNow(),axis:0,mode:null,lastP:progress,openY:0,storyFired:false};
      setHeaderDragging(true);
    }
    function pushPreview(p){
      var pe=Math.max(0,Math.min(0.42,p));
      setPreviewClass(true);
      queueStoriesProgress(pe);
    }
    function pushCollapse(v){
      var pe=Math.max(0,Math.min(1,isFinite(v)?Number(v):0));
      setPreviewClass(true);
      queueStoriesProgress(0.42*pe,pe);
    }
    function maybeOpenFirst(d,dy){
      if(!d||d.storyFired)return;
      if(dy<44)return;
      d.storyFired=true;
      haptic("light");
      openFirstStory();
    }
    function viewTouchStart(e){startPull(e,"view");}
    function viewTouchMove(e){
      var d=activePull;
      if(!d||d.source!=="view"||!e.touches||!e.touches[0])return;
      var y=e.touches[0].clientY,x=e.touches[0].clientX;
      var dy=y-d.sy,dx=x-d.sx;
      if(!d.axis){
        if(Math.abs(dy)<4&&Math.abs(dx)<4)return;
        d.axis=Math.abs(dy)>=Math.abs(dx)?"y":"x";
        if(d.axis==="x")return;
      }
      if(d.axis!=="y")return;
      if(d.mode==="expand"){
        if(d.startTop>0||topNow()>0){d.mode=null;return;}
        if(e.cancelable)e.preventDefault();
        var p=openPullP(dy);
        d.lastP=p;
        if(p>=0.42){
          state.open=true;
          setStoriesOpen(true);
          haptic("light");
          d.mode="story";
          d.openY=y;
          return;
        }
        pushPreview(p);
        return;
      }
      if(d.mode==="story"){
        if(e.cancelable)e.preventDefault();
        maybeOpenFirst(d,y-d.openY);
        return;
      }
      if(d.mode==="storypull"){
        if(d.startTop>0||topNow()>0){d.mode=null;return;}
        if(e.cancelable)e.preventDefault();
        maybeOpenFirst(d,dy);
        return;
      }
      if(d.mode==="collapse"){
        if(e.cancelable)e.preventDefault();
        var pc=closePullP(dy);
        d.lastP=pc;
        pushCollapse(pc);
        return;
      }
      if(!d.mode&&dy>0&&!state.open&&d.startTop<=0&&topNow()<=0){
        d.mode="expand";
        if(e.cancelable)e.preventDefault();
        var pe=openPullP(dy);
        d.lastP=pe;
        if(pe>=0.42){
          state.open=true;
          setStoriesOpen(true);
          haptic("light");
          d.mode="story";
          d.openY=y;
          return;
        }
        pushPreview(pe);
        return;
      }
      if(!d.mode&&dy>0&&state.open&&d.startTop<=0&&topNow()<=0){
        d.mode="storypull";
        if(e.cancelable)e.preventDefault();
        maybeOpenFirst(d,dy);
        return;
      }
      if(!d.mode&&dy<0&&state.open&&topNow()<=0){
        d.mode="collapse";
        if(e.cancelable)e.preventDefault();
        var pc2=closePullP(dy);
        d.lastP=pc2;
        pushCollapse(pc2);
      }
    }
    function trackTouchStart(e){
      if(!state.open)return;
      if(e.target&&e.target.closest&&e.target.closest(".hd-sh-story"))return;
      startPull(e,"track");
    }
    function trackTouchMove(e){
      var d=activePull;
      if(!d||d.source!=="track"||!e.touches||!e.touches[0])return;
      var y=e.touches[0].clientY,x=e.touches[0].clientX;
      var dy=y-d.sy,dx=x-d.sx;
      if(!d.axis){
        if(Math.abs(dy)<4&&Math.abs(dx)<4)return;
        d.axis=Math.abs(dy)>=Math.abs(dx)?"y":"x";
        if(d.axis==="x")return;
      }
      if(d.axis!=="y")return;
      if(dy>0){
        d.mode="storypull";
        if(e.cancelable)e.preventDefault();
        maybeOpenFirst(d,dy);
        return;
      }
      if(dy>=0)return;
      d.mode="collapse";
      if(e.cancelable)e.preventDefault();
      var p=closePullP(dy);
      d.lastP=p;
      pushCollapse(p);
    }
    function headerTouchStart(e){
      if(!state.open||activePull)return;
      if(e.target&&e.target.closest&&e.target.closest("button,a,input"))return;
      startPull(e,"header");
    }
    function headerTouchMove(e){
      var d=activePull;
      if(!d||d.source!=="header"||!e.touches||!e.touches[0])return;
      var y=e.touches[0].clientY,x=e.touches[0].clientX;
      var dy=y-d.sy,dx=x-d.sx;
      if(!d.axis){
        if(Math.abs(dy)<4&&Math.abs(dx)<4)return;
        d.axis=Math.abs(dy)>=Math.abs(dx)?"y":"x";
        if(d.axis==="x")return;
      }
      if(d.axis!=="y")return;
      if(dy>0){
        d.mode="storypull";
        if(e.cancelable)e.preventDefault();
        maybeOpenFirst(d,dy);
        return;
      }
      if(dy>=0)return;
      d.mode="collapse";
      if(e.cancelable)e.preventDefault();
      var p=closePullP(dy);
      d.lastP=p;
      pushCollapse(p);
    }
    function finishPull(){
      var d=activePull;
      activePull=null;
      if(!d)return;
      if(d.mode!=="expand"&&d.mode!=="collapse"){setHeaderDragging(false);return;}
      var finalP=(typeof d.lastP==="number")?d.lastP:progress;
      if(progressRaf){try{cancelAnimationFrame(progressRaf);}catch(e){}progressRaf=0;}
      pendingProgress=null;
      if(previewRaf){try{cancelAnimationFrame(previewRaf);}catch(e){}previewRaf=0;}
      pendingPreview=null;
      if(finalP>0.42){
        state.open=true;
        setStoriesOpen(true);
        haptic("light");
      }else{
        state.open=false;
        setStoriesOpen(false);
      }
    }
    function touchEnd(){finishPull();}
    view.addEventListener("touchstart",viewTouchStart,{passive:true});
    view.addEventListener("touchmove",viewTouchMove,{passive:false});
    view.addEventListener("touchend",touchEnd,{passive:true});
    view.addEventListener("touchcancel",touchEnd,{passive:true});
    if(trackEl){
      trackEl.addEventListener("touchstart",trackTouchStart,{passive:true});
      trackEl.addEventListener("touchmove",trackTouchMove,{passive:false});
      trackEl.addEventListener("touchend",touchEnd,{passive:true});
      trackEl.addEventListener("touchcancel",touchEnd,{passive:true});
    }
    if(header){
      header.addEventListener("touchstart",headerTouchStart,{passive:true});
      header.addEventListener("touchmove",headerTouchMove,{passive:false});
      header.addEventListener("touchend",touchEnd,{passive:true});
      header.addEventListener("touchcancel",touchEnd,{passive:true});
    }
    function onScroll(){
      if(!state.open||!header)return;
      if(activePull&&activePull.mode&&activePull.mode!=="scroll")return;
      var st=topNow();
      var p=st<=0?1:Math.max(0,1-st/161);
      setPreviewClass(false);
      queueStoriesProgress(p);
    }
    view.addEventListener("scroll",onScroll,{passive:true});
    window.addEventListener("scroll",onScroll,{passive:true});
  }catch(e){}
}
function flushHeaderState(){
  if(isGuest())return;
  if(!state.ready||!header||!document.body.contains(header)||!header.classList.contains("hd-sh")){
    if(!ensureHeader())return;
  }
  if(!isShell())return;
  injectCss();
  syncHeader(false);
  ensureObservingView();
}
var flushTimer=null;
function scheduleHeaderFlush(delay){
  if(flushTimer)return;
  flushTimer=setTimeout(function(){
    flushTimer=null;
    flushHeaderState();
  },typeof delay==="number"?delay:30);
}
function observe(){
  if(bodyObs||!document.body)return;
  bodyObs=new MutationObserver(function(muts){
    for(var i=0;i<muts.length;i++){
      var m=muts[i];
      if(m.type==="attributes"&&m.attributeName==="style"&&m.target&&(m.target===header||m.target.id==="hdTView"))continue;
      scheduleHeaderFlush(30);
      return;
    }
  });
  bodyObs.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["class","data-mode","style"],characterData:false});
  document.addEventListener("click",function(e){
    try{
      if(e.target&&e.target.closest&&e.target.closest("#hdTNav [data-hdt-nav]")){
        scheduleHeaderFlush(20);
        setTimeout(function(){if(!flushTimer)flushHeaderState();},140);
        setTimeout(function(){if(!flushTimer)flushHeaderState();},360);
      }
    }catch(err){}
  },true);
  window.addEventListener("resize",function(){syncOffset();},{passive:true});
  window.addEventListener("orientationchange",function(){setTimeout(syncOffset,150);},{passive:true});
  document.addEventListener("hd-wallet",function(){lastPillSig="";updatePill();});
  window.addEventListener("storage",function(e){if(!e||!e.key||e.key.indexOf("hd_")===0){lastPillSig="";updatePill();}});
  document.addEventListener("hd-album-media-saved",function(){refreshAlbumBadges();});
  document.addEventListener("hd-cloud-synced",function(){refreshEvents(true);});
  document.addEventListener("hd-session-changed",function(){lastPillSig="";updatePill();});
  document.addEventListener("hd-avatar-changed",function(){lastPillSig="";updatePill();});
  try{
    if(typeof ResizeObserver!=="undefined"&&header&&!resizeObs){
      resizeObs=new ResizeObserver(function(){syncOffset();});
      resizeObs.observe(header);
    }
  }catch(e){}
}
function init(){
  if(isGuest())return;
  if(!injectCss)return;
  injectCss();
  if(!document.body)return;
  if(isShell())ensureHeader();
  observe();
  if(!state.ready){
    var tries=0;
    initTimer=setInterval(function(){
      tries++;
      if(isGuest()||tries>80){clearInterval(initTimer);initTimer=null;return;}
      if(isShell()&&ensureHeader()){
        observe();
        clearInterval(initTimer);initTimer=null;
      }
    },250);
  }
  // Периодическая синхронизация на случай поздних обновлений кошелька/профиля.
  setInterval(function(){
    if(document.hidden||!state.ready||isGuest())return;
    refreshEvents(false);
    syncHeader(false);
  },2500);
}
document.addEventListener("hd-friend-birthdays-changed",function(){try{state.onboardSeen=getSeenOnboard();renderTrack();}catch(e){}});
window.hdStoriesHeader={
  refresh:function(){lastPillSig="";refreshEvents(true);syncHeader(true);},
  refreshPill:function(){lastPillSig="";updatePill();},
  open:function(){setStoriesOpen(true);},
  close:function(){setStoriesOpen(false);},
  saveMomentData:function(dataUrl,isVideo,name,slug){
    var ev=null;
    if(slug){for(var i=0;i<state.events.length;i++){if(slugOf(state.events[i])===slug){ev=state.events[i];break;}}}
    return saveMomentData(dataUrl,!!isVideo,name||"moment.jpg",ev);
  },
  _state:state
};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});
else init();
})();
