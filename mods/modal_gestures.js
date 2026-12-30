(function () {
  "use strict";
  if (window.__hdModalGesturesLoaded) return;
  window.__hdModalGesturesLoaded = true;

  var STYLE_ID = "hdModalGesturesCss";
  var SVG_UP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>';
  var SVG_DOWN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';

  var DEFS = [
    { key: "eventSheet", root: "#hdEventSheetOverlay", target: function (r) { return r.querySelector(".hd-sheet"); }, z: 10100, close: "eventSheet", nativeDrag: true },
    { key: "selfieLightbox", root: "#hdSelfieLightbox", target: function (r) { return r; }, z: 10120, close: "selfieLightbox", overlay: true },
    { key: "hdModal", root: "#hdModal", target: function (r) { return r.querySelector("#hdModalContent") || r.firstElementChild || r; }, z: 10095, close: "hdModal" },
    { key: "profile", root: "#hdProfileModal", target: function (r) { return r.querySelector(".hd-profile-card") || r.firstElementChild || r; }, z: 10060, close: "profile", noHandle: true },
    { key: "vip", root: "#hdVipModal", target: function (r) { return r.querySelector(".hd-vip-card") || r.firstElementChild || r; }, z: 10055, close: "vip", noHandle: true },
    { key: "premium", root: "#hdPremiumModal", target: function (r) { return r.querySelector(".hd-premium-sheet"); }, z: 10090, close: "premium", mode: "premium" },
    { key: "update", root: "#hdUpdateModal", target: function (r) { return r.querySelector(".hd-upd-card") || r.firstElementChild || r; }, z: 10080, close: "update" },
    { key: "bg", root: "#hdBgModal", target: function (r) { return r.querySelector(".hd-bgm-sheet") || r.firstElementChild || r; }, z: 10070, close: "bg" },
    { key: "media", root: "#hdMediaModal", target: function (r) { return r.firstElementChild || r; }, z: 10065, close: "remove", noHandle: true },
    { key: "mediaFull", root: "#hdMediaFullscreen", target: function (r) { return r; }, z: 10075, close: "mediaFull", noHandle: true },
    { key: "travel", root: "#hdTravelModal", target: function (r) { return r.firstElementChild || r; }, z: 10064, close: "remove" },
    { key: "liveCam", root: "#hdLiveCamModal", target: function (r) { return r; }, z: 10066, close: "liveCam" },
    { key: "birthday", root: "#birthdayGiftModal", target: function (r) { return r.firstElementChild || r; }, z: 10062, close: "hide" }
  ];

  function injectCss() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      ".hd-modal-handle{position:absolute;top:0;left:50%;transform:translateX(-50%);z-index:40;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;width:72px;min-height:24px;margin:0;padding:6px 0 2px;border:0;background:transparent;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;box-sizing:border-box}",
      ".hd-modal-handle:active{cursor:grabbing}",
      ".hd-modal-handle .hd-modal-grip{display:block;width:42px;height:5px;border-radius:999px;background:#cbd5e1;flex:0 0 auto}",
      "body.hd-dark .hd-modal-handle .hd-modal-grip{background:#475569}",
      ".hd-modal-handle .hd-modal-arrow{display:flex;align-items:center;justify-content:center;width:16px;height:16px;color:#94a3b8;opacity:.5;pointer-events:none;flex:0 0 auto}",
      "body.hd-dark .hd-modal-handle .hd-modal-arrow{color:#64748b;opacity:.65}",
      ".hd-modal-handle .hd-modal-arrow svg{display:block;width:16px;height:16px}",
      ".hd-modal-handle .hd-modal-arrow-up{margin-bottom:-3px}",
      ".hd-modal-handle .hd-modal-arrow-down{margin-top:-3px}",
      ".hd-modal-handle-premium{width:86px;padding:5px 0 3px;gap:0}",
      ".hd-modal-handle-premium .hd-modal-arrow-up{opacity:.4}",
      ".hd-modal-handle-premium .hd-modal-arrow-down{opacity:.4}",
      ".hd-premium-full .hd-modal-handle-premium .hd-modal-arrow-down{opacity:.8}",
      "#hdPremiumModal:not(.hd-premium-full) .hd-modal-handle-premium .hd-modal-arrow-up{opacity:.8}",
      ".hd-modal-handle-sticky{position:sticky;top:calc(var(--hd-handle-pad,0px) * -1);left:auto;transform:none;margin:calc(var(--hd-handle-pad,0px) * -1) auto 0}",
      ".hd-modal-rel{position:relative!important}",
      ".hd-modal-drag-target{transform:translate3d(0,var(--sheet-y,0px),0);transition:transform .24s cubic-bezier(.2,.8,.2,1);will-change:transform;contain:layout style paint}",
      ".hd-modal-drag-target.dragging{transition:none!important}",
      ".hd-modal-dragging{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background-color:rgba(11,14,23,.94)!important}",
      ".hd-sheet-grip{flex-direction:column!important;align-items:center!important;gap:1px!important;padding:7px 0 3px!important}",
      ".hd-sheet-grip .hd-sheet-arrow{display:block;width:16px;height:16px;color:#94a3b8;opacity:.55;pointer-events:none;margin-top:-2px}",
      "body.hd-dark .hd-sheet-grip .hd-sheet-arrow{color:#64748b}",
      "#hdPremiumModal{display:block!important;visibility:hidden!important;pointer-events:none!important;opacity:0!important;transition:opacity .22s ease,visibility 0s linear .3s!important}",
      "#hdPremiumModal.open{visibility:visible!important;pointer-events:auto!important;opacity:1!important;transition:opacity .22s ease,visibility 0s linear 0s!important}",
      "#hdPremiumModal .hd-premium-sheet{height:92vh!important;min-height:92vh!important;max-height:92vh!important;overflow:hidden!important;bottom:0!important;--hd-premium-offset:92vh;--sheet-y:0px;transform:translate3d(0,calc(var(--hd-premium-offset) + var(--sheet-y,0px)),0)!important;transition:transform .28s cubic-bezier(.2,.8,.2,1)!important;will-change:transform;contain:layout style paint}",
      "#hdPremiumModal.open .hd-premium-sheet{--hd-premium-offset:42vh}",
      "#hdPremiumModal.open.hd-premium-full .hd-premium-sheet{--hd-premium-offset:0px}",
      "#hdPremiumModal .hd-premium-sheet.dragging{transition:none!important}",
      "#hdPremiumModal .hd-premium-inner{height:100%;box-sizing:border-box;overflow-y:auto;-webkit-overflow-scrolling:touch;padding-top:38px!important}",
      ".hd-modal-dragging *{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}"
    ].join("");
    (document.head || document.documentElement).appendChild(st);
  }

  function isVisible(el) {
    if (!el || !el.getBoundingClientRect) return false;
    try {
      var cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) === 0) return false;
      var r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    } catch (e) { return false; }
  }

  function rootOpen(def, root) {
    if (!root) return false;
    if (isVisible(root)) return true;
    try {
      var cs = getComputedStyle(root);
      if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) === 0) return false;
    } catch (e) { return false; }
    var t = def.target(root);
    return !!(t && t !== root && isVisible(t));
  }

  function zOf(def, root) {
    var z = parseInt(getComputedStyle(root).zIndex, 10);
    return isFinite(z) && z > 0 ? z : (def.z || 0);
  }

  function openDefs() {
    var list = [];
    for (var i = 0; i < DEFS.length; i++) {
      var def = DEFS[i];
      var root = document.querySelector(def.root);
      if (!root) continue;
      observeRoot(root, def);
      if (!rootOpen(def, root)) continue;
      list.push({ def: def, root: root, z: zOf(def, root), order: list.length });
    }
    list.sort(function (a, b) { return (a.z - b.z) || (a.order - b.order); });
    return list;
  }

  var observedRoots = typeof WeakSet === "function" ? new WeakSet() : null;
  function observeRoot(root, def) {
    if (!observedRoots || observedRoots.has(root)) return;
    observedRoots.add(root);
    try {
      var mo = new MutationObserver(function () { scheduleScan(); });
      mo.observe(root, { attributes: true, attributeFilter: ["class", "style", "aria-hidden", "hidden"] });
      root.__hdModalObserver = mo;
    } catch (e) {}
  }

  function findDirectHandle(target) {
    if (!target) return null;
    var kids = target.children || [];
    for (var i = 0; i < kids.length; i++) {
      if (kids[i].classList && kids[i].classList.contains("hd-modal-handle")) return kids[i];
    }
    return null;
  }

  function makeHandle(def) {
    var h = document.createElement("div");
    h.className = "hd-modal-handle" + (def.mode === "premium" ? " hd-modal-handle-premium" : "");
    h.setAttribute("data-hd-modal-handle", "1");
    h.setAttribute("role", "button");
    h.setAttribute("aria-label", def.mode === "premium" ? "Потяните или нажмите, чтобы развернуть или свернуть" : "Потяните вниз, чтобы закрыть");
    h.innerHTML = (def.mode === "premium" ? '<span class="hd-modal-arrow hd-modal-arrow-up">' + SVG_UP + "</span>" : "") +
      '<span class="hd-modal-grip"></span>' +
      '<span class="hd-modal-arrow hd-modal-arrow-down">' + SVG_DOWN + "</span>";
    return h;
  }

  function enhance(def, root) {
    if (!root || def.nativeDrag) return;
    var target = def.target(root);
    if (!target) return;
    if (def.noHandle) {
      var oldHandle = findDirectHandle(target);
      if (oldHandle) oldHandle.remove();
      target.classList.remove("hd-modal-drag-target");
      root.classList.remove("hd-modal-dragging");
      return;
    }
    if (def.mode === "premium") root.classList.toggle("hd-premium-full", root.classList.contains("hd-premium-full"));
    var handle = findDirectHandle(target);
    if (!handle) {
      handle = makeHandle(def);
      target.insertBefore(handle, target.firstChild);
    }
    if (!target.classList.contains("hd-modal-drag-target")) {
      target.classList.add("hd-modal-drag-target");
      if (!def.overlay && getComputedStyle(target).position === "static") target.classList.add("hd-modal-rel");
    }
    if (def.mode === "premium") {
      handle.classList.remove("hd-modal-handle-sticky");
      handle.style.removeProperty("--hd-handle-pad");
    } else {
      try {
        var oy = getComputedStyle(target).overflowY;
        if (oy === "auto" || oy === "scroll") {
          var padTop = parseFloat(getComputedStyle(target).paddingTop) || 0;
          handle.classList.add("hd-modal-handle-sticky");
          handle.style.setProperty("--hd-handle-pad", padTop + "px");
        } else {
          handle.classList.remove("hd-modal-handle-sticky");
          handle.style.removeProperty("--hd-handle-pad");
        }
      } catch (e) {}
    }
    bindHandle(def, root, target, handle);
  }

  function getBaseOffset(def, root, target) {
    if (def.mode === "premium") {
      return root.classList.contains("hd-premium-full") ? 0 : Math.max(0, Math.round(window.innerHeight * 0.42));
    }
    return 0;
  }

  function setOffset(target, px) {
    target.style.setProperty("--sheet-y", px.toFixed(1) + "px");
  }

  function premiumFullHeight() {
    return Math.max(0, Math.round(window.innerHeight * 0.92));
  }

  function bindHandle(def, root, target, handle) {
    if (handle.dataset.hdBound === "1") return;
    handle.dataset.hdBound = "1";
    var state = { dragging: false, moved: false, startY: 0, lastY: 0, startOffset: 0, offset: 0, raf: 0, suppressClick: 0, closing: false, touchId: null };

    function measureStart(y) {
      if (state.dragging || state.closing) return;
      state.dragging = true;
      state.moved = false;
      state.startY = y;
      state.lastY = y;
      state.startOffset = getBaseOffset(def, root, target);
      state.offset = state.startOffset;
      target.style.animation = "none";
      target.classList.add("dragging");
      root.classList.add("hd-modal-dragging");
      target.style.willChange = "transform";
      target.style.contain = "layout style paint";
      if (state.raf) { cancelAnimationFrame(state.raf); state.raf = 0; }
      setOffset(target, 0);
    }

    function schedule(y) {
      state.lastY = y;
      if (state.raf) return;
      state.raf = requestAnimationFrame(function () {
        state.raf = 0;
        if (!state.dragging) return;
        var dy = state.lastY - state.startY;
        if (Math.abs(dy) > 4) state.moved = true;
        if (def.mode === "premium") {
          var abs = Math.max(0, Math.min(premiumFullHeight(), state.startOffset + dy));
          state.offset = abs;
          setOffset(target, abs - state.startOffset);
        } else {
          var next = Math.max(0, dy);
          state.offset = next;
          setOffset(target, next);
        }
      });
    }

    function cleanupDrag() {
      if (state.raf) { cancelAnimationFrame(state.raf); state.raf = 0; }
      target.classList.remove("dragging");
      root.classList.remove("hd-modal-dragging");
      state.dragging = false;
      if (state.moved) state.suppressClick = Date.now() + 400;
      setTimeout(function () {
        if (!state.dragging) {
          target.style.willChange = "";
          target.style.contain = "";
        }
      }, 300);
    }

    function snapTo(offset) {
      cleanupDrag();
      setOffset(target, offset);
    }

    function finish() {
      if (!state.dragging) return;
      var endOffset = state.offset;
      var dy = endOffset - state.startOffset;
      var h = target.getBoundingClientRect().height || window.innerHeight;
      if (def.mode === "premium") {
        var wasFull = root.classList.contains("hd-premium-full");
        var halfOff = Math.max(0, Math.round(window.innerHeight * 0.42));
        var threshold = Math.max(56, Math.min(110, Math.round(window.innerHeight * 0.1)));
        var closeThreshold = Math.max(64, Math.min(110, Math.round(window.innerHeight * 0.11)));
        var belowHalf = endOffset > halfOff + closeThreshold;
        if (belowHalf) {
          dismiss();
          return;
        }
        if (wasFull) {
          if (dy > threshold) {
            root.classList.remove("hd-premium-full");
            snapTo(0);
          } else {
            snapTo(0);
          }
        } else {
          if (dy < -60) {
            root.classList.add("hd-premium-full");
            snapTo(0);
          } else {
            snapTo(0);
          }
        }
        return;
      }
      var closeThreshold = Math.max(70, Math.min(120, Math.round(h * 0.22)));
      if (endOffset > closeThreshold) {
        dismiss();
      } else {
        snapTo(0);
      }
    }

    function dismiss() {
      if (state.closing) return;
      state.closing = true;
      root._hdDismissed = true;
      if (def.mode === "premium") {
        cleanupDrag();
        setOffset(target, 0);
        root.classList.remove("hd-premium-full");
        closeDef(def, root);
        setTimeout(function () { state.closing = false; }, 320);
        return;
      }
      cleanupDrag();
      var h = target.getBoundingClientRect().height || window.innerHeight;
      setOffset(target, Math.round(h + 60));
      setTimeout(function () {
        closeDef(def, root);
        resetDef(def, root, target);
        state.closing = false;
      }, 250);
    }

    function onTouchStart(e) {
      if (state.dragging || state.closing) return;
      if (!e.touches || e.touches.length !== 1) return;
      state.touchId = e.touches[0].identifier || 0;
      measureStart(e.touches[0].clientY);
    }
    function onTouchMove(e) {
      if (!state.dragging || !e.touches || !e.touches.length) return;
      schedule(e.touches[0].clientY);
    }
    function onTouchEnd() {
      if (state.dragging) finish();
    }
    handle.addEventListener("touchstart", onTouchStart, { passive: true });
    handle.addEventListener("touchmove", onTouchMove, { passive: true });
    handle.addEventListener("touchend", onTouchEnd, { passive: true });
    handle.addEventListener("touchcancel", onTouchEnd, { passive: true });

    handle.addEventListener("mousedown", function (e) {
      if (e.button !== 0 || state.dragging || state.closing) return;
      measureStart(e.clientY);
      function mv(ev) { schedule(ev.clientY); }
      function up() { document.removeEventListener("mousemove", mv); document.removeEventListener("mouseup", up); finish(); }
      document.addEventListener("mousemove", mv);
      document.addEventListener("mouseup", up);
      try { e.preventDefault(); } catch (x) {}
    });

    handle.addEventListener("click", function (e) {
      if (Date.now() < state.suppressClick) { e.preventDefault(); e.stopPropagation(); return; }
      if (state.closing) return;
      if (def.mode === "premium") {
        e.preventDefault();
        e.stopPropagation();
        var wasFull = root.classList.contains("hd-premium-full");
        root.classList.toggle("hd-premium-full", !wasFull);
        setOffset(target, 0);
      }
    });

    root._hdModalHandle = handle;
  }

  function resetDef(def, root, target) {
    if (!target) target = def.target(root);
    if (target) {
      target.style.removeProperty("--sheet-y");
      target.style.willChange = "";
      target.style.contain = "";
      target.classList.remove("dragging");
    }
    if (root) {
      root.classList.remove("hd-modal-dragging");
      if (def.mode === "premium") root.classList.remove("hd-premium-full");
    }
  }

  function closeDef(def, root) {
    if (!root) return;
    var target = def.target(root);
    if (def.close !== "hdModal") resetDef(def, root, target);
    switch (def.close) {
      case "eventSheet":
        if (window.hdEventSheet && typeof window.hdEventSheet.close === "function") window.hdEventSheet.close();
        else root.classList.remove("open");
        break;
      case "selfieLightbox":
        if (typeof window.hdCloseSelfieLightbox === "function") window.hdCloseSelfieLightbox();
        else root.classList.remove("open");
        break;
      case "profile":
        if (typeof window.closeProfileModal === "function") { try { window.closeProfileModal(); } catch (e) {} }
        root.classList.remove("open");
        root.setAttribute("aria-hidden", "true");
        break;
      case "vip":
        var vb = root.querySelector(".hd-vip-close");
        if (vb) vb.click(); else root.classList.remove("open");
        break;
      case "premium":
        var pb = root.querySelector('[data-premium-action="close"], [data-premium-action=\'close\'], .hd-premium-close');
        if (pb) { try { pb.click(); } catch (e) {} }
        root.classList.remove("open", "plans", "hd-premium-full");
        root.setAttribute("aria-hidden", "true");
        document.body.classList.remove("hd-premium-open");
        break;
      case "update":
        var ub = root.querySelector("#hdUpdLater, .hd-upd-later");
        if (ub) ub.click(); else root.style.display = "none";
        break;
      case "bg":
        if (typeof window.hdBgCloseEditor === "function") { try { window.hdBgCloseEditor(); } catch (e) {} }
        root.classList.remove("open");
        break;
      case "hdModal":
        var ab = root.querySelector("[data-hd-close], [data-hd-shop-close], .hd-access-close, .modal-close");
        var hideAd = function () {
          if (ab) { try { ab.click(); } catch (e) {} }
          root.style.setProperty("display", "none", "important");
          resetDef(def, root, target);
          if (target) target.style.animation = "";
        };
        var isShop = !!(target && target.classList && target.classList.contains("hd-shop-sheet"));
        if (isShop && !root._hdDismissed && !target.style.getPropertyValue("--sheet-y")) {
          root._hdDismissed = false;
          target.style.animation = "none";
          target.style.willChange = "transform";
          target.style.contain = "layout style paint";
          var hh = target.getBoundingClientRect().height || window.innerHeight;
          setOffset(target, Math.round(hh + 60));
          setTimeout(hideAd, 250);
        } else {
          root._hdDismissed = false;
          hideAd();
        }
        break;
      case "liveCam":
        if (typeof window.closeLiveCam === "function") { try { window.closeLiveCam(); } catch (e) {} }
        root.remove();
        break;
      case "mediaFull":
        if (typeof window.hdCloseMediaFullscreen === "function") {
          try { window.hdCloseMediaFullscreen(); } catch (e) {}
          if (!document.getElementById("hdMediaFullscreen")) break;
        }
        root.remove();
        break;
      case "remove":
        root.remove();
        break;
      case "hide":
      default:
        root.style.display = "none";
        break;
    }
  }

  function closeTop() {
    var open = openDefs();
    if (!open.length) return false;
    var top = open[open.length - 1];
    closeDef(top.def, top.root);
    return true;
  }

  function resetClosed() {
    for (var i = 0; i < DEFS.length; i++) {
      var def = DEFS[i];
      var root = document.querySelector(def.root);
      if (!root) continue;
      observeRoot(root, def);
      if (!rootOpen(def, root)) {
        var target = def.target(root);
        if (target) {
          target.style.removeProperty("--sheet-y");
          target.classList.remove("dragging");
        }
        root.classList.remove("hd-modal-dragging");
        if (def.mode === "premium") root.classList.remove("hd-premium-full");
      }
    }
  }

  var scanScheduled = false;
  function scan() {
    var open = openDefs();
    open.forEach(function (item) {
      if (item.def.key === "eventSheet") return;
      enhance(item.def, item.root);
    });
    resetClosed();
  }
  function scheduleScan() {
    if (scanScheduled) return;
    scanScheduled = true;
    requestAnimationFrame(function () {
      scanScheduled = false;
      scan();
    });
  }

  function init() {
    injectCss();
    scan();
    try {
      var bodyObserver = new MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i++) {
          if (mutations[i].addedNodes && mutations[i].addedNodes.length) { scheduleScan(); return; }
        }
      });
      bodyObserver.observe(document.body || document.documentElement, { childList: true, subtree: true });
    } catch (e) {}
    document.addEventListener("click", function () { setTimeout(scan, 0); }, true);
    document.addEventListener("touchend", function () { setTimeout(scan, 40); }, true);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" || e.key === "Esc") {
        if (closeTop()) { try { e.preventDefault(); } catch (x) {} }
      }
    });
    window.addEventListener("resize", scheduleScan);
  }

  window.hdModalGestures = {
    closeTop: closeTop,
    scan: scan,
    isOpen: function (key) {
      var open = openDefs();
      for (var i = 0; i < open.length; i++) if (open[i].def.key === key) return true;
      return false;
    },
    close: function (key) {
      for (var i = 0; i < DEFS.length; i++) {
        if (DEFS[i].key === key) {
          var root = document.querySelector(DEFS[i].root);
          if (root && rootOpen(DEFS[i], root)) { closeDef(DEFS[i], root); return true; }
        }
      }
      return false;
    }
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
