(function() {
  window.activeDashboardEventId = window.activeDashboardEventId || "";

  function getOrganizerEventsPool() {
    var pool = [], seen = {};
    function add(ev) {
      if (!ev || !ev.id || seen[ev.id]) return;
      seen[ev.id] = true;
      pool.push(ev);
    }
    try {
      var saved = JSON.parse(localStorage.getItem("hd_my_events_v1") || "[]");
      if (Array.isArray(saved)) {
        saved.forEach(function(ev) {
          add({ id: ev.id, title: ev.title || ev.badge || "Праздник", date: ev.date || "", isCurrent: false });
        });
      }
    } catch (e) {}
    try {
      var cloudPool = Array.isArray(window.hdCloudEventsPool) ? window.hdCloudEventsPool : [];
      cloudPool.forEach(function(ev) {
        add({ id: ev.slug || ev.id, title: ev.title || ev.badge || "Праздник", date: ev.date || "", isCurrent: false, isCloud: true });
      });
    } catch (e) {}
    return pool;
  }

  function getDashKey() {
    if (window.activeDashboardEventId) return "hd_dash_" + window.activeDashboardEventId;
    var p = new URLSearchParams(window.location.search);
    var id = p.get("id");
    if (!id) {
      if (!window._draftDashId) {
        try { localStorage.removeItem("hd_dash_draft_local"); } catch (e) {}
        window._draftDashId = "draft_" + Date.now();
      }
      return "hd_dash_" + window._draftDashId;
    }
    return "hd_dash_" + id;
  }

  function loadDashResponses() {
    try {
      var raw = localStorage.getItem(getDashKey());
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  }

  function saveDashResponse(guestName, payload) { var isRealGuest = !!(new URLSearchParams(window.location.search).get("id")); if (!isRealGuest) return;
    guestName = (guestName == null ? "" : String(guestName)).trim();
    if (!guestName || /^гость(\s*#\d+)?$/i.test(guestName)) return;
    var all = loadDashResponses();
    all[guestName] = Object.assign({}, all[guestName] || {}, payload, { updatedAt: new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }) });
    try { localStorage.setItem(getDashKey(), JSON.stringify(all)); } catch (e) {}
    if (typeof window.hdSyncGuestResponse === "function") { try { window.hdSyncGuestResponse(payload && payload.status === "no" ? "declined" : "accepted", payload || {}); } catch (e) {} }
    if (typeof window.renderOrganizerDashboard === "function") window.renderOrganizerDashboard();
  }

  window.getDashResponsesMap = loadDashResponses;

  function dashGuestName() {
    return window._lastConfirmedName || (window.personalGuests && window.personalGuests[window.activePreviewGuestIdx] ? window.personalGuests[window.activePreviewGuestIdx].name : "");
  }
  function onDashAccept() {
    var gName = dashGuestName();
    if (gName) saveDashResponse(gName, { status: "yes", mode: "ready" });
  }
  function onDashTicket() {
    var gName = dashGuestName();
    if (!gName) return;
    var selChips = [];
    document.querySelectorAll("#viewChipsList .guest-chip.selected").forEach(function(c) { selChips.push(c.textContent.trim()); });
    var dayChip = document.querySelector("#dateChipsList .guest-chip.selected");
    var tVal = document.getElementById("guestTimeVal") ? document.getElementById("guestTimeVal").value : "";
    var fVal = document.getElementById("guestFoodVal") ? document.getElementById("guestFoodVal").value.trim() : "";
    saveDashResponse(gName, {
      status: "yes",
      mode: "poll",
      places: selChips,
      dayChoice: dayChip ? dayChip.textContent.trim() : "",
      time: tVal,
      food: fVal,
      song: document.getElementById("guestSongVal") ? document.getElementById("guestSongVal").value.trim() : ""
    });
  }
  function onDashDecline() {
    var inp = document.getElementById("guestDeclineReason");
    var reason = (inp && inp.value.trim()) ? inp.value.trim() : "Без указания причины";
    var pubInp = document.getElementById("publicGuestNameInp");
    var gName = (pubInp && pubInp.value.trim()) ? pubInp.value.trim() : (window._lastConfirmedName || (window.personalGuests && window.personalGuests[window.activePreviewGuestIdx] ? window.personalGuests[window.activePreviewGuestIdx].name : ""));
    if (!gName || /^гость(\s*#\d+)?$/i.test(gName)) return;
    saveDashResponse(gName, { status: "no", reason: reason });
  }
  if (!(window.HD && typeof HD.on === "function")) {
    var _prevAcceptDash = window.acceptRsvp;
    window.acceptRsvp = function() { if (typeof _prevAcceptDash === "function") _prevAcceptDash(); onDashAccept(); };
    var _prevTicketDash = window.openFinalTicket;
    window.openFinalTicket = function() { if (typeof _prevTicketDash === "function") _prevTicketDash(); onDashTicket(); };
    var _prevDeclineDash = window.sendDecline;
    window.sendDecline = function() { onDashDecline(); if (typeof _prevDeclineDash === "function") _prevDeclineDash(); };
  }
  function ensureDashboardTabAndView() {
    var tabs = document.querySelector(".screen-tabs");
    if (tabs && !document.getElementById("tabBtn3")) {
      var b3 = document.createElement("button");
      b3.type = "button"; b3.className = "tab-btn"; b3.id = "tabBtn3";
      b3.textContent = "3. Сводка организатора";
      b3.onclick = function() { window.openOrganizerDashboard(); };
      tabs.appendChild(b3);
    }
    var cnt = document.querySelector(".container");
    if (cnt && !document.getElementById("screenDashboard")) {
      var view = document.createElement("div"); view.className = "screen-view"; view.id = "screenDashboard";
      cnt.appendChild(view);
    }
  }

  var _dashCloudBusy = false;
  window.hdRefreshDashboardFromCloud = function () {
    if (_dashCloudBusy) return;
    if (new URLSearchParams(window.location.search).get("id")) return;
    if (typeof window.hdRpc !== "function" || !window.HD_CLOUD) return;
    var evId = window.activeDashboardEventId || "";
    if (!evId) return;
    _dashCloudBusy = true;
    function finish() { _dashCloudBusy = false; try { window.renderOrganizerDashboard(); } catch (e) {} }
    Promise.resolve().then(function () { return window.hdRpc("hd_my_invitations", {}); }).then(function (r) {
      var list = (r && r.ok && Array.isArray(r.data)) ? r.data : [];
      var inv = list.filter(function (x) { return x && (x.slug === evId || x.id === evId); })[0];
      if (!inv) return null;
      var sess = null; try { sess = JSON.parse(localStorage.getItem("hd_session_v1") || "null"); } catch (e) {}
      var token = sess && sess.access_token;
      if (!token) return null;
      var base = window.HD_CLOUD.url, key = window.HD_CLOUD.key;
      var url = base + "/rest/v1/guest_responses?invitation_id=eq." + encodeURIComponent(inv.id) + "&select=guest_name,status,decline_reason,payload,created_at&order=created_at.asc";
      return fetch(url, { headers: { apikey: key, Authorization: "Bearer " + token } }).then(function (rr) { return rr.ok ? rr.json() : null; }).then(function (rows) {
        if (!Array.isArray(rows)) return;
        var all = loadDashResponses(), changed = false;
        rows.forEach(function (row) {
          var nm = String(row.guest_name || "").trim();
          if (!nm || /^гость(\s*#\d+)?$/i.test(nm)) return;
          var pld = (row.payload && typeof row.payload === "object") ? row.payload : {};
          var isNo = (row.status === "declined" || pld.status === "no");
          var rec;
          if (isNo) rec = { status: "no", reason: pld.reason || row.decline_reason || "Без указания причины" };
          else {
            rec = { status: "yes", mode: pld.mode || "ready" };
            if (Array.isArray(pld.places)) rec.places = pld.places;
            if (pld.dayChoice) rec.dayChoice = pld.dayChoice;
            if (pld.time) rec.time = pld.time;
            if (pld.food) rec.food = pld.food;
            if (pld.song) rec.song = pld.song;
          }
          if (row.created_at) { try { rec.updatedAt = new Date(row.created_at).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }); } catch (e) {} }
          all[nm] = Object.assign({}, all[nm] || {}, rec);
          changed = true;
        });
        if (changed) { try { localStorage.setItem(getDashKey(), JSON.stringify(all)); } catch (e) {} }
      });
    }).catch(function () {}).then(finish);
  };
  window.hdDashboardRefresh = function () {
    if (typeof window.renderOrganizerDashboard === "function") window.renderOrganizerDashboard();
    if (typeof window.hdRefreshDashboardFromCloud === "function") window.hdRefreshDashboardFromCloud();
  };
  window.openOrganizerDashboard = function() {
    ensureDashboardTabAndView();
    if (typeof stopBgMusic === "function") stopBgMusic();
    document.querySelectorAll(".tab-btn").forEach(function(b) { b.classList.remove("active"); });
    var b3 = document.getElementById("tabBtn3"); if (b3) b3.classList.add("active");
    document.querySelectorAll(".screen-view").forEach(function(v) { v.classList.remove("active"); });
    var sd = document.getElementById("screenDashboard"); if (sd) sd.classList.add("active");
    try { window.scrollTo(0, 0); document.documentElement.scrollTop = 0; document.body.scrollTop = 0; } catch (e) {}
    window.renderOrganizerDashboard();
    if (typeof window.hdRefreshDashboardFromCloud === "function") window.hdRefreshDashboardFromCloud();
    try { window.scrollTo(0, 0); setTimeout(function() { try { window.scrollTo(0, 0); } catch (e) {} }, 0); } catch (e) {}
  };

  function dashBeforeSwitch() {
    var b3 = document.getElementById("tabBtn3"); if (b3) b3.classList.remove("active");
    var sd = document.getElementById("screenDashboard"); if (sd) sd.classList.remove("active");
  }
  if (!(window.HD && typeof HD.on === "function")) {
    var _origSwitchDash = window.switchScreen;
    window.switchScreen = function(num) {
      dashBeforeSwitch();
      if (typeof _origSwitchDash === "function") _origSwitchDash(num);
    };
  }
  window.renderOrganizerDashboard = function() {
    ensureDashboardTabAndView();
    var box = document.getElementById("screenDashboard");
    if (!box) return;
    var evPool = getOrganizerEventsPool();
    window._hdDashEmpty = false;
    if (!evPool.length) {
      window.activeDashboardEventId = "";
      window._hdDashEmpty = true;
      box.innerHTML = "<div class='step-card'><div class='step-title'><span>📊 Сводка организатора</span></div><div style='font-size:12px;color:#6b7280;line-height:1.5;padding:4px 0 10px;'>Пока нет созданных мероприятий.<br>Создайте приглашение в редакторе и опубликуйте его — здесь появится сводка по гостям.</div><button type='button' class='btn-add' style='width:100%;' onclick='if(typeof switchScreen===\"function\")switchScreen(1)'>✏️ Перейти в редактор</button></div>";
      return;
    }
    var respMap = loadDashResponses(), invited = Array.isArray(window.personalGuests) ? window.personalGuests : [], allNames = [];
    var validName = (typeof window.hdValidGuestName === "function") ? window.hdValidGuestName : function(n) { n = (n == null ? "" : String(n)).trim(); return !!n && !/^гость(\s*#\d+)?$/i.test(n); };
    invited.forEach(function(g) { if (g && validName(g.name) && allNames.indexOf(g.name) === -1) allNames.push(g.name); });
    Object.keys(respMap).forEach(function(k) { if (validName(k) && allNames.indexOf(k) === -1) allNames.push(k); });
    var wishRaw = null;
    try {
      var p = new URLSearchParams(window.location.search);
      var dashWishEv = window.activeDashboardEventId || p.get("id") || "";
      var wk = dashWishEv ? ("hd_wish_" + dashWishEv) : window._draftWishSessionId;
      if (wk) wishRaw = JSON.parse(localStorage.getItem(wk) || "null");
    } catch (e) {}
    var bookedMap = (wishRaw && wishRaw.booked) ? wishRaw.booked : {}, customGifts = (wishRaw && Array.isArray(wishRaw.custom)) ? wishRaw.custom : [], orgWishes = Array.isArray(window.organizerWishlist) ? window.organizerWishlist : [];
    var yesCnt = 0, noCnt = 0, waitCnt = 0, placeTally = {}, dayTally = {}, timeTally = {};
    allNames.forEach(function(nm) {
      var r = respMap[nm];
      if (r && r.status === "yes") {
        yesCnt++;
        (r.places || []).forEach(function(pl) { placeTally[pl] = (placeTally[pl] || 0) + 1; });
        if (r.dayChoice) dayTally[r.dayChoice] = (dayTally[r.dayChoice] || 0) + 1;
        if (r.time) timeTally[r.time] = (timeTally[r.time] || 0) + 1;
      } else if (r && r.status === "no") noCnt++;
      else waitCnt++;
    });

    if (!window.activeDashboardEventId || !evPool.some(function(x) { return x.id === window.activeDashboardEventId; })) window.activeDashboardEventId = evPool[0].id;
    var activeEv = evPool.find(function(x) { return x.id === window.activeDashboardEventId; }) || evPool[0];
    var evTitleLabel = activeEv ? activeEv.title : "Праздник";

    var evSelectHtml = "<div style='margin-bottom:12px;'><label style='display:block;font-size:11px;font-weight:700;color:#6b7280;margin-bottom:4px;'>Выберите праздник для просмотра сводки:</label><select onchange=\"window.activeDashboardEventId=this.value;hdDashboardRefresh();\" style='font-weight:700;background:#f8fafc;'>" +
      evPool.map(function(ev) {
        var dLbl = ev.date ? (" (" + ev.date + ")") : "";
        return "<option value='" + ev.id + "'" + (ev.id === window.activeDashboardEventId ? " selected" : "") + ">" + ev.title + dLbl + "</option>";
      }).join("") + "</select></div>";

    var renderTallyGroup = function(label, mapObj) {
      var keys = Object.keys(mapObj).sort(function(a, b) { return mapObj[b] - mapObj[a]; });
      if (!keys.length) return "<div style='font-size:11px;color:#9ca3af;margin-bottom:4px;'>" + label + ": пока нет голосов</div>";
      var maxV = mapObj[keys[0]];
      return "<div style='margin-bottom:6px;'><span style='font-size:11px;font-weight:700;color:#4b5563;'>" + label + ": </span>" +
        keys.map(function(k) {
          var isLead = (mapObj[k] === maxV && maxV > 0);
          return "<span style='display:inline-block;background:" + (isLead ? "#fef3c7" : "#eef2ff") + ";color:" + (isLead ? "#92400e" : "#4f46e5") + ";border:" + (isLead ? "1px solid #f59e0b" : "none") + ";padding:3px 9px;border-radius:999px;font-size:11px;font-weight:700;margin:2px;'>" + (isLead ? "🏆 " : "") + k + ": " + mapObj[k] + "</span>";
        }).join("") + "</div>";
    };

    var cardsHtml = allNames.length ? allNames.map(function(nm) {
      var inv = invited.find(function(x) { return x.name === nm; }), r = respMap[nm];
      var stBadge = (r && r.status === "yes") ? "<span style='background:#dcfce7;color:#166534;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:800;'>✅ Идёт</span>" : (r && r.status === "no") ? "<span style='background:#fee2e2;color:#991b1b;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:800;'>❌ Не сможет</span>" : "<span style='background:#fef3c7;color:#92400e;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:800;'>⏳ Ожидает</span>";
      var details = [];
      if (inv && inv.note) details.push("📝 " + inv.note);
      if (r && r.status === "yes") {
        if (r.places && r.places.length) details.push("📍 Места: " + r.places.join(", "));
        if (r.dayChoice) details.push("📅 День: " + r.dayChoice);
        if (r.time) details.push("⏰ Время: " + r.time);
        if (r.food) details.push("🍹 Пожелания: " + r.food);
        if (r.song) details.push("🎵 Трек: " + r.song);
      } else if (r && r.status === "no" && r.reason) details.push("💬 Причина: «" + r.reason + "»");
      orgWishes.forEach(function(w) { if (bookedMap[w.id] && bookedMap[w.id].byName === nm) details.push("🎁 Подарок: " + w.title); });
      customGifts.forEach(function(cg) { if (cg.byName === nm) details.push("🎁 Свой подарок: " + cg.title); });
      return "<div class='hd-pool-card' style='padding:10px 12px;border-radius:12px;margin-bottom:8px;'><div style='display:flex;justify-content:space-between;align-items:center;'><strong>👤 " + nm + "</strong>" + stBadge + "</div>" + (details.length ? ("<div style='margin-top:6px;font-size:12px;line-height:1.5;'>" + details.join("<br>") + "</div>") : "") + "</div>";
    }).join("") : "<div style='font-size:12px;color:#6b7280;'>Пока нет ответов от гостей по этому празднику.</div>";

    var isPollMode = (typeof currentMode !== "undefined" && currentMode === "poll");
    var isWishOn = !!(document.getElementById("chkWishlist") && document.getElementById("chkWishlist").checked);

    var pollBlocks = [];
    if (document.getElementById("chkPollLoc") && document.getElementById("chkPollLoc").checked) pollBlocks.push(renderTallyGroup("📍 Место", placeTally));
    if (document.getElementById("chkPollDate") && document.getElementById("chkPollDate").checked) pollBlocks.push(renderTallyGroup("📅 День", dayTally));
    if (document.getElementById("chkPollTime") && document.getElementById("chkPollTime").checked) pollBlocks.push(renderTallyGroup("⏰ Время", timeTally));

    var pollSectionHtml = isPollMode
      ? ("<div style='font-size:13px;font-weight:800;margin-bottom:6px;'>🗳️ Лидеры голосования (по включённым вопросам):</div><div style='margin-bottom:12px;'>" + pollBlocks.join("") + "</div>")
      : "";

    var wishSummaryHtml = orgWishes.map(function(w) { var b = bookedMap[w.id]; return "<div style='display:flex;justify-content:space-between;font-size:12px;padding:4px 0;border-bottom:1px solid #f1f5f9;'><span>🎁 " + w.title + "</span>" + (b ? ("<strong style='color:#16a34a;'>✅ " + b.byName + "</strong>") : "<span style='color:#9ca3af;'>Свободен</span>") + "</div>"; }).join("") + customGifts.map(function(cg) { return "<div style='display:flex;justify-content:space-between;font-size:12px;padding:4px 0;border-bottom:1px solid #f1f5f9;'><span>✨ " + cg.title + " (свой вариант)</span><strong style='color:#4f46e5;'>" + cg.byName + "</strong></div>"; }).join("");
    var wishSectionHtml = isWishOn
      ? ("<div style='font-size:13px;font-weight:800;margin-bottom:6px;'>🎁 Статус вишлиста:</div><div style='margin-bottom:12px;'>" + (wishSummaryHtml || "<div style='font-size:12px;color:#6b7280;'>Список пуст</div>") + "</div>")
      : "";

    box.innerHTML = "<div class='step-card'><div class='step-title'><span>📊 Сводка: " + evTitleLabel + "</span><button type='button' class='btn-add' style='padding:5px 10px;font-size:11px;' onclick='hdDashboardRefresh()'>🔄 Обновить</button></div>" + evSelectHtml + "<div class='hd-stats-grid'><div class='hd-stat-card hd-stat-yes' style='background:#dcfce7;color:#166534;'><div>" + yesCnt + "</div><div>Идут</div></div><div class='hd-stat-card hd-stat-wait' style='background:#fef3c7;color:#92400e;'><div>" + waitCnt + "</div><div>Ожидают</div></div><div class='hd-stat-card hd-stat-no' style='background:#fee2e2;color:#991b1b;'><div>" + noCnt + "</div><div>Отказались</div></div></div>" + pollSectionHtml + wishSectionHtml + "<div style='font-size:13px;font-weight:800;margin-bottom:6px;'>👥 Ответы гостей:</div>" + cardsHtml + "</div>";
  };

  // Organizer decision: choose actual event date based on poll votes
  (function () {
    var origRender = window.renderOrganizerDashboard;
    if (typeof origRender !== "function") return;
    window.renderOrganizerDashboard = function () {
      origRender.apply(this, arguments);
      try {
        if (window._hdDashEmpty) return;
        var box = document.getElementById("screenDashboard");
        var card = box && box.querySelector(".step-card");
        if (!card || document.getElementById("hdOrgDayDecision")) return;
        var respMap = loadDashResponses(), dayTally = {};
        var validNm = (typeof window.hdValidGuestName === "function") ? window.hdValidGuestName : function(n) { n = (n == null ? "" : String(n)).trim(); return !!n && !/^гость(\s*#\d+)?$/i.test(n); };
        Object.keys(respMap || {}).forEach(function (nm) {
          if (!validNm(nm)) return;
          var r = respMap[nm];
          if (r && r.status === "yes" && r.dayChoice) dayTally[r.dayChoice] = (dayTally[r.dayChoice] || 0) + 1;
        });
        var evPool = getOrganizerEventsPool(); if (!evPool.length) return;
        var activeEv = evPool.find(function (x) { return x.id === window.activeDashboardEventId; }) || evPool[0];
        function shiftDate(ds, days) { if (!ds) return ""; var p = String(ds).split("-"); if (p.length !== 3) return ds; var d = new Date(+p[0], +p[1] - 1, +p[2] + days); var mm = ("0" + (d.getMonth() + 1)).slice(-2), dd = ("0" + d.getDate()).slice(-2); return d.getFullYear() + "-" + mm + "-" + dd; }
        var chosen = (typeof window.hdGetChosenEventDate === "function") ? window.hdGetChosenEventDate() : null;
        var baseDate = "";
        if (chosen && chosen.baseDate && /^\d{4}-\d{2}-\d{2}$/.test(chosen.baseDate)) baseDate = chosen.baseDate;
        else if (chosen && chosen.date && /^\d{4}-\d{2}-\d{2}$/.test(chosen.date)) { var _cl = String(chosen.label || ""), _co = (_cl === "Заранее") ? -1 : ((_cl.indexOf("полночь") !== -1) ? 1 : 0); baseDate = shiftDate(chosen.date, -_co); }
        else baseDate = (activeEv && activeEv.date) ? activeEv.date : ((document.getElementById("eventDateInput") || {}).value || new Date().toISOString().slice(0, 10));
        var chosenDate = chosen ? chosen.date : baseDate;
        var offsets = { "Заранее": -1, "В сам день": 0, "В полночь": 1 };
        var keys = Object.keys(dayTally);
        ["Заранее", "В сам день", "В полночь"].forEach(function (k) { if (keys.indexOf(k) === -1) keys.push(k); });
        function offOf(k) { if (typeof offsets[k] !== "undefined") return offsets[k]; if (k.indexOf("Заранее") !== -1) return -1; if (k.indexOf("полночь") !== -1) return 1; return 0; }
        var dec = document.createElement("div");
        dec.id = "hdOrgDayDecision";
        dec.style.cssText = "margin-top:12px;padding:12px;border:1.5px solid #c7d2fe;border-radius:14px;background:#eef2ff;";
        var btns = keys.map(function (k) {
          var dt = shiftDate(baseDate, offOf(k)), cnt = dayTally[k] || 0, active = (chosenDate === dt);
          return "<button type='button' class='hd-day-choice" + (active ? " hd-day-active" : "") + "' data-hd-day='" + k + "' style='display:block;width:100%;text-align:left;margin:5px 0;padding:8px 10px;border-radius:10px;border:1.5px solid " + (active ? "#4f46e5" : "#cbd5e1") + ";background:" + (active ? "#4f46e5" : "#ffffff") + ";color:" + (active ? "#ffffff" : "#1f2937") + ";font-size:12px;font-weight:700;cursor:pointer;'>" + (active ? "✅ " : "") + k + " — " + cnt + " голос. · " + dt + "</button>";
        }).join("");
        dec.innerHTML = "<div style='font-size:13px;font-weight:800;margin-bottom:6px;'>📅 Когда начинаем? — решение организатора</div><div style='font-size:11px;color:#4b5563;margin-bottom:6px;'>Нажмите вариант по голосам гостей — праздник будет считаться идущим именно в выбранный день." + (chosen && chosen.label ? (" Сейчас выбрано: " + chosen.label + " (" + chosen.date + ")") : "") + "</div>" + btns + "<div style='display:flex;gap:6px;margin-top:8px;align-items:center;'><input type='date' id='hdOrgChosenDate' value='" + chosenDate + "' style='flex:1;padding:6px 8px;font-size:12px;' /><button type='button' id='hdOrgChosenBtn' class='btn-add' style='padding:6px 10px;font-size:11px;'>Утвердить дату</button></div>";
        card.appendChild(dec);
        dec.querySelectorAll("[data-hd-day]").forEach(function (b) {
          b.onclick = function () {
            var k = b.getAttribute("data-hd-day"), dt = shiftDate(baseDate, offOf(k));
            if (typeof window.hdSetChosenEventDate === "function") window.hdSetChosenEventDate(dt, k, k.indexOf("полночь") !== -1, baseDate);
            if (typeof showToast === "function") showToast("📅 Праздник назначен на " + dt);
            window.renderOrganizerDashboard();
          };
        });
        var cbtn = dec.querySelector("#hdOrgChosenBtn"), cinp = dec.querySelector("#hdOrgChosenDate");
        if (cbtn && cinp) cbtn.onclick = function () {
          if (!cinp.value) return;
          if (typeof window.hdSetChosenEventDate === "function") window.hdSetChosenEventDate(cinp.value, "вручную", false, baseDate);
          if (typeof showToast === "function") showToast("📅 Праздник назначен на " + cinp.value);
          window.renderOrganizerDashboard();
        };
      } catch (e) {}
    };
  })();

  if (document.getElementById("screenEditor") || document.body) ensureDashboardTabAndView();

  window.deleteEventFromProfile = async function(evId) {
    if (!confirm("Удалить этот праздник?")) return;
    try {
      var list = JSON.parse(localStorage.getItem("hd_my_events_v1") || "[]");
      list = list.filter(function(x) { return x && x.id !== evId; });
      localStorage.setItem("hd_my_events_v1", JSON.stringify(list));
      var ow = JSON.parse(localStorage.getItem("hd_owned_slugs_v1") || "[]");
      ow = ow.filter(function(s) { return s !== evId; });
      localStorage.setItem("hd_owned_slugs_v1", JSON.stringify(ow));
      localStorage.removeItem("hd_dash_" + evId);
      localStorage.removeItem("hd_wish_" + evId);
      localStorage.removeItem("hd_wall_" + evId);
    } catch (e) {}
    try {
      if (typeof window.hdRpc === "function") {
        var rr = await window.hdRpc("hd_get_invitation", { p_slug: evId });
        var invId = rr && rr.ok && rr.data && rr.data.id;
        if (!invId) {
          try {
            var mine = await window.hdRpc("hd_my_invitations", {});
            var arr = (mine && mine.ok && Array.isArray(mine.data)) ? mine.data : [];
            for (var mi = 0; mi < arr.length; mi++) {
              if (arr[mi] && (arr[mi].id === evId || arr[mi].slug === evId)) { invId = arr[mi].id; break; }
            }
          } catch (eMine) {}
        }
        if (invId) {
          await window.hdRpc("hd_delete_invitation", { p_id: invId });
          try { if (typeof window.hdCloudRefreshPool === "function") window.hdCloudRefreshPool(); } catch (ePool) {}
        }
      }
    } catch (err) {}
    if (window.activeDashboardEventId === evId) window.activeDashboardEventId = "";
    var box = document.getElementById("myPublishedEventsList");
    if (box) box.innerHTML = "";
    enhanceProfileTemplateButtons();
    if (typeof showToast === "function") showToast("🗑️ Праздник удалён!");
  };
  function enhanceProfileTemplateButtons() {
    var pool = document.getElementById("screenPool");
    if (!pool) return;
    var list = [];
    try { list = JSON.parse(localStorage.getItem("hd_my_events_v1") || "[]"); } catch (e) {}
    if (!Array.isArray(list) || !list.length) return;

    var container = document.getElementById("myPublishedEventsList");
    if (!container) {
      container = document.createElement("div");
      container.id = "myPublishedEventsList";
      container.style.cssText = "display:flex;flex-direction:column;gap:8px;margin-top:10px;";
      var card = pool.querySelector(".step-card");
      if (card) card.appendChild(container);
    }

    var emptyMsg = pool.querySelector("p, div");
    pool.querySelectorAll("div").forEach(function(d) {
      if (d.textContent && d.textContent.indexOf("Пока нет опубликованных мероприятий") !== -1 && d.children.length === 0) {
        d.style.display = "none";
      }
    });

    container.innerHTML = "";
    list.forEach(function(ev) {
      if (!ev || !ev.id) return;
      var row = document.createElement("div");
        row.className = "hd-pool-card";
        row.style.cssText = "border-radius:12px;padding:10px 12px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;";
      row.innerHTML = "<div style='font-size:12px;'><strong>🎉 " + (ev.title || "Праздник") + "</strong>" + (ev.date ? (" <span style='color:#6b7280;'>(" + ev.date + ")</span>") : "") + "</div>" +
        "<div style='display:flex;gap:6px;flex-wrap:wrap;'>" +
        "<button type='button' class='btn-add' style='padding:5px 10px;font-size:11px;background:#4f46e5;' onclick=\"if(typeof loadTemplateFromProfile==='function')loadTemplateFromProfile('" + ev.id + "')\">📋 Как шаблон</button>" +
        "<button type='button' class='btn-add' style='padding:5px 10px;font-size:11px;background:#10b981;' onclick=\"window.activeDashboardEventId='" + ev.id + "';if(typeof openOrganizerDashboard==='function')openOrganizerDashboard();\">📊 Сводка</button>" +
        "<button type=\x27button\x27 class=\x27hd-pool-del\x27 onclick=\"deleteEventFromProfile(\x27" + ev.id + "\x27)\" title=\x27Удалить\x27>×</button>" +
        "</div>";
      container.appendChild(row);
    });
  }

  function onDashAfterSwitch(n) { if (n === 0 || n === 3) enhanceProfileTemplateButtons(); }
  if (window.HD && typeof HD.on === "function") {
    HD.registerModule("organizer_dash", {
      init: function() {
        HD.on("acceptRsvp", onDashAccept, "organizer_dash");
        HD.on("openFinalTicket", onDashTicket, "organizer_dash");
        HD.guard("sendDecline", function() { onDashDecline(); return true; }, "organizer_dash");
        HD.guard("switchScreen", function() { dashBeforeSwitch(); return true; }, "organizer_dash");
        HD.on("switchScreen", onDashAfterSwitch, "organizer_dash");
      },
      dispose: function() {
        var b3 = document.getElementById("tabBtn3"); if (b3) b3.remove();
        var sd = document.getElementById("screenDashboard"); if (sd) sd.remove();
      }
    });
  } else {
    var _prevSwDash = window.switchScreen; window.switchScreen = function(n) { if (typeof _prevSwDash === "function") _prevSwDash(n); onDashAfterSwitch(n); };
  }
  enhanceProfileTemplateButtons();
})();