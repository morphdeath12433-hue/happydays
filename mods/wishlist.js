window.HD_ACTIVE_MODS=window.HD_ACTIVE_MODS||{};
if(window.HD_ACTIVE_MODS.wishlist!==false){
window.HD_ACTIVE_MODS.wishlist=!0;
(function(){
  "use strict";
  var CSS_ID="hdWishlistCss";
  var MARKETS=[
    {d:"ozon.ru",n:"Ozon"},
    {d:"wildberries.ru",n:"Wildberries"},
    {d:"market.yandex.ru",n:"Яндекс Маркет"},
    {d:"megamarket.ru",n:"Мегамаркет"},
    {d:"dns-shop.ru",n:"DNS"},
    {d:"mvideo.ru",n:"М.Видео"},
    {d:"detmir.ru",n:"Детский мир"},
    {d:"lamoda.ru",n:"Ламода"},
    {d:"goldapple.ru",n:"Золотое Яблоко"},
    {d:"letu.ru",n:"Л’Этуаль"},
    {d:"rivegauche.ru",n:"Рив Гош"},
    {d:"citilink.ru",n:"Ситилинк"},
    {d:"vseinstrumenti.ru",n:"ВсеИнструменты"},
    {d:"petrovich.ru",n:"Петрович"}
  ];
  var MARKET_HINT="Ozon, Wildberries, Яндекс Маркет, Мегамаркет, DNS, М.Видео, Детский мир, Ламода, Золотое Яблоко, Рив Гош, Л’Этуаль, Ситилинк, ВсеИнструменты, Петрович";
  var seq=0;
  function nowId(p){seq++;return p+"_"+Date.now().toString(36)+"_"+seq+"_"+Math.random().toString(36).slice(2,6);}
  function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
  function text(v,max){return String(v==null?"":v).replace(/\s+/g," ").trim().slice(0,max||80);}
  function normKey(v){return String(v==null?"":v).toLowerCase().replace(/ё/g,"е").replace(/[^a-zа-я0-9]+/gi," ").trim();}
  function cleanPhoto(v){v=String(v==null?"":v);return ((/^data:image\//i.test(v)&&v.length<=700000)||/^https:\/\/s3\.ru1\.storage\.beget\.cloud\/4ac5bef815f5-hd\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/wishlist\/[A-Za-z0-9_.-]{1,120}$/i.test(v))?v:"";}
  function readMarket(input){
    var raw=String(input==null?"":input).trim();
    if(!raw)return {empty:true,url:"",name:"",host:""};
    if(!/^https?:\/\//i.test(raw))return {bad:true,url:"",name:"",host:""};
    try{
      var u=new URL(raw);
      if(u.protocol!=="https:"&&u.protocol!=="http:")return {bad:true};
      if(u.username||u.password)return {bad:true};
      if(u.port&&u.port!=="80"&&u.port!=="443")return {bad:true};
      var host=u.hostname.toLowerCase().replace(/^www\./,"");
      var found=null;
      for(var i=0;i<MARKETS.length;i++){
        var d=MARKETS[i].d;
        if(host===d||host.slice(-d.length-1)==="."+d){found=MARKETS[i];break;}
      }
      if(!found)return {bad:true,url:"",name:"",host:""};
      u.protocol="https:";
      return {url:u.href,name:found.n,host:host,bad:false};
    }catch(e){return {bad:true};}
  }
  function normalizeItem(it){
    if(typeof it==="string")it={title:it};
    if(!it||typeof it!=="object")return null;
    var m=readMarket(it.link||it.url||"");
    return {
      id:String(it.id||nowId("w")),
      title:text(it.title||it.name||"",80),
      link:m.url||"",
      photo:cleanPhoto(it.photo||it.photoUrl||"")
    };
  }
  function normalizeWishlist(arr){
    var out=[];
    if(!Array.isArray(arr))return out;
    for(var i=0;i<arr.length;i++){var x=normalizeItem(arr[i]);if(x)out.push(x);}
    return out;
  }
  function ensureOrganizer(){
    if(!Array.isArray(window.organizerWishlist)){
      window.organizerWishlist=[{id:"w_1",title:"Настольная игра"},{id:"w_2",title:"Сертификат в SPA"},{id:"w_3",title:"Игристое"}];
    }
    window.organizerWishlist=normalizeWishlist(window.organizerWishlist);
    if(typeof window.wishlistAllowCustom==="undefined")window.wishlistAllowCustom=true;
  }
  function displayTitle(it,index){return text(it&&it.title,80)||("Подарок #"+(index+1));}
  function allowCustom(){return true;}
  function syncLegacyInput(){
    var el=document.getElementById("txtWishlistItems");
    if(!el)return;
    var vals=[];
    for(var i=0;i<window.organizerWishlist.length;i++)vals.push(displayTitle(window.organizerWishlist[i],i));
    el.value=vals.join(", ");
  }
  function injectCss(){
    if(document.getElementById(CSS_ID))return;
    var st=document.createElement("style");st.id=CSS_ID;
    st.textContent=[
      ".hd-wl-editor{display:flex;flex-direction:column;gap:10px;text-align:left}",
      ".hd-wl-org-list{display:flex;flex-direction:column;gap:7px;max-height:210px;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding-right:3px}",
      ".hd-wl-org-empty{font-size:11px;opacity:.72;padding:6px 0}",
      ".hd-wl-org-item{display:flex;align-items:center;gap:7px;padding:8px 9px;border-radius:12px;background:rgba(127,127,127,.10);border:1px solid rgba(127,127,127,.20);font-size:12px;color:inherit;text-align:left;box-sizing:border-box}",
      ".hd-wl-org-num{flex:0 0 auto;font-size:10px;font-weight:800;opacity:.55;min-width:16px}",
      ".hd-wl-org-title{flex:1;min-width:0;font-weight:700;line-height:1.3;overflow-wrap:anywhere}",
      ".hd-wl-org-meta{flex:0 0 auto;display:inline-flex;gap:4px;font-size:9px;font-weight:800;opacity:.65;white-space:nowrap}",
      ".hd-wl-rm{flex:0 0 30px;width:30px;height:30px;border:0;border-radius:9px;background:rgba(127,127,127,.15);color:inherit;font-size:17px;line-height:1;cursor:pointer;padding:0}",
      ".hd-wl-form{display:flex;flex-direction:column;gap:8px}",
      ".hd-wl-input{width:100%;min-height:40px;border-radius:10px;border:1px solid rgba(127,127,127,.32);background:rgba(127,127,127,.08);color:inherit;padding:8px 10px;font-size:12px;box-sizing:border-box;font-family:inherit}",
      ".hd-wl-input::placeholder{color:inherit;opacity:.55}",
      ".hd-wl-photo-row{display:flex;align-items:center;gap:8px;min-width:0}",
      ".hd-wl-photo-btn{display:inline-flex;align-items:center;justify-content:center;min-height:36px;padding:0 10px;border-radius:10px;border:1px solid rgba(127,127,127,.32);background:rgba(127,127,127,.12);font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap;flex:0 0 auto;line-height:1.2}",
      ".hd-wl-photo-btn input{display:none}",
      ".hd-wl-photo-preview{width:38px;height:38px;border-radius:9px;object-fit:cover;display:none;flex:0 0 38px;background:#0f172a}",
      ".hd-wl-photo-name{font-size:10px;opacity:.7;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}",
      ".hd-wl-add{align-self:flex-start;min-height:38px;padding:0 13px;border-radius:10px;border:0;background:var(--hd-accent,#6366F1);color:#fff;font-size:12px;font-weight:800;cursor:pointer}",
      ".hd-wl-hint{font-size:10px;line-height:1.35;opacity:.68}",
      ".hd-wl-err{display:none;font-size:11px;font-weight:700;color:#b91c1c;line-height:1.35}",
      ".hd-wl-toggle{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 10px;border-radius:12px;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.16)}",
      ".hd-wl-toggle b{display:block;font-size:12px;line-height:1.25;color:inherit}",
      ".hd-wl-toggle span{display:block;font-size:10px;opacity:.68;margin-top:2px}",
      ".hd-wl-switch{position:relative;flex:0 0 44px;width:44px;height:26px;border:0;border-radius:999px;background:rgba(127,127,127,.35);cursor:pointer;padding:0;transition:background .18s ease}",
      ".hd-wl-switch::after{content:\"\";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:transform .18s ease}",
      ".hd-wl-switch.on{background:#6366F1}",
      ".hd-wl-switch.on::after{transform:translateX(18px)}",
      ".hd-wl-switch:focus-visible,.hd-wl-editor button:focus-visible,#viewWishlistBox button:focus-visible,.hd-wl-modal button:focus-visible,.hd-wl-modal a:focus-visible{outline:2px solid #818CF8;outline-offset:2px}",
      "#viewWishlistBox{padding:12px;border-radius:16px;text-align:left}",
      ".hd-wl-head{font-size:13px;font-weight:800;margin-bottom:8px;line-height:1.25;text-align:left}",
      ".hd-wl-scroll{max-height:252px;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;display:flex;flex-direction:column;gap:6px;padding-right:3px;text-align:left}",
      ".hd-wl-scroll::-webkit-scrollbar{width:3px}",
      ".hd-wl-scroll::-webkit-scrollbar-thumb{background:rgba(127,127,127,.45);border-radius:999px}",
      ".hd-wl-card{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 9px;border-radius:12px;background:rgba(127,127,127,.13);border:1px solid rgba(127,127,127,.22);min-height:42px;box-sizing:border-box;text-align:left;transition:opacity .15s ease,background .15s ease}",
      ".hd-wl-card.taken{opacity:.58;background:rgba(127,127,127,.07)}",
      ".hd-wl-card-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}",
      ".hd-wl-title{display:inline;width:auto;max-width:100%;padding:0;border:0;background:none;color:inherit;font:inherit;font-size:12px;font-weight:700;line-height:1.3;text-align:left;overflow-wrap:anywhere;cursor:pointer;text-decoration:underline;text-decoration-style:dotted;text-underline-offset:2px}",
      ".hd-wl-title.plain{cursor:default;text-decoration:none}",
      ".hd-wl-card-side{flex:0 0 auto;display:flex;align-items:center;gap:5px;flex-wrap:wrap;justify-content:flex-end}",
      ".hd-wl-badge{display:inline-flex;align-items:center;padding:3px 7px;border-radius:999px;background:rgba(127,127,127,.24);font-size:9px;font-weight:800;white-space:nowrap;line-height:1.2}",
      ".hd-wl-book{flex:0 0 auto;border:0;border-radius:9px;padding:7px 9px;font-size:11px;font-weight:800;background:var(--accent,#6366f1);color:#fff;cursor:pointer;white-space:nowrap;line-height:1.1}",
      ".hd-wl-unbook{border:0;background:none;color:inherit;font-size:10px;font-weight:700;text-decoration:underline;cursor:pointer;padding:2px 0;white-space:nowrap;opacity:.9}",
      ".hd-wl-custom-btn{width:100%;margin-top:8px;min-height:38px;padding:0 10px;border-radius:12px;border:1px dashed rgba(127,127,127,.45);background:rgba(127,127,127,.08);color:inherit;font-size:11px;font-weight:800;cursor:pointer}",
      ".hd-wl-empty{font-size:11px;opacity:.75;padding:4px 0}",
      ".hd-wl-modal{position:fixed;inset:0;z-index:10130;background:rgba(2,6,23,.82);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box}",
      ".hd-wl-modal-card{position:relative;width:100%;max-width:380px;max-height:88vh;overflow-y:auto;background:#111827;color:#F8FAFC;border-radius:20px;border:1px solid rgba(255,255,255,.12);padding:14px;box-sizing:border-box;font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;text-align:left}",
      ".hd-wl-modal-head{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:10px}",
      ".hd-wl-modal-title{font-size:14px;font-weight:800;line-height:1.3;overflow-wrap:anywhere;text-align:left}",
      ".hd-wl-x{flex:0 0 38px;width:38px;height:38px;border:0;border-radius:10px;background:transparent;color:#F8FAFC;font-size:22px;line-height:1;cursor:pointer;padding:0}",
      ".hd-wl-modal-photo{display:block;width:100%;max-height:52vh;object-fit:contain;border-radius:14px;background:#000;margin:0 auto 10px}",
      ".hd-wl-link-btn{display:flex;align-items:center;justify-content:center;width:100%;box-sizing:border-box;padding:11px 12px;border-radius:12px;background:#6366F1;color:#fff;font-size:12px;font-weight:800;text-decoration:none}",
      ".hd-wl-modal .hd-wl-input{background:#0b1220;color:#F8FAFC;border-color:rgba(255,255,255,.16);margin:0}",
      ".hd-wl-modal .hd-wl-photo-btn{color:#F8FAFC;border-color:rgba(255,255,255,.18);background:rgba(255,255,255,.08)}",
      ".hd-wl-modal .hd-wl-err{color:#fca5a5}",
      ".hd-wl-modal-actions{display:flex;gap:8px;justify-content:flex-end;margin-top:12px}",
      ".hd-wl-modal-btn{flex:1 1 auto;min-height:42px;padding:0 12px;border-radius:12px;border:1px solid rgba(255,255,255,.15);background:#1E293B;color:#F8FAFC;font-size:12px;font-weight:800;cursor:pointer}",
      ".hd-wl-modal-btn.primary{background:#6366F1;border-color:transparent;color:#fff}",
      "@media (max-width:360px){.hd-wl-scroll{max-height:220px}.hd-wl-card-side{gap:4px}.hd-wl-book{padding:6px 7px;font-size:10px}}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function personalGuests(){var g=window.HD&&HD.state&&typeof HD.state.get==="function"?HD.state.get("personalGuests",[]):window.personalGuests||[];return Array.isArray(g)?g:[];}
  function guestStoreKey(){var id=new URLSearchParams(window.location.search).get("id");return id?"hd_wish_"+id:(window._draftWishSessionId||(window._draftWishSessionId="hd_wish_draft_"+Date.now()));}
  function loadGuestState(){
    var raw=null;
    try{raw=JSON.parse(localStorage.getItem(guestStoreKey())||"null");}catch(e){}
    if(!raw||typeof raw!=="object")raw={};
    if(!raw.booked||typeof raw.booked!=="object"||Array.isArray(raw.booked))raw.booked={};
    var outCustom=[];
    if(Array.isArray(raw.custom)){
      raw.custom.forEach(function(c){
        if(!c)return;
        if(typeof c==="string")c={title:c};
        var m=readMarket(c.link||"");var ph=cleanPhoto(c.photo||"");
        outCustom.push({id:String(c.id||nowId("cg")),title:text(c.title||"",80),link:m.url||"",photo:ph,byId:String(c.byId||""),byName:text(c.byName||"Гость",60)||"Гость"});
      });
    }
    raw.custom=outCustom;
    Object.keys(raw.booked).forEach(function(k){
      var b=raw.booked[k];
      if(!b||typeof b!=="object"){delete raw.booked[k];return;}
      b.byId=String(b.byId||"");b.byName=text(b.byName||"Гость",60)||"Гость";
    });
    return raw;
  }
  function saveGuestState(st){
    try{localStorage.setItem(guestStoreKey(),JSON.stringify(st));}catch(e){}
    window.renderAllWishlistViews();
  }
  function urlGuestName(){var q=new URLSearchParams(window.location.search);return ((q.get("guest")||q.get("to")||"")+"").trim();}
  function isPersonalPreview(){if(urlGuestName())return true;var c=document.getElementById("chkPersonalName");return !!(c&&c.checked&&personalGuests()[window.activePreviewGuestIdx]);}
  function guestName(){
    var n=urlGuestName();if(n)return n;
    if(isPersonalPreview()){var g=personalGuests()[window.activePreviewGuestIdx];if(g)return g.name;}
    var inp=document.getElementById("publicGuestNameInp");if(inp&&inp.value.trim())return inp.value.trim();
    var s=String(window.hdGuestName||window._lastConfirmedName||"").trim();
    if(s&&!/^гость(\s*#\d+)?$/i.test(s))return s;
    var t=document.getElementById("txtGuestName");
    return t&&t.value.trim()&&new URLSearchParams(location.search).get("id")?t.value.trim():"";
  }
  function actorId(){
    var q=new URLSearchParams(window.location.search);if(q.get("g"))return q.get("g");
    if(isPersonalPreview()){var g=personalGuests()[window.activePreviewGuestIdx];return "pers_"+window.activePreviewGuestIdx+"_"+(g?g.name:"guest");}
    var n=guestName();return n?"pub_"+n.toLowerCase():(window._anonActorId||(window._anonActorId="guest_"+Math.random().toString(36).slice(2,8)));
  }
  function requireGuestName(){
    var n=guestName();if(n)return n;
    var e=document.getElementById("publicGuestNameInp");
    if(e){if(typeof window.triggerShake==="function")window.triggerShake(e);try{e.focus();}catch(x){}}
    if(typeof window.showToast==="function")window.showToast("Сначала впиши своё имя, чтобы забронировать подарок!");
    return "";
  }
  function closeModals(){
    var list=document.querySelectorAll(".hd-wl-modal");
    for(var i=0;i<list.length;i++){if(list[i].parentNode)list[i].parentNode.removeChild(list[i]);}
  }
  function showErr(el,msg){if(!el)return;if(msg){el.textContent=msg;el.style.display="block";}else{el.textContent="";el.style.display="none";}}
  function editorRowsHtml(){
    if(!window.organizerWishlist.length)return '<div class="hd-wl-org-empty">Пока нет подарков — добавьте первый.</div>';
    var h="";
    for(var i=0;i<window.organizerWishlist.length;i++){
      var it=window.organizerWishlist[i],m=readMarket(it.link||"");
      var meta=(m.url?'<span>ссылка</span>':"")+(it.photo?"<span>фото</span>":"");
      h+='<div class="hd-wl-org-item" data-hd-wl-id="'+esc(it.id)+'"><span class="hd-wl-org-num">'+(i+1)+'.</span><span class="hd-wl-org-title">'+esc(displayTitle(it,i))+'</span><span class="hd-wl-org-meta">'+meta+'</span><button type="button" class="hd-wl-rm" data-hd-wl-remove="'+esc(it.id)+'" aria-label="Удалить подарок">×</button></div>';
    }
    return h;
  }
  function editorHtml(){
    return '<div class="hd-wl-editor" data-hd-wl-editor="1">'+
      '<div class="hd-wl-org-list" data-hd-wl-list="1">'+editorRowsHtml()+'</div>'+
      '<div class="hd-wl-form">'+
        '<input type="text" class="hd-wl-input" data-hd-wl-title="1" maxlength="80" placeholder="Название подарка (необязательно)">'+
        '<input type="url" class="hd-wl-input" data-hd-wl-link="1" maxlength="500" inputmode="url" placeholder="Ссылка на проверенный маркетплейс">'+
        '<div class="hd-wl-photo-row">'+
          '<label class="hd-wl-photo-btn">Фото<input type="file" accept="image/*" data-hd-wl-photo="1"></label>'+
          '<img class="hd-wl-photo-preview" data-hd-wl-preview="1" alt="">'+
          '<span class="hd-wl-photo-name" data-hd-wl-photo-name="1">Фото не выбрано</span>'+
        '</div>'+
        '<button type="button" class="hd-wl-add" data-hd-wl-add="1">+ Добавить подарок</button>'+
      '</div>'+
      '<div class="hd-wl-hint">Ссылки принимаются только с проверенных маркетплейсов: '+esc(MARKET_HINT)+'.</div>'+
      '<div class="hd-wl-err" data-hd-wl-err="1"></div>'+
    '</div>';
  }
  function updateEditorLists(){
    var editors=document.querySelectorAll("[data-hd-wl-editor]");
    for(var i=0;i<editors.length;i++){
      var list=editors[i].querySelector("[data-hd-wl-list]");
      if(list)list.innerHTML=editorRowsHtml();
      var e=editors[i].querySelector("[data-hd-wl-err]");if(e)showErr(e,"");
      var sw=editors[i].querySelector("[data-hd-wl-allow-custom]");
      if(sw){sw.classList.toggle("on",allowCustom());sw.setAttribute("aria-checked",allowCustom()?"true":"false");}
    }
  }
  window.hdWishlistWizardHtml=function(){return editorHtml();};
  function mountOrganizerBox(box){
    if(!box)return;
    if(!box.querySelector("[data-hd-wl-editor]")){
      injectCss();
      box.innerHTML=editorHtml()+'<input type="hidden" id="txtWishlistItems">';
    }
    syncLegacyInput();
  }
  function guestCardsHtml(st){
    var org=window.organizerWishlist||[],custom=st.custom||[];
    var all=[];
    for(var i=0;i<org.length;i++){
      var it=org[i],m=readMarket(it.link||""),ph=cleanPhoto(it.photo||"");
      all.push({kind:"org",id:it.id,title:displayTitle(it,i),link:m.url||"",market:m.name||"",photo:ph,taken:!!st.booked[it.id],own:!!(st.booked[it.id]&&st.booked[it.id].byId===actorId())});
    }
    for(var j=0;j<custom.length;j++){
      var c=custom[j],cm=readMarket(c.link||"");
      var base=org.length+j;
      all.push({kind:"custom",id:c.id,title:text(c.title,80)||("Подарок #"+(base+1)),link:cm.url||"",market:cm.name||"",photo:cleanPhoto(c.photo||""),taken:true,own:c.byId===actorId()});
    }
    if(!all.length)return '<div class="hd-wl-empty">Организатор ещё не добавил подарки.</div>';
    var h="";
    for(var k=0;k<all.length;k++){
      var a=all[k];
      var clickable=!!(a.link||a.photo);
      var titleHtml=clickable?'<button type="button" class="hd-wl-title" data-hd-wl-open="'+a.kind+':'+esc(a.id)+'">'+esc(a.title)+'</button>':'<span class="hd-wl-title plain">'+esc(a.title)+'</span>';
      var side="";
      if(a.taken){
        side+='<span class="hd-wl-badge">Уже выбрали</span>';
        if(a.own)side+='<button type="button" class="hd-wl-unbook" data-hd-wl-'+(a.kind==="custom"?"remove-custom":"unbook")+'="'+esc(a.id)+'">'+(a.kind==="custom"?"Убрать":"Отменить")+'</button>';
      }else{
        side+='<button type="button" class="hd-wl-book" data-hd-wl-book="'+esc(a.id)+'">Забронировать</button>';
      }
      h+='<div class="hd-wl-card'+(a.taken?" taken":"")+'"><div class="hd-wl-card-main">'+titleHtml+'</div><div class="hd-wl-card-side">'+side+'</div></div>';
    }
    return h;
  }
  function renderGuestBox(view){
    if(!view)return;
    var st=loadGuestState();
    var oldScroll=view.querySelector("[data-hd-wl-scroll]");
    var top=oldScroll?oldScroll.scrollTop:0;
    var html='<div class="hd-wl-head">Вишлист подарков</div>'+
      '<div class="hd-wl-scroll" data-hd-wl-scroll="1">'+guestCardsHtml(st)+'</div>';
    if(allowCustom())html+='<button type="button" class="hd-wl-custom-btn" data-hd-wl-custom-open="1">+ Свой вариант</button>';
    view.innerHTML=html;
    var sc=view.querySelector("[data-hd-wl-scroll]");
    if(sc&&top)sc.scrollTop=top;
  }
  window.renderAllWishlistViews=function(){
    injectCss();ensureOrganizer();syncLegacyInput();
    var chk=document.getElementById("chkWishlist"),box=document.getElementById("boxWishlist"),view=document.getElementById("viewWishlistBox");
    var on=!!(chk&&chk.checked);
    if(box){
      box.style.display=on?"block":"none";
      if(on)mountOrganizerBox(box);
    }
    if(view){
      view.style.display=on?"block":"none";
      if(on)renderGuestBox(view);
    }
    var wiz=document.getElementById("wizWishlistEditor");
    if(wiz&&!wiz.querySelector("[data-hd-wl-editor]"))wiz.innerHTML=editorHtml();
    updateEditorLists();
  };
  window.hdWishlistSetAllowCustom=function(){window.wishlistAllowCustom=true;updateEditorLists();};
  window.hdWishlistExport=function(){
    ensureOrganizer();
    var out=[];
    for(var i=0;i<window.organizerWishlist.length;i++){
      var it=window.organizerWishlist[i];
      out.push({id:it.id,title:it.title||"",link:it.link||"",photo:it.photo||""});
    }
    return out;
  };
  window.hdWishlistApplyInvitation=function(a){
    if(!a)return;
    window.wishlistAllowCustom=true;
    if(Array.isArray(a.wishlist_items))window.organizerWishlist=normalizeWishlist(a.wishlist_items);
    else if(typeof a.wishlist_items==="string"){
      try{var parsed=JSON.parse(a.wishlist_items);if(Array.isArray(parsed))window.organizerWishlist=normalizeWishlist(parsed);}catch(e){}
    }
    if(a.wishlist_enabled===true){var c=document.getElementById("chkWishlist");if(c&&!c.checked){c.checked=true;try{c.dispatchEvent(new Event("change",{bubbles:true}));}catch(e){}}}
    ensureOrganizer();syncLegacyInput();
    window.renderAllWishlistViews();
  };
  window.releaseGuestWishlist=function(byId,byName){
    var st=loadGuestState(),changed=false;
    Object.keys(st.booked).forEach(function(k){var b=st.booked[k];if(b&&((byId&&b.byId===byId)||(byName&&b.byName===byName))){delete st.booked[k];changed=true;}});
    var before=st.custom.length;
    st.custom=st.custom.filter(function(c){return !((byId&&c.byId===byId)||(byName&&c.byName===byName));});
    if(st.custom.length!==before)changed=true;
    if(changed)saveGuestState(st);
  };
  window.bookWishlistItem=function(id){
    var name=requireGuestName();if(!name)return;
    ensureOrganizer();
    var found=null;for(var i=0;i<window.organizerWishlist.length;i++){if(window.organizerWishlist[i].id===id){found=window.organizerWishlist[i];break;}}
    if(!found)return;
    var st=loadGuestState();
    if(st.booked[id]){if(typeof window.showToast==="function")window.showToast("Этот подарок уже выбрали — посмотрите другой");window.renderAllWishlistViews();return;}
    st.booked[id]={byId:actorId(),byName:name};
    saveGuestState(st);
    if(typeof window.showToast==="function")window.showToast("Подарок забронирован за тобой");
  };
  window.unbookWishlistItem=function(id){
    var st=loadGuestState();delete st.booked[id];saveGuestState(st);
    if(typeof window.showToast==="function")window.showToast("Бронь снята — подарок снова доступен");
  };
  window.removeCustomGuestGift=function(id){
    var st=loadGuestState();st.custom=st.custom.filter(function(c){return c.id!==id;});saveGuestState(st);
  };
  window.removeOrganizerWish=function(index){
    ensureOrganizer();
    if(typeof index==="number")window.organizerWishlist.splice(index,1);
    else window.organizerWishlist=window.organizerWishlist.filter(function(x){return x.id!==index;});
    syncLegacyInput();window.renderAllWishlistViews();
  };
  window.addOrganizerWish=function(){
    var inp=document.getElementById("newWishTitleInp");
    if(!inp)return;
    var val=text(inp.value,80);inp.value="";
    if(!val)return;
    ensureOrganizer();window.organizerWishlist.push({id:nowId("w"),title:val,link:"",photo:""});
    syncLegacyInput();window.renderAllWishlistViews();
  };
  window.addCustomGuestGift=function(){
    if(!allowCustom())return;
    openCustomGiftModal();
  };

  function readPhotoFile(file,cb){
    if(!file){cb("","Файл не выбран");return;}
    if(!/^image\//i.test(file.type||"")){cb("","Можно загрузить только изображение");return;}
    var fr=new FileReader();
    fr.onload=function(){
      var img=new Image();
      img.onload=function(){
        try{
          var max=480,scale=Math.min(1,max/Math.max(img.width||1,img.height||1));
          var c=document.createElement("canvas");c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));
          var ctx=c.getContext("2d");ctx.drawImage(img,0,0,c.width,c.height);
          var data=(window.HDMediaOptimizer&&window.HDMediaOptimizer.isEnabled())?window.HDMediaOptimizer.canvasToDataUrl(c):c.toDataURL("image/jpeg",.78);
          if(data.length>600000){c.width=Math.max(1,Math.round(c.width*.75));c.height=Math.max(1,Math.round(c.height*.75));ctx=c.getContext("2d");ctx.drawImage(img,0,0,c.width,c.height);data=(window.HDMediaOptimizer&&window.HDMediaOptimizer.isEnabled())?window.HDMediaOptimizer.canvasToDataUrl(c):c.toDataURL("image/jpeg",.66);}
          if(data.length>700000){cb("","Фото слишком большое — выберите другое");return;}
          cb(data,"");
        }catch(e){cb("","Не удалось обработать фото");}
      };
      img.onerror=function(){cb("","Не удалось прочитать изображение");};
      img.src=fr.result;
    };
    fr.onerror=function(){cb("","Не удалось прочитать файл");};
    fr.readAsDataURL(file);
  }
  function setEditorPhoto(editor,data,name,error){
    if(!editor)return;
    var prev=editor.querySelector("[data-hd-wl-preview]"),lab=editor.querySelector("[data-hd-wl-photo-name]"),err=editor.querySelector("[data-hd-wl-err]");
    if(error){showErr(err,error);return;}
    editor.__hdWlPhoto=data||"";
    if(data){if(prev){prev.src=data;prev.style.display="block";}if(lab)lab.textContent=name||"Фото выбрано";showErr(err,"");}
    else{if(prev){prev.removeAttribute("src");prev.style.display="none";}if(lab)lab.textContent="Фото не выбрано";}
  }
  function addOrganizerFromEditor(editor){
    if(!editor)return;
    ensureOrganizer();
    var titleEl=editor.querySelector("[data-hd-wl-title]"),linkEl=editor.querySelector("[data-hd-wl-link]"),err=editor.querySelector("[data-hd-wl-err]");
    if(editor.__hdWlUploading){showErr(err,"Фото ещё загружается — подождите секунду");return;}
    var title=text(titleEl?titleEl.value:"",80),rawLink=linkEl?linkEl.value.trim():"";
    var m=readMarket(rawLink);
    if(rawLink&&m.bad){showErr(err,"Ссылка удалена: разрешены только проверенные маркетплейсы ("+MARKET_HINT+").");if(linkEl){linkEl.value="";try{linkEl.focus();}catch(e){}}return;}
    var photo=editor.__hdWlPhoto||"";
    if(!title&&!m.url&&!photo){showErr(err,"Добавьте название, ссылку или фото подарка.");return;}
    window.organizerWishlist.push({id:nowId("w"),title:title,link:m.url||"",photo:photo});
    if(titleEl)titleEl.value="";
    if(linkEl)linkEl.value="";
    setEditorPhoto(editor,"","");
    showErr(err,"");
    syncLegacyInput();window.renderAllWishlistViews();
    if(typeof window.showToast==="function")window.showToast("Подарок добавлен в вишлист");
  }

  function allCardsForDuplicateCheck(st){
    var out=[],org=window.organizerWishlist||[],custom=st.custom||[];
    for(var i=0;i<org.length;i++)out.push({title:displayTitle(org[i],i),link:readMarket(org[i].link||"").url||""});
    for(var j=0;j<custom.length;j++){var m=readMarket(custom[j].link||"");out.push({title:text(custom[j].title,80)||("Подарок #"+(org.length+j+1)),link:m.url||""});}
    return out;
  }
  function linkKey(u){return String(u||"").toLowerCase().replace(/\/+$/,"");}
  function openGiftDetail(kind,id){
    ensureOrganizer();var item=null,index=0,title="";
    if(kind==="org"){
      for(var i=0;i<window.organizerWishlist.length;i++){if(window.organizerWishlist[i].id===id){item=window.organizerWishlist[i];index=i;break;}}
      if(!item)return;title=displayTitle(item,index);
    }else{
      var st=loadGuestState();
      for(var j=0;j<st.custom.length;j++){if(st.custom[j].id===id){item=st.custom[j];index=(window.organizerWishlist.length+j);break;}}
      if(!item)return;title=text(item.title,80)||("Подарок #"+(index+1));
    }
    var m=readMarket(item.link||""),photo=cleanPhoto(item.photo||"");
    if(!m.url&&!photo)return;
    closeModals();
    var ov=document.createElement("div");ov.className="hd-wl-modal";ov.setAttribute("data-hd-wl-modal","detail");
    var card=document.createElement("div");card.className="hd-wl-modal-card";
    card.innerHTML='<div class="hd-wl-modal-head"><div class="hd-wl-modal-title">'+esc(title)+'</div><button type="button" class="hd-wl-x" data-hd-wl-modal-close="1" aria-label="Закрыть">×</button></div>'+
      (photo?'<img class="hd-wl-modal-photo" src="'+esc(photo)+'" alt="'+esc(title)+'">':"")+
      (m.url?'<a class="hd-wl-link-btn" href="'+esc(m.url)+'" target="_blank" rel="noopener noreferrer">Открыть на '+esc(m.name)+'</a>':"");
    ov.appendChild(card);document.body.appendChild(ov);
  }
  function openCustomGiftModal(){
    if(!allowCustom())return;
    if(!requireGuestName())return;
    ensureOrganizer();closeModals();
    var ov=document.createElement("div");ov.className="hd-wl-modal";ov.setAttribute("data-hd-wl-modal","custom");
    var card=document.createElement("div");card.className="hd-wl-modal-card";
    card.innerHTML='<div class="hd-wl-modal-head"><div class="hd-wl-modal-title">Свой вариант подарка</div><button type="button" class="hd-wl-x" data-hd-wl-modal-close="1" aria-label="Закрыть">×</button></div>'+
      '<div class="hd-wl-form">'+
        '<input type="text" class="hd-wl-input" data-hd-wl-custom-title="1" maxlength="80" placeholder="Название подарка">'+
        '<input type="url" class="hd-wl-input" data-hd-wl-custom-link="1" maxlength="500" inputmode="url" placeholder="Ссылка на проверенный маркетплейс">'+
        '<div class="hd-wl-photo-row"><label class="hd-wl-photo-btn">Фото<input type="file" accept="image/*" data-hd-wl-custom-photo="1"></label><img class="hd-wl-photo-preview" data-hd-wl-custom-preview="1" alt=""><span class="hd-wl-photo-name" data-hd-wl-custom-photo-name="1">Фото не выбрано</span></div>'+
        '<div class="hd-wl-err" data-hd-wl-custom-err="1"></div>'+
        '<div class="hd-wl-hint">Только проверенные маркетплейсы: '+esc(MARKET_HINT)+'.</div>'+
        '<div class="hd-wl-modal-actions"><button type="button" class="hd-wl-modal-btn" data-hd-wl-modal-close="1">Отмена</button><button type="button" class="hd-wl-modal-btn primary" data-hd-wl-custom-submit="1">Добавить</button></div>'+
      '</div>';
    ov.appendChild(card);document.body.appendChild(ov);
  }
  function setCustomPhoto(ov,data,name,error){
    var prev=ov.querySelector("[data-hd-wl-custom-preview]"),lab=ov.querySelector("[data-hd-wl-custom-photo-name]"),err=ov.querySelector("[data-hd-wl-custom-err]");
    if(error){showErr(err,error);return;}
    ov.__hdWlPhoto=data||"";
    if(data){if(prev){prev.src=data;prev.style.display="block";}if(lab)lab.textContent=name||"Фото выбрано";showErr(err,"");}
    else{if(prev){prev.removeAttribute("src");prev.style.display="none";}if(lab)lab.textContent="Фото не выбрано";}
  }
  function submitCustomGift(ov){
    if(!ov)return;
    var name=requireGuestName();if(!name)return;
    var titleEl=ov.querySelector("[data-hd-wl-custom-title]"),linkEl=ov.querySelector("[data-hd-wl-custom-link]"),err=ov.querySelector("[data-hd-wl-custom-err]");
    var title=text(titleEl?titleEl.value:"",80),rawLink=linkEl?linkEl.value.trim():"";
    var m=readMarket(rawLink);
    if(rawLink&&m.bad){showErr(err,"Ссылка удалена: разрешены только проверенные маркетплейсы ("+MARKET_HINT+").");if(linkEl){linkEl.value="";try{linkEl.focus();}catch(e){}}return;}
    var photo=ov.__hdWlPhoto||"";
    if(!title&&!m.url&&!photo){showErr(err,"Добавьте название, ссылку или фото подарка.");return;}
    var st=loadGuestState();
    var fallbackTitle=title||("Подарок #"+(window.organizerWishlist.length+st.custom.length+1));
    var key=normKey(fallbackTitle),lk=linkKey(m.url);
    var cards=allCardsForDuplicateCheck(st);
    for(var i=0;i<cards.length;i++){
      if((key&&normKey(cards[i].title)===key)||(lk&&linkKey(cards[i].link)===lk)){
        showErr(err,"Такой подарок уже есть в списке — выберите его из вишлиста.");return;
      }
    }
    st.custom.push({id:nowId("cg"),title:fallbackTitle,link:m.url||"",photo:photo,byId:actorId(),byName:name});
    try{localStorage.setItem(guestStoreKey(),JSON.stringify(st));}catch(e){}
    closeModals();window.renderAllWishlistViews();
    if(typeof window.showToast==="function")window.showToast("Подарок добавлен в вишлист");
  }

  document.addEventListener("click",function(ev){
    var t=ev.target;
    if(!t||!t.closest)return;
    var modalClose=t.closest("[data-hd-wl-modal-close]");
    if(modalClose){closeModals();return;}
    if(t.classList&&t.classList.contains("hd-wl-modal")&&t.getAttribute("data-hd-wl-modal")){closeModals();return;}
    var rm=t.closest("[data-hd-wl-remove]");
    if(rm){ev.preventDefault();window.removeOrganizerWish(rm.getAttribute("data-hd-wl-remove"));return;}
    var add=t.closest("[data-hd-wl-add]");
    if(add){ev.preventDefault();addOrganizerFromEditor(add.closest("[data-hd-wl-editor]"));return;}
    var tog=t.closest("[data-hd-wl-allow-custom]");
    if(tog){ev.preventDefault();window.hdWishlistSetAllowCustom(!allowCustom());return;}
    var open=t.closest("[data-hd-wl-open]");
    if(open){ev.preventDefault();var parts=open.getAttribute("data-hd-wl-open").split(":");openGiftDetail(parts[0],parts.slice(1).join(":"));return;}
    var book=t.closest("[data-hd-wl-book]");
    if(book){ev.preventDefault();window.bookWishlistItem(book.getAttribute("data-hd-wl-book"));return;}
    var un=t.closest("[data-hd-wl-unbook]");
    if(un){ev.preventDefault();window.unbookWishlistItem(un.getAttribute("data-hd-wl-unbook"));return;}
    var rmc=t.closest("[data-hd-wl-remove-custom]");
    if(rmc){ev.preventDefault();window.removeCustomGuestGift(rmc.getAttribute("data-hd-wl-remove-custom"));return;}
    var cbtn=t.closest("[data-hd-wl-custom-open]");
    if(cbtn){ev.preventDefault();openCustomGiftModal();return;}
    var sub=t.closest("[data-hd-wl-custom-submit]");
    if(sub){ev.preventDefault();submitCustomGift(sub.closest(".hd-wl-modal"));return;}
  },true);
  document.addEventListener("change",function(ev){
    var t=ev.target;if(!t)return;
    if(t.id==="chkWishlist"){window.renderAllWishlistViews();return;}
    if(t.matches&&t.matches("[data-hd-wl-photo]")){
      var ed=t.closest("[data-hd-wl-editor]"),f=t.files&&t.files[0];
      readPhotoFile(f,function(data,err){if(err){setEditorPhoto(ed,"",f&&f.name,err);return;}if(ed)ed.__hdWlUploading=1;setEditorPhoto(ed,"",f&&f.name,"");window.hdUploadDataUrl(data,"wishlist","gift").then(function(url){if(ed)ed.__hdWlUploading=0;if(!url){setEditorPhoto(ed,"",f&&f.name,"Не удалось загрузить фото в облако");return;}setEditorPhoto(ed,url,f&&f.name,"");},function(){if(ed)ed.__hdWlUploading=0;setEditorPhoto(ed,"",f&&f.name,"Не удалось загрузить фото в облако");});});
      return;
    }
    if(t.matches&&t.matches("[data-hd-wl-custom-photo]")){
      var ov=t.closest(".hd-wl-modal"),f2=t.files&&t.files[0];
      readPhotoFile(f2,function(data,err){setCustomPhoto(ov,data,f2&&f2.name,err);});
      return;
    }
  });
  document.addEventListener("keydown",function(ev){
    if((ev.key==="Escape"||ev.keyCode===27)&&document.querySelector(".hd-wl-modal")){ev.preventDefault();ev.stopPropagation();closeModals();return;}
    if((ev.key==="Enter"||ev.keyCode===13)&&ev.target&&ev.target.matches&&ev.target.matches("[data-hd-wl-title],[data-hd-wl-link],[data-hd-wl-custom-title],[data-hd-wl-custom-link]")){
      var editor=ev.target.closest("[data-hd-wl-editor]");
      if(editor){ev.preventDefault();addOrganizerFromEditor(editor);return;}
      var modal=ev.target.closest(".hd-wl-modal");
      if(modal){ev.preventDefault();submitCustomGift(modal);}
    }
  },true);
  window.addEventListener("storage",function(ev){if(ev&&ev.key===guestStoreKey())window.renderAllWishlistViews();});
  window.addEventListener("hd-cloud-synced",function(){window.renderAllWishlistViews();});
  window.previewPersonalGuest=function(){window.renderAllWishlistViews();};
  ensureOrganizer();injectCss();
  if(window.HD&&typeof HD.registerModule==="function"){
    try{HD.provide("previewPersonalGuest",window.previewPersonalGuest,"wishlist");}catch(e){}
    try{HD.registerModule("wishlist",{init:function(){window.renderAllWishlistViews();},dispose:function(){closeModals();}});}catch(e){}
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",window.renderAllWishlistViews);else setTimeout(window.renderAllWishlistViews,0);
})();
}
