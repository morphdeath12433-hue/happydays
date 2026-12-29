!function () {
  if (document.getElementById("hdSafeAreaCss")) return;
  var st = document.createElement("style");
  st.id = "hdSafeAreaCss";
  st.textContent = [
    ".modal-backdrop { padding: calc(18px + env(safe-area-inset-top, 0px)) calc(18px + env(safe-area-inset-right, 0px)) calc(env(safe-area-inset-bottom, 0px) + 24px) calc(18px + env(safe-area-inset-left, 0px)) !important; box-sizing: border-box !important; }",
    ".modal-backdrop > .modal-box, .modal-backdrop > .modal-card { max-height: 100% !important; overflow-y: auto !important; box-sizing: border-box !important; }",
    "#authGate, #authGate.hd-auth-gate { padding: calc(20px + env(safe-area-inset-top, 0px)) calc(20px + env(safe-area-inset-right, 0px)) calc(env(safe-area-inset-bottom, 0px) + 24px) calc(20px + env(safe-area-inset-left, 0px)) !important; box-sizing: border-box !important; }",
    "#authGate > div { max-height: 100% !important; overflow-y: auto !important; box-sizing: border-box !important; }",
    "#hdUpdateModal { padding: calc(18px + env(safe-area-inset-top, 0px)) calc(18px + env(safe-area-inset-right, 0px)) calc(env(safe-area-inset-bottom, 0px) + 24px) calc(18px + env(safe-area-inset-left, 0px)) !important; box-sizing: border-box !important; }",
    "#hdUpdateModal .hd-upd-card { max-height: 100% !important; }",
    "#hdProfileModal { padding: calc(18px + env(safe-area-inset-top, 0px)) calc(18px + env(safe-area-inset-right, 0px)) calc(env(safe-area-inset-bottom, 0px) + 24px) calc(18px + env(safe-area-inset-left, 0px)) !important; box-sizing: border-box !important; }",
    "#hdProfileModal .hd-profile-card { max-height: 100% !important; }",
    "#hdVipModal { padding: calc(18px + env(safe-area-inset-top, 0px)) calc(18px + env(safe-area-inset-right, 0px)) calc(env(safe-area-inset-bottom, 0px) + 24px) calc(18px + env(safe-area-inset-left, 0px)) !important; box-sizing: border-box !important; }",
    "#hdVipModal .hd-vip-card { max-height: 100% !important; overflow-y: auto !important; box-sizing: border-box !important; }",
    ".hd-sheet-overlay { padding-top: env(safe-area-inset-top, 0px) !important; padding-left: env(safe-area-inset-left, 0px) !important; padding-right: env(safe-area-inset-right, 0px) !important; box-sizing: border-box !important; }",
    ".hd-sheet { max-height: calc(100dvh - env(safe-area-inset-top, 0px) - 8px) !important; }",
    ".hd-sheet.full { height: calc(100dvh - env(safe-area-inset-top, 0px) - 8px) !important; max-height: calc(100dvh - env(safe-area-inset-top, 0px) - 8px) !important; }",
    ".hd-sheet-body { padding-bottom: calc(env(safe-area-inset-bottom, 0px) + 24px) !important; }",
    "#hdPremiumModal { padding-top: env(safe-area-inset-top, 0px) !important; box-sizing: border-box !important; }",
    "#hdPremiumModal .hd-premium-sheet { max-height: min(50vh, calc(100dvh - env(safe-area-inset-top, 0px) - 8px)) !important; }",
    "#hdPremiumModal .hd-premium-inner { padding-left: calc(20px + env(safe-area-inset-left, 0px)) !important; padding-right: calc(20px + env(safe-area-inset-right, 0px)) !important; padding-bottom: calc(env(safe-area-inset-bottom, 0px) + 24px) !important; }",
    "#adModal.hd-shop-sheet-modal { padding-top: env(safe-area-inset-top, 0px) !important; box-sizing: border-box !important; }",
    "#adModalContent.hd-shop-sheet { max-height: min(78vh, calc(100dvh - env(safe-area-inset-top, 0px) - 8px)) !important; padding-left: calc(18px + env(safe-area-inset-left, 0px)) !important; padding-right: calc(18px + env(safe-area-inset-right, 0px)) !important; padding-bottom: calc(env(safe-area-inset-bottom, 0px) + 24px) !important; }",
    "#hdTravelModal { padding: calc(16px + env(safe-area-inset-top, 0px)) calc(16px + env(safe-area-inset-right, 0px)) calc(env(safe-area-inset-bottom, 0px) + 24px) calc(16px + env(safe-area-inset-left, 0px)) !important; box-sizing: border-box !important; }",
    "#hdTravelModal > div { max-height: 100% !important; overflow-y: auto !important; box-sizing: border-box !important; }",
    "#hdBgBusy { padding: calc(20px + env(safe-area-inset-top, 0px)) calc(20px + env(safe-area-inset-right, 0px)) calc(env(safe-area-inset-bottom, 0px) + 24px) calc(20px + env(safe-area-inset-left, 0px)) !important; box-sizing: border-box !important; }",
    "#hdBgBusy > .hd-bgb-card { max-height: 100% !important; overflow-y: auto !important; box-sizing: border-box !important; }",
    ".hd-bgm-head { padding-top: calc(env(safe-area-inset-top, 0px) + 10px) !important; padding-left: calc(16px + env(safe-area-inset-left, 0px)) !important; padding-right: calc(16px + env(safe-area-inset-right, 0px)) !important; }",
    ".hd-bgm-foot { padding-bottom: calc(env(safe-area-inset-bottom, 0px) + 24px) !important; padding-left: calc(16px + env(safe-area-inset-left, 0px)) !important; padding-right: calc(16px + env(safe-area-inset-right, 0px)) !important; }",
    "#hdMediaModal { padding: calc(16px + env(safe-area-inset-top, 0px)) calc(16px + env(safe-area-inset-right, 0px)) calc(env(safe-area-inset-bottom, 0px) + 24px) calc(16px + env(safe-area-inset-left, 0px)) !important; box-sizing: border-box !important; }",
    "#hdMediaModal > div { max-height: 100% !important; overflow-y: auto !important; box-sizing: border-box !important; }",
    "#hdLiveCamModal { padding: calc(16px + env(safe-area-inset-top, 0px)) calc(16px + env(safe-area-inset-right, 0px)) calc(env(safe-area-inset-bottom, 0px) + 24px) calc(16px + env(safe-area-inset-left, 0px)) !important; box-sizing: border-box !important; }",
    "#hdSelfieLightbox { padding: calc(20px + env(safe-area-inset-top, 0px)) calc(20px + env(safe-area-inset-right, 0px)) calc(env(safe-area-inset-bottom, 0px) + 24px) calc(20px + env(safe-area-inset-left, 0px)) !important; box-sizing: border-box !important; }",
    "#deviceLockedOverlay { padding: calc(24px + env(safe-area-inset-top, 0px)) 24px calc(env(safe-area-inset-bottom, 0px) + 24px) !important; box-sizing: border-box !important; }",
    ".toast { bottom: calc(env(safe-area-inset-bottom, 0px) + 24px) !important; }",
    ".hd-t-toast { bottom: calc(env(safe-area-inset-bottom, 0px) + 96px) !important; }",
    ".screen-content { padding-top: max(16px, env(safe-area-inset-top, 0px)) !important; padding-bottom: max(96px, calc(84px + env(safe-area-inset-bottom, 0px))) !important; }",
    "#hdTView { padding-left: calc(16px + env(safe-area-inset-left, 0px)) !important; padding-right: calc(16px + env(safe-area-inset-right, 0px)) !important; }",
    "body.hd-t-main:not(.guest-fullscreen-mode) #hdTView { padding-bottom: calc(24px + env(safe-area-inset-bottom, 0px)) !important; }",
    "body.guest-fullscreen-mode #screenEditor, body.guest-fullscreen-mode #screenPhone { padding-bottom: env(safe-area-inset-bottom, 0px) !important; box-sizing: border-box !important; }"
  ].join("\n");
  document.head.appendChild(st);
}();
