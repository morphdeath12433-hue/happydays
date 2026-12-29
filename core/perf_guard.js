!function(){
  var origSetInterval=window.setInterval;
  window.setInterval=function(fn,ms){
    var delay=ms;
    if(typeof ms==='number'&&ms>=180&&ms<=500)delay=1200;
    return origSetInterval.call(window,function(){
      if(document.hidden)return;
      if(window.hdPerf&&typeof window.hdPerf.isPaused==='function'&&window.hdPerf.isPaused())return;
      if(typeof fn==='function')return fn.apply(this,arguments);
    },delay);
  };
  var st=document.createElement('style');st.id='deepPerfOptCss';
  st.textContent='.step-card{contain:layout style}.phone-frame{contain:layout style paint}.g-card,.timer-box,.timer-inline,.timer-prog-card{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;box-shadow:none!important;border:1px solid #E6E8F0!important}body.hd-dark .g-card,body.hd-dark .timer-box,body.hd-dark .timer-inline,body.hd-dark .timer-prog-card{border-color:rgba(255,255,255,.08)!important}.hd-t-card:not(.hero):not(.hd-t-card.hd-events-empty),.hd-t-mcard,.hd-t-modcard,.hd-t-choice,.hd-t-themeopt,.hd-t-profile-card:not(.premium),.hd-prof-card,.hd-event-ctx,.hd-prof-item{box-shadow:none!important;border:1px solid #E6E8F0!important}body.hd-dark .hd-t-card:not(.hero):not(.hd-t-card.hd-events-empty),body.hd-dark .hd-t-mcard,body.hd-dark .hd-t-modcard,body.hd-dark .hd-t-choice,body.hd-dark .hd-t-themeopt,body.hd-dark .hd-t-profile-card:not(.premium),body.hd-dark .hd-prof-card,body.hd-dark .hd-event-ctx,body.hd-dark .hd-prof-item{border-color:rgba(255,255,255,.08)!important;box-shadow:none!important}';
  if(document.head)document.head.appendChild(st);else document.addEventListener('DOMContentLoaded',function(){document.head.appendChild(st);});
  setTimeout(function(){
    var t=window.updateAll;
    if(typeof t==='function'&&!t._batched){var e=false,n=function(){if(e)return;e=true;requestAnimationFrame(function(){e=false;if(!(window.hdPerf&&window.hdPerf.isPaused&&window.hdPerf.isPaused()))t();});};n._batched=true;window.updateAll=n;}
  },400);
}();