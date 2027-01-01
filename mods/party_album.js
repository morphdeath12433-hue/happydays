window.HD_ACTIVE_MODS=window.HD_ACTIVE_MODS||{};
if(window.HD_ACTIVE_MODS.party_album!==false){
window.HD_ACTIVE_MODS.party_album=!0;window.hdAlbumCurUid=function(){try{var s=window.HD_CLOUD&&typeof window.HD_CLOUD.getSession==="function"?window.HD_CLOUD.getSession():null;if(!s){try{s=JSON.parse(localStorage.getItem("hd_session_v1")||"null")}catch(e){s=null}}return s&&s.user&&s.user.id?String(s.user.id):"";}catch(e){return"";}};window.hdAlbumCurGuestCode=function(){try{var g=String(window.hdGuestCode||"").trim();if(g)return g;try{var q=new URLSearchParams(location.search);return String(q.get("g")||"").trim();}catch(e){}}catch(e){}return"";};(function(){ function norm(v){return String(v==null?"":v).trim().toLowerCase();} function generic(v){var n=norm(v);return !n||/^гость(\s*#\d+)?$/.test(n);} function read(){var arr=[];try{arr=JSON.parse(localStorage.getItem("hd_blocked_authors_v1")||"[]")||[];}catch(e){arr=[];}if(!Array.isArray(arr))arr=[];var out=[];for(var i=0;i<arr.length;i++){var x=arr[i];if(!x)continue;if(typeof x==="string"){if(!generic(x))out.push({author:String(x),userId:"",guestCode:""});}else if(typeof x==="object"){var e={author:String(x.author||x.name||""),userId:String(x.userId||x.authorUserId||x.author_user_id||""),guestCode:String(x.guestCode||x.authorGuestCode||x.author_guest_code||"")};if(e.author||e.userId||e.guestCode)out.push(e);}}return out;} function save(list){try{localStorage.setItem("hd_blocked_authors_v1",JSON.stringify(list));}catch(e){}try{window.hdBlockedAuthors=list.map(function(x){return x.author;}).filter(Boolean);}catch(e){}} try{window.hdBlockedAuthors=read().map(function(x){return x.author;}).filter(Boolean);}catch(e){window.hdBlockedAuthors=[];} window.hdIsAuthorBlocked=function(item){if(!item)return false;var list=read();if(!list.length)return false;var au=String(item.authorUserId||item.author_user_id||""),ag=String(item.authorGuestCode||item.author_guest_code||""),an=norm(item.author);for(var i=0;i<list.length;i++){var e=list[i];if(e.userId&&au&&e.userId===au)return true;if(e.guestCode&&ag&&e.guestCode===ag)return true;if(e.author&&an&&!generic(an)&&norm(e.author)===an){if(e.userId&&au&&e.userId!==au)continue;if(e.guestCode&&ag&&e.guestCode!==ag)continue;if((e.userId&&!au)||(e.guestCode&&!ag))return true;if(!e.userId&&!e.guestCode)return true;return true;}}return false;}; window.hdBlockAuthorIdentity=function(item){if(!item)return;var list=read();var au=String(item.authorUserId||item.author_user_id||""),ag=String(item.authorGuestCode||item.author_guest_code||""),an=String(item.author||"Гость").trim()||"Гость";var exists=list.some(function(e){return (au&&e.userId===au)||(ag&&e.guestCode===ag)||(!au&&!ag&&!e.userId&&!e.guestCode&&norm(e.author)===norm(an));});if(!exists){list.push({author:an,userId:au,guestCode:ag});}save(list);}; window.hdSameAuthor=function(a,b){if(!a||!b)return false;var au=String(a.authorUserId||a.author_user_id||""),bu=String(b.authorUserId||b.author_user_id||"");var ag=String(a.authorGuestCode||a.author_guest_code||""),bg=String(b.authorGuestCode||b.author_guest_code||"");if(au&&bu&&au===bu)return true;if(ag&&bg&&ag===bg)return true;var an=norm(a.author),bn=norm(b.author);if(an&&bn&&an===bn&&!generic(an)){if(au&&bu&&au!==bu)return false;if(ag&&bg&&ag!==bg)return false;return true;}return false;}; window.hdAlbumMarkDeleted=function(id){try{if(!id)return;window.__hdAlbumDeletedIds=window.__hdAlbumDeletedIds||{};window.__hdAlbumDeletedIds[String(id)]=1;}catch(e){}}; window.hdIsAlbumItemHidden=function(item){try{if(!item)return true;if(window.__hdAlbumDeletedIds&&window.__hdAlbumDeletedIds[String(item.id||"")])return true;if(typeof window.hdIsAuthorBlocked==="function"&&window.hdIsAuthorBlocked(item))return true;}catch(e){}return false;};})();
window.HD_MEDIA_LIMITS={image:26214400,video:157286400},window.hdMediaSizeError=function(e,t){var n="video"===String(t||"").toLowerCase(),o=n?window.HD_MEDIA_LIMITS.video:window.HD_MEDIA_LIMITS.image;return Number(e)>o?"Файл слишком большой: максимум "+(n?"150 МБ":"25 МБ")+" для "+(n?"видео":"фото"):""},window.HDWM=window.HDWM||function(){function e(e,t,n){try{var o=Math.min(t,n),a=Math.max(11,Math.round(.042*o)),i=Math.max(8,Math.round(.032*o)),r="HappyDays";e.save(),e.font="800 "+a+"px Inter, -apple-system, Segoe UI, Arial, sans-serif",e.textAlign="left",e.textBaseline="alphabetic";var d=i,c=n-i,tw=e.measureText?e.measureText(r).width:.55*a*r.length,px=Math.max(6,Math.round(a*.45)),py=Math.max(4,Math.round(a*.24)),rx=Math.max(2,d-px),ry=Math.max(2,c-a-py),rw=Math.min(t-rx,Math.round(tw+px*2)),rh=Math.min(n-ry,Math.round(a+py*2)),rad=Math.max(4,Math.round(rh/2));if(e.beginPath&&e.roundRect){e.fillStyle="rgba(0,0,0,0.45)",e.beginPath(),e.roundRect(rx,ry,rw,rh,rad),e.fill()}else{e.fillStyle="rgba(0,0,0,0.45)",e.fillRect(rx,ry,rw,rh)}e.shadowColor="rgba(0,0,0,0.85)",e.shadowBlur=Math.max(3,Math.round(a*.18)),e.shadowOffsetY=1,e.globalAlpha=.96,e.fillStyle="#ffffff",e.fillText(r,d,c),e.restore()}catch(e){}}function t(){for(var e=["video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm","video/mp4"],t=0;t<e.length;t++)try{if(window.MediaRecorder&&"function"==typeof MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(e[t]))return e[t]}catch(e){}return""}function n(t,n){try{var o=t.naturalWidth||t.width,a=t.naturalHeight||t.height;if(!o||!a)return void n(null);var _mo=window.HDMediaOptimizer&&window.HDMediaOptimizer.isEnabled()?window.HDMediaOptimizer:null,_sz=_mo?_mo.fitImageSize(o,a):null,i=_sz?_sz.scale:Math.min(1,2048/Math.max(o,a)),r=document.createElement("canvas");r.width=_sz?_sz.width:Math.max(1,Math.round(o*i)),r.height=_sz?_sz.height:Math.max(1,Math.round(a*i));var d=r.getContext("2d");d.drawImage(t,0,0,r.width,r.height),e(d,r.width,r.height),n(_mo?_mo.canvasToDataUrl(r):r.toDataURL("image/jpeg",.9))}catch(e){n(null)}}function o(e){try{for(var t=String(e||"").split(","),n=(t[0].match(/:(.*?);/)||[])[1]||"application/octet-stream",o=atob(t[1]||""),a=new Uint8Array(o.length),i=0;i<o.length;i++)a[i]=o.charCodeAt(i);return new Blob([a],{type:n})}catch(e){return null}}return{draw:e,pickMime:t,imageToDataUrl:n,imageBlobToDataUrl:function(e,t){var o=URL.createObjectURL(e),a=new Image;a.onload=function(){n(a,function(e){try{URL.revokeObjectURL(o)}catch(e){}t(e)})},a.onerror=function(){try{URL.revokeObjectURL(o)}catch(e){}t(null)},a.src=o},dataUrlImage:function(e,t){var o=new Image;o.onload=function(){n(o,t)},o.onerror=function(){t(e||null)},o.src=e},videoBlob:function(n,o){var a=!1,i=null,r=null,d=null,c=null,l=!1;function s(e,t){a||(a=!0,function(){try{c&&c.disconnect()}catch(e){}try{d&&d.close()}catch(e){}try{if(r){r.pause(),r.removeAttribute("src");try{r.load()}catch(e){}r.parentNode&&r.parentNode.removeChild(r)}}catch(e){}try{i&&URL.revokeObjectURL(i)}catch(e){}}(),o(e,t))}try{var u=document.createElement("canvas");if(!window.MediaRecorder||"function"!=typeof u.captureStream)return void s(n,!1)}catch(e){return void s(n,!1)}try{i=URL.createObjectURL(n),(r=document.createElement("video")).playsInline=!0,r.preload="auto",r.muted=!1,r.volume=0,r.style.cssText="position:fixed;left:-9999px;top:0;width:2px;height:2px;opacity:0.01;pointer-events:none;",r.src=i,document.body.appendChild(r)}catch(e){return void s(n,!1)}function p(){if(!l&&!a){l=!0;try{var o=r.videoWidth||640,i=r.videoHeight||360,_vs=(window.HDMediaOptimizer&&window.HDMediaOptimizer.isEnabled())?window.HDMediaOptimizer.fitVideoSize(o,i):null,u=_vs?_vs.scale:Math.min(1,1280/Math.max(o,i)),p=_vs?_vs.width:Math.max(2,Math.round(o*u)),m=_vs?_vs.height:Math.max(2,Math.round(i*u)),f=document.createElement("canvas");f.width=p,f.height=m;var h=f.getContext("2d"),w=f.captureStream(30);try{var v=window.AudioContext||window.webkitAudioContext;if(v){d=new v,c=d.createMediaElementSource(r);var y=d.createMediaStreamDestination();c.connect(y),y.stream.getAudioTracks().forEach(function(e){try{w.addTrack(e)}catch(e){}}),"suspended"===d.state&&d.resume(),r.volume=1,r.muted=!1}}catch(e){try{r.volume=0,r.muted=!0}catch(e){}}var b=t(),g=null;try{g=new MediaRecorder(w,(window.HDMediaOptimizer&&window.HDMediaOptimizer.isEnabled())?window.HDMediaOptimizer.recorderOptions(b):(b?{mimeType:b}:void 0))}catch(e){try{g=new MediaRecorder(w,b?{mimeType:b}:void 0)}catch(e){try{g=new MediaRecorder(w),b=""}catch(e){g=null}}}if(!g)return void s(n,!1);var x=[];g.ondataavailable=function(e){e.data&&e.data.size>0&&x.push(e.data)},g.onstop=function(){try{w.getTracks().forEach(function(e){try{e.stop()}catch(e){}})}catch(e){}if(x.length){var e=(b||"video/webm").split(";")[0],t=new Blob(x,{type:e});s(t,t.size>0)}else s(n,!1)},r.onended=function(){try{g&&"inactive"!==g.state&&g.stop()}catch(e){}},g.start(250);var C=r.play();C&&C.catch&&C.catch(function(){try{r.muted=!0;var e=r.play();e&&e.catch&&e.catch(function(){try{g.stop()}catch(e){}})}catch(e){try{g.stop()}catch(e){}}}),function t(){if(!a&&!r.ended){try{h.drawImage(r,0,0,p,m),e(h,p,m)}catch(e){}requestAnimationFrame(t)}}();var T=isFinite(r.duration)&&r.duration>0?r.duration:120;setTimeout(function(){try{a||"inactive"===g.state||g.stop()}catch(e){}},Math.min(6e5,1e3*T+8e3))}catch(e){s(n,!1)}}}r.onerror=function(){s(n,!1)},r.onloadedmetadata=function(){r.readyState>=2?p():r.oncanplay=function(){p()}},setTimeout(function(){l||a||s(n,!1)},9e3)},dataUrlToBlob:o,videoThumb:function(e,t){var n=!1,a=null,i=null;function r(e){n||(n=!0,function(){try{if(i){i.pause(),i.removeAttribute("src");try{i.load()}catch(e){}i.parentNode&&i.parentNode.removeChild(i)}}catch(e){}try{a&&URL.revokeObjectURL(a)}catch(e){}}(),t(e||null))}try{var d=null;if("string"==typeof e){if(!(d=o(e)))return void r(null)}else d=e;a=URL.createObjectURL(d),(i=document.createElement("video")).preload="auto",i.muted=!0,i.playsInline=!0,i.style.cssText="position:fixed;left:-9999px;top:0;width:2px;height:2px;opacity:0.01;pointer-events:none;",i.src=a,document.body.appendChild(i);var c=!1;function l(){if(!c&&!n&&i.videoWidth&&i.videoHeight)try{var e=i.videoWidth,t=i.videoHeight,o=Math.min(1,480/Math.max(e,1)),a=Math.max(2,Math.round(e*o)),d=Math.max(2,Math.round(t*o)),l=document.createElement("canvas");l.width=a,l.height=d,l.getContext("2d").drawImage(i,0,0,a,d),c=!0,r(l.toDataURL("image/jpeg",.82))}catch(e){r(null)}}i.onloadeddata=function(){try{var e=isFinite(i.duration)&&i.duration>0?i.duration:1,t=Math.min(.12,.05*e);t>.01&&(i.currentTime=t),setTimeout(function(){!c&&!n&&i.readyState>=2&&l()},400)}catch(e){l()}},i.onseeked=function(){i.readyState>=2&&l()},i.onerror=function(){r(null)},setTimeout(function(){n||(i.readyState>=2&&l(),n||r(null))},6e3)}catch(s){r(null)}}}}(),function(){var e="media_items",t=null,n="",o=-1;if(!document.getElementById("hdAlbCleanCss")){var a=document.createElement("style");a.id="hdAlbCleanCss",a.textContent="#hdGuestAlbumBox{display:block!important;flex:0 0 auto!important;height:auto!important;min-height:0!important;padding:10px 12px!important;}#hdAlbumGrid:empty{display:none!important;}#hdAlbumGrid{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;grid-auto-rows:86px!important;gap:6px!important;max-height:178px!important;margin-top:8px!important;overflow-y:auto!important;overflow-x:hidden!important;scrollbar-width:none!important;}#hdAlbumGrid::-webkit-scrollbar{display:none!important;width:0!important;}#hdAlbumGrid>div{position:relative;height:86px!important;border-radius:10px;overflow:hidden;background:#0f172a;cursor:pointer;border:1px solid rgba(255,255,255,0.18);}",document.head.appendChild(a)}function i(n){if(t)n(t);else if(window.indexedDB)try{var o=indexedDB.open("HD_PartyMediaDB",1);o.onupgradeneeded=function(t){var n=t.target.result;n.objectStoreNames.contains(e)||n.createObjectStore(e,{keyPath:"id"})},o.onsuccess=function(e){t=e.target.result,n(t)},o.onerror=function(e){"function"==typeof showToast&&showToast("Не удалось открыть локальный альбом");try{document.dispatchEvent(new CustomEvent("hd-storage-full",{detail:{key:"indexeddb"}}))}catch(e){}},o.onblocked=function(){"function"==typeof showToast&&showToast("Альбом занят другим окном")}}catch(e){"function"==typeof showToast&&showToast("Хранилище недоступно")}}var r={key:"",rows:[],at:0};function d(){var e="function"==typeof window.hdGetActiveEvent?window.hdGetActiveEvent():null;return e&&e.slug?e.slug:new URLSearchParams(location.search).get("id")||""}function c(){var e="function"==typeof window.hdGetActiveEvent?window.hdGetActiveEvent():null;return e&&e.id?e.id:""}function l(e){return/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(e||""))}function s(){var e=c();if(e)return e;var t=d();return t||(window._draftAlbId||(window._draftAlbId="draft_"+Date.now()),window._draftAlbId)}window.purgeExpiredPartyMedia=function(){i(function(t){var n=t.transaction(e,"readwrite"),o=Date.now();n.objectStore(e).openCursor().onsuccess=function(e){var t=e.target.result;t&&(t.value.expireTs<=o&&t.delete(),t.continue())}})},window.hdRetentionBaseDays=3,window.hdRetentionDaysForEvent=function(e,t){var n=Math.max(0,Number(e)||0);return(null!=t&&Number(t)>0?Number(t):Number(window.hdRetentionBaseDays)||3)+n},window.hdExtendLocalAlbumDays=function(t){if(t){var n=864e5*Number(t);window.hdPremiumDaysAdded=(Number(window.hdPremiumDaysAdded)||0)+Number(t),window.hdInviteRetentionLocked||(window.hdRetentionDays=3+window.hdPremiumDaysAdded),i(function(o){o.transaction(e,"readwrite").objectStore(e).openCursor().onsuccess=function(e){var o=e.target.result;if(o){var a=o.value;if(a){if(!a.baseTs){var i=Number(a.expireTs||Date.now())-2592e5;i>Date.now()-15768e7&&i<Date.now()+15768e7&&(a.baseTs=i,a.addDays=Number(a.addDays)||0)}a.baseTs?(a.addDays=(Number(a.addDays)||0)+Number(t),a.expireTs=(Number(a.baseTs)||Date.now())+864e5*(3+a.addDays)):a.expireTs>Date.now()&&(a.expireTs+=n),o.update(a)}o.continue()}}})}};var u="outbox",p=!1,m=null,f=1500;function h(e){try{var t=indexedDB.open("HD_PartyMediaQueueDB",1);t.onupgradeneeded=function(e){var t=e.target.result;t.objectStoreNames.contains(u)||t.createObjectStore(u,{keyPath:"id"})},t.onsuccess=function(t){e(t.target.result)},t.onerror=function(){e(null)}}catch(t){e(null)}}function w(e,t){h(function(n){if(n)try{var o=n.transaction(u,"readwrite");o.objectStore(u).put(e),o.oncomplete=function(){t&&t(!0)},o.onerror=function(){t&&t(!1)}}catch(e){t&&t(!1)}else t&&t(!1)})}function v(e){h(function(t){if(t)try{t.transaction(u,"readwrite").objectStore(u).delete(e)}catch(e){}})}function stUI(id,status){try{var list=window.__hdAlbumList||[];for(var i=0;i<list.length;i++){if(list[i]&&list[i].id===id){list[i].syncStatus=status;break;}}var cells=document.querySelectorAll("#hdAlbumGrid [data-hd-media-id]");for(var j=0;j<cells.length;j++){if(cells[j].getAttribute("data-hd-media-id")===id){var bd=cells[j].querySelector("[data-hd-sync-badge]");if(bd){var isC=status==="cloud";bd.textContent=isC?"✓":(status==="error"?"!":"↑");bd.title=isC?"В облаке":(status==="error"?"Не загружено в облако — повторим автоматически":"Загружается в облако");bd.setAttribute("aria-label",bd.title);bd.style.background=isC?"rgba(16,185,129,.92)":(status==="error"?"rgba(239,68,68,.95)":"rgba(0,0,0,.78)");}}}}catch(_e){}}function st(id,status){i(function(db){if(!db)return;try{var tx=db.transaction(e,"readwrite"),os=tx.objectStore(e),rq=os.get(id);rq.onsuccess=function(){var v=rq.result;if(v){v.syncStatus=status;try{os.put(v)}catch(_e){}stUI(id,status);}};}catch(_e){}})}function rc(localRows,cloudRows,evId,cb){var done=false;function finish(pending){if(done)return;done=true;i(function(mdb){if(!mdb)return;try{var tx=mdb.transaction(e,"readwrite"),os=tx.objectStore(e),cq=os.openCursor();cq.onsuccess=function(ev){var c=ev.target.result;if(!c)return;if(!pending[c.value.id]){try{c.delete()}catch(_e){}}c.continue();};}catch(_e){}});cb(T((localRows||[]).filter(function(x){return !!pending[x.id]}),cloudRows,evId));}h(function(db){if(!db)return finish({});try{var tx=db.transaction(u,"readonly"),rq=tx.objectStore(u).getAll();rq.onsuccess=function(){var map={};(rq.result||[]).forEach(function(x){map[x.id]=1});finish(map)};rq.onerror=function(){finish({})};}catch(_e){finish({})}});}var __hdRt={ws:null,hb:null,tm:null,key:""};function rtStop(){__hdRt.key="";if(__hdRt.tm){clearTimeout(__hdRt.tm);__hdRt.tm=null;}if(__hdRt.hb){clearInterval(__hdRt.hb);__hdRt.hb=null;}if(__hdRt.ws){try{__hdRt.ws.onclose=null;__hdRt.ws.onerror=null;__hdRt.ws.close();}catch(_e){}__hdRt.ws=null;}}function rtStart(){var t=window.HD_CLOUD,inv=c(),slug=d();if(!t||!t.url||!t.key||!slug||!l(inv)||typeof WebSocket==="undefined")return;var key=inv+"|"+slug;if(__hdRt.key===key&&__hdRt.ws&&(__hdRt.ws.readyState===0||__hdRt.ws.readyState===1))return;rtStop();__hdRt.key=key;var wsUrl=String(t.url).replace(/^http/i,"ws")+"/realtime/v1/websocket?apikey="+encodeURIComponent(t.key)+"&vsn=1.0.0";var ws;try{ws=new WebSocket(wsUrl);}catch(_e){__hdRt.key="";return;}__hdRt.ws=ws;ws.onopen=function(){try{ws.send(JSON.stringify({topic:"realtime:public:event_album_media:invitation_id=eq."+inv,event:"phx_join",payload:{config:{broadcast:{self:false},presence:{key:""},postgres_changes:[{event:"*",schema:"public",table:"event_album_media",filter:"invitation_id=eq."+inv}]},access_token:t.key},ref:"1"}));}catch(_e){}if(__hdRt.hb)clearInterval(__hdRt.hb);__hdRt.hb=setInterval(function(){try{ws.send(JSON.stringify({topic:"phoenix",event:"heartbeat",payload:{},ref:String(Date.now())}));}catch(_e){}},25000);};ws.onmessage=function(ev){try{var m=JSON.parse(ev.data||"{}"),data=m&&m.payload&&m.payload.data;if(data&&data.eventType){var oldRow=data.old||data.old_record||{};if(data.eventType==="DELETE"&&oldRow.id&&window.__hdAlbumViewer&&window.__hdAlbumViewer.isOpen&&window.__hdAlbumViewer.isOpen()&&window.__hdAlbumViewer.currentId&&window.__hdAlbumViewer.currentId()===oldRow.id){try{window.__hdAlbumViewer.close&&window.__hdAlbumViewer.close();}catch(_e){}}window.__hdAlbumForceCloud=true;if(typeof window.renderPartyAlbum==="function")window.renderPartyAlbum(false);}}catch(_e){}};ws.onclose=function(){if(__hdRt.hb){clearInterval(__hdRt.hb);__hdRt.hb=null;}if(__hdRt.key===key&&!__hdRt.tm){__hdRt.tm=setTimeout(function(){__hdRt.tm=null;rtStart();},5000);}};ws.onerror=function(){try{ws.close();}catch(_e){}};}window.hdAlbumRealtimeStart=rtStart;window.hdAlbumRealtimeStop=rtStop;window.addEventListener("pagehide",rtStop);function y(e){m||p||(m=setTimeout(function(){m=null,b()},Math.max(300,e||f)))}function b(){if(!p&&!document.hidden&&!1!==navigator.onLine){var e,t=window.HD_CLOUD;if(t&&t.url&&"function"==typeof t.headers)p=!0,e=function(e){if(!e||!e.length)return p=!1,void(f=1500);e.sort(function(e,t){return(e.attempts||0)-(t.attempts||0)||(e.createdAt||0)-(t.createdAt||0)});var n=e[0],o=Date.now();if(n.nextAt&&n.nextAt>o)return p=!1,void y(n.nextAt-o);var fail=function(){if(!n.lastError&&"function"==typeof showToast)try{showToast("Фото не загрузилось в облако — повторим автоматически")}catch(_e){}n.attempts=(n.attempts||0)+1,n.nextAt=Date.now()+Math.min(6e4,f*Math.pow(2,Math.min(4,n.attempts-1))),n.lastError="retry",w(n),st(n.id,"error"),f=Math.min(6e4,2*f),p=!1,y(n.nextAt-Date.now())};st(n.id,"uploading");var row=n.row||{},ctx={albumSlug:row.event_slug,albumInvitationId:row.invitation_id},up=Promise.resolve();if("string"==typeof row.data_url&&0===row.data_url.indexOf("data:"))up=up.then(function(){return window.hdUploadDataUrl(row.data_url,"album",row.name||("video"===row.media_type?"video.mp4":"photo.jpg"),ctx)}).then(function(u){if(!u)throw new Error("upload_failed");row.data_url=u;if("string"==typeof row.thumb_url&&0===row.thumb_url.indexOf("data:"))return window.hdUploadDataUrl(row.thumb_url,"album","thumb",ctx).then(function(tu){row.thumb_url=tu||null},function(){row.thumb_url=null});return null});else if("string"==typeof row.thumb_url&&0===row.thumb_url.indexOf("data:"))up=up.then(function(){return window.hdUploadDataUrl(row.thumb_url,"album","thumb",ctx).then(function(tu){row.thumb_url=tu||null},function(){row.thumb_url=null})});up.then(function(){n.row=row,w(n);return fetch(t.url+"/rest/v1/event_album_media",{method:"POST",headers:t.headers({Prefer:"return=minimal"}),body:JSON.stringify(row)})}).then(function(e){if(!e.ok&&409!==e.status)throw new Error("cloud "+e.status);v(n.id),r.at=0,f=1500;try{var t=new CustomEvent("hd-cloud-synced",{detail:{id:n.id,saved:!0}});document.dispatchEvent(t)}catch(e){}p=!1,b()}).catch(fail)},h(function(t){if(t)try{var n=t.transaction(u,"readonly").objectStore(u).getAll();n.onsuccess=function(){e(n.result||[])},n.onerror=function(){e([])}}catch(t){e([])}else e([])})}}if(window.hdFlushMediaQueue=b,window.addEventListener("online",function(){f=1500,y(600)}),document.addEventListener("visibilitychange",function(){document.hidden||y(1e3)}),window.HD&&"function"==typeof HD.on)try{HD.on("switchScreen",function(){y(1200)},"party_album")}catch(e){}function g(e){try{var t=window.HD_CLOUD;if(!t)return;var n=d(),o=c();if(!n||!l(o))return;var a=function(e,t,n){return{id:e.id,invitation_id:n,event_slug:t,author:e.author||"Гость",author_user_id:e.authorUserId||null,author_guest_code:e.authorGuestCode||null,media_type:"video"===e.type?"video":"image",name:e.name||"",data_url:e.dataUrl,thumb_url:e.thumb||null,created_at:e.createdAt||Date.now(),expire_ts:e.expireTs||Date.now()+2592e5}}(e,n,o);if(w({id:e.id,row:a,createdAt:Date.now(),attempts:0,nextAt:0}),!1===navigator.onLine)return void y(1500);b()}catch(e){}}function x(t,n,a,d,c,l){var u="function"==typeof window.getEventLifecycleInfo?window.getEventLifecycleInfo():{expireTs:Date.now()+2592e5},p={id:"m"+Date.now()+"_"+Math.floor(9999*Math.random()),syncStatus:"pending",eventId:s(),type:n?"video":"image",name:a,dataUrl:t,thumb:l||"",author:d||"Гость",authorUserId:window.hdAlbumCurUid?window.hdAlbumCurUid():"",authorGuestCode:window.hdAlbumCurGuestCode?window.hdAlbumCurGuestCode():"",createdAt:Date.now(),expireTs:u.expireTs};i(function(t){var n=t.transaction(e,"readwrite");n.onerror=function(){"function"==typeof showToast&&showToast("Не удалось сохранить медиа на устройстве");try{document.dispatchEvent(new CustomEvent("hd-storage-full",{detail:{key:"indexeddb"}}))}catch(e){}},n.objectStore(e).put(p),n.oncomplete=function(){o=-1,g(p),r.at=0;try{document.dispatchEvent(new CustomEvent("hd-album-media-saved",{detail:{id:p.id}}))}catch(e){}c&&c(!0)}})}function C(e,t){try{var n=new FileReader;n.onload=function(e){t(e.target.result||null)},n.onerror=function(){t(null)},n.readAsDataURL(e)}catch(e){t(null)}}function T(e,t,n){var o=Date.now(),a={},i=[],r=c(),l=d();return e.forEach(function(e){a[e.id]=1,i.push(e)}),(t||[]).forEach(function(e){e&&e.id&&!a[e.id]&&((e.expire_ts||0)<=o||e.invitation_id&&r&&e.invitation_id!==r||e.event_slug&&l&&e.event_slug!==l||i.push({id:e.id,invitation_id:e.invitation_id||n,eventId:n,author:e.author||"Гость",authorUserId:e.author_user_id||"",authorGuestCode:e.author_guest_code||"",type:"video"===e.media_type?"video":"image",name:e.name||"",dataUrl:e.data_url,thumb:e.thumb_url||"",createdAt:e.created_at||o,expireTs:e.expire_ts||o+2592e5,__cloud:!0}))}),i.sort(function(e,t){return(t.createdAt||0)-(e.createdAt||0)}),i}function D(e){Array.isArray(e)||(e=[]);var t=document.getElementById("chkPartyAlbum");return t&&t.checked&&!t.disabled&&e.push({key:"partyAlbum",title:"Фото/видео альбом гостей",price:25}),e}if(document.addEventListener("visibilitychange",function(){if(!document.hidden&&document.getElementById("hdGuestAlbumBox")&&"upcoming"!==n&&"function"==typeof window.renderPartyAlbum)try{window.__hdAlbumForceCloud=true;window.renderPartyAlbum(!1);}catch(_e){}}),window.__hdAlbumSaveUrl=x,window.__hdAlbumSetThumb=function(t,n){if(t&&n)try{i(function(o){var a=o.transaction(e,"readwrite").objectStore(e),i=a.get(t);i.onsuccess=function(){var e=i.result;if(e){e.thumb=n;try{a.put(e)}catch(e){}}}})}catch(e){}},window.saveMediaDirect=function(e){try{if(!e||!e.dataUrl)return;if(/^https?:\/\//i.test(e.dataUrl)){fetch(e.dataUrl,{__hdNoRetry:!0}).then(function(r){if(!r.ok)throw new Error("http");return r.blob()}).then(function(b){return new Promise(function(res){var fr=new FileReader;fr.onload=function(){res(fr.result||"")},fr.onerror=function(){res("")};fr.readAsDataURL(b)})}).then(function(d){if(!d)throw new Error("read");var c={};for(var k in e)c[k]=e[k];c.dataUrl=d;window.saveMediaDirect(c)}).catch(function(){"function"==typeof showToast&&showToast("Ошибка сохранения")});return}for(var t=e.dataUrl.split(","),n=(t[0].match(/:(.*?);/)||[])[1]||("video"===e.type?"video/mp4":"image/jpeg"),o=atob(t[1]||""),a=new Uint8Array(o.length),i=0;i<o.length;i++)a[i]=o.charCodeAt(i);var r="video"===e.type?-1!==n.indexOf("webm")?"webm":-1!==n.indexOf("quicktime")?"mov":"mp4":"jpg",d="HappyDays_"+Date.now()+"."+r,c=new Blob([a],{type:n}),l=window.Capacitor,s=l&&l.Plugins&&l.Plugins.Filesystem,u=l&&l.Plugins.Share;if(s)return void s.writeFile({path:"HappyDays/"+d,data:t[1],directory:"DOCUMENTS",recursive:!0}).then(function(e){"function"==typeof showToast&&showToast("Сохранено в Documents/HappyDays/"+d),u&&u.share({title:"HappyDays",url:e.uri}).catch(function(){})}).catch(function(){"function"==typeof showToast&&showToast("Нет доступа к памяти")});var p=URL.createObjectURL(c),m=document.createElement("a");m.href=p,m.download=d,document.body.appendChild(m),m.click(),setTimeout(function(){m.remove(),URL.revokeObjectURL(p)},1500),"function"==typeof showToast&&showToast("Файл сохранён!")}catch(e){"function"==typeof showToast&&showToast("Ошибка сохранения")}},window.renderPartyAlbum=function(t){var a=document.getElementById("chkPartyAlbum"),u=document.getElementById("phoneScrollContent");if(u){var p=document.getElementById("hdGuestAlbumBox");if(a?a.checked:!!window.hdInvAlbumEnabled){p||((p=document.createElement("div")).id="hdGuestAlbumBox",u.appendChild(p));var m=document.getElementById("viewWatermark")||u.querySelector(".watermark-bar");m&&m.previousElementSibling!==p&&m.insertAdjacentElement("beforebegin",p);var f="function"==typeof window.getEventLifecycleInfo?window.getEventLifecycleInfo():{phase:"upcoming",leftDays:7,leftHours:0};if("upcoming"===f.phase){if("upcoming"===n&&!t)return;return n="upcoming",o=-1,p.style.cssText="display:block;margin-top:12px;padding:12px;border-radius:16px;background:rgba(15,23,42,0.62);border:1px dashed rgba(253,224,71,0.45);color:#fff;text-align:center;",void(p.innerHTML="^<div style='font-size:13px;font-weight:800;color:#fde047;'^>Общий фото и видео альбом^</div^>^<div style='font-size:11px;opacity:0.9;margin-top:4px;'^>Альбом откроется для съёмки и загрузки кадров в день праздника!^</div^>")}!function(t){window.purgeExpiredPartyMedia(),i(function(n){var o=n.transaction(e,"readonly").objectStore(e).getAll();o.onsuccess=function(){var e=s(),n=o.result||[],a=Date.now(),i=n.filter(function(t){return t.eventId===e&&t.expireTs>a}).sort(function(e,t){return t.createdAt-e.createdAt}),u=window.HD_CLOUD,p=d(),m=c();if(u&&p&&l(m)){rtStart();var f=m+"|"+p;if(r.key===f){if(t(T(i,r.rows,e)),!window.__hdAlbumForceCloud&&a-r.at<4e3)return}else t(i);window.__hdAlbumForceCloud=false;fetch(u.url+"/rest/v1/event_album_media?invitation_id=eq."+encodeURIComponent(m)+"&event_slug=eq."+encodeURIComponent(p)+"&select=id,invitation_id,event_slug,author,author_user_id,author_guest_code,media_type,name,data_url,thumb_url,created_at,expire_ts&order=created_at.desc",{headers:u.headers()}).then(function(e){if(!e.ok)throw new Error("cloud "+e.status);return e.json()}).then(function(n){Array.isArray(n)&&(r={key:f,rows:n,at:Date.now()},rc(i,n,e,function(list){t(list)}))}).catch(function(){})}else t(i)}})}(function(e){if(e=(e||[]).filter(function(e){return!(window.hdIsAlbumItemHidden&&window.hdIsAlbumItemHidden(e))}),window.__hdAlbumList=e,window.__hdAlbumKey=e.map(function(x){return x.id+":"+(x.__cloud?"c":"l")+":"+(x.syncStatus||"")}).join(","),t||n!==f.phase||o!==e.length||window.__hdAlbumKey!==window.__hdAlbumRenderedKey||!document.getElementById("hdAlbumGrid")){window.__hdAlbumRenderedKey=window.__hdAlbumKey,n=f.phase,o=e.length;try{if(window.__hdAlbumViewer&&window.__hdAlbumViewer.isOpen&&window.__hdAlbumViewer.isOpen()){var _vid=window.__hdAlbumViewer.currentId&&window.__hdAlbumViewer.currentId();if(_vid&&!e.some(function(x){return x&&x.id===_vid;})){window.__hdAlbumViewer.close&&window.__hdAlbumViewer.close();}}}catch(_e){}try{document.dispatchEvent(new CustomEvent("hd-album-rendered",{detail:{count:e.length}}))}catch(e){}p.style.cssText="display:block;margin-top:12px;padding:10px 12px;border-radius:16px;background:rgba(15,23,42,0.68);border:1px solid rgba(255,255,255,0.22);color:#fff;",p.innerHTML="";var _cloudN=0,_errN=0,_locN=0;e.forEach(function(x){if(x.__cloud)_cloudN++;else{_locN++;if(x.syncStatus==="error")_errN++;}});var a=document.createElement("div");a.style.cssText="font-size:13px;font-weight:900;margin-bottom:6px;",a.textContent="Общий альбом ("+e.length+")"+(_locN?(" · в облаке "+_cloudN+" · не в облаке "+_locN+(_errN?" (ошибок "+_errN+")":"")):" · все в облаке"),p.appendChild(a);var i=document.createElement("div");i.style.cssText="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px;";var r=document.createElement("button");r.type="button",r.className="btn-add",r.style.cssText="padding:6px 8px;font-size:11px;flex:1;",r.textContent="Фото",r.onclick=function(){window.openInAppCamera("photo")};var d=document.createElement("button");d.type="button",d.className="btn-add",d.style.cssText="padding:6px 8px;font-size:11px;flex:1;background:#ec4899;",d.textContent="Видео",d.onclick=function(){window.openInAppCamera("video")};var c=document.createElement("button");c.type="button",c.style.cssText="padding:6px 9px;font-size:11px;font-weight:700;cursor:pointer;margin:0;background:rgba(255,255,255,0.22);color:#ffffff;border:1px solid rgba(255,255,255,0.45);border-radius:10px;display:inline-flex;align-items:center;justify-content:center;",c.textContent="Галерея";var l=document.createElement("input");l.type="file",l.accept="image/*,video/*",l.multiple=!0,l.style.display="none",l.onchange=function(){Array.prototype.slice.call(l.files||[]).forEach(function(e){!function(e,t,n){var o=e.type&&0===e.type.indexOf("video"),a=window.hdMediaSizeError?window.hdMediaSizeError(e&&e.size,o?"video":"image"):"";if(a)"function"==typeof showToast&&showToast(a);else{var i=e.name||(o?"party.mp4":"party.jpg");if(o){if(!window.HDWM||!window.HDWM.videoBlob)return void l();"function"==typeof showToast&&showToast("🪄 Накладываем водяной знак на видео...");var r="";function d(t,n){C(t&&n?t:e,function(e){e?c(e,r):l()})}window.HDWM.videoThumb?window.HDWM.videoThumb(e,function(t){r=t||"",window.HDWM.videoBlob(e,d)}):window.HDWM.videoBlob(e,d)}else{if(!window.HDWM||!window.HDWM.imageBlobToDataUrl)return void l();window.HDWM.imageBlobToDataUrl(e,function(e){e?c(e,""):l()})}}function c(e,a){e&&x(e,o,i,t,n,a||"")}function l(){C(e,function(e){e?c(e,""):"function"==typeof showToast&&showToast("Не удалось прочитать файл")})}}(e,window._lastConfirmedName||window.hdGuestName||"Гость",window.renderPartyAlbum)})},c.onclick=function(){try{l.value=""}catch(e){}l.click()},i.appendChild(r),i.appendChild(d),i.appendChild(c),i.appendChild(l),p.appendChild(i);var s=document.createElement("div");s.style.cssText="font-size:10px;opacity:0.85;",s.textContent="Автоудаление через "+f.leftDays+" дн. "+f.leftHours+" ч.",p.appendChild(s);var u=document.createElement("div");u.id="hdAlbumGrid",e.forEach(function(e){var t=document.createElement("div"),n=document.createElement("video"===e.type?"video":"img");n.src=e.dataUrl,n.muted=!0,"video"===e.type&&(n.playsInline=!0,n.preload="metadata"),n.style.cssText="width:100%;height:100%;object-fit:cover;display:block;",t.appendChild(n);t.setAttribute("data-hd-media-id",e.id);var _st=e.__cloud?"cloud":(e.syncStatus==="error"?"error":"pending");var _bd=document.createElement("span");_bd.setAttribute("data-hd-sync-badge","1");_bd.textContent=_st==="cloud"?"✓":(_st==="error"?"!":"↑");_bd.title=_st==="cloud"?"В облаке":(_st==="error"?"Не загружено в облако — повторим автоматически":"Загружается в облако");_bd.setAttribute("aria-label",_bd.title);_bd.style.cssText="position:absolute;top:4px;left:4px;width:20px;height:20px;border-radius:50%;background:"+(_st==="cloud"?"rgba(16,185,129,.92)":_st==="error"?"rgba(239,68,68,.95)":"rgba(0,0,0,.78)")+";color:#fff;font-size:12px;font-weight:900;display:flex;align-items:center;justify-content:center;z-index:4;pointer-events:none;box-shadow:0 1px 4px rgba(0,0,0,.35);";t.appendChild(_bd);var o=document.createElement("button");o.type="button",o.textContent=String.fromCharCode(8595),o.style.cssText="position:absolute;bottom:4px;right:4px;width:22px;height:22px;border-radius:50%;background:rgba(0,0,0,0.82);color:#fff;border:none;font-size:11px;font-weight:900;display:flex;align-items:center;justify-content:center;z-index:4;",o.onclick=function(t){t.stopPropagation(),window.saveMediaDirect(e)},t.appendChild(o),t.onclick=function(){window.hdOpenAlbumMedia&&window.hdOpenAlbumMedia(e)},u.appendChild(t)}),p.appendChild(u)}})}else p&&(p.style.display="none")}},window.HD&&"function"==typeof HD.addFilter)HD.registerModule("party_album",{init:function(){HD.addFilter("getCartItems",D,"party_album")},dispose:function(){var e=document.getElementById("hdGuestAlbumBox");e&&(e.style.display="none");var t=document.getElementById("chkPartyAlbum"),n=t&&t.closest(".toggle-row");n&&n.remove()}});else{var M=window.getCartItems;window.getCartItems=function(){return D("function"==typeof M?M():[])}}function E(){var e=document.getElementById("chkClickFx"),t=e?e.closest(".step-card"):null;if(!document.getElementById("chkPartyAlbum")){var d=document.createElement("input");d.type="checkbox",d.id="chkPartyAlbum",window.hdInvAlbumEnabled&&(d.checked=!0),d.onchange=function(){o=-1,window.renderPartyAlbum(!0),"function"==typeof renderCartPanel&&renderCartPanel()};if(t){var n=document.createElement("div");n.className="toggle-row";var a=document.createElement("div"),i=document.createElement("span");i.className="toggle-name",i.textContent="Фото и видео альбом гостей ";var r=document.createElement("span");r.className="badge-paid",r.textContent="25 "+String.fromCharCode(10024),i.appendChild(r),a.appendChild(i),n.appendChild(a),n.appendChild(d),t.appendChild(n)}else{d.style.display="none";(document.getElementById("screenEditor")||document.body).appendChild(d)}}window.renderPartyAlbum(!0)}document.addEventListener("hd-cloud-synced",function(){document.hidden||window.renderPartyAlbum(!1)}),window.addEventListener("online",function(){setTimeout(function(){window.renderPartyAlbum(!1)},500)}),document.getElementById("screenEditor")?E():"loading"===document.readyState?document.addEventListener("DOMContentLoaded",E):E()}(),window.__hdNativeCamBusy=!1,window.__hdHandleNativeCam=async function(e,t,n){try{"function"==typeof showToast&&showToast("🪄 Подготавливаем файл...");var o=!1;var a=await async function(t){if(t&&t.dataUrl){var n=Math.round(String(t.dataUrl).length/1.4);return window.hdMediaSizeError&&window.hdMediaSizeError(n,e)?(o=!0,"function"==typeof showToast&&showToast(window.hdMediaSizeError(n,e)),null):t.dataUrl}if(t&&t.file){var a=window.Capacitor&&"function"==typeof window.Capacitor.convertFileSrc?window.Capacitor.convertFileSrc(t.file):t.file,i=await fetch(a),r=await i.blob(),d=window.hdMediaSizeError?window.hdMediaSizeError(r.size,e):"";return d?(o=!0,"function"==typeof showToast&&showToast(d),null):await new Promise(function(e){var t=new FileReader;t.onload=function(t){e(t.target.result)},t.readAsDataURL(r)})}return null}(t);if(!a)return void(o||"function"!=typeof showToast||showToast("Не удалось получить файл"));var i=window.__hdAlbumSaveUrl;if(!i)return void("function"==typeof showToast&&showToast("Альбом недоступен"));if("video"===e){var r=t&&t.mime?String(t.mime):"";if(r||(r=-1!==a.indexOf("video/quicktime")?"video/quicktime":-1!==a.indexOf("video/webm")?"video/webm":"video/mp4"),0!==a.indexOf("data:video/")){var d=a.indexOf(",");d>-1&&(a="data:"+r+";base64,"+a.slice(d+1))}var c=-1!==r.indexOf("quicktime")?".mov":-1!==r.indexOf("webm")?".webm":".mp4",l="cam_"+Date.now()+c,s=window.HDWM&&window.HDWM.dataUrlToBlob?window.HDWM.dataUrlToBlob(a):null;if(s&&window.HDWM&&window.HDWM.videoBlob){"function"==typeof showToast&&showToast("🪄 Накладываем водяной знак на видео...");var u="";window.HDWM.videoThumb&&(u=await new Promise(function(e){window.HDWM.videoThumb(s,function(t){e(t||"")})}));var p=await new Promise(function(e){window.HDWM.videoBlob(s,function(t,n){e(t&&n?t:s)})});i(await new Promise(function(e){var t=new FileReader;t.onload=function(t){e(t.target.result)},t.onerror=function(){e(a)},t.readAsDataURL(p)}),!0,l,n,window.renderPartyAlbum,u)}else i(a,!0,l,n,window.renderPartyAlbum,"");"function"==typeof showToast&&showToast("🎬 Видео добавлено в альбом")}else{i(await new Promise(function(e){window.HDWM&&window.HDWM.dataUrlImage?window.HDWM.dataUrlImage(a,function(t){e(t||a)}):e(a)}),!1,"cam_"+Date.now()+".jpg",n,window.renderPartyAlbum),"function"==typeof showToast&&showToast("📸 Фото добавлено в альбом")}}catch(e){"function"==typeof showToast&&showToast("Ошибка сохранения снимка")}},window.openInAppCamera=async function(e){var t=window._lastConfirmedName||"Гость";if(window.AndroidCamera&&"function"==typeof window.AndroidCamera.capturePhoto||window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.iOSCamera){if(window.__hdNativeCamBusy)return;window.__hdNativeCamBusy=!0,"function"==typeof showToast&&showToast("video"===e?"🎥 Открываем камеру...":"📷 Открываем камеру...");try{var n=await new Promise(function(t){var n=!1;function o(e){n||(n=!0,t(e||{ok:!1}))}window.__hdNativeCamResult=function(e){o(e)};try{window.AndroidCamera&&"function"==typeof window.AndroidCamera.capturePhoto?"video"===e&&"function"==typeof window.AndroidCamera.captureVideo?window.AndroidCamera.captureVideo():window.AndroidCamera.capturePhoto():window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.iOSCamera?window.webkit.messageHandlers.iOSCamera.postMessage({action:"capture",mode:e}):o({ok:!1})}catch(e){o({ok:!1})}setTimeout(function(){o({ok:!1,timeout:!0})},6e5)});window.__hdNativeCamBusy=!1,n&&n.ok?await window.__hdHandleNativeCam(e,n,t):n&&n.cancelled||"function"==typeof showToast&&showToast("Съёмка отменена")}catch(e){window.__hdNativeCamBusy=!1}}else if(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia){var o="environment",a=null,i=null,r=[],d=0,c=!1,l=!1,s=0,u=1,p=!1,m=0,f=null,h=null,w=document.getElementById("hdLiveCamModal");w&&w.remove();var v=document.createElement("div");v.id="hdLiveCamModal",v.style.cssText="position:fixed;inset:0;background:rgba(0,0,0,0.95);z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;";var y=document.createElement("video");y.autoplay=!0,y.playsInline=!0,y.muted=!0,y.style.cssText="width:100%;max-width:380px;max-height:58vh;border-radius:16px;background:#000;object-fit:cover;transition:transform 0.15s;";var b=document.createElement("div");b.style.cssText="display:none;flex-direction:column;align-items:center;gap:10px;";var g=null,x=document.createElement("div");x.style.cssText="display:flex;gap:10px;";var C=document.createElement("button");C.type="button",C.className="btn-add",C.textContent="✅ Сохранить",C.style.cssText="padding:10px 16px;font-size:13px;";var T=document.createElement("button");T.type="button",T.className="pill-btn",T.textContent="🔄 Переснять",T.style.cssText="background:#334155;color:#fff;border:none;padding:10px 14px;",x.appendChild(C),x.appendChild(T),b.appendChild(x);var D=document.createElement("div");D.style.cssText="display:flex;gap:8px;margin-top:12px;align-items:center;flex-wrap:wrap;justify-content:center;";var M=document.createElement("button");M.type="button",M.className="btn-add",M.style.cssText="padding:10px 16px;font-size:13px;background:"+("video"===e?"#ec4899":"#6366f1")+";",M.textContent="video"===e?"🔴 Начать запись":"📸 Снять фото";var E=document.createElement("button");E.type="button",E.className="pill-btn",E.textContent="🔄",E.title="Переключить камеру",E.setAttribute("aria-label","Переключить камеру"),E.style.cssText="background:#334155;color:#fff;border:none;padding:10px 12px;";var k=document.createElement("button");k.type="button",k.className="pill-btn",k.textContent="⚡",k.title="Вспышка",k.style.cssText="background:#334155;color:#fff;border:none;padding:10px 12px;";var A=document.createElement("button");A.type="button",A.className="pill-btn",A.textContent="⏱ 0с",A.title="Таймер",A.style.cssText="background:#334155;color:#fff;border:none;padding:10px 12px;";var _=document.createElement("button");_.type="button",_.className="pill-btn",_.textContent="✕",_.style.cssText="background:#334155;color:#fff;border:none;padding:10px 12px;";var I=document.createElement("div");I.style.cssText="display:flex;align-items:center;gap:6px;color:#94a3b8;font-size:11px;";var H=document.createElement("span");H.textContent="1.0×";var S=document.createElement("input");S.type="range",S.min="1",S.max="3",S.step="0.1",S.value="1",S.style.cssText="width:96px;accent-color:#f59e0b;",I.appendChild(H),I.appendChild(S);var U=document.createElement("div");U.style.cssText="margin-top:8px;font-size:11px;color:#94a3b8;",U.textContent="Задняя камера";var L=document.createElement("div");L.style.cssText="position:absolute;font-size:64px;font-weight:900;color:#fff;text-shadow:0 4px 20px rgba(0,0,0,0.6);display:none;pointer-events:none;",E.onclick=function(){h||(i&&"recording"===i.state?"function"==typeof showToast&&showToast("Во время записи переключение недоступно"):(o="environment"===o?"user":"environment",B()))},k.onclick=function(){l?(function(e){if(a)try{var t=a.getVideoTracks()[0];if(!t||!t.applyConstraints)return;t.applyConstraints({advanced:[{torch:e}]}).catch(function(){})}catch(e){}}(c=!c),k.style.background=c?"#f59e0b":"#334155"):"function"==typeof showToast&&showToast("Вспышка недоступна на этом устройстве")},A.onclick=function(){s=0===s?3:3===s?5:5===s?10:0,A.textContent="⏱ "+s+"с"},S.oninput=function(){u=parseFloat(S.value)||1,H.textContent=u.toFixed(1)+"×",N()},_.onclick=function(){if(i&&"recording"===i.state)try{i.stop()}catch(e){}if(h=null,R(),g&&"VIDEO"===g.tagName&&g.src)try{URL.revokeObjectURL(g.src)}catch(e){}v.remove()},C.onclick=function(){if(h){var e=h,n=window.__hdAlbumSaveUrl;if("photo"===e.kind)n&&n(e.dataUrl,!1,e.name,t,window.renderPartyAlbum),"function"==typeof showToast&&showToast("📸 Фото добавлено в альбом");else{var o=e.blob,a=e.name;function i(e){var i=new FileReader;i.onload=function(o){n&&n(o.target.result,!0,a,t,window.renderPartyAlbum,e||"")},i.readAsDataURL(o)}window.HDWM&&window.HDWM.videoThumb?window.HDWM.videoThumb(o,function(e){i(e||"")}):i(""),"function"==typeof showToast&&showToast("🎬 Видео добавлено в альбом")}h=null,v.remove()}},T.onclick=function(){!function(){if(h=null,b.style.display="none",y.style.display="block",D.style.display="flex",I.style.display="flex",U.style.display="block",g&&g.parentNode){try{"VIDEO"===g.tagName&&URL.revokeObjectURL(g.src)}catch(e){}g.parentNode.removeChild(g),g=null}M.textContent="video"===e?"🔴 Начать запись":"📸 Снять фото",B()}()},M.onclick=function(){if(!h&&!p)if("photo"!==e)if(i&&"inactive"!==i.state)try{i.stop()}catch(e){}else{var t=y.videoWidth||720,n=y.videoHeight||960,_vs=(window.HDMediaOptimizer&&window.HDMediaOptimizer.isEnabled())?window.HDMediaOptimizer.fitVideoSize(t,n):null,d=_vs?_vs.scale:Math.min(1,1280/Math.max(t,n)),c=_vs?_vs.width:Math.max(2,Math.round(t*d)),l=_vs?_vs.height:Math.max(2,Math.round(n*d)),w=document.createElement("canvas");w.width=c,w.height=l;var v=w.getContext("2d"),b=null,g=window.HDWM&&window.HDWM.pickMime?window.HDWM.pickMime():"";try{if(w.captureStream){b=w.captureStream(30);try{a.getAudioTracks().forEach(function(e){b.addTrack(e)})}catch(e){}}}catch(e){b=null}r=[];try{i=new MediaRecorder(b||a,(window.HDMediaOptimizer&&window.HDMediaOptimizer.isEnabled())?window.HDMediaOptimizer.recorderOptions(g):(g?{mimeType:g}:void 0))}catch(e){try{i=new MediaRecorder(b||a,g?{mimeType:g}:void 0)}catch(e){try{i=new MediaRecorder(a),b=null,g=""}catch(e){i=null}}}if(!i)return void("function"==typeof showToast&&showToast("Запись видео не поддерживается"));i.ondataavailable=function(e){e.data&&e.data.size>0&&r.push(e.data)},i.onstop=function(){var e=(g||"video/webm").split(";")[0]||"video/webm",t=new Blob(r,{type:e});h={kind:"video",blob:t,name:"cam_"+Date.now()+"."+(-1!==e.indexOf("mp4")?"mp4":"webm")},j("video",URL.createObjectURL(t)),i=null},m=Date.now(),i.start(250),M.textContent="⏹ 60с",b&&function e(){if(i&&"recording"===i.state){try{var a=t/u,r=n/u,d=(t-a)/2,s=(n-r)/2;"user"===o?(v.save(),v.translate(c,0),v.scale(-1,1),v.drawImage(y,d,s,a,r,0,0,c,l),v.restore()):v.drawImage(y,d,s,a,r,0,0,c,l),window.HDWM&&window.HDWM.draw&&window.HDWM.draw(v,c,l)}catch(e){}requestAnimationFrame(e)}}(),f&&clearInterval(f),f=setInterval(function(){if(!i||"recording"!==i.state)return clearInterval(f),void(f=null);var e=Math.floor((Date.now()-m)/1e3),t=Math.max(0,60-e);if(M.textContent="⏹ "+t+"с",t<=0)try{i.stop()}catch(e){}},500)}else if(s>0){p=!0;var x=s;L.style.display="block",L.textContent=String(x);var C=setInterval(function(){--x<=0?(clearInterval(C),L.style.display="none",p=!1,O()):L.textContent=String(x)},1e3)}else O()},D.appendChild(M),D.appendChild(E),D.appendChild(k),D.appendChild(A),D.appendChild(_),v.appendChild(y),v.appendChild(b),v.appendChild(D),v.appendChild(I),v.appendChild(U),v.appendChild(L),document.body.appendChild(v),B()}else"function"==typeof showToast&&showToast("Камера недоступна в этом браузере");function N(){var e=("user"===o?"scaleX(-1) ":"")+"scale("+u+")";y.style.transform=e}function R(){if(f&&(clearInterval(f),f=null),a){try{a.getTracks().forEach(function(e){e.stop()})}catch(e){}a=null}try{y.srcObject=null}catch(e){}}async function B(){var t=++d;R();var n=null;try{n=await navigator.mediaDevices.getUserMedia((window.HDMediaOptimizer&&window.HDMediaOptimizer.isEnabled())?window.HDMediaOptimizer.cameraConstraints(o,"video"===e):{video:{facingMode:{ideal:o},width:{ideal:1280},height:{ideal:720}},audio:"video"===e})}catch(e){}if(!n)try{n=await navigator.mediaDevices.getUserMedia({video:!0,audio:"video"===e})}catch(e){}if(t===d){if(!n)return v.parentNode&&v.remove(),void("function"==typeof showToast&&showToast("Разрешите доступ к камере в настройках!"));a=n,y.srcObject=a,N(),U.textContent="user"===o?"Фронтальная камера":"Задняя камера",l=!1,c=!1;try{var i=a.getVideoTracks()[0],r=i&&i.getCapabilities?i.getCapabilities():{};l=!!r.torch}catch(e){}k.style.opacity=l?"1":"0.45";try{await y.play()}catch(e){}}else if(n)try{n.getTracks().forEach(function(e){e.stop()})}catch(e){}}function j(e,t){if(R(),b.style.display="flex",y.style.display="none",D.style.display="none",I.style.display="none",U.style.display="none",g&&g.parentNode){try{"VIDEO"===g.tagName&&URL.revokeObjectURL(g.src)}catch(e){}g.parentNode.removeChild(g)}g=document.createElement("video"===e?"video":"img"),"video"===e&&(g.controls=!0,g.autoplay=!0,g.playsInline=!0,g.muted=!0),g.src=t,g.style.cssText="max-width:min(380px,86vw);max-height:58vh;border-radius:16px;background:#000;object-fit:contain;",b.insertBefore(g,x)}function O(){if(!h&&!p){var _c=function(){var e=y.videoWidth||720,t=y.videoHeight||960,_mo=window.HDMediaOptimizer&&window.HDMediaOptimizer.isEnabled()?window.HDMediaOptimizer:null,_sz=_mo?_mo.fitImageSize(e,t):null,n=_sz?_sz.scale:Math.min(1,1600/Math.max(e,t)),a=_sz?_sz.width:Math.max(2,Math.round(e*n)),i=_sz?_sz.height:Math.max(2,Math.round(t*n)),r=document.createElement("canvas");r.width=a,r.height=i;var d=r.getContext("2d"),c=e/u,l=t/u,s=(e-c)/2,p=(t-l)/2;try{"user"===o?(d.save(),d.translate(a,0),d.scale(-1,1),d.drawImage(y,s,p,c,l,0,0,a,i),d.restore()):d.drawImage(y,s,p,c,l,0,0,a,i),window.HDWM&&window.HDWM.draw&&window.HDWM.draw(d,a,i)}catch(e){}return r}(),_m=window.HDMediaOptimizer&&window.HDMediaOptimizer.isEnabled()?window.HDMediaOptimizer:null,e=_m?_m.canvasToDataUrl(_c):_c.toDataURL("image/jpeg",.86);h={kind:"photo",dataUrl:e,name:"cam_"+Date.now()+(_m?".webp":".jpg")},j("photo",e),C.textContent="✅ Сохранить"}}};
}

;(function(){
  var cssId="hdAlbumViewerCss";
  function svg(k){
    var p={
      save:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-7h8v7"/></svg>',
      alert:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5"/><circle cx="12" cy="16.7" r="1" fill="currentColor" stroke="none"/></svg>',
      block:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M5.7 18.3L18.3 5.7"/></svg>',
      trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16"/><path d="M9 7V4.8h6V7"/><path d="M6.5 7l1 12.2h9L18 7"/><path d="M10 11v5M14 11v5"/></svg>',
      ban:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9.5" cy="8" r="3.2"/><path d="M3.5 20c.6-3.2 2.8-5 6-5 .9 0 1.7.12 2.4.36"/><path d="M16 14.5l5 5M21 14.5l-5 5"/></svg>',
      close:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
      left:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>',
      right:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 5.5L16 12l-6.5 6.5"/></svg>'
    };
    return p[k]||"";
  }
  function injectCss(){
    if(document.getElementById(cssId))return;
    var st=document.createElement("style");st.id=cssId;
    st.textContent=[
      "#hdMediaModal{padding:calc(16px + env(safe-area-inset-top,0px)) calc(16px + env(safe-area-inset-right,0px)) calc(24px + env(safe-area-inset-bottom,0px)) calc(16px + env(safe-area-inset-left,0px))!important;align-items:center!important;justify-content:center!important;box-sizing:border-box!important;background:rgba(11,14,23,.94)!important}",
      "#hdMediaModal .hd-mv-card{position:relative;max-width:440px;width:100%;max-height:100%!important;background:transparent;border:0;border-radius:0;padding:0;color:#F8FAFC;text-align:center;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;overflow-y:auto!important;overflow-x:hidden!important;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}",
      "#hdMediaModal .hd-mv-card>*{flex:0 0 auto}",
      "#hdMediaModal .hd-mv-top{display:flex;align-items:center;justify-content:flex-end;min-height:44px;margin:0 0 -6px}",
      "#hdMediaModal .hd-mv-close{width:44px;height:44px;margin-right:-11px;padding:0;border:0;border-radius:12px;background:transparent;color:rgba(248,250,252,.92);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex:0 0 44px;-webkit-tap-highlight-color:transparent;transition:transform .12s ease,color .16s ease}",
      "#hdMediaModal .hd-mv-close svg{width:22px;height:22px;display:block}",
      "#hdMediaModal .hd-mv-stage{position:relative;display:flex;align-items:center;justify-content:center;min-height:0;width:100%;overflow:hidden;background:transparent;touch-action:pan-y;user-select:none;-webkit-user-select:none}",
      "#hdMediaModal .hd-mv-media{display:block;width:auto;height:auto;max-width:100%;max-height:calc(100dvh - 216px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));border-radius:20px;object-fit:contain;background:#0f172a}",
      "#hdMediaModal .hd-mv-navrow{display:flex;align-items:center;justify-content:center;gap:12px;min-height:44px}",
      "#hdMediaModal .hd-mv-nav{width:44px;height:44px;padding:0;border:0;border-radius:12px;background:transparent;color:#CBD5E1;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex:0 0 44px;-webkit-tap-highlight-color:transparent;transition:transform .12s ease,color .16s ease}",
      "#hdMediaModal .hd-mv-nav svg{width:24px;height:24px;display:block}",
      "#hdMediaModal .hd-mv-count{min-width:54px;height:20px;line-height:20px;font-size:12px;font-weight:700;color:#94A3B8;text-align:center;font-variant-numeric:tabular-nums;letter-spacing:.03em}",
      "#hdMediaModal .hd-mv-actions{display:flex;gap:12px;justify-content:center;align-items:center;min-height:44px;flex-wrap:wrap}",
      "#hdMediaModal .hd-mv-btn{width:44px;height:44px;padding:0;border-radius:14px;border:1px solid rgba(255,255,255,.08);background:#1E293B;color:#E2E8F0;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex:0 0 44px;-webkit-tap-highlight-color:transparent;transition:transform .12s ease,background-color .16s ease,opacity .16s ease}",
      "#hdMediaModal .hd-mv-btn.danger{background:#7F1D1D;color:#FEF2F2;border-color:rgba(255,255,255,.08)}",
      "#hdMediaModal .hd-mv-btn.close{background:#334155;color:#F8FAFC}",
      "#hdMediaModal .hd-mv-btn[disabled]{opacity:.55;cursor:default}",
      "#hdMediaModal .hd-mv-btn svg{width:20px;height:20px;display:block}",
      "#hdMediaModal button:active{transform:scale(.94)}",
      "#hdMediaModal button:focus-visible{outline:2px solid #818CF8!important;outline-offset:2px!important}",
      "#hdMediaModal button:focus:not(:focus-visible){outline:none!important}",
      "#hdMediaModal .hd-album-comments-modal{flex:0 0 auto!important}",
      "#hdMediaFullscreen{position:fixed;inset:0;z-index:10075;background:#000;display:flex;flex-direction:column;padding:calc(8px + env(safe-area-inset-top,0px)) calc(12px + env(safe-area-inset-right,0px)) calc(8px + env(safe-area-inset-bottom,0px)) calc(12px + env(safe-area-inset-left,0px));box-sizing:border-box;color:#F8FAFC;font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}",
      "#hdMediaFullscreen .hd-fs-top{display:flex;align-items:center;justify-content:flex-end;min-height:44px;flex:0 0 auto}",
      "#hdMediaFullscreen .hd-fs-close{width:44px;height:44px;padding:0;border:0;border-radius:12px;background:transparent;color:#F8FAFC;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex:0 0 44px;-webkit-tap-highlight-color:transparent;transition:transform .12s ease,color .16s ease}",
      "#hdMediaFullscreen .hd-fs-close svg{width:24px;height:24px;display:block}",
      "#hdMediaFullscreen .hd-fs-stage{flex:1 1 auto;min-height:0;width:100%;display:flex;align-items:center;justify-content:center;overflow:hidden;touch-action:pan-y;user-select:none;-webkit-user-select:none}",
      "#hdMediaFullscreen .hd-fs-media{display:block;width:auto;height:auto;max-width:100%;max-height:100%;object-fit:contain;border-radius:0;background:#000}",
      "#hdMediaFullscreen .hd-fs-navrow{display:flex;align-items:center;justify-content:center;gap:12px;min-height:44px;flex:0 0 auto}",
      "#hdMediaFullscreen .hd-fs-nav{width:44px;height:44px;padding:0;border:0;border-radius:12px;background:transparent;color:#CBD5E1;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex:0 0 44px;-webkit-tap-highlight-color:transparent;transition:transform .12s ease,color .16s ease}",
      "#hdMediaFullscreen .hd-fs-nav svg{width:28px;height:28px;display:block}",
      "#hdMediaFullscreen .hd-fs-count{min-width:54px;height:20px;line-height:20px;font-size:12px;font-weight:700;color:#94A3B8;text-align:center;font-variant-numeric:tabular-nums;letter-spacing:.03em}",
      "#hdMediaFullscreen button:active{transform:scale(.94)}",
      "#hdMediaFullscreen button:focus-visible{outline:2px solid #818CF8!important;outline-offset:2px!important}",
      "#hdMediaFullscreen button:focus:not(:focus-visible){outline:none!important}",
      "@media (max-height:560px){#hdMediaModal .hd-mv-card{gap:6px}#hdMediaModal .hd-mv-media{max-height:calc(100dvh - 190px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px))}}"
    ].join("\n");
    document.head.appendChild(st);
  }
  function toast(m){try{if(typeof window.showToast==="function")window.showToast(m);}catch(e){}}
  function rpc(name,payload){
    try{if(typeof window.hdRpc==="function")return Promise.resolve(window.hdRpc(name,payload));}catch(e){}
    try{
      var c=window.HD_CLOUD;
      if(c&&c.url&&typeof c.headers==="function"){
        return fetch(c.url+"/rest/v1/rpc/"+name,{method:"POST",headers:c.headers(),body:JSON.stringify(payload||{})}).then(function(r){
          return r.json().catch(function(){return null;}).then(function(d){return {ok:r.ok,status:r.status,data:d};});
        });
      }
    }catch(e){}
    return Promise.resolve({ok:false,data:null});
  }
  function uid(){try{return window.hdAlbumCurUid?String(window.hdAlbumCurUid()||""):"";}catch(e){return"";}}
  function guestCode(){try{return window.hdAlbumCurGuestCode?String(window.hdAlbumCurGuestCode()||""):"";}catch(e){return"";}}
  function norm(v){return String(v==null?"":v).trim().toLowerCase();}
  function generic(v){var n=norm(v);return !n||/^гость(\s*#\d+)?$/.test(n);}
  function viewerName(){try{var n=window.hdGuestName||window._lastConfirmedName;if(n&&String(n).trim())return String(n).trim();if(typeof window.hdLocalProfileName==="function")return String(window.hdLocalProfileName()||"").trim();}catch(e){}return"";}
  function validUuid(v){return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(v||""));}
  function isAuthor(item){
    if(!item)return false;
    var u=uid(), g=guestCode();
    var iu=String(item.authorUserId||item.author_user_id||"");
    var ig=String(item.authorGuestCode||item.author_guest_code||"");
    if(u&&iu&&u===iu)return true;
    if(g&&ig&&g===ig)return true;
    if(window.hdGuestToken&&ig&&String(window.hdGuestToken)===ig)return true;
    var an=norm(item.author), cn=norm(viewerName());
    if(an&&cn&&an===cn&&!generic(an)){
      if(iu&&u&&iu!==u)return false;
      if(ig&&g&&ig!==g)return false;
      if(!iu&&!ig)return true;
      if((iu&&!u)||(ig&&!g))return true;
    }
    return false;
  }
  function invIdFor(item){
    if(!item)return "";
    var v=String(item.invitation_id||item.invitationId||item.eventId||"").trim();
    if(validUuid(v))return v;
    try{var ae=window.hdGetActiveEvent&&window.hdGetActiveEvent();if(ae&&validUuid(ae.id))return String(ae.id);}catch(e){}
    return "";
  }
  var orgCache={};
  function orgKey(inv){return String(inv||"")+"|"+(uid()||"anon");}
  function checkOrg(inv,cb){
    if(!inv){cb(false);return;}
    var key=orgKey(inv);
    var st=orgCache[key];
    if(st&&st.done){cb(!!st.val);return;}
    if(!st){st={done:false,val:false,cbs:[],running:false};orgCache[key]=st;}
    st.cbs.push(cb);
    if(st.running)return;
    st.running=true;
    rpc("hd_is_my_event",{p_inv:inv}).then(function(r){
      st.done=true;st.val=!!(r&&r.ok&&(r.data===true||r.data==="true"));st.running=false;
      var cbs=st.cbs;st.cbs=[];
      for(var i=0;i<cbs.length;i++){try{cbs[i](st.val);}catch(e){}}
    }).catch(function(){
      st.done=true;st.val=false;st.running=false;
      var cbs=st.cbs;st.cbs=[];
      for(var i=0;i<cbs.length;i++){try{cbs[i](false);}catch(e){}}
    });
  }
  function removeLocalMedia(id,cb){
    var pairs=[["HD_PartyMediaDB","media_items"],["HD_PartyMediaQueueDB","outbox"]];
    var pending=pairs.length, done=false;
    function fin(){if(done)return;done=true;if(cb)try{cb();}catch(e){}}
    setTimeout(fin,900);
    for(var i=0;i<pairs.length;i++){
      (function(pair){
        try{
          var req=indexedDB.open(pair[0]);
          req.onerror=function(){pending--;if(pending<=0)fin();};
          req.onsuccess=function(){
            var db=req.result;
            try{
              if(!db.objectStoreNames.contains(pair[1])){pending--;if(pending<=0)fin();return;}
              var tx=db.transaction(pair[1],"readwrite");
              tx.objectStore(pair[1]).delete(id);
              tx.oncomplete=function(){pending--;if(pending<=0)fin();};
              tx.onerror=function(){pending--;if(pending<=0)fin();};
            }catch(e){pending--;if(pending<=0)fin();}
          };
        }catch(e){pending--;if(pending<=0)fin();}
      })(pairs[i]);
    }
    if(!pending)fin();
  }
  function removeGridCell(id){
    try{
      var cells=document.querySelectorAll("#hdAlbumGrid > [data-hd-media-id]");
      for(var i=0;i<cells.length;i++){if(cells[i].getAttribute("data-hd-media-id")===String(id)){cells[i].parentNode&&cells[i].parentNode.removeChild(cells[i]);}}
    }catch(e){}
  }
  function refreshAlbum(){
    try{if(typeof window.renderPartyAlbum==="function"){window.__hdAlbumForceCloud=true;window.renderPartyAlbum(true);}}catch(e){}
    try{if(window.HD_ALBUM_COMMENTS&&typeof window.HD_ALBUM_COMMENTS.refresh==="function")window.HD_ALBUM_COMMENTS.refresh();}catch(e){}
  }
  window.hdOpenAlbumMedia=function(item){
    if(!item)return;
    var old=document.getElementById("hdMediaModal");if(old&&old.parentNode)old.parentNode.removeChild(old);
    var oldFs=document.getElementById("hdMediaFullscreen");if(oldFs&&oldFs.parentNode)oldFs.parentNode.removeChild(oldFs);
    injectCss();
    var list=Array.isArray(window.__hdAlbumList)&&window.__hdAlbumList.length?window.__hdAlbumList:[item];
    var idx=-1;
    for(var i=0;i<list.length;i++){
      var x=list[i];
      if(x===item||(item.id&&x&&x.id===item.id)||(item.dataUrl&&x&&x.dataUrl===item.dataUrl)){idx=i;break;}
    }
    if(idx<0){list=[item];idx=0;}
    var cur=list[idx];
    window.__hdAlbumViewer={isOpen:function(){return !!document.getElementById("hdMediaModal");},currentId:function(){return cur&&cur.id||"";},close:function(){try{closeModal();}catch(e){}}};
    var suppressClickUntil=0;
    var fullEl=null,fullIdx=0,fsSuppressUntil=0;
    var busy=false;

    var modal=document.createElement("div");modal.id="hdMediaModal";modal.setAttribute("role","dialog");modal.setAttribute("aria-modal","true");modal.setAttribute("aria-label","Просмотр медиа");modal.style.cssText="position:fixed;inset:0;background:rgba(11,14,23,.94);z-index:10065;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;";
    var card=document.createElement("div");card.className="hd-mv-card";
    var topbar=document.createElement("div");topbar.className="hd-mv-top";
    var closeBtn=document.createElement("button");closeBtn.type="button";closeBtn.className="hd-mv-close";closeBtn.setAttribute("aria-label","Закрыть");closeBtn.title="Закрыть";closeBtn.innerHTML=svg("close");
    topbar.appendChild(closeBtn);
    var stage=document.createElement("div");stage.className="hd-mv-stage";
    var navRow=document.createElement("div");navRow.className="hd-mv-navrow";
    var prev=document.createElement("button");prev.type="button";prev.className="hd-mv-nav prev";prev.setAttribute("aria-label","Предыдущее фото");prev.title="Предыдущее фото";prev.innerHTML=svg("left");
    var next=document.createElement("button");next.type="button";next.className="hd-mv-nav next";next.setAttribute("aria-label","Следующее фото");next.title="Следующее фото";next.innerHTML=svg("right");
    var counter=document.createElement("div");counter.className="hd-mv-count";counter.setAttribute("aria-live","polite");
    navRow.appendChild(prev);navRow.appendChild(counter);navRow.appendChild(next);
    var actions=document.createElement("div");actions.className="hd-mv-actions";
    card.appendChild(topbar);card.appendChild(stage);card.appendChild(navRow);card.appendChild(actions);
    modal.appendChild(card);document.body.appendChild(modal);

    function mkBtn(action,label,icon,cls,handler){
      var b=document.createElement("button");b.type="button";b.className="hd-mv-btn"+(cls?" "+cls:"");b.setAttribute("data-hd-mv-action",action);b.setAttribute("aria-label",label);b.title=label;b.innerHTML=svg(icon);
      b.onclick=function(ev){ev.stopPropagation();if(busy)return;try{handler(ev);}catch(e){}};
      return b;
    }
    function saveCurrent(){if(cur&&typeof window.saveMediaDirect==="function")window.saveMediaDirect(cur);}
    function reportCurrent(){
      if(!cur)return;
      if(typeof window.hdReportContent!=="function"){toast("Не удалось открыть форму жалобы");return;}
      var _slug="";try{var _ae=window.hdGetActiveEvent&&window.hdGetActiveEvent();_slug=(_ae&&_ae.slug)||"";}catch(e){}
      window.hdReportContent(cur.id,"медиа",cur.author||"Гость",{dataUrl:cur.dataUrl,type:cur.type,name:cur.name,thumb:cur.thumb,eventId:cur.invitation_id||cur.invitationId||cur.eventId,eventSlug:_slug,authorUserId:cur.authorUserId||"",authorGuestCode:cur.authorGuestCode||""});
    }
    function afterDelete(item){
      try{if(window.hdAlbumMarkDeleted)window.hdAlbumMarkDeleted(item.id);}catch(e){}
      try{if(Array.isArray(window.__hdAlbumList))window.__hdAlbumList=window.__hdAlbumList.filter(function(x){return !x||String(x.id)!==String(item.id);});}catch(e){}
      removeGridCell(item.id);
      closeModal();
      toast("Медиа удалено");
      refreshAlbum();
    }
    function deleteCurrent(){
      if(busy||!cur)return;
      var item=cur;
      if(item.__cloud){
        busy=true;
        rpc("hd_album_delete_media",{p_media_id:String(item.id||""),p_guest_code:guestCode()||null}).then(function(res){
          busy=false;
          var d=res&&res.ok&&res.data?res.data:null;
          if(!d||!d.ok){
            var er=(d&&d.error)||"";
            toast(er==="FORBIDDEN"?"Нет прав для удаления этого медиа":er==="AUTH_REQUIRED"?"Войдите, чтобы удалить медиа":er==="NOT_FOUND"?"Медиа уже удалено":"Не удалось удалить медиа");
            if(er==="NOT_FOUND")afterDelete(item);
            return;
          }
          afterDelete(item);
        }).catch(function(){busy=false;toast("Нет соединения. Попробуйте ещё раз");});
      }else{
        busy=true;
        removeLocalMedia(item.id,function(){busy=false;afterDelete(item);});
      }
    }
    function banCurrent(){
      if(busy||!cur)return;
      var item=cur;busy=true;
      rpc("hd_album_ban_guest",{p_media_id:String(item.id||""),p_reason:"Бан организатором"}).then(function(res){
        busy=false;
        var d=res&&res.ok&&res.data?res.data:null;
        if(!d||!d.ok){
          var er=(d&&d.error)||"";
          toast(er==="FORBIDDEN"?"Только организатор может забанить гостя":er==="AUTH_REQUIRED"?"Войдите как организатор":er==="NOT_FOUND"?"Медиа не найдено":"Не удалось забанить гостя");
          return;
        }
        var list=(window.__hdAlbumList||[]).slice();
        for(var i=0;i<list.length;i++){
          if(list[i]&&window.hdSameAuthor&&window.hdSameAuthor(list[i],item)){
            if(window.hdAlbumMarkDeleted)window.hdAlbumMarkDeleted(list[i].id);
            if(!list[i].__cloud)removeLocalMedia(list[i].id);
          }
        }
        closeModal();
        toast(d.deleted>0?("Гость забанен. Скрыто фото: "+d.deleted):"Гость забанен");
        refreshAlbum();
      }).catch(function(){busy=false;toast("Нет соединения. Попробуйте ещё раз");});
    }
    function sendBlockAlert(item){
      try{
        var ae=window.hdGetActiveEvent&&window.hdGetActiveEvent()||{};
        var inv=String(item.invitation_id||item.invitationId||item.eventId||ae.id||"");
        var thumb=String(item.thumb||""), url=String(item.dataUrl||"");
        var ctx={page:"album",action:"block_author",block_reason:"Пользователь заблокировал автора и скрыл его фото и комментарии",reported_author:String(item.author||"Гость").slice(0,80),author_user_id:String(item.authorUserId||"").slice(0,64),author_guest_code:String(item.authorGuestCode||"").slice(0,64),invitation_id:validUuid(inv)?inv.slice(0,64):"",event_slug:String(ae.slug||"").slice(0,80),media_name:String(item.name||"").slice(0,80),media_type:item.type==="video"?"video":"image",media_thumb:/^https?:\/\//i.test(thumb)?thumb.slice(0,1500):"",media_url:/^https?:\/\//i.test(url)?url.slice(0,1500):""};
        try{var s=window.HD_CLOUD&&typeof window.HD_CLOUD.getSession==="function"?window.HD_CLOUD.getSession():null;var u=s&&s.user||{};ctx.user_name=String(u.name||u.full_name||"").slice(0,80);ctx.user_email=String(u.email||"").slice(0,120);}catch(e){}
        rpc("hd_album_block_alert",{p_media_id:String(item.id||"").slice(0,120),p_context:ctx}).catch(function(){});
      }catch(e){}
    }
    function blockCurrent(){
      if(!cur)return;
      var item=cur;
      try{if(typeof window.hdBlockAuthorIdentity==="function")window.hdBlockAuthorIdentity(item);}catch(e){}
      try{if(Array.isArray(window.__hdAlbumList))window.__hdAlbumList=window.__hdAlbumList.filter(function(x){return !x||!(window.hdSameAuthor&&window.hdSameAuthor(x,item));});}catch(e){}
      closeModal();
      try{if(typeof window.renderPartyAlbum==="function")window.renderPartyAlbum(true);}catch(e){}
      try{if(window.HD_ALBUM_COMMENTS&&typeof window.HD_ALBUM_COMMENTS.refresh==="function")window.HD_ALBUM_COMMENTS.refresh();}catch(e){}
      try{document.dispatchEvent(new CustomEvent("hd-blocked-changed"));}catch(e){}
      toast("Автор заблокирован. Фото и комментарии скрыты");
      sendBlockAlert(item);
    }
    function renderActions(){
      if(!actions||!modal.parentNode||!cur)return;
      actions.innerHTML="";
      var author=isAuthor(cur);
      if(author){
        actions.appendChild(mkBtn("save","Скачать","save","",saveCurrent));
        actions.appendChild(mkBtn("delete","Удалить","trash","danger",deleteCurrent));
        return;
      }
      var inv=invIdFor(cur);
      var st=inv?orgCache[orgKey(inv)]:null;
      var checking=!!inv&&(!st||!st.done);
      if(checking){
        actions.appendChild(mkBtn("save","Скачать","save","",saveCurrent));
        checkOrg(inv,function(){if(modal.parentNode)renderActions();});
        return;
      }
      var org=!!(st&&st.done&&st.val);
      if(org){
        actions.appendChild(mkBtn("save","Скачать","save","",saveCurrent));
        actions.appendChild(mkBtn("delete","Удалить","trash","danger",deleteCurrent));
        actions.appendChild(mkBtn("ban","Бан гостя","ban","danger",banCurrent));
      }else{
        actions.appendChild(mkBtn("save","Скачать","save","",saveCurrent));
        actions.appendChild(mkBtn("report","Пожаловаться","alert","danger",reportCurrent));
        actions.appendChild(mkBtn("block","Заблокировать автора","block","",blockCurrent));
      }
    }

    function closeFullscreen(){
      if(!fullEl)return false;
      var el=fullEl;fullEl=null;
      var v=el.querySelector("video");if(v){try{v.pause()}catch(e){}try{v.removeAttribute("src");v.load()}catch(e){}}
      if(el.parentNode)el.parentNode.removeChild(el);
      if(window.hdCloseMediaFullscreen===closeFullscreen){try{delete window.hdCloseMediaFullscreen;}catch(e){window.hdCloseMediaFullscreen=null;}}
      return true;
    }
    function onKey(ev){
      if(ev.key==="Escape"||ev.keyCode===27){
        ev.preventDefault();ev.stopPropagation();
        if(fullEl)closeFullscreen();else closeModal();
        return;
      }
      if(fullEl&&(ev.key==="ArrowLeft"||ev.key==="ArrowRight"||ev.keyCode===37||ev.keyCode===39)){
        ev.preventDefault();ev.stopPropagation();
        var dir=(ev.key==="ArrowLeft"||ev.keyCode===37)?-1:1;
        showFull(fullIdx+dir);
      }
    }
    function closeModal(){
      if(fullEl)closeFullscreen();
      document.removeEventListener("keydown",onKey,true);
      var v=stage.querySelector("video");if(v){try{v.pause()}catch(e){}
        try{v.removeAttribute("src");v.load()}catch(e){}}
      if(modal.parentNode)modal.parentNode.removeChild(modal);
    }
    closeBtn.onclick=function(ev){ev.stopPropagation();closeModal();};
    modal.onclick=function(ev){if(ev.target===modal)closeModal();};

    function show(n){
      if(!list.length)return;
      n=((n%list.length)+list.length)%list.length;idx=n;cur=list[idx];busy=false;
      var oldMedia=stage.querySelector(".hd-mv-media");
      if(oldMedia){
        if(oldMedia.tagName==="VIDEO"){try{oldMedia.pause()}catch(e){}try{oldMedia.removeAttribute("src");oldMedia.load()}catch(e){}}
        if(oldMedia.parentNode)oldMedia.parentNode.removeChild(oldMedia);
      }
      var media=document.createElement(cur.type==="video"?"video":"img");
      media.className="hd-mv-media";
      if(cur.type==="video"){media.controls=true;media.autoplay=true;media.playsInline=true;media.preload="metadata";}
      else{
        media.style.cursor="zoom-in";
        media.addEventListener("click",function(ev){ev.stopPropagation();if(Date.now()<suppressClickUntil)return;openFullscreen();});
      }
      media.src=cur.dataUrl;
      if(media.tagName!=="VIDEO")media.draggable=false;
      stage.insertBefore(media,stage.firstChild);
      var multi=list.length>1;
      navRow.style.display=multi?"flex":"none";
      counter.textContent=multi?((idx+1)+" / "+list.length):"";
      stage.setAttribute("aria-label",(cur.type==="video"?"Видео":"Фото")+" "+(idx+1)+" из "+list.length);
      renderActions();
    }
    prev.onclick=function(ev){ev.stopPropagation();show(idx-1);};
    next.onclick=function(ev){ev.stopPropagation();show(idx+1);};

    function openFullscreen(){
      if(fullEl||cur.type==="video")return;
      fullIdx=idx;
      var fs=document.createElement("div");fs.id="hdMediaFullscreen";fs.setAttribute("role","dialog");fs.setAttribute("aria-modal","true");fs.setAttribute("aria-label","Полноэкранный просмотр");
      var fsTop=document.createElement("div");fsTop.className="hd-fs-top";
      var fsClose=document.createElement("button");fsClose.type="button";fsClose.className="hd-fs-close";fsClose.setAttribute("aria-label","Закрыть полноэкранный просмотр");fsClose.title="Закрыть";fsClose.innerHTML=svg("close");
      fsTop.appendChild(fsClose);
      var fsStage=document.createElement("div");fsStage.className="hd-fs-stage";
      var fsNavRow=document.createElement("div");fsNavRow.className="hd-fs-navrow";
      var fsPrev=document.createElement("button");fsPrev.type="button";fsPrev.className="hd-fs-nav prev";fsPrev.setAttribute("aria-label","Предыдущее фото");fsPrev.title="Предыдущее фото";fsPrev.innerHTML=svg("left");
      var fsNext=document.createElement("button");fsNext.type="button";fsNext.className="hd-fs-nav next";fsNext.setAttribute("aria-label","Следующее фото");fsNext.title="Следующее фото";fsNext.innerHTML=svg("right");
      var fsCounter=document.createElement("div");fsCounter.className="hd-fs-count";fsCounter.setAttribute("aria-live","polite");
      fsNavRow.appendChild(fsPrev);fsNavRow.appendChild(fsCounter);fsNavRow.appendChild(fsNext);
      fs.appendChild(fsTop);fs.appendChild(fsStage);fs.appendChild(fsNavRow);
      document.body.appendChild(fs);
      fullEl=fs;
      window.hdCloseMediaFullscreen=closeFullscreen;

      function showFull(n){
        if(!list.length)return;
        n=((n%list.length)+list.length)%list.length;fullIdx=n;
        var it=list[fullIdx];
        var oldMedia=fsStage.querySelector(".hd-fs-media");
        if(oldMedia){
          if(oldMedia.tagName==="VIDEO"){try{oldMedia.pause()}catch(e){}try{oldMedia.removeAttribute("src");oldMedia.load()}catch(e){}}
          if(oldMedia.parentNode)oldMedia.parentNode.removeChild(oldMedia);
        }
        var media=document.createElement(it.type==="video"?"video":"img");
        media.className="hd-fs-media";
        if(it.type==="video"){media.controls=true;media.autoplay=true;media.playsInline=true;media.preload="metadata";}
        media.src=it.dataUrl;
        if(media.tagName!=="VIDEO")media.draggable=false;
        fsStage.appendChild(media);
        var multi=list.length>1;
        fsNavRow.style.display=multi?"flex":"none";
        fsCounter.textContent=multi?((fullIdx+1)+" / "+list.length):"";
        fsStage.setAttribute("aria-label",(it.type==="video"?"Видео":"Фото")+" "+(fullIdx+1)+" из "+list.length);
      }
      fsClose.onclick=function(ev){ev.stopPropagation();closeFullscreen();};
      fsPrev.onclick=function(ev){ev.stopPropagation();showFull(fullIdx-1);};
      fsNext.onclick=function(ev){ev.stopPropagation();showFull(fullIdx+1);};

      var fsx=0,fsy=0,fsdown=false;
      if(window.PointerEvent){
        fsStage.addEventListener("pointerdown",function(ev){if(ev.target&&ev.target.closest&&ev.target.closest("button"))return;if(ev.button!==undefined&&ev.button!==0)return;fsx=ev.clientX;fsy=ev.clientY;fsdown=true;try{fsStage.setPointerCapture&&fsStage.setPointerCapture(ev.pointerId)}catch(e){}},{passive:true});
        fsStage.addEventListener("pointerup",function(ev){if(!fsdown)return;fsdown=false;try{fsStage.releasePointerCapture&&fsStage.releasePointerCapture(ev.pointerId)}catch(e){}var dx=ev.clientX-fsx,dy=ev.clientY-fsy;if(list.length>1&&Math.abs(dx)>=40&&Math.abs(dx)>Math.abs(dy)*1.2){ev.preventDefault();fsSuppressUntil=Date.now()+400;showFull(fullIdx+(dx<0?1:-1));}},{passive:false});
        fsStage.addEventListener("pointercancel",function(){fsdown=false;},{passive:true});
      }else{
        fsStage.addEventListener("touchstart",function(ev){if(!ev.touches||!ev.touches.length)return;fsx=ev.touches[0].clientX;fsy=ev.touches[0].clientY;fsdown=true;},{passive:true});
        fsStage.addEventListener("touchend",function(ev){if(!fsdown)return;fsdown=false;var t=ev.changedTouches&&ev.changedTouches[0];if(!t)return;var dx=t.clientX-fsx,dy=t.clientY-fsy;if(list.length>1&&Math.abs(dx)>=40&&Math.abs(dx)>Math.abs(dy)*1.2){fsSuppressUntil=Date.now()+400;showFull(fullIdx+(dx<0?1:-1));}},{passive:true});
      }
      showFull(fullIdx);
    }

    stage.addEventListener("click",function(ev){if(ev.target===stage&&Date.now()>=suppressClickUntil)closeModal();});
    var sx=0,sy=0,down=false;
    if(window.PointerEvent){
      stage.addEventListener("pointerdown",function(ev){if(ev.target&&ev.target.closest&&ev.target.closest("button"))return;if(ev.button!==undefined&&ev.button!==0)return;sx=ev.clientX;sy=ev.clientY;down=true;try{stage.setPointerCapture&&stage.setPointerCapture(ev.pointerId)}catch(e){}},{passive:true});
      stage.addEventListener("pointerup",function(ev){if(!down)return;down=false;try{stage.releasePointerCapture&&stage.releasePointerCapture(ev.pointerId)}catch(e){}var dx=ev.clientX-sx,dy=ev.clientY-sy;if(list.length>1&&Math.abs(dx)>=40&&Math.abs(dx)>Math.abs(dy)*1.2){ev.preventDefault();suppressClickUntil=Date.now()+400;show(dx<0?idx+1:idx-1);}},{passive:false});
      stage.addEventListener("pointercancel",function(){down=false;},{passive:true});
    }else{
      stage.addEventListener("touchstart",function(ev){if(!ev.touches||!ev.touches.length)return;sx=ev.touches[0].clientX;sy=ev.touches[0].clientY;down=true;},{passive:true});
      stage.addEventListener("touchend",function(ev){if(!down)return;down=false;var t=ev.changedTouches&&ev.changedTouches[0];if(!t)return;var dx=t.clientX-sx,dy=t.clientY-sy;if(list.length>1&&Math.abs(dx)>=40&&Math.abs(dx)>Math.abs(dy)*1.2){suppressClickUntil=Date.now()+400;show(dx<0?idx+1:idx-1);}},{passive:true});
    }
    document.addEventListener("keydown",onKey,true);
    show(idx);
  };
})();
