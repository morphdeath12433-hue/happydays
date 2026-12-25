(function () {
  "use strict";
  var active = window.HD_ACTIVE_MODS || {};
  window.HD_ACTIVE_MODS = active;
  var store = {};
  var defaults = {
    profile_hub: true,
    event_sheet: true,
    modules_event_context: true,
    fireworks: true,
    ribbons: true,
    fireworks_click: true,
    fanfare: true,
    runaway_no: true,
    emoji_text: true,
    weather_seasons: true,
    env_sticker: true,
    env_pin: true,
    timer: true,
    dress_code: true,
    custom_bg: true,
    anim_bg: false,
    custom_audio: true,
    voice_rec: true,
    show_yes: true,
    show_no: true,
    audiofx: true,
    guests: true,
    secret_guests: true,
    secret_address: true,
    song_requests: true,
    guest_selfie: true,
    native_selfie: true,
    guest_wall: true,
    wall_and_extras: true,
    party_roles: true,
    wishlist: true,
    watermark_remove: true,
    party_album: true,
    album_comments: true,
    mode_poll: true,
    vip_fonts: true,
    ai_writer: true,
    combo_discount: true,
    drafts_autosave: true,
    event_lifecycle: true,
    organizer_dash: true,
    navigation_ux: true,
    rsvp_sync: true,
    profile_avatar: true,
    push_notifications: true,
    native_calendar: true,
    travel_picker: true,
    intro_curtains: true,
    intro_giftbox: true,
    intro_blinds: true,
    wax_seal_3d: true,
    introfx: true
  };
  var rows = {
    chkFw: ["fireworks"],
    chkRibbons: ["ribbons"],
    chkClickFx: ["fireworks_click"],
    chkFanfare: ["fanfare"],
    chkRunaway: ["runaway_no"],
    chkEmoji: ["emoji_text"],
    chkSeason: ["weather_seasons"],
    chkSticker: ["env_sticker"],
    chkPin: ["env_pin"],
    chkTimer: ["timer"],
    chkDressPalette: ["dress_code"],
    chkCustomBg: ["custom_bg"],
    chkAnimBg: ["anim_bg", "custom_bg"],
    chkCustomAudio: ["custom_audio", "audiofx"],
    chkVoiceRec: ["voice_rec", "audiofx"],
    chkPersonalName: ["guests"],
    chkSecretGuests: ["secret_guests"],
    chkSecretAddr: ["secret_address"],
    chkSongReq: ["song_requests", "wall_and_extras"],
    chkSelfie: ["guest_selfie", "native_selfie", "wall_and_extras"],
    chkGuestWall: ["guest_wall", "wall_and_extras"],
    chkPartyRoles: ["party_roles"],
    chkWishlist: ["wishlist"],
    chkRemoveWm: ["watermark_remove"],
    chkPartyAlbum: ["party_album"],
    chkShowYes: ["show_yes"],
    chkShowNo: ["show_no"]
  };
  var aliases = {
    chkFw: "fireworks",
    chkRibbons: "ribbons",
    chkClickFx: "fireworks_click",
    chkFanfare: "fanfare",
    chkRunaway: "runaway_no",
    chkEmoji: "emoji_text",
    chkSeason: "weather_seasons",
    chkSticker: "env_sticker",
    chkPin: "env_pin",
    chkTimer: "timer",
    chkDressPalette: "dress_code",
    chkCustomBg: "custom_bg",
    chkAnimBg: "anim_bg",
    chkCustomAudio: "custom_audio",
    chkVoiceRec: "voice_rec",
    chkPersonalName: "guests",
    chkSecretGuests: "secret_guests",
    chkSecretAddr: "secret_address",
    chkSongReq: "song_requests",
    chkSelfie: "guest_selfie",
    chkGuestWall: "guest_wall",
    chkPartyRoles: "party_roles",
    chkWishlist: "wishlist",
    chkRemoveWm: "watermark_remove",
    chkPartyAlbum: "party_album",
    chkShowYes: "show_yes",
    chkShowNo: "show_no",
    sticker: "env_sticker",
    pin: "env_pin",
    dress_palette: "dress_code"
  };
  var extras = [
    { mods: ["weather_seasons"], sel: 'button[onclick*="setSeason(\'winter\'"]', wrap: ".form-group" },
    { mods: ["custom_bg"], sel: 'button[onclick*="setTheme(\'theme-custom\'"]' },
    { mods: ["anim_bg", "custom_bg"], sel: 'button[onclick*="setTheme(\'theme-custom-anim\'"]' },
    { mods: ["mode_poll"], sel: "#btnTypePoll" },
    { mods: ["vip_fonts"], sel: 'option[value="__custom_font__"]' }
  ];
  var scriptForFlag = {
    fireworks: "mods/fireworks.js",
    ribbons: "mods/ribbons.js",
    fireworks_click: "mods/fireworks_click.js",
    fanfare: "mods/fanfare.js",
    runaway_no: "mods/runaway_no.js",
    emoji_text: "mods/emoji_text.js",
    weather_seasons: "mods/weather_seasons.js",
    custom_bg: "mods/custom_bg.js",
    audiofx: "mods/audiofx.js",
    guests: "mods/guests.js",
    party_roles: "mods/party_roles.js",
    wishlist: "mods/wishlist.js",
    party_album: "mods/party_album.js",
    native_selfie: "mods/native_selfie.js",
    wall_and_extras: "mods/wall_and_extras.js"
  };
  Object.keys(active).forEach(function (k) {
    if (typeof active[k] !== "undefined") store[k] = active[k];
  });
  Object.keys(defaults).forEach(function (k) {
    if (typeof store[k] === "undefined") store[k] = defaults[k];
  });
  Object.keys(rows).forEach(function (id) {
    rows[id].forEach(function (k) {
      if (typeof store[k] === "undefined") store[k] = true;
    });
  });
  var defined = {};
  function scheduleApply() {
    if (window.HD_applyScheduled) return;
    window.HD_applyScheduled = true;
    setTimeout(function () {
      window.HD_applyScheduled = false;
      if (typeof window.HD_applyFeatureFlags === "function") {
        try { window.HD_applyFeatureFlags(); } catch (e) {}
      }
    }, 0);
  }
  function notify(name, value) {
    if (typeof window.HD_onModuleFlagChanged === "function") {
      try { window.HD_onModuleFlagChanged(name, value); } catch (e) {}
    }
    scheduleApply();
  }
  function defineFlag(key, target) {
    if (defined[key]) return;
    defined[key] = true;
    var canonical = target || key;
    try {
      Object.defineProperty(active, key, {
        enumerable: true,
        configurable: true,
        get: function () { return store[canonical] !== false; },
        set: function (v) {
          v = !!v;
          if (store[canonical] === v) return;
          store[canonical] = v;
          notify(canonical, v);
        }
      });
    } catch (e) {
      active[key] = store[canonical] !== false;
    }
  }
  Object.keys(store).forEach(function (k) { defineFlag(k); });
  Object.keys(aliases).forEach(function (k) { defineFlag(k, aliases[k]); });
  Object.keys(rows).forEach(function (id) {
    if (!defined[id] && aliases[id]) defineFlag(id, aliases[id]);
  });
  var boot = {};
  Object.keys(store).forEach(function (k) { boot[k] = store[k] !== false; });
  window.HD_MODULE_FLAG_MAP = {
    rows: rows,
    extras: extras,
    aliases: aliases,
    scriptForFlag: scriptForFlag,
    boot: boot,
    isOn: function (name) { return store[name] !== false; },
    set: function (name, value) {
      var canonical = aliases[name] || name;
      if (typeof store[canonical] === "undefined") store[canonical] = !!value;
      else active[canonical] = !!value;
    }
  };
})();
