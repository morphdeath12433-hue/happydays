(function () {
  if (window.__hdPollFoodExtra) return;
  window.__hdPollFoodExtra = true;
  var DEF = { main: true, food: true, drinks: true, foodLabel: "Еда", drinksLabel: "Напитки" };
  function $(id) { return document.getElementById(id); }
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function cleanLabel(v, fb) {
    var s = String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, 24);
    return s || fb;
  }
  function ensureHidden() {
    var host = $("screenEditor") || document.body;
    if (!host) return;
    function ensureCheck(id, def) {
      var el = $(id);
      if (!el) {
        el = document.createElement("input");
        el.type = "checkbox";
        el.id = id;
        el.checked = def;
        el.style.cssText = "display:none!important;position:absolute;left:-9999px;width:1px;height:1px;opacity:0;";
        host.appendChild(el);
      }
      return el;
    }
    function ensureText(id, def) {
      var el = $(id);
      if (!el) {
        el = document.createElement("input");
        el.type = "text";
        el.id = id;
        el.value = def;
        el.style.cssText = "display:none!important;position:absolute;left:-9999px;width:1px;height:1px;opacity:0;";
        host.appendChild(el);
      }
      return el;
    }
    ensureCheck("pollFoodEnabled", DEF.main);
    ensureCheck("pollFoodItemEnabled", DEF.food);
    ensureCheck("pollDrinksItemEnabled", DEF.drinks);
    ensureText("pollFoodLabel", DEF.foodLabel);
    ensureText("pollDrinksLabel", DEF.drinksLabel);
  }
  function cfg() {
    ensureHidden();
    return {
      main: !$("pollFoodEnabled") || !!$("pollFoodEnabled").checked,
      food: !$("pollFoodItemEnabled") || !!$("pollFoodItemEnabled").checked,
      drinks: !$("pollDrinksItemEnabled") || !!$("pollDrinksItemEnabled").checked,
      foodLabel: cleanLabel($("pollFoodLabel") && $("pollFoodLabel").value, DEF.foodLabel),
      drinksLabel: cleanLabel($("pollDrinksLabel") && $("pollDrinksLabel").value, DEF.drinksLabel)
    };
  }
  function fire(el) {
    if (!el) return;
    try { el.dispatchEvent(new Event("input", { bubbles: true })); } catch (e) {}
    try { el.dispatchEvent(new Event("change", { bubbles: true })); } catch (e) {}
  }
  function saveDraft() {
    try { if (typeof window.saveEditorDraftNow === "function") window.saveEditorDraftNow(); } catch (e) {}
    try { if (typeof window.__hdWizSave === "function") window.__hdWizSave(); } catch (e) {}
  }
  function setCfg(patch) {
    ensureHidden();
    if (!patch) return;
    if (patch.main != null && $("pollFoodEnabled")) $("pollFoodEnabled").checked = !!patch.main;
    if (patch.food != null && $("pollFoodItemEnabled")) $("pollFoodItemEnabled").checked = !!patch.food;
    if (patch.drinks != null && $("pollDrinksItemEnabled")) $("pollDrinksItemEnabled").checked = !!patch.drinks;
    if (patch.foodLabel != null && $("pollFoodLabel")) $("pollFoodLabel").value = cleanLabel(patch.foodLabel, DEF.foodLabel);
    if (patch.drinksLabel != null && $("pollDrinksLabel")) $("pollDrinksLabel").value = cleanLabel(patch.drinksLabel, DEF.drinksLabel);
    updateAllViews();
  }
  function applyInvitation(a) {
    if (!a) return;
    setCfg({
      main: a.poll_food_enabled !== false,
      food: a.poll_food_item_enabled !== false,
      drinks: a.poll_drinks_item_enabled !== false,
      foodLabel: a.poll_food_label,
      drinksLabel: a.poll_drinks_label
    });
    var mainCb = $("chkPollFood");
    if (mainCb) {
      mainCb.checked = a.poll_food_enabled !== false;
      try { mainCb.dispatchEvent(new Event("change", { bubbles: true })); } catch (e) {}
    }
    renderGuestForm();
    updateVisibility();
  }
  function renderGuestForm() {
    var blk = $("blkPollFood");
    if (!blk) return;
    var c = cfg();
    var oldF = $("guestFoodVal") ? $("guestFoodVal").value : "";
    var oldD = $("guestDrinksVal") ? $("guestDrinksVal").value : "";
    var html = '<div style="font-size: 13px; font-weight: 800; margin-bottom: 4px;">Пожелания по еде и напиткам</div>';
    if (c.food) {
      html += '<div id="hdGuestFoodWrap" style="margin-top: 8px;"><div style="font-size: 12px; font-weight: 700; margin-bottom: 4px;">' + esc(c.foodLabel) + '</div><input type="text" id="guestFoodVal" class="guest-input" maxlength="100" placeholder="Напишите ваш вариант..." value="' + esc(oldF) + '" /></div>';
    }
    if (c.drinks) {
      html += '<div id="hdGuestDrinksWrap" style="margin-top: 8px;"><div style="font-size: 12px; font-weight: 700; margin-bottom: 4px;">' + esc(c.drinksLabel) + '</div><input type="text" id="guestDrinksVal" class="guest-input" maxlength="100" placeholder="Напишите ваш вариант..." value="' + esc(oldD) + '" /></div>';
    }
    blk.innerHTML = html;
    blk.dataset.hdPollFoodItems = (c.food ? "food" : "") + (c.drinks ? "drinks" : "");
  }
  function updateVisibility() {
    var blk = $("blkPollFood");
    if (!blk) return;
    var c = cfg();
    var mainCb = $("chkPollFood");
    var mainOn = !mainCb || !!mainCb.checked;
    var isGuestForm = !!$("guestPollForm");
    var show = mainOn && (c.food || c.drinks) && (!isGuestForm || typeof currentMode === "undefined" || currentMode === "poll");
    // mode_poll.js includes the same poll/mode condition; do not force block outside slack poll page.
    if (show && $("guestPollForm") && $("guestPollForm").style.display === "none") {
      // leave mode_poll.js to reveal the poll form; hiding is handled by it
      return;
    }
    blk.style.display = show ? "block" : "none";
  }
  function ensureEditorUI() {
    var view = $("hdTView");
    if (!view) return;
    ensureHidden();
    var toggle = view.querySelector('[data-t="wiz-toggle"][data-id="chkPollFood"]');
    var row = toggle && toggle.closest ? toggle.closest(".hd-t-switchrow") : null;
    var panel = $("hdPollFoodExtra");
    if (!row) {
      if (panel && panel.parentNode) panel.parentNode.removeChild(panel);
      return;
    }
    var mainCb = $("chkPollFood");
    var on = !mainCb || !!mainCb.checked;
    if (!on) {
      if (panel && panel.parentNode) panel.parentNode.removeChild(panel);
      return;
    }
    if (panel) return;
    var c = cfg();
    panel = document.createElement("div");
    panel.id = "hdPollFoodExtra";
    panel.style.cssText = "margin:6px 0 8px 10px;padding:10px 12px;border:1px solid rgba(148,163,184,.28);border-radius:14px;background:rgba(148,163,184,.07);display:flex;flex-direction:column;gap:8px;";
    panel.innerHTML =
      '<div style="display:flex;align-items:center;gap:8px;">' +
        '<b style="font-size:12px;white-space:nowrap;min-width:70px;">Пункт 1</b>' +
        '<input id="wpFoodLabelInput" class="hd-t-input" type="text" maxlength="24" value="' + esc(c.foodLabel) + '" placeholder="Название пункта" style="flex:1;min-width:0;min-height:36px;padding:6px 8px;font-size:12px;" />' +
        '<button type="button" class="hd-t-switch' + (c.food ? ' on' : '') + '" data-pf-toggle="food" aria-label="Включить или выключить еду"></button>' +
      '</div>' +
      '<div style="display:flex;align-items:center;gap:8px;">' +
        '<b style="font-size:12px;white-space:nowrap;min-width:70px;">Пункт 2</b>' +
        '<input id="wpDrinksLabelInput" class="hd-t-input" type="text" maxlength="24" value="' + esc(c.drinksLabel) + '" placeholder="Название пункта" style="flex:1;min-width:0;min-height:36px;padding:6px 8px;font-size:12px;" />' +
        '<button type="button" class="hd-t-switch' + (c.drinks ? ' on' : '') + '" data-pf-toggle="drinks" aria-label="Включить или выключить напитки"></button>' +
      '</div>';
    row.parentNode.insertBefore(panel, row.nextSibling);
    var fl = $("wpFoodLabelInput"), dl = $("wpDrinksLabelInput");
    if (fl) fl.addEventListener("input", function () {
      if ($("pollFoodLabel")) $("pollFoodLabel").value = cleanLabel(fl.value, DEF.foodLabel);
      fire($("pollFoodLabel")); renderGuestForm(); saveDraft();
    });
    if (dl) dl.addEventListener("input", function () {
      if ($("pollDrinksLabel")) $("pollDrinksLabel").value = cleanLabel(dl.value, DEF.drinksLabel);
      fire($("pollDrinksLabel")); renderGuestForm(); saveDraft();
    });
  }
  function updateAllViews() {
    ensureHidden();
    var c = cfg();
    var fl = $("wpFoodLabelInput"); if (fl && document.activeElement !== fl) fl.value = c.foodLabel;
    var dl = $("wpDrinksLabelInput"); if (dl && document.activeElement !== dl) dl.value = c.drinksLabel;
    var fb = document.querySelector('[data-pf-toggle="food"]'); if (fb) fb.classList.toggle("on", !!c.food);
    var db = document.querySelector('[data-pf-toggle="drinks"]'); if (db) db.classList.toggle("on", !!c.drinks);
    renderGuestForm();
    updateVisibility();
  }
  function reset() {
    setCfg({ main: true, food: true, drinks: true, foodLabel: DEF.foodLabel, drinksLabel: DEF.drinksLabel });
  }
  function payload() {
    var c = cfg();
    return {
      poll_food_enabled: c.main,
      poll_food_item_enabled: c.food,
      poll_drinks_item_enabled: c.drinks,
      poll_food_label: c.foodLabel,
      poll_drinks_label: c.drinksLabel
    };
  }
  // Guest card detail modal
  function closeGuestModal() {
    var m = $("hdGuestDetailModal");
    if (m && m.parentNode) m.parentNode.removeChild(m);
  }
  function openGuestModal(card) {
    if (!card) return;
    closeGuestModal();
    var nameEl = card.querySelector(".hd-guest-pill span");
    var name = nameEl ? nameEl.textContent.trim() : "Гость";
    var details = card.querySelector(".hd-guest-details");
    var dark = document.body.classList.contains("hd-dark");
    var bg = dark ? "#111827" : "#ffffff";
    var fg = dark ? "#f8fafc" : "#111827";
    var sub = dark ? "#94a3b8" : "#6b7280";
    var wrap = document.createElement("div");
    wrap.id = "hdGuestDetailModal";
    wrap.style.cssText = "position:fixed;inset:0;z-index:10080;display:flex;align-items:flex-end;justify-content:center;background:rgba(15,23,42,.58);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px);";
    var sheet = document.createElement("div");
    sheet.style.cssText = "width:min(560px,100%);max-height:82vh;overflow:auto;background:" + bg + ";color:" + fg + ";border-radius:22px 22px 0 0;padding:16px 16px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -12px 40px rgba(0,0,0,.28);font-family:Inter,-apple-system,Segoe UI,Arial,sans-serif;";
    sheet.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px;">' +
        '<div><div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:' + sub + ';">Ответы гостя</div><div style="font-size:18px;font-weight:800;margin-top:2px;">' + esc(name) + '</div></div>' +
        '<button type="button" id="hdGuestDetailClose" aria-label="Закрыть" style="border:none;background:transparent;color:' + fg + ';font-size:26px;line-height:1;padding:4px 8px;cursor:pointer;">×</button>' +
      '</div>' +
      '<div id="hdGuestDetailBody" style="font-size:13px;line-height:1.65;">' + (details ? details.innerHTML : 'Нет дополнительных ответов') + '</div>' +
      '<div style="margin-top:16px;"><button type="button" id="hdGuestDeleteBtn" style="width:100%;min-height:46px;border:1px solid rgba(239,68,68,.35);border-radius:999px;background:rgba(239,68,68,.10);color:#dc2626;font:inherit;font-weight:800;font-size:14px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>Удалить гостя</button></div>';
    wrap.appendChild(sheet);
    wrap.addEventListener("click", function (ev) { if (ev.target === wrap) closeGuestModal(); });
    document.body.appendChild(wrap);
    var btn = $("hdGuestDetailClose"); if (btn) btn.onclick = closeGuestModal;
    var delBtn = $("hdGuestDeleteBtn");
    if (delBtn) delBtn.onclick = function () {
      if (!window.confirm("Вы действительно хотите удалить гостя?")) return;
      try { if (typeof window.hdDeleteGuest === "function") window.hdDeleteGuest(name); } catch (e) {}
      closeGuestModal();
    };
  }
  document.addEventListener("click", function (ev) {
    var t = ev.target;
    if (!t) return;
    if (t.closest && t.closest("#hdGuestDetailModal")) return;
    var pf = t.closest ? t.closest("[data-pf-toggle]") : null;
    if (pf) {
      ev.preventDefault();
      var which = pf.getAttribute("data-pf-toggle");
      var cb = $(which === "food" ? "pollFoodItemEnabled" : "pollDrinksItemEnabled");
      if (cb) { cb.checked = !cb.checked; fire(cb); }
      updateAllViews();
      saveDraft();
      return;
    }
    if (t.closest && t.closest('[data-id="chkPollFood"]')) {
      setTimeout(function () { ensureEditorUI(); }, 60);
      return;
    }
    var card = t.closest ? t.closest(".hd-guest-card") : null;
    if (card && !(t.closest && t.closest(".hd-guest-selfie-btn"))) {
      var sel = window.getSelection && String(window.getSelection());
      if (!sel) { ev.preventDefault(); openGuestModal(card); }
    }
  }, false);
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") closeGuestModal(); });
  window.hdPollFoodPayload = payload;
  window.hdPollFoodApplyInvitation = applyInvitation;
  window.hdPollFoodReset = reset;
  window.hdPollFoodUpdateVisibility = updateVisibility;
  window.hdPollFoodRenderGuest = renderGuestForm;
  window.hdPollFoodOpenGuest = openGuestModal;
  window.hdPollFoodCfg = cfg;
  window.hdPollFoodSetCfg = setCfg;
  function init() {
    ensureHidden();
    if ($("blkPollFood")) renderGuestForm();
    ensureEditorUI();
    try { new MutationObserver(function () { ensureEditorUI(); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
    try { new MutationObserver(function () { updateVisibility(); }).observe(document.getElementById("guestPollForm") || document.body, { attributes: true, attributeFilter: ["style"] }); } catch (e) {}
    setInterval(function () { ensureEditorUI(); updateVisibility(); }, 500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
