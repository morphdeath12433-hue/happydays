!function () {
  if (document.getElementById("hdDesignSystemCss")) return;
  var css = [
    ":root{--accent:#6366F1;--accent-fg:#FFFFFF;--hd-bg:#F4F5F9;--hd-card:#FFFFFF;--hd-border:#E6E8F0;--hd-text:#111827;--hd-muted:#6B7280;--hd-accent:#6366F1;}",
    "html body{background:#F4F5F9!important;}",
    "html body.hd-dark{background:#0B0E17!important;--hd-bg:#0B0E17;--hd-card:#151A28;--hd-border:#232A3D;--hd-text:#F1F5F9;--hd-muted:#94A3B8;}",
    "body.hd-t-main{background:#F4F5F9!important;}",
    "body.hd-t-main.hd-dark{background:#0B0E17!important;}",
    "#hdTView{padding-top:16px!important;padding-left:calc(16px + env(safe-area-inset-left, 0px))!important;padding-right:calc(16px + env(safe-area-inset-right, 0px))!important;padding-bottom:calc(24px + env(safe-area-inset-bottom, 0px))!important;}",
    "#hdTView > .hd-t-desc{display:none!important;}",
    "#btnMusicToggle{display:none!important;}",
    "#hdTView .hd-t-card:not(.hero):not(.hd-t-admin-card):not(.hd-t-premium-card):not(.premium):not(.hd-events-empty){background:#FFFFFF!important;border-color:#E6E8F0!important;color:#111827!important;padding:12px!important;border-radius:20px!important;margin-top:12px!important;box-shadow:0 8px 22px rgba(17,24,39,.05)!important;}",
    "body.hd-dark #hdTView .hd-t-card:not(.hero):not(.hd-t-admin-card):not(.hd-t-premium-card):not(.premium):not(.hd-events-empty){background:#151A28!important;border-color:#232A3D!important;color:#F1F5F9!important;box-shadow:none!important;}",
    "#hdTView .hd-t-card.hero{padding:12px!important;border-radius:20px!important;margin-top:12px!important;background:linear-gradient(135deg,#4c1d95 0%,#6d28d9 45%,#c026d3 100%)!important;color:#FFFFFF!important;}",
    "#hdTView > .hd-t-desc + .hd-t-card:not(.hero):not(.hd-t-admin-card):not(.hd-t-premium-card):not(.premium){margin-top:0!important;}",
    "#hdTView > .hd-t-desc + .hd-t-card.hero{margin-top:0!important;}",
    "#hdTView .hd-t-mcard,#hdTView .hd-t-modcard,#hdTView .hd-t-choice,#hdTView .hd-t-themeopt,#hdTView .hd-t-profile-card:not(.premium){background:#FFFFFF!important;border-color:#E6E8F0!important;color:#111827!important;padding:12px!important;border-radius:20px!important;margin-top:12px!important;box-shadow:0 6px 18px rgba(17,24,39,.04)!important;}",
    "body.hd-dark #hdTView .hd-t-mcard,body.hd-dark #hdTView .hd-t-modcard,body.hd-dark #hdTView .hd-t-choice,body.hd-dark #hdTView .hd-t-themeopt,body.hd-dark #hdTView .hd-t-profile-card:not(.premium){background:#151A28!important;border-color:#232A3D!important;color:#F1F5F9!important;box-shadow:none!important;}",
    "#hdTView .hd-t-mcard.on,#hdTView .hd-t-modcard.on,#hdTView .hd-t-choice.selected,#hdTView .hd-t-themeopt.selected{border-color:#6366F1!important;}",
    "#hdTView .hd-t-mcard.on,#hdTView .hd-t-choice.selected{background:#F3F4FF!important;}",
    "body.hd-dark #hdTView .hd-t-mcard.on,body.hd-dark #hdTView .hd-t-choice.selected{background:#1B2140!important;}",
    "#hdTView .hd-t-profile-card.premium{padding:12px!important;border-radius:20px!important;margin-top:12px!important;}",
    "#hdTView .hd-t-premium-card{padding:12px!important;border-radius:20px!important;margin:0 0 12px!important;}",
    "#hdTView .hd-t-mhero{background:linear-gradient(135deg,#4c1d95 0%,#6d28d9 45%,#c026d3 100%)!important;color:#FFFFFF!important;border:none!important;border-radius:20px!important;padding:12px!important;margin-top:12px!important;box-shadow:0 16px 34px rgba(109,40,217,.28)!important;}",
    "body.hd-dark #hdTView .hd-t-mhero{background:linear-gradient(135deg,#4c1d95 0%,#6d28d9 45%,#c026d3 100%)!important;color:#FFFFFF!important;border:none!important;box-shadow:0 16px 34px rgba(109,40,217,.28)!important;}",
    "#hdTView .hd-t-mhero h2{color:#FFFFFF!important;}",
    "#hdTView .hd-t-mhero p{color:#FFFFFF!important;opacity:.9!important;}",
    "#hdTView .hd-t-mhero .hd-t-pill{background:rgba(255,255,255,.18)!important;color:#FFFFFF!important;}",
    "#hdTView .hd-t-mhero .hd-t-pill.warm{background:rgba(253,224,71,.25)!important;color:#FEF08A!important;}", "#hdTView .hd-t-card.hero::after,#hdTView .hd-t-mhero::after{content:''!important;position:absolute!important;right:-60px!important;top:-60px!important;width:200px!important;height:200px!important;border-radius:50%!important;background:radial-gradient(circle,rgba(253,224,71,.35),transparent 65%)!important;pointer-events:none!important;z-index:0!important;}",
    "#hdTView .hd-t-card.hd-events-empty{position:relative!important;overflow:hidden!important;background:linear-gradient(135deg,#4c1d95 0%,#6d28d9 45%,#c026d3 100%)!important;border:none!important;border-radius:20px!important;padding:16px!important;box-shadow:0 16px 34px rgba(109,40,217,.28)!important;color:#ffffff!important;margin-top:10px!important;}",
    "body.hd-dark #hdTView .hd-t-card.hd-events-empty{background:linear-gradient(135deg,#4c1d95 0%,#6d28d9 45%,#c026d3 100%)!important;color:#ffffff!important;border:none!important;box-shadow:0 16px 34px rgba(109,40,217,.28)!important;}",
    "#hdTView .hd-t-card.hd-events-empty::after{content:''!important;position:absolute!important;right:-60px!important;top:-60px!important;width:200px!important;height:200px!important;border-radius:50%!important;background:radial-gradient(circle,rgba(253,224,71,.35),transparent 65%)!important;pointer-events:none!important;z-index:0!important;}",
    "#hdTView .hd-t-card.hd-events-empty>*{position:relative!important;z-index:1!important;}",
    "#hdTView .hd-events-empty h3{color:#ffffff!important;}",
    "#hdTView .hd-events-empty .hd-t-help{color:rgba(255,255,255,.86)!important;}",
    "#hdTView .hd-events-empty .hd-t-btn{min-height:38px!important;border-radius:12px!important;background:#ffffff!important;border:1px solid rgba(255,255,255,.5)!important;color:#4c1d95!important;box-shadow:none!important;}",
    "body.hd-dark #hdTView .hd-events-empty .hd-t-btn{background:#ffffff!important;border-color:rgba(255,255,255,.5)!important;color:#4c1d95!important;}",
    "#hdTView .hd-events-head{display:flex;flex-direction:column;gap:3px;margin-bottom:6px;}",
    "#hdTView .hd-events-title{font-size:16px!important;font-weight:800!important;line-height:1.2!important;color:#111827!important;}",
    "body.hd-dark #hdTView .hd-events-title{color:#f1f5f9!important;}",
    "#hdTView .hd-events-date{font-size:11px!important;font-weight:700!important;color:#6b7280!important;letter-spacing:.1px!important;}",
    "body.hd-dark #hdTView .hd-events-date{color:#94a3b8!important;}",
    "#hdTView .hd-events-card .hd-t-row.hd-events-actions{margin-top:8px!important;}",
    "#hdTView .hd-t-card .hd-t-btn:not(.hd-wiz-preview):not(.hd-t-switch),#hdTView .hd-t-mcard .hd-t-btn:not(.hd-t-switch),#hdTView .hd-t-modcard .hd-t-btn:not(.hd-t-switch),#hdTView .hd-t-card .hd-t-input,#hdTView .hd-t-card .hd-t-choice,#hdTView .hd-t-card .hd-t-themeopt,#hdTView .hd-t-card .hd-t-chip,#hdTView .hd-t-card .hd-t-answer,#hdTView .hd-t-card .hd-t-pill,#hdTView .hd-t-row .hd-t-btn{border-radius:8px!important;}",
    "#hdTView .hd-t-answer{padding:12px!important;border-radius:8px!important;margin-top:12px!important;background:#F8FAFC!important;border-color:#E6E8F0!important;}",
    "body.hd-dark #hdTView .hd-t-answer{background:#1B2130!important;border-color:#2A3248!important;}",
    "#hdTView .hd-t-grid{gap:12px!important;}",
    "html body #hdTView .hd-t-pollplaces{margin-top:12px!important;padding:12px!important;border-radius:12px!important;background:#F8FAFC!important;border:1px solid #E6E8F0!important;}",
    "html body.hd-dark #hdTView .hd-t-pollplaces{background:#1B2130!important;border-color:#2A3248!important;}",
    "#hdTView .hd-t-pollplaces-h{font-size:12px!important;font-weight:700!important;color:#6B7280!important;margin-bottom:4px!important;text-transform:uppercase!important;letter-spacing:.6px!important;}",
    "body.hd-dark #hdTView .hd-t-pollplaces-h{color:#94A3B8!important;}",
    "#hdTView .hd-t-pollrow{display:flex!important;gap:8px!important;align-items:center!important;margin-top:8px!important;}",
    "#hdTView .hd-t-pollrow .hd-t-input{flex:1 1 auto!important;min-width:0!important;margin:0!important;}",
    "#hdTView .hd-t-pollrow .hd-t-btn{flex:0 0 auto!important;white-space:nowrap!important;margin:0!important;}",
    "#hdTView .hd-t-pollrow-add{margin-top:10px!important;}",
    ".hd-rsvp-progress{margin:10px 0 12px!important;padding:12px!important;border-radius:14px!important;background:#F8FAFC!important;border:1px solid #E6E8F0!important;box-sizing:border-box!important;}",
    "body.hd-dark .hd-rsvp-progress{background:#1B2130!important;border-color:#2A3248!important;}",
    ".hd-rsvp-progress-head{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;margin-bottom:6px!important;font-size:12px!important;font-weight:800!important;color:#374151!important;}",
    "body.hd-dark .hd-rsvp-progress-head{color:#E2E8F0!important;}",
    ".hd-rsvp-progress-count{font-size:12px!important;font-weight:800!important;color:#6366F1!important;white-space:nowrap!important;}",
    ".hd-rsvp-progress-bar{height:8px!important;border-radius:999px!important;background:#E5E7EB!important;overflow:hidden!important;}",
    "body.hd-dark .hd-rsvp-progress-bar{background:#293247!important;}",
    ".hd-rsvp-progress-bar>span{display:block!important;height:100%!important;border-radius:999px!important;background:linear-gradient(90deg,#6366F1,#8B5CF6)!important;position:relative!important;overflow:hidden!important;transition:width .45s cubic-bezier(.2,.8,.2,1)!important;}",
    ".hd-rsvp-progress-text{margin-top:6px!important;font-size:12px!important;line-height:1.4!important;color:#4B5563!important;font-weight:600!important;}",
    "body.hd-dark .hd-rsvp-progress-text{color:#CBD5E1!important;}",
    ".hd-rsvp-progress.is-complete{background:#ECFDF5!important;border-color:#A7F3D0!important;}",
    "body.hd-dark .hd-rsvp-progress.is-complete{background:#0F2A22!important;border-color:#166534!important;}",
    ".hd-rsvp-progress.is-complete .hd-rsvp-progress-count{color:#047857!important;}",
    "body.hd-dark .hd-rsvp-progress.is-complete .hd-rsvp-progress-count{color:#6EE7B7!important;}",
    ".hd-rsvp-progress.is-complete .hd-rsvp-progress-bar>span{background:linear-gradient(90deg,#10B981,#34D399)!important;}",
    ".hd-rsvp-progress.is-complete .hd-rsvp-progress-text{color:#065F46!important;}",
    "body.hd-dark .hd-rsvp-progress.is-complete .hd-rsvp-progress-text{color:#A7F3D0!important;}",
    ".hd-rsvp-progress.is-extra{background:linear-gradient(135deg,#F5F3FF,#FEF3C7)!important;border-color:#DDD6FE!important;}",
    "body.hd-dark .hd-rsvp-progress.is-extra{background:linear-gradient(135deg,#1E1B4B,#3B2A14)!important;border-color:#6D28D9!important;}",
    ".hd-rsvp-progress.is-extra .hd-rsvp-progress-count{color:#7C3AED!important;}",
    "body.hd-dark .hd-rsvp-progress.is-extra .hd-rsvp-progress-count{color:#FDE68A!important;}",
    ".hd-rsvp-progress.is-extra .hd-rsvp-progress-bar>span{background:linear-gradient(90deg,#6366F1,#C026D3,#F59E0B)!important;}",
    ".hd-rsvp-progress.is-extra .hd-rsvp-progress-text{color:#6D28D9!important;}",
    "body.hd-dark .hd-rsvp-progress.is-extra .hd-rsvp-progress-text{color:#E9D5FF!important;}",
    ".hd-rsvp-progress.hd-rsvp-new{animation:hdRsvpPop .7s ease!important;}",
    ".hd-rsvp-progress.hd-rsvp-new .hd-rsvp-progress-bar>span::after{content:\"\"!important;position:absolute!important;inset:0!important;background:linear-gradient(90deg,transparent,rgba(255,255,255,.7),transparent)!important;animation:hdRsvpShine .85s ease!important;}",
    ".hd-rsvp-progress.hd-rsvp-new .hd-rsvp-progress-count{animation:hdRsvpCount .6s ease!important;}",
    "@keyframes hdRsvpPop{0%{transform:scale(1)}35%{transform:scale(1.025);box-shadow:0 10px 26px rgba(99,102,241,.25)}100%{transform:scale(1)}}",
    "@keyframes hdRsvpShine{from{transform:translateX(-100%)}to{transform:translateX(170%)}}",
    "@keyframes hdRsvpCount{0%{transform:scale(1)}40%{transform:scale(1.25)}100%{transform:scale(1)}}",
    "#hdTView .hd-t-field{margin-top:12px!important;}",
    "#hdTView .hd-t-settings{padding:12px 0!important;}",
    "#hdTView .hd-home-events-page{gap:12px!important;}",
    "#hdTView .hd-home-summary-scroll{gap:12px!important;}",
    "#hdTView .hd-home-summary-card{flex:0 0 calc((100% - 12px)/2)!important;min-width:calc((100% - 12px)/2)!important;width:calc((100% - 12px)/2)!important;padding:12px!important;border-radius:16px!important;background:#FFFFFF!important;border-color:#E6E8F0!important;}",
    "body.hd-dark #hdTView .hd-home-summary-card{background:#151A28!important;border-color:#232A3D!important;}",
    "#hdTView .hd-home-eventtile{padding:12px!important;border-radius:16px!important;}",
    "#hdTView .hd-home-eventtile:not(.next):not(.invited){background:#FFFFFF!important;border-color:#E6E8F0!important;}",
    "body.hd-dark #hdTView .hd-home-eventtile:not(.next):not(.invited){background:#151A28!important;border-color:#232A3D!important;}",
    "#viewTimerCards .timer-box{padding:10px 4px!important;border-radius:12px!important;}",
    "#viewTimerCards .timer-box > div:first-child{font-size:30px!important;font-weight:900!important;line-height:1!important;letter-spacing:-.6px!important;}",
    "#viewTimerCards .timer-box > div:nth-child(2){font-size:10px!important;font-weight:700!important;opacity:.55!important;margin-top:3px!important;letter-spacing:.4px!important;text-transform:lowercase!important;}",
    "#viewTimerInline{font-size:24px!important;font-weight:900!important;letter-spacing:1px!important;}",
    "#viewTimerOval > div:first-of-type{font-size:18px!important;font-weight:900!important;}",
    "#viewTimerOval > div:last-of-type{font-size:10px!important;opacity:.55!important;}",
    "#viewTimerRound > div:first-of-type{font-size:20px!important;font-weight:900!important;}",
    "#viewTimerRound > div:last-of-type{font-size:11px!important;opacity:.55!important;}",
    ".hd-sheet-grip{flex-direction:column!important;align-items:center!important;gap:4px!important;padding:8px 0 5px!important;}",
    ".hd-sheet-grip::before{content:''!important;display:block!important;width:10px!important;height:10px!important;border-top:1.5px solid #94a3b8!important;border-left:1.5px solid #94a3b8!important;transform:rotate(45deg)!important;border-radius:1px!important;opacity:.8!important;margin-bottom:-2px!important;}",
    "body.hd-dark .hd-sheet-grip::before{border-color:#64748b!important;}",
    ".hd-t-btn.danger,body.hd-dark .hd-t-btn.danger{background:#DC2626!important;color:#FFFFFF!important;border:1px solid #DC2626!important;}",
    "body.hd-dark .hd-t-btn.danger{background:#DC2626!important;color:#FFFFFF!important;border-color:#DC2626!important;}",
    "#hdTView .hd-t-doclinks a[href=\"account-delete.html\"]{color:#F87171!important;font-weight:800!important;}",
    ".hd-t-recbtn{background:#6366F1!important;box-shadow:0 6px 16px rgba(99,102,241,.28)!important;}",
    ".hd-t-recbtn.rec{background:#6366F1!important;filter:brightness(.9);}",
    ".hd-home-summary-stat.bad b,.hd-sheet-stat.bad b,.hd-t-tag.no,.hd-t-av.no{color:#F87171!important;}",
    ".hd-t-tag.no,.hd-t-av.no{background:rgba(248,113,113,.14)!important;}",
    ".btn-yes,.btn-open-env,.guest-chip.selected{color:var(--accent-fg,#FFFFFF)!important;}"
  ].join("\n");
  var st = document.createElement("style");
  st.id = "hdDesignSystemCss";
  st.textContent = css;
  document.head.appendChild(st);

  function resolveRGB(color) {
    try {
      var c = document.createElement("canvas");
      c.width = 1;
      c.height = 1;
      var x = c.getContext("2d");
      x.fillStyle = "#000000";
      x.fillStyle = String(color || "").trim() || "#6366F1";
      x.fillRect(0, 0, 1, 1);
      var d = x.getImageData(0, 0, 1, 1).data;
      return [d[0], d[1], d[2], d[3]];
    } catch (e) {
      return [99, 102, 241, 1];
    }
  }
  function relLum(rgb) {
    function f(c) {
      c = c / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    }
    return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2]);
  }
  function contrastText(color) {
    var bg = resolveRGB(color);
    var L = relLum(bg);
    var darkL = relLum([17, 24, 39]);
    var withWhite = 1.05 / (L + 0.05);
    var withDark = (L + 0.05) / (darkL + 0.05);
    return withDark >= withWhite ? "#111827" : "#FFFFFF";
  }
  window.hdContrastText = contrastText;

  function applyAccentContrast() {
    var root = document.documentElement;
    var ac = document.getElementById("accentColor");
    var val = ac && ac.value ? ac.value : "";
    if (!val) {
      try { val = getComputedStyle(root).getPropertyValue("--accent").trim(); } catch (e) {}
    }
    if (!val) val = "#6366F1";
    var fg = contrastText(val);
    root.style.setProperty("--accent-fg", fg);
    root.style.setProperty("--hd-accent-fg", fg);
  }
  window.hdApplyAccentContrast = applyAccentContrast;

  try {
    var orig = window.updateAll;
    if (typeof orig === "function" && !orig.__hdDesign) {
      var wrapped = function () {
        var r = orig.apply(this, arguments);
        applyAccentContrast();
        return r;
      };
      wrapped.__hdDesign = true;
      window.updateAll = wrapped;
    }
  } catch (e) {}

  document.addEventListener("input", function (e) {
    var id = e.target && e.target.id;
    if (id === "accentColor" || id === "wizAccent") setTimeout(applyAccentContrast, 0);
  }, true);
  document.addEventListener("change", function (e) {
    var id = e.target && e.target.id;
    if (id === "accentColor" || id === "wizAccent") setTimeout(applyAccentContrast, 0);
  }, true);

  function fixTimerUnits() {
    var map = { "дней": "д", "часов": "ч", "минут": "м", "секунд": "с" };
    var boxes = document.querySelectorAll("#viewTimerCards .timer-box");
    for (var i = 0; i < boxes.length; i++) {
      var u = boxes[i].children[1];
      if (!u) continue;
      var s = String(u.textContent || "").trim().toLowerCase();
      if (map[s]) u.textContent = map[s];
    }
  }
  fixTimerUnits();

  try {
    var tb = document.getElementById("txtBadge");
    if (tb && !String(tb.value || "").trim() && /14 декабря/.test(tb.placeholder || "")) {
      tb.placeholder = tb.placeholder.replace(/14 декабря/g, window.hdTodayDot ? window.hdTodayDot() : "");
    }
  } catch (e) {}

  try {
    if (typeof window.updateAll === "function") window.updateAll();
  } catch (e) {}
  applyAccentContrast();
}();
