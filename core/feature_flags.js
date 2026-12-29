!function(){
"use strict";
window.HD_ACTIVE_MODS=window.HD_ACTIVE_MODS||{};
var MAP=window.HD_MODULE_FLAG_MAP||{rows:{},extras:[],aliases:{},scriptForFlag:{},boot:{}};
var removedRows={};
var removedExtras={};
var controllerFlags={};
var stubFlags={};
var injected={};
var refreshing=false;
function isOn(name){
  var a=window.HD_ACTIVE_MODS;
  if(!a)return true;
  if(a[name]===false)return false;
  if(MAP.aliases&&MAP.aliases[name]&&a[MAP.aliases[name]]===false)return false;
  return true;
}
function rowActive(id){
  var mods=MAP.rows&&MAP.rows[id];
  if(mods&&mods.length){
    for(var i=0;i<mods.length;i++)if(!isOn(mods[i]))return false;
    return true;
  }
  return isOn(id);
}
function extraActive(item){
  var mods=item.mods||[];
  for(var i=0;i<mods.length;i++)if(!isOn(mods[i]))return false;
  return true;
}
function restoreRecord(rec){
  if(!rec||!rec.node)return false;
  var parent=rec.parent;
  if(!parent)return false;
  try{
    if(rec.next&&rec.next.parentNode===parent)parent.insertBefore(rec.node,rec.next);
    else parent.appendChild(rec.node);
    return true;
  }catch(e){return false;}
}
function removeTarget(el,wrap){
  if(!el||!el.parentNode)return null;
  var target=el;
  if(wrap){
    var g=el.closest?el.closest(wrap):null;
    if(g)target=g;
  }else if(el.closest){
    var row=el.closest(".toggle-row");
    if(row)target=row;
  }
  if(!target||!target.parentNode)return null;
  var rec={node:target,parent:target.parentNode,next:target.nextSibling};
  try{target.parentNode.removeChild(target);}catch(e){return null;}
  return rec;
}
function syncRows(){
  var changed=false;
  var keys=Object.keys(MAP.rows||{});
  for(var i=0;i<keys.length;i++){
    var id=keys[i];
    var el=document.getElementById(id);
    if(rowActive(id)){
      if(removedRows[id]){
        if(restoreRecord(removedRows[id])){delete removedRows[id];changed=true;}
      }
    }else{
      if(el&&!removedRows[id]){
        var rec=removeTarget(el);
        if(rec){removedRows[id]=rec;changed=true;}
      }
    }
  }
  var extras=MAP.extras||[];
  for(var j=0;j<extras.length;j++){
    var item=extras[j];
    var key="x"+j;
    if(extraActive(item)){
      if(removedExtras[key]){
        if(restoreRecord(removedExtras[key])){delete removedExtras[key];changed=true;}
      }
    }else{
      var els=document.querySelectorAll(item.sel);
      if(els&&els.length&&!removedExtras[key]){
        var r=removeTarget(els[0],item.wrap);
        if(r){removedExtras[key]=r;changed=true;}
      }
    }
  }
  var all=document.querySelectorAll("#screenEditor .toggle-row input[type=checkbox][id]");
  for(var k=0;k<all.length;k++){
    var cid=all[k].id;
    if(MAP.rows&&MAP.rows[cid])continue;
    if(window.HD_ACTIVE_MODS&&window.HD_ACTIVE_MODS[cid]===false){
      if(!removedRows[cid]){
        var rr=removeTarget(all[k]);
        if(rr){removedRows[cid]=rr;changed=true;}
      }
    }else if(removedRows[cid]){
      if(restoreRecord(removedRows[cid])){delete removedRows[cid];changed=true;}
    }
  }
  return changed;
}
function refreshShell(){
  if(refreshing)return;
  var nav=document.querySelector('[data-hdt-nav="modules"]');
  if(!nav)return;
  if(!nav.classList.contains("active")&&!document.querySelectorAll("[data-t='mod-toggle']").length)return;
  refreshing=true;
  try{
    if(nav.classList.contains("active"))nav.click();
    else if(typeof window.hdRefreshShell==="function")window.hdRefreshShell();
  }catch(e){}
  refreshing=false;
}
function apply(){
  var changed=syncRows();
  if(changed)refreshShell();
  return changed;
}
function injectScript(flag){
  if(injected[flag])return;
  var path=MAP.scriptForFlag&&MAP.scriptForFlag[flag];
  if(!path)return;
  injected[flag]=true;
  var src=path;
  var scripts=document.querySelectorAll("script[src]");
  for(var i=0;i<scripts.length;i++){
    var s=scripts[i].getAttribute("src")||"";
    if(s.indexOf(path)===0||s.indexOf("/"+path)>=0){src=s;break;}
  }
  try{
    var sc=document.createElement("script");
    sc.src=src;
    sc.defer=true;
    sc.setAttribute("data-hd-lazy-module",flag);
    document.head.appendChild(sc);
  }catch(e){}
}
function registerControllers(){
  if(!window.HD||typeof HD.registerModule!=="function")return;
  var set={};
  var keys=Object.keys(MAP.rows||{});
  for(var i=0;i<keys.length;i++){
    var mods=MAP.rows[keys[i]]||[];
    for(var j=0;j<mods.length;j++)set[mods[j]]=true;
  }
  var extras=MAP.extras||[];
  for(var x=0;x<extras.length;x++){
    var em=extras[x].mods||[];
    for(var y=0;y<em.length;y++)set[em[y]]=true;
  }
  Object.keys(set).forEach(function(flag){
    if(HD.isRegistered(flag))return;
    var on=isOn(flag);
    MD(flag,on);
  });
  function MD(flag,on){
    controllerFlags[flag]=true;
    if(MAP.scriptForFlag&&MAP.scriptForFlag[flag]&&MAP.boot&&MAP.boot[flag]===false)stubFlags[flag]=true;
    HD.registerModule(flag,{
      enabled:on,
      init:function(){apply();},
      dispose:function(){apply();}
    });
  }
}
window.HD_onModuleFlagChanged=function(name,value){
  var target=(MAP.aliases&&MAP.aliases[name])||name;
  if(window.HD){
    try{
      if(controllerFlags[target]||stubFlags[target]){
        if(value===false){
          if(HD.isRegistered(target))HD.disable(target);
        }else{
          if(HD.isRegistered(target)&&!HD.isEnabled(target))HD.enable(target);
          if(stubFlags[target])injectScript(target);
        }
      }else if(HD.isRegistered(target)&&value===true&&!HD.isEnabled(target)){
        try{HD.enable(target);}catch(e){}
      }
    }catch(e){}
  }
  window.HD_applyScheduled=true;
  setTimeout(function(){
    window.HD_applyScheduled=false;
    apply();
  },0);
};
window.HD_applyFeatureFlags=apply;
registerControllers();
apply();
setTimeout(apply,120);
if(document.readyState==="loading"){
  document.addEventListener("DOMContentLoaded",function(){setTimeout(apply,30);});
}
}();
