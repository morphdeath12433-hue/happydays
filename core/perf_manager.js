window.HD_PERF={tasks:{}};
(function(){
  var running=false,modalCount=0,resumeCbs=[];
  function isPaused(){return document.hidden||modalCount>0;}
  function runResume(){for(var i=0;i<resumeCbs.length;i++){try{resumeCbs[i]()}catch(e){}}}
  function tick(ts){
    if(isPaused()){running=false;return;}
    var keys=Object.keys(window.HD_PERF.tasks);
    if(!keys.length){running=false;return;}
    for(var i=0;i<keys.length;i++){try{window.HD_PERF.tasks[keys[i]](ts)}catch(e){}}
    requestAnimationFrame(tick);
  }
  function start(){if(running||isPaused())return;running=true;requestAnimationFrame(tick);}
  window.HD_PERF.add=function(n,a){window.HD_PERF.tasks[n]=a;start();};
  window.HD_PERF.remove=function(e){delete window.HD_PERF.tasks[e];};
  window.hdPerf={
    isPaused:isPaused,
    notifyModal:function(name,open){
      if(open){modalCount++;return;}
      modalCount=Math.max(0,modalCount-1);
      if(!isPaused()){start();runResume();}
    },
    onResume:function(fn){if(typeof fn==='function')resumeCbs.push(fn);},
    watch:function(el,cb,opts){
      if(!el||typeof IntersectionObserver!=='function')return null;
      var io=new IntersectionObserver(function(entries){cb(!!(entries[0]&&entries[0].isIntersecting));},opts||{threshold:0.01});
      io.observe(el);return io;
    }
  };
  document.addEventListener('visibilitychange',function(){if(!document.hidden){start();runResume();}});
  window.isolateStartEffect=function(){var e=document.getElementById('selStartType'),t=e?e.value:'none',n={wax3d:'wax3dOverlay',fogglass:'fogGlassWrap',pinata:'pinataOverlay',curtains:'curtainOverlay',giftbox:'giftBoxOverlay'};Object.keys(n).forEach(function(k){var a=document.getElementById(n[k]);if(a&&k!==t)a.style.display='none';});};
  var n=document.getElementById('selStartType');if(n)n.addEventListener('change',window.isolateStartEffect);
})();