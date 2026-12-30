!function(){
  "use strict";
  if(window.__hdGuestApprovalLoaded)return;
  window.__hdGuestApprovalLoaded=true;

  var SLUG="", GUEST="", CODE="", TOKEN="";
  var state=null, revealed=false, busy=false;
  var ws=null, reconnectTimer=null, pollTimer=null, checking=false;
  var pendingCheck=null;
  var notifyShown=false;
  var diag=window.__hdApprovalDiag=window.__hdApprovalDiag||{wsOpen:0,wsJoined:0,wsMessages:0,broadcast:0,lastBroadcast:0,pollChecks:0,revealedAt:0,revealReason:""};

  function $(id){return document.getElementById(id);}
  function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
  function trim(v){return String(v==null?"":v).trim();}
  function lsJson(k){try{return JSON.parse(localStorage.getItem(k)||"null");}catch(e){return null;}}
  function profileName(){
    var p=lsJson("hd_profile_v1")||lsJson("hdtest_profile_v1")||{};
    var n=trim(p.name);
    if(n)return n;
    try{if(typeof window.hdLocalProfileName==="function"){n=trim(window.hdLocalProfileName());if(n)return n;}}catch(e){}
    var s=lsJson("hd_session_v1"),u=s&&s.user||{};
    return trim(u.name||u.full_name||"");
  }
  function isGuest(){try{return !!new URLSearchParams(location.search).get("id")||/^\/invite\//.test(location.pathname||"");}catch(e){return false;}}
  function ensureCheckbox(){
    if($("chkGuestApproval"))return;
    var c=document.createElement("input");
    c.type="checkbox";c.id="chkGuestApproval";c.style.display="none";
    (document.body||document.documentElement).appendChild(c);
  }
  if(document.body)ensureCheckbox();else document.addEventListener("DOMContentLoaded",ensureCheckbox);

  function injectCss(){
    if($("hdGuestApprovalCss"))return;
    var st=document.createElement("style");st.id="hdGuestApprovalCss";
    st.textContent=
      "html.hd-approval-gate-open,html.hd-approval-gate-open body{overflow:hidden!important;height:100%!important}"+
      "#hdApprovalOverlay{position:fixed;inset:0;z-index:2147483300;display:flex;align-items:center;justify-content:center;padding:calc(18px + env(safe-area-inset-top,0px)) 16px calc(18px + env(safe-area-inset-bottom,0px));background:radial-gradient(1200px 700px at 50% 0%,#1e1b4b 0%,#0b0f19 62%,#070a12 100%);overflow:auto;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Inter,sans-serif;color:#f8fafc;box-sizing:border-box;-webkit-tap-highlight-color:transparent}"+
      "#hdApprovalOverlay *{box-sizing:border-box}"+
      ".hd-appr-card{position:relative;width:min(470px,100%);border-radius:28px;overflow:hidden;background:rgba(15,23,42,.88);border:1px solid rgba(255,255,255,.14);box-shadow:0 24px 70px rgba(0,0,0,.45);margin:auto}"+
      ".hd-appr-cover{position:relative;height:200px;min-height:170px;background-color:#1e1b4b;background-size:cover;background-position:center;background-repeat:no-repeat}"+
      ".hd-appr-cover:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(2,6,23,.06) 0%,rgba(15,23,42,.86) 100%)}"+
      ".hd-appr-title{position:absolute;left:22px;right:22px;bottom:18px;margin:0;font-size:clamp(24px,6vw,33px);line-height:1.12;font-weight:800;letter-spacing:-.02em;color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.5);z-index:1;word-break:break-word}"+
      ".hd-appr-body{padding:20px 22px 24px}"+
      ".hd-appr-lead{margin:0 0 14px;font-size:13px;line-height:1.45;color:rgba(226,232,240,.78)}"+
      ".hd-appr-note{margin:0 0 12px;padding:10px 12px;border-radius:12px;background:rgba(245,158,11,.12);border:1px solid rgba(245,158,11,.28);color:#fde68a;font-size:12px;line-height:1.4}"+
      ".hd-appr-field{margin-bottom:13px}"+
      ".hd-appr-field label{display:flex;justify-content:space-between;gap:8px;align-items:baseline;margin-bottom:6px;font-size:12px;font-weight:800;letter-spacing:.02em;color:#e2e8f0}"+
      ".hd-appr-opt{font-size:11px;font-weight:500;color:rgba(148,163,184,.9)}"+
      ".hd-appr-input{width:100%;display:block;padding:12px 13px;border-radius:14px;border:1px solid rgba(148,163,184,.32);background:rgba(15,23,42,.68);color:#f8fafc;font:inherit;font-size:15px;line-height:1.3;outline:none;transition:border-color .18s ease,box-shadow .18s ease}"+
      ".hd-appr-input::placeholder{color:rgba(148,163,184,.62)}"+
      ".hd-appr-input:focus{border-color:var(--hd-appr-accent,#8b5cf6);box-shadow:0 0 0 3px rgba(139,92,246,.18)}"+
      "textarea.hd-appr-input{min-height:82px;resize:vertical}"+
      ".hd-appr-error{margin:0 0 12px;padding:10px 12px;border-radius:12px;background:rgba(239,68,68,.14);border:1px solid rgba(239,68,68,.34);color:#fecaca;font-size:12px;line-height:1.4}"+
      ".hd-appr-btn{width:100%;min-height:48px;border:0;border-radius:999px;padding:12px 18px;font:inherit;font-size:15px;font-weight:800;letter-spacing:-.01em;color:#fff;background:linear-gradient(135deg,var(--hd-appr-accent,#8b5cf6),#ec4899);box-shadow:0 10px 26px rgba(139,92,246,.32);cursor:pointer;transition:transform .15s ease,opacity .15s ease}"+
      ".hd-appr-btn:active{transform:scale(.985)}"+
      ".hd-appr-btn:disabled{opacity:.6;cursor:default}"+
      ".hd-appr-wait{padding:26px 22px 28px;text-align:center}"+
      ".hd-appr-wait h2{margin:4px 0 8px;font-size:21px;line-height:1.2;font-weight:800;letter-spacing:-.02em;color:#fff}"+
      ".hd-appr-wait-text{margin:0 auto;max-width:330px;font-size:14px;line-height:1.5;color:rgba(226,232,240,.86)}"+
      ".hd-appr-wait-guest{margin-top:14px;font-size:12px;font-weight:700;color:rgba(196,181,253,.9)}"+
      ".hd-appr-wait-sub{margin-top:8px;font-size:11px;line-height:1.4;color:rgba(148,163,184,.78)}"+
      ".hd-appr-hourglass{width:96px;height:112px;margin:0 auto 10px;display:flex;align-items:center;justify-content:center;perspective:420px}"+
      ".hd-appr-hourglass svg{display:block;width:90px;height:106px;overflow:visible;transform-origin:50px 60px;animation:hdApprFlip 6s ease-in-out infinite}"+
      ".hd-appr-sand-top{transform-origin:50px 56px;animation:hdApprSandDown 6s ease-in-out infinite}"+
      ".hd-appr-sand-bottom{transform-origin:50px 100px;animation:hdApprSandUp 6s ease-in-out infinite}"+
      ".hd-appr-sand-stream{transform-origin:50px 58px;animation:hdApprSandFall 6s linear infinite}"+
      ".hd-appr-clock-ring{transform-origin:50px 60px;animation:hdApprSpin 9s linear infinite}"+
      "@keyframes hdApprFlip{0%,42%{transform:rotate(0deg)}50%,88%{transform:rotate(180deg)}97%,100%{transform:rotate(360deg)}}"+
      "@keyframes hdApprSandDown{0%{transform:scaleY(1);opacity:1}38%,45%{transform:scaleY(.12);opacity:.35}50%,100%{transform:scaleY(.12);opacity:.35}}"+
      "@keyframes hdApprSandUp{0%,45%{transform:scaleY(.14);opacity:.35}55%,88%{transform:scaleY(1);opacity:1}100%{transform:scaleY(1);opacity:1}}"+
      "@keyframes hdApprSandFall{0%{transform:scaleY(.1);opacity:.2}20%{opacity:1}40%,100%{transform:scaleY(1);opacity:.2}}"+
      "@keyframes hdApprSpin{to{transform:rotate(360deg)}}"+
      "@media (prefers-reduced-motion: reduce){.hd-appr-sand-top,.hd-appr-sand-bottom,.hd-appr-sand-stream,.hd-appr-clock-ring{animation:none!important}}"+
      /* Организатор: блок заявок в сводке */
      ".hd-appr-org{margin:12px 0 14px;padding:12px;border-radius:14px;border:1px solid rgba(139,92,246,.26);background:linear-gradient(135deg,rgba(139,92,246,.09),rgba(236,72,153,.05))}"+
      ".hd-appr-org-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:9px;font-size:13px;font-weight:800;color:#111827}"+
      ".hd-appr-org-count{display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;padding:0 6px;border-radius:999px;background:rgba(139,92,246,.16);color:#6d28d9;font-size:11px;font-weight:800}"+
      ".hd-appr-org-item{padding:10px 0;border-top:1px solid rgba(148,163,184,.18)}"+
      ".hd-appr-org-item:first-of-type{border-top:0;padding-top:0}"+
      ".hd-appr-org-row{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:24px}"+
      ".hd-appr-org-name{display:inline-flex;align-items:center;gap:6px;min-width:0;font-size:13px;font-weight:800;color:#111827;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"+
      ".hd-appr-org-time{flex:none;font-size:11px;color:#6b7280}"+
      ".hd-appr-org-comment{margin-top:4px;font-size:12px;line-height:1.4;color:#4b5563;word-break:break-word}"+
      ".hd-appr-org-actions{display:flex;gap:8px;margin-top:9px}"+
      ".hd-appr-org-btn{flex:1;min-height:40px;padding:8px 10px;border-radius:10px;border:1px solid transparent;font:inherit;font-size:12px;font-weight:800;cursor:pointer;-webkit-tap-highlight-color:transparent}"+
      ".hd-appr-org-btn:disabled{opacity:.55;cursor:default}"+
      ".hd-appr-org-approve{background:#10b981;color:#fff}"+
      ".hd-appr-org-reject{background:rgba(239,68,68,.1);color:#dc2626;border-color:rgba(239,68,68,.28)}"+
      "body.hd-dark .hd-appr-org-head,body.dark .hd-appr-org-head,body.hd-dark .hd-appr-org-name,body.dark .hd-appr-org-name{color:#f1f5f9}"+
      "body.hd-dark .hd-appr-org-count,body.dark .hd-appr-org-count{color:#c4b5fd;background:rgba(139,92,246,.22)}"+
      "body.hd-dark .hd-appr-org-comment,body.dark .hd-appr-org-comment{color:#cbd5e1}"+
      "body.hd-dark .hd-appr-org-time,body.dark .hd-appr-org-time{color:#94a3b8}"+
      ".hd-appr-used-icon{width:64px;height:64px;margin:0 auto 10px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(245,158,11,.12);color:#fbbf24;border:1px solid rgba(245,158,11,.3)}"+
      ".hd-appr-hp{position:absolute!important;left:-9999px!important;width:1px!important;height:1px!important;overflow:hidden!important;opacity:0!important;pointer-events:none!important}";
    document.head.appendChild(st);
  }

  function hourglassSvg(){
    return '<div class="hd-appr-hourglass" aria-hidden="true"><svg viewBox="0 0 100 120" width="90" height="106">'+
      '<circle class="hd-appr-clock-ring" cx="50" cy="60" r="38" fill="none" stroke="rgba(196,181,253,.42)" stroke-width="1.6" stroke-dasharray="5 9"/>'+
      '<rect x="22" y="7" width="56" height="6" rx="3" fill="currentColor" opacity=".9"/>'+
      '<rect x="22" y="107" width="56" height="6" rx="3" fill="currentColor" opacity=".9"/>'+
      '<path d="M30 14 H70 V34 C70 46 56 56 50 60 C44 56 30 46 30 34 Z" fill="rgba(255,255,255,.07)" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>'+
      '<path d="M30 106 H70 V86 C70 74 56 64 50 60 C44 64 30 74 30 86 Z" fill="rgba(255,255,255,.07)" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>'+
      '<path class="hd-appr-sand-top" d="M37 20 H63 V34 C63 43 55 50 50 55 C45 50 37 43 37 34 Z" fill="#fbbf24"/>'+
      '<rect class="hd-appr-sand-stream" x="47.5" y="56" width="5" height="26" rx="2.5" fill="#fbbf24"/>'+
      '<path class="hd-appr-sand-bottom" d="M37 101 H63 V86 C63 77 55 70 50 65 C45 70 37 77 37 86 Z" fill="#fbbf24"/>'+
      '</svg></div>';
  }

  function safeAccent(c){c=trim(c);return /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(c)?c:"#8b5cf6";}
  function applyCover(ov,data){
    var cover=ov.querySelector(".hd-appr-cover");
    if(!cover)return;
    var url=trim(data&&data.bg_image_url);
    if(url&&/^(https?:\/\/|data:image\/)/i.test(url)){
      var safe=url.replace(/\\/g,"%5C").replace(/"/g,"%22").replace(/[\r\n]/g,"");
      cover.style.backgroundImage='linear-gradient(180deg,rgba(2,6,23,.06) 0%,rgba(15,23,42,.86) 100%),url("'+safe+'")';
      cover.style.backgroundSize="cover,cover";
      cover.style.backgroundPosition="center,center";
    }else{
      var a=safeAccent(data&&data.accent_color);
      cover.style.backgroundImage="linear-gradient(135deg,#312e81 0%,"+a+" 58%,#be185d 100%)";
    }
    ov.style.setProperty("--hd-appr-accent",safeAccent(data&&data.accent_color));
  }
  function coverHtml(data){
    return '<div class="hd-appr-cover"><h1 class="hd-appr-title">'+esc(data&&data.title||"Приглашение")+'</h1></div>';
  }

  function ensureOverlay(){
    injectCss();
    var old=$("hdApprovalOverlay");
    if(old&&old.parentNode)old.parentNode.removeChild(old);
    var ov=document.createElement("div");
    ov.id="hdApprovalOverlay";
    ov.setAttribute("role","dialog");
    ov.setAttribute("aria-modal","true");
    ov.setAttribute("aria-label","Заявка на участие");
    document.body.appendChild(ov);
    document.documentElement.classList.add("hd-approval-gate-open");
    return ov;
  }
  function closeOverlay(){
    var ov=$("hdApprovalOverlay");
    if(ov&&ov.parentNode)ov.parentNode.removeChild(ov);
    document.documentElement.classList.remove("hd-approval-gate-open");
  }
  function stopRealtime(){
    if(reconnectTimer){clearTimeout(reconnectTimer);reconnectTimer=null;}
    if(pollTimer){clearInterval(pollTimer);pollTimer=null;}
    if(ws){try{ws.onopen=ws.onmessage=ws.onclose=ws.onerror=null;ws.close();}catch(e){}ws=null;}
  }
  function stopAll(){stopRealtime();checking=false;}

  function showError(msg){
    var el=$("hdApprovalError");
    if(!el)return;
    if(!msg){el.hidden=true;el.textContent="";return;}
    el.hidden=false;el.textContent=msg;
  }

  function renderForm(ov,declined){
    ov.innerHTML='<div class="hd-appr-card">'+coverHtml(state.data)+
      '<div class="hd-appr-body">'+
      (declined?'<div class="hd-appr-note">Предыдущая заявка отклонена. Можно подать заявку снова.</div>':'')+
      '<p class="hd-appr-lead">Вход по одобрению организатора. Подробности праздника откроются после подтверждения вашей заявки.</p>'+
      '<form id="hdApprovalForm" novalidate>'+
      '<input id="hdApprovalHp" name="website" type="text" class="hd-appr-hp" tabindex="-1" autocomplete="off" aria-hidden="true">'+
      '<div class="hd-appr-field"><label for="hdApprovalName">Твоё имя</label><input id="hdApprovalName" class="hd-appr-input" type="text" maxlength="60" autocomplete="name" placeholder="Как тебя подписать?" value="'+esc(state.guestName||"")+'"></div>'+
      '<div class="hd-appr-field"><label for="hdApprovalComment">Комментарий <span class="hd-appr-opt">необязательно</span></label><textarea id="hdApprovalComment" class="hd-appr-input" maxlength="300" rows="3" placeholder="Пара слов организатору">'+esc(state.comment||"")+'</textarea></div>'+
      '<div id="hdApprovalError" class="hd-appr-error" role="alert" hidden></div>'+
      '<button type="submit" id="hdApprovalSubmit" class="hd-appr-btn">Подать заявку на участие</button>'+
      '</form></div></div>';
    applyCover(ov,state.data);
    var form=$("hdApprovalForm"), btn=$("hdApprovalSubmit"), nameEl=$("hdApprovalName"), commentEl=$("hdApprovalComment"), hpEl=$("hdApprovalHp");
    if(form)form.addEventListener("submit",function(ev){
      ev.preventDefault();
      if(busy)return;
      var name=trim(nameEl&&nameEl.value), comment=trim(commentEl&&commentEl.value), hp=trim(hpEl&&hpEl.value);
      if(!name||/^гость(\s*#\d+)?$/i.test(name)){showError("Впиши своё имя, чтобы подать заявку.");try{nameEl&&nameEl.focus();}catch(e){}return;}
      if(name.length>60){showError("Имя слишком длинное.");return;}
      if(hp||(window.hdBotGuard&&window.hdBotGuard.shouldRejectSubmit&&window.hdBotGuard.shouldRejectSubmit())){showError("Не удалось отправить заявку. Обновите страницу и попробуйте ещё раз.");return;}
      if(/(https?:\/\/|www\.|t\.me|@)/i.test(name)||/(https?:\/\/|www\.|t\.me|@)/i.test(comment)){showError("Ссылки и @ в имени или комментарии запрещены.");return;}
      if(typeof window.hdRpc!=="function"){showError("Нет соединения с сервером. Попробуйте ещё раз.");return;}
      showError("");busy=true;if(btn){btn.disabled=true;btn.textContent="Отправляем...";}
      Promise.resolve(window.hdRpc("hd_guest_rsvp",{p_slug:state.slug,p_guest:name,p_status:"accepted",p_payload:{comment:comment,approval_request:true,guest_code:CODE||undefined,hp:hp}})).then(function(r){
        busy=false;
        var d=r&&r.ok?r.data:null;
        if(!d||!d.ok){
          if(btn){btn.disabled=false;btn.textContent="Подать заявку на участие";}
          var er=d&&d.error;
          showError(er==="NOT_FOUND"?"Приглашение не найдено.":er==="LINK_NOT_ALLOWED"?"Ссылки и @ в имени или комментарии запрещены.":er==="RATE_LIMITED"?"Слишком много заявок. Попробуйте позже.":er==="EVENT_FULL"?"Свободные места закончились.":er==="SPAM_DETECTED"?"Не удалось отправить заявку. Обновите страницу.":"Не удалось подать заявку. Проверьте соединение и попробуйте ещё раз.");
          return;
        }
        state.guestName=name;state.comment=comment;
        if(d.guest_token){
          state.responseId=String(d.guest_token);
          state.token=String(d.guest_token);
          try{window.hdGuestToken=state.token;if(typeof window.hdStoreGuestToken==="function")window.hdStoreGuestToken(state.slug,state.token,state.code||CODE||"");}catch(e){}
        }
        if(d.status==="accepted"){checkApproval(true);return;}
        if(d.status==="declined"){state.status="declined";renderForm(ov,true);return;}
        state.status="pending";state.data.response_id=state.responseId;
        renderWaiting(ov);
        startRealtime();
      }).catch(function(){
        busy=false;
        if(btn){btn.disabled=false;btn.textContent="Подать заявку на участие";}
        showError("Не удалось подать заявку. Проверьте соединение и попробуйте ещё раз.");
      });
    });
  }

  function renderWaiting(ov){
    ov.innerHTML='<div class="hd-appr-card">'+coverHtml(state.data)+
      '<div class="hd-appr-wait">'+hourglassSvg()+
      '<h2>Заявка отправлена</h2>'+
      '<p class="hd-appr-wait-text">Подробности мероприятия появятся, когда организатор подтвердит ваше участие</p>'+
      (state.guestName?'<div class="hd-appr-wait-guest">Заявка от '+esc(state.guestName)+'</div>':'')+
      '<div class="hd-appr-wait-sub">Откроется автоматически, обновлять страницу не нужно</div>'+
      '</div></div>';
    applyCover(ov,state.data);
  }

  function handleBroadcast(d,source){
    if(!state||revealed||!d)return;
    diag.broadcast++;diag.lastBroadcast=Date.now();
    var status=String(d.status||"").toLowerCase();
    if(status==="accepted"||status==="declined")checkApproval(true,source||"broadcast");
  }
  function startPolling(){
    if(pollTimer)return;
    pollTimer=setInterval(function(){
      if(document.hidden||revealed||!state||state.status!=="pending")return;
      checkApproval(false);
    },2500);
  }
  function startRealtime(){
    if(ws){try{ws.onopen=ws.onmessage=ws.onclose=ws.onerror=null;ws.close();}catch(e){}ws=null;}
    startPolling();
    if(!state||!state.inviteId)return;
    var cloud=window.HD_CLOUD||{};
    var base=String(cloud.url||"https://ocuxkbaiqtejdoxuydop.supabase.co").replace(/\/+$/,"");
    var key=String(cloud.key||"");
    if(!key||typeof WebSocket!=="function")return;
    var wsUrl=base.replace(/^http/i,"ws")+"/realtime/v1/websocket?apikey="+encodeURIComponent(key)+"&vsn=1.0.0";
    try{
      ws=new WebSocket(wsUrl);
      ws.onopen=function(){
        if(!state||revealed||state.status!=="pending"){try{ws.close();}catch(e){}return;}
        diag.wsOpen++;
        try{
          ws.send(JSON.stringify({
            topic:"realtime:invitation:"+state.inviteId,
            event:"phx_join",
            payload:{config:{broadcast:{ack:false,self:false},presence:{key:""}}},
            ref:"1",join_ref:"1"
          }));
          diag.wsJoined++;
        }catch(e){}
      };
      ws.onmessage=function(ev){
        try{
          var m=JSON.parse(ev.data);
          if(!m)return;
          diag.wsMessages++;
          var d=null;
          if(m.event==="broadcast"){
            var p=m.payload||{};
            d=(p.payload&&typeof p.payload==="object")?p.payload:p;
          }else if(m.event==="guest_status"||m.event==="guest_approved"||m.event==="guest_declined"){
            d=m.payload||{};
          }
          if(d&&(d.status||d.response_id)){
            if(state.responseId&&d.response_id&&String(d.response_id)!==String(state.responseId))return;
            handleBroadcast(d,"broadcast");
          }
        }catch(e){}
      };
      ws.onclose=function(){
        ws=null;
        if(state&&!revealed&&state.status==="pending"&&!reconnectTimer){
          reconnectTimer=setTimeout(function(){reconnectTimer=null;if(state&&!revealed&&state.status==="pending")startRealtime();},1800);
        }
      };
      ws.onerror=function(){try{if(ws)ws.close();}catch(e){}};
    }catch(e){}
  }

  function refreshToken(){
    if(state&&state.token)return state.token;
    try{if(typeof window.hdReadGuestToken==="function"&&state)return window.hdReadGuestToken(state.slug)||"";}catch(e){}
    return (window.hdGuestToken||CODE||"")+"";
  }
  function checkApproval(force,source){
    if(!state||revealed)return;
    if(checking){pendingCheck={force:force,source:source};return;}
    if(!force&&state.status!=="pending")return;
    if(typeof window.hdRpc!=="function")return;
    checking=true;diag.pollChecks++;
    var slug=state.slug, token=refreshToken();
    function doneCheck(){
      checking=false;
      var pc=pendingCheck;pendingCheck=null;
      if(pc&&state&&!revealed)checkApproval(pc.force,pc.source);
    }
    Promise.resolve(window.hdRpc("hd_get_invitation",{p_slug:slug,p_guest:token||null})).then(function(r){
      if(revealed||!state||state.slug!==slug){doneCheck();return;}
      var d=r&&r.ok?r.data:null;
      if(!d){doneCheck();return;}
      var approvalStill=(d.approval_required||d.guest_approval);
      if(!approvalStill||d.approval_state==="approved"||d.guest_accepted===true){
        revealInvitation(d,source||"poll");doneCheck();return;
      }
      if(d.approval_state==="declined"){
        stopAll();state.status="declined";state.responseId=d.response_id||state.responseId;
        var ov=$("hdApprovalOverlay");if(ov)renderForm(ov,true);doneCheck();return;
      }
      if(d.approval_state==="pending"){
        state.status="pending";state.responseId=d.response_id||state.responseId;
      }
      doneCheck();
    }).catch(function(){doneCheck();});
  }

  function applyApprovedInvitation(data){
    function setv(id,v){var el=document.getElementById(id);if(el&&v!==undefined&&v!==null)el.value=v;}
    function setc(id,v){var el=document.getElementById(id);if(el)el.checked=!!v;}
    try{
      window.hdGuestName=trim(data.guest_name)||window.hdGuestName||state.guestName||"";
      if(window.hdGuestName){window._lastConfirmedName=window.hdGuestName;try{setv("txtGuestName",window.hdGuestName);}catch(e){}try{setv("publicGuestNameInp",window.hdGuestName);}catch(e){}}
    }catch(e){}
    try{
      window.hdInvAlbumEnabled=!!data.album_enabled;
      var alb=document.getElementById("chkPartyAlbum");if(alb){alb.checked=!!data.album_enabled;alb.disabled=true;}
      setv("eventDateInput",data.event_date);setv("txtBadge",data.title);setv("txtHeadline",data.headline);
      setv("accentColor",data.accent_color||"#6366f1");setv("selTimerStyle",data.timer_style||"inline");
      setv("selStartType",data.start_type||"envelope");setv("selCardShape",data.card_shape||"rounded");
      setv("envColor",data.env_color||"#0f172a");
      if(data.env_alpha!=null){setv("envAlpha",data.env_alpha);var lbl=document.getElementById("envAlphaLbl");if(lbl)lbl.textContent=data.env_alpha;}
      if(data.env_sticker){setc("chkSticker",true);setv("txtSticker",data.env_sticker);}
      if(data.pin_code){setc("chkPin",true);setv("txtPinCode",data.pin_code);}
      if(data.dress_colors&&data.dress_colors.length===3){setc("chkDressPalette",true);setv("dressCol1",data.dress_colors[0]);setv("dressCol2",data.dress_colors[1]);setv("dressCol3",data.dress_colors[2]);}
      setv("txtYes",data.yes_text||"");setv("txtNo",data.no_text||"");
      setc("chkRunaway",!!data.runaway_no);setc("chkSecretGuests",!!data.secret_guests);setc("chkSecretAddr",!!data.secret_address);setc("chkSelfie",!!data.selfie_enabled);
      if(data.hide_watermark)try{if(typeof paid!=="undefined")paid.removeWm=true;}catch(e){}
      try{window.infoRows=(data.details||[]).map(function(x){return{key:x.Key,val:x.Value==null?"":x.Value,lat:x.Lat||"",lon:x.Lon||""};});}catch(e){}
      try{window.chips=data.poll_locations||[];}catch(e){}
      try{window.hdInviteData=data;}catch(e){}
      window.confirmedGuestNames=Array.isArray(data.guests)?data.guests:[];
      try{window.rsvpAccepted=true;}catch(e){}
      if(typeof window.renderInfoRows==="function")try{window.renderInfoRows();}catch(e){}
      if(typeof window.renderChips==="function")try{window.renderChips();}catch(e){}
      if(typeof window.hdApplyInvitation==="function")window.hdApplyInvitation(data);
      else{
        if(typeof window.setEventType==="function")window.setEventType(data.mode||"poll");
        if(typeof window.switchScreen==="function")window.switchScreen("ready"===data.mode?4:3);
      }
      try{window.rsvpAccepted=true;}catch(e){}
      try{var _vb=document.getElementById("viewBadge");if(_vb&&data.title)_vb.textContent=data.title;var _vh=document.getElementById("viewHeadline");if(_vh&&data.headline)_vh.textContent=data.headline;var _vet=document.getElementById("viewEnvTitle");if(_vet&&data.title)_vet.textContent=data.title;}catch(e){}
      if(typeof window.renderInfoRows==="function")try{window.renderInfoRows();}catch(e){}
      if(typeof window.updateAll==="function")try{window.updateAll();}catch(e){}
      try{window.setTimeout(function(){try{window.rsvpAccepted=true;if(typeof window.renderInfoRows==="function")window.renderInfoRows();if(typeof window.updateAll==="function")window.updateAll();}catch(e){}},0);}catch(e){}
      if(typeof window.renderPartyAlbum==="function")try{window.renderPartyAlbum(!0);}catch(e){}
      if(typeof window.hdRefreshGuestProfileFill==="function")try{window.hdRefreshGuestProfileFill();}catch(e){}
    }catch(e){}
  }
  function notifyApproved(){
    if(notifyShown)return;notifyShown=true;
    var title="Участие подтверждено", body="Организатор одобрил вашу заявку. Подробности праздника уже открыты.";
    try{if(window.AndroidNotify&&typeof window.AndroidNotify.notifyTest==="function")window.AndroidNotify.notifyTest(title,body);}catch(e){}
    try{
      if(typeof Notification!=="undefined"){
        if(Notification.permission==="granted"){try{new Notification(title,{body:body,tag:"hd-approval-"+((state&&state.responseId)||"")});}catch(e){}}
        else if(typeof Notification.requestPermission==="function"){Notification.requestPermission().then(function(p){if(p==="granted")try{new Notification(title,{body:body,tag:"hd-approval-"+((state&&state.responseId)||"")});}catch(e){}}).catch(function(){});}
      }
    }catch(e){}
    try{if(navigator.vibrate)navigator.vibrate([35,30,90]);}catch(e){}
    try{if(typeof window.hdHaptic==="function")window.hdHaptic("success");}catch(e){}
  }
  function revealInvitation(data,source){
    if(revealed)return;revealed=true;
    diag.revealedAt=Date.now();diag.revealReason=source||"";
    stopAll();
    if(state)state.status="approved";
    closeOverlay();
    applyApprovedInvitation(data||(state&&state.data)||{});
    notifyApproved();
  }

  function guestApprovalGate(data,opts){
    opts=opts||{};
    try{
      if(!data)return false;
      var required=!!(data.approval_required||data.guest_approval);
      if(data.named_invite||!required||data.approval_state==="approved")return false;
      SLUG=String(opts.slug||data.slug||new URLSearchParams(location.search).get("id")||"").trim();
      GUEST=trim(opts.guest||data.guest_name||"");
      CODE=trim(opts.code||data.code||"");
      TOKEN=String(opts.token||window.hdGuestToken||"");
      state={
        slug:SLUG,guest:GUEST,code:CODE,token:TOKEN,
        data:data,inviteId:String(data.id||""),
        responseId:String(data.response_id||""),
        status:String(data.approval_state||"none"),
        guestName:GUEST||profileName(),comment:""
      };
      revealed=false;notifyShown=false;busy=false;checking=false;
      var ov=ensureOverlay();
      if(state.status==="pending"){renderWaiting(ov);startRealtime();}
      else renderForm(ov,state.status==="declined");
      return true;
    }catch(e){return false;}
  }
  window.hdGuestApprovalGate=guestApprovalGate;
  function guestLinkUsedGate(data,opts){
    try{
      if(!data||!data.link_used)return false;
      injectCss();
      var ov=ensureOverlay();
      var who=trim(data.guest_name||(opts&&opts.guest)||"");
      ov.innerHTML='<div class="hd-appr-card">'+coverHtml(data)+
        '<div class="hd-appr-wait">'+
        '<div class="hd-appr-used-icon" aria-hidden="true"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg></div>'+
        '<h2>Ссылка уже использована</h2>'+
        '<p class="hd-appr-wait-text">'+(who?'Гость '+esc(who)+' уже зарегистрировался по этой именной ссылке.':'По этой именной ссылке уже зарегистрировались.')+' Регистрация по ней больше недоступна.</p>'+
        '<div class="hd-appr-wait-sub">Если это вы и хотите открыть приглашение снова — откройте ссылку в том же браузере, где регистрировались.</div>'+
        '</div></div>';
      applyCover(ov,data);
      document.documentElement.classList.add("hd-approval-gate-open");
      return true;
    }catch(e){return false;}
  }
  window.hdGuestLinkUsedGate=guestLinkUsedGate;
  window.hdSaveGuestApproval=function(slug,enabled){
    if(typeof window.hdRpc!=="function"||!slug)return Promise.resolve({ok:false});
    return Promise.resolve(window.hdRpc("hd_set_guest_approval",{p_slug:slug,p_enabled:!!enabled}));
  };
  document.addEventListener("visibilitychange",function(){
    if(!document.hidden&&state&&!revealed&&state.status==="pending")checkApproval(false);
  });

  /* ---------- Организатор: заявки в сводке ---------- */
  var orgState={key:"",requests:[],loading:false,lastAt:0,pendingKey:""};
  function orgKey(){try{return String(window.activeDashboardEventId||new URLSearchParams(location.search).get("id")||"");}catch(e){return"";}}
  function orgRefresh(force){
    if(isGuest())return;
    var key=orgKey();
    if(!key){orgState.requests=[];orgRender();return;}
    if(!force&&key===orgState.key&&Date.now()-orgState.lastAt<2500){orgRender();return;}
    if(orgState.loading&&orgState.pendingKey===key)return;
    if(typeof window.hdRpc!=="function"||!window.HD_CLOUD){orgRender();return;}
    orgState.loading=true;orgState.pendingKey=key;orgState.key=key;
    Promise.resolve(window.hdRpc("hd_my_invitations",{})).then(function(r){
      var list=r&&r.ok&&Array.isArray(r.data)?r.data:[];
      var inv=list.filter(function(t){return t&&(t.slug===key||t.id===key);})[0];
      if(!inv){return[];}
      var s=null;try{s=window.HD_CLOUD&&typeof window.HD_CLOUD.getSession==="function"?window.HD_CLOUD.getSession():lsJson("hd_session_v1");}catch(e){}
      if(!s||!s.access_token)return[];
      var base=String(window.HD_CLOUD.url||"").replace(/\/+$/,"");
      var apiKey=String(window.HD_CLOUD.key||"");
      var url=base+"/rest/v1/guest_responses?invitation_id=eq."+encodeURIComponent(inv.id)+"&status=eq.pending&select=id,guest_name,status,payload,created_at&order=created_at.asc";
      return fetch(url,{headers:{apikey:apiKey,Authorization:"Bearer "+s.access_token}}).then(function(x){return x.ok?x.json():[];}).catch(function(){return[];});
    }).then(function(rows){
      if(orgState.pendingKey!==key){orgState.loading=false;return;}
      orgState.loading=false;orgState.lastAt=Date.now();
      orgState.requests=Array.isArray(rows)?rows.filter(function(x){return x&&x.id&&x.status==="pending";}):[];
      orgRender();
    }).catch(function(){orgState.loading=false;orgRender();});
  }
  function orgRender(){
    if(isGuest())return;
    var card=null;try{var sc=document.getElementById("screenDashboard");card=sc?sc.querySelector(".step-card"):null;}catch(e){}
    if(!card||window._hdDashEmpty)return;
    var old=document.getElementById("hdApprovalRequests");
    if(!orgState.requests.length){if(old&&old.parentNode)old.parentNode.removeChild(old);return;}
    injectCss();
    var box=old;
    if(!box){box=document.createElement("div");box.id="hdApprovalRequests";}
    var html='<div class="hd-appr-org-head"><span>Заявки на участие</span><span class="hd-appr-org-count">'+orgState.requests.length+'</span></div>';
    orgState.requests.forEach(function(r){
      var payload=r.payload&&typeof r.payload==="object"?r.payload:{};
      var comment=trim(payload.comment);
      var name=trim(r.guest_name)||"Гость";
      var time="";try{if(r.created_at){time=new Date(r.created_at).toLocaleTimeString("ru-RU",{hour:"2-digit",minute:"2-digit"});}}catch(e){}
      html+='<div class="hd-appr-org-item">'+
        '<div class="hd-appr-org-row"><span class="hd-appr-org-name">'+(typeof window.hdDI==="function"?window.hdDI("people",14):"")+esc(name)+'</span>'+(time?'<span class="hd-appr-org-time">'+esc(time)+'</span>':'')+'</div>'+
        (comment?'<div class="hd-appr-org-comment">«'+esc(comment)+'»</div>':'')+
        '<div class="hd-appr-org-actions">'+
        '<button type="button" class="hd-appr-org-btn hd-appr-org-approve" data-hd-approval-action="approved" data-id="'+esc(r.id)+'" data-guest="'+esc(name)+'">✓ Одобрить</button>'+
        '<button type="button" class="hd-appr-org-btn hd-appr-org-reject" data-hd-approval-action="rejected" data-id="'+esc(r.id)+'" data-guest="'+esc(name)+'">✕ Отклонить</button>'+
        '</div></div>';
    });
    box.className="hd-appr-org";
    box.innerHTML=html;
    if(!old){
      var first=card.firstElementChild;
      if(first&&first.classList&&first.classList.contains("step-title"))first.insertAdjacentElement("afterend",box);else card.insertBefore(box,card.firstChild);
    }
  }
  function wrapOrganizer(){
    if(window.__hdApprovalOrgWrapped)return true;
    var orig=window.renderOrganizerDashboard;
    if(typeof orig!=="function")return false;
    window.__hdApprovalOrgWrapped=true;
    window.renderOrganizerDashboard=function(){
      var res=orig.apply(this,arguments);
      try{orgRefresh(false);}catch(e){}
      return res;
    };
    return true;
  }
  document.addEventListener("click",function(ev){
    var btn=ev.target&&ev.target.closest?ev.target.closest("[data-hd-approval-action]"):null;
    if(!btn)return;
    ev.preventDefault();
    if(btn.disabled)return;
    var action=btn.getAttribute("data-hd-approval-action")||"approved";
    var id=btn.getAttribute("data-id")||"";
    var name=btn.getAttribute("data-guest")||"Гость";
    if(!id||typeof window.hdRpc!=="function")return;
    var oldHtml=btn.innerHTML;
    btn.disabled=true;btn.textContent=action==="approved"?"Одобряю...":"Отклоняю...";
    Promise.resolve(window.hdRpc("hd_approve_guest",{p_response_id:id,p_decision:action})).then(function(r){
      var ok=!!(r&&r.ok&&r.data&&r.data.ok);
      if(!ok){
        btn.disabled=false;btn.innerHTML=oldHtml;
        if(typeof window.showToast==="function")window.showToast("Не удалось обработать заявку. Попробуйте ещё раз.");
        return;
      }
      if(typeof window.showToast==="function")window.showToast(action==="approved"?"✓ Доступ для "+name+" открыт":"Заявка "+name+" отклонена");
      orgState.requests=orgState.requests.filter(function(x){return String(x.id)!==String(id);});
      orgState.lastAt=0;orgRender();
      try{if(typeof window.hdDashboardRefresh==="function")window.hdDashboardRefresh();else if(typeof window.renderOrganizerDashboard==="function")window.renderOrganizerDashboard();}catch(e){}
    }).catch(function(){
      btn.disabled=false;btn.innerHTML=oldHtml;
      if(typeof window.showToast==="function")window.showToast("Не удалось обработать заявку. Попробуйте ещё раз.");
    });
  });
  var orgInitTimer=null, orgInitTries=0;
  function initOrganizer(){
    if(isGuest()||window.__hdApprovalOrgWrapped)return;
    if(wrapOrganizer()){try{orgRefresh(false);}catch(e){}return;}
    if(orgInitTimer)return;
    orgInitTimer=setInterval(function(){
      if(wrapOrganizer()||++orgInitTries>40){clearInterval(orgInitTimer);orgInitTimer=null;if(window.__hdApprovalOrgWrapped)try{orgRefresh(false);}catch(e){}}
    },150);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initOrganizer);else initOrganizer();
  window.addEventListener("load",initOrganizer);
}();
