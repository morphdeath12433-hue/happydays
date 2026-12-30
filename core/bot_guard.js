!function(){
  "use strict";
  if(window.__hdBotGuardLoaded)return;
  window.__hdBotGuardLoaded=true;
  var nav=window.navigator||{};
  var isWebdriver=nav.webdriver===true;
  var ua=String(nav.userAgent||"");
  var headless=/HeadlessChrome|phantomjs/i.test(ua);
  var interactions=0,fastClicks=0,lastClick=0;
  function mark(){interactions++;}
  ["pointerdown","touchstart","keydown","mousemove"].forEach(function(ev){try{window.addEventListener(ev,mark,{passive:true});}catch(e){}});
  window.addEventListener("click",function(){
    var now=Date.now();
    if(lastClick&&now-lastClick<50)fastClicks++;
    lastClick=now;
  },true);
  try{
    if(window.top!==window.self){
      var q=new URLSearchParams(location.search);
      var sameOrigin=false;
      try{sameOrigin=window.top.location.origin===location.origin;}catch(e){}
      var embedOk=!!q.get("hd_embed")&&location.pathname.replace(/\/+$/,"")==="";
      if(!sameOrigin||!embedOk){
        document.documentElement.style.display="none";
        try{window.top.location=location.href;}catch(e){}
      }
    }
  }catch(e){}
  function isBot(){
    if(isWebdriver||headless)return true;
    if(fastClicks>=4&&interactions<5)return true;
    return false;
  }
  window.hdBotGuard={
    isBot:isBot,
    isAutomation:function(){return isWebdriver||headless;},
    hasHumanSignal:function(){return interactions>0;},
    shouldRejectSubmit:function(){return isWebdriver||headless||fastClicks>=3||interactions===0;},
    interactions:function(){return interactions;}
  };
  try{
    if(new URLSearchParams(location.search).get("id")){
      var addHp=function(){
        if(document.getElementById("hdHoneypot"))return;
        var hp=document.createElement("input");
        hp.type="text";hp.id="hdHoneypot";hp.name="website";hp.tabIndex=-1;hp.autocomplete="off";hp.setAttribute("aria-hidden","true");
        hp.style.cssText="position:absolute!important;left:-9999px!important;top:auto!important;width:1px!important;height:1px!important;overflow:hidden!important;opacity:0!important;pointer-events:none!important;";
        (document.body||document.documentElement).appendChild(hp);
      };
      if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",addHp);else addHp();
    }
  }catch(e){}
  function wrapSync(){
    if(window.__hdBotSyncWrapped)return;
    var orig=window.hdSyncGuestResponse;
    if(typeof orig!=="function")return;
    window.__hdBotSyncWrapped=true;
    window.hdSyncGuestResponse=function(status,payload){
      var hp=document.getElementById("hdHoneypot");
      var nameEl=document.getElementById("publicGuestNameInp")||document.getElementById("guestSelfName");
      var name=nameEl?String(nameEl.value||""):"";
      var comment=payload&&typeof payload==="object"?String(payload.comment||""):"";
      var re=/(https?:\/\/|www\.|t\.me|@)/i;
      if((hp&&String(hp.value||"").trim())||isWebdriver||headless||fastClicks>=3||re.test(name)||re.test(comment)){
        if(typeof window.showToast==="function")window.showToast("Проверьте имя и комментарий: ссылки и @ запрещены.");
        return Promise.resolve({ok:false,error:"SPAM_DETECTED"});
      }
      var p=Object.assign({},payload&&typeof payload==="object"?payload:{});
      p.hp=hp?String(hp.value||""):"";
      return orig.call(this,status,p);
    };
  }
  function initWrap(){wrapSync();}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initWrap);else initWrap();
  window.addEventListener("load",initWrap);
  setTimeout(initWrap,600);setTimeout(initWrap,1600);
}();
