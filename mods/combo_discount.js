window.HD_ACTIVE_MODS=window.HD_ACTIVE_MODS||{};
if(window.HD_ACTIVE_MODS.combo_discount!==false){
window.HD_ACTIVE_MODS.combo_discount=!0;
!function(){function t(t){return t}if(window.HD&&"function"==typeof HD.addFilter)HD.registerModule("combo_discount",{init:function(){HD.addFilter("getCartItems",t,"combo_discount")},dispose:function(){}});else{var n=window.getCartItems;"function"==typeof n&&(window.getCartItems=function(){return n()})}}();
}
