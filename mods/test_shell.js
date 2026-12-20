/*
 * HappyDays: нижнее меню и разделы «Главная / Создать / Модули / Предпросмотр / Ответы / Профиль».
 * Редактор приложения остаётся в DOM и синхронизируется с мастером и модулями.
 */
(function () {
  'use strict';

  var NAV = [
    { key: 'home', label: 'Главная', icon: 'home', pkg: 'same' },
    { key: 'create', label: 'Создать', icon: 'plus', pkg: 'wizard' },
    { key: 'modules', label: 'Модули', icon: 'layers', pkg: 'modules' },
    { key: 'preview', label: 'Предпросмотр', icon: 'eye', pkg: 'preview' },
    { key: 'responses', label: 'Ответы', icon: 'people', pkg: 'responses' },
    { key: 'profile', label: 'Профиль', icon: 'user', pkg: 'profile' }
  ];

  var ICON = {
    home: '<path d="M4 10.5L12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12l9 5 9-5M3 16l9 5 9-5"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    people: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.2 2.7-5 6-5s6 1.8 6 5"/><path d="M16 5.5a3 3 0 0 1 0 5.6M17.5 15.2c2 .6 3.5 2.2 3.5 4.8"/>',
    user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20.5c0-3.8 3.1-6 7-6s7 2.2 7 6"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    chevron: '<path d="M9 5l7 7-7 7"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    pin: '<path d="M12 21s6.5-5.6 6.5-10.5a6.5 6.5 0 0 0-13 0C5.5 15.4 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    envelope: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3.5 7l8.5 6.5L20.5 7"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
    pencil: '<path d="M4 20l1-4.5L16.5 4 20 7.5 8.5 19z"/>',
    music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    camera: '<path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>',
    message: '<path d="M4 5.5h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H9l-5 4V6.5a1 1 0 0 1 1-1z"/>',
    gift: '<rect x="4" y="9" width="16" height="11" rx="2"/><path d="M3 9h18M12 9v11M12 9c-2.5 0-4.5-1.2-4.5-2.8C7.5 4.8 9 4 10.2 4 12 4 12 6.5 12 9zm0 0c2.5 0 4.5-1.2 4.5-2.8C16.5 4.8 15 4 13.8 4 12 4 12 6.5 12 9z"/>',
    wallet: '<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18a1 1 0 0 1 1 1v2"/><rect x="3.5" y="7.5" width="17" height="12" rx="2.5"/><circle cx="16.5" cy="13.5" r="1.2" fill="currentColor" stroke="none"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
    trash: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/>',
    share: '<path d="M12 4v11M8 8l4-4 4 4M5 14v5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5"/>',
    copy: '<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H5.5A2.5 2.5 0 0 0 3 6.5V15a2 2 0 0 0 2 2h3"/>',
    send: '<path d="M21 3L10 14M21 3l-6.5 18-4.5-7-7-4.5z"/>'
  };
  function ic(name, size) {
    var s = size || 22;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON[name] || '') + '</svg>';
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function q(sel, root) { return (root || document).querySelector(sel); }
  function qa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  var view = 'home';
  var modFilter = 'all';
  var MOD_CATALOG = [
    { id: 'chkFw', title: 'Фейерверки', desc: 'Салют со свистом и треском пороха после ответа «Приду»', price: '10 ✨', group: 'effect', icon: 'sparkle' },
    { id: 'chkRibbons', title: 'Серпантин', desc: 'Выстрел разноцветного серпантина при открытии', price: '10 ✨', group: 'effect', icon: 'gift' },
    { id: 'chkClickFx', title: 'Ракета по клику', desc: 'Гость запускает ракету нажатием на экран', price: '10 ✨', group: 'effect', icon: 'sparkle' },
    { id: 'chkFanfare', title: 'Фанфары', desc: 'Торжественный звук в финале праздника', price: '5 ✨', group: 'effect', icon: 'music' },
    { id: 'chkRunaway', title: 'Убегающая кнопка «Нет»', desc: 'Шутливая кнопка отказа, которую невозможно нажать', price: '10 ✨', group: 'effect', icon: 'sparkle' },
    { id: 'chkEmoji', title: 'Emoji в тексте', desc: 'Яркие эмодзи в приглашении', price: '10 ✨', group: 'effect', icon: 'message' },
    { id: 'chkSticker', title: 'Наклейка-печать на конверте', desc: 'Надпись поверх конверта до открытия приглашения', price: '5 ✨', group: 'open', icon: 'envelope' },
    { id: 'chkPin', title: 'Защита PIN-кодом', desc: 'Приглашение откроется только после ввода кода', price: '10 ✨', group: 'open', icon: 'lock' },
    { id: 'chkTimer', title: 'Таймер до старта', desc: 'Обратный отсчёт дней до праздника', price: 'Free', group: 'open', icon: 'clock' },
    { id: 'chkDressPalette', title: 'Палитра дресс-кода', desc: 'Цветовые точки нарядов на приглашении', price: 'Free', group: 'open', icon: 'pencil' },
    { id: 'chkCustomAudio', title: 'Своя музыка', desc: 'Загрузить свой MP3-файл для приглашения', price: '20 ✨', group: 'open', icon: 'music' },
    { id: 'chkVoiceRec', title: 'Голосовое приветствие', desc: 'Записать голос с микрофона', price: '20 ✨', group: 'open', icon: 'music' },
    { id: 'chkPersonalName', title: 'Именное приглашение', desc: 'Личные ссылки с именем гостя и приветствием', price: '10 ✨', group: 'guests', icon: 'people' },
    { id: 'chkSecretGuests', title: 'Скрытый список гостей', desc: 'Кто уже идёт — откроется после ответа «Да»', price: '10 ✨', group: 'guests', icon: 'eye' },
    { id: 'chkSecretAddr', title: 'Секретный адрес', desc: 'Адрес откроется только после ответа «Приду»', price: '10 ✨', group: 'guests', icon: 'pin' },
    { id: 'chkSongReq', title: 'Стол заказов музыки', desc: 'Гости предлагают треки для плейлиста', price: '10 ✨', group: 'guests', icon: 'music' },
    { id: 'chkSelfie', title: 'Фото-селфи гостя', desc: 'Камера или галерея — гость добавляет своё фото', price: '15 ✨', group: 'guests', icon: 'camera' },
    { id: 'chkGuestWall', title: 'Стена пожеланий', desc: 'Общая стена поздравлений от гостей', price: '10 ✨', group: 'guests', icon: 'message' },
    { id: 'chkPartyRoles', title: 'Секретные роли гостей', desc: 'Ведущий, фотограф, тамада — роли откроются в финале', price: '20 ✨', group: 'guests', icon: 'sparkle' },
    { id: 'chkWishlist', title: 'Вишлист подарков', desc: 'Гости бронируют подарки и видят выбранные', price: '15 ✨', group: 'gifts', icon: 'gift' },
    { id: 'chkRemoveWm', title: 'Без водяного знака', desc: 'Убрать подпись HappyDays с приглашения', price: '50 ✨', group: 'protect', icon: 'check' }
  ];
  var MOD_GROUPS = { effect: 'Эффекты и праздничное настроение', guests: 'Гости и ответы', gifts: 'Подарки', protect: 'Защита и бренд', open: 'Конверт, музыка и оформление' };
  var MOD_FILTERS = [['all', 'Все'], ['effect', 'Эффекты'], ['open', 'Оформление'], ['guests', 'Гости'], ['gifts', 'Подарки'], ['protect', 'Защита']];
  var loaded = false;
  var syncTimer = 0;
  var cloudTimer = 0;

  function isGuest() { return document.body.classList.contains('guest-fullscreen-mode') || !!new URLSearchParams(location.search).get('id'); }

  function injectCss() {
    if ($('hdTestCss')) return;
    var css = `
#hdTNav{position:fixed;left:0;right:0;bottom:0;z-index:120;display:flex;justify-content:center;box-sizing:border-box;padding:8px 8px calc(8px + env(safe-area-inset-bottom,0px));background:rgba(255,255,255,.95);border-top:1px solid #e5e7eb;box-shadow:0 -8px 26px rgba(15,23,42,.09);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}
#hdTNav .hd-tn-inner{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:2px;width:100%;max-width:620px;margin:0 auto}
#hdTNav .hd-tn-item{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:56px;padding:4px 1px 3px;border:none;border-radius:16px;background:transparent;color:#6b7280;font-family:inherit;font-size:10.5px;font-weight:700;line-height:1.12;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:color .18s ease,transform .08s ease}
#hdTNav .hd-tn-item:active{transform:scale(.95)}
#hdTNav .hd-tn-item:focus-visible{outline:2px solid #818cf8;outline-offset:2px}
#hdTNav .hd-tn-ico{width:40px;height:28px;display:grid;place-items:center;border-radius:999px;transition:background-color .18s ease,color .18s ease}
#hdTNav .hd-tn-ico svg{width:21px;height:21px;display:block}
#hdTNav .hd-tn-lbl{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#hdTNav .hd-tn-item.active{color:#4f46e5}
#hdTNav .hd-tn-item.active .hd-tn-ico{background:#eef2ff;color:#4f46e5}
#hdTNav .hd-tn-item.hd-tn-create .hd-tn-ico{background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;width:44px;height:32px;box-shadow:0 6px 14px rgba(99,102,241,.35)}
#hdTNav .hd-tn-item.hd-tn-create.active .hd-tn-ico{background:linear-gradient(135deg,#4f46e5,#7c3aed)}
body.hd-dark #hdTNav{background:rgba(17,24,39,.96);border-top-color:#1f2937;box-shadow:0 -10px 30px rgba(0,0,0,.4)}
body.hd-dark #hdTNav .hd-tn-item{color:#94a3b8}
body.hd-dark #hdTNav .hd-tn-item.active{color:#c7d2fe}
body.hd-dark #hdTNav .hd-tn-item.active .hd-tn-ico{background:rgba(99,102,241,.22);color:#c7d2fe}
body:not(.guest-fullscreen-mode){padding-bottom:calc(78px + env(safe-area-inset-bottom,0px)) !important}
body.guest-fullscreen-mode #hdTNav{display:none !important}
header > .screen-tabs{display:none !important}
#hdThemeToggleBtn{display:none !important}
#hdThemePill{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;padding:0;border-radius:50%;border:1px solid #e5e7eb;background:#fff;color:#111827;cursor:pointer;box-shadow:0 4px 12px rgba(15,23,42,.06);-webkit-tap-highlight-color:transparent;transition:transform .08s ease,background .2s ease,color .2s ease}
#hdThemePill:active{transform:scale(.94)}
body.hd-dark #hdThemePill{background:#1e293b;border-color:#334155;color:#fde68a;box-shadow:none}
@media (min-width:768px){header{grid-template-areas:'brand . theme' 'wallet wallet wallet' 'user user user' !important}}
@media (max-width:767px){header{grid-template-areas:'brand . theme' 'wallet wallet wallet' 'user user user' !important}}
header #hdUserChip{grid-area:user !important;justify-self:end !important;align-self:center !important;margin-right:0 !important}
header > div:first-child{justify-content:flex-start !important}
header > div:first-child #hdBrandLogo{margin:0 !important}
#hdThemePill{grid-area:theme !important;justify-self:end !important;margin:0 !important}
#hdTView{max-width:760px;margin:0 auto;padding:14px 16px 30px;box-sizing:border-box;font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#111827}
body.hd-dark #hdTView{color:#f1f5f9}
#hdTView *{box-sizing:border-box}
body.hd-t-main .container{display:none !important}
.hd-t-card{background:#fff;border:1px solid #e5e7eb;border-radius:22px;padding:18px;box-shadow:0 10px 30px rgba(15,23,42,.055);margin-top:14px}
body.hd-dark .hd-t-card{background:#111827;border-color:#1f2937;box-shadow:none}
.hd-t-card.hero{background:linear-gradient(135deg,#111827 0%,#312e81 55%,#7c3aed 100%);color:#fff;border-color:transparent;box-shadow:0 18px 40px rgba(49,46,129,.3);overflow:hidden;position:relative}
.hd-t-card.hero::after{content:'';position:absolute;right:-60px;top:-60px;width:200px;height:200px;border-radius:50%;background:radial-gradient(circle,rgba(253,224,71,.35),transparent 65%);pointer-events:none}
.hd-t-hero-title{font-size:24px;font-weight:800;line-height:1.15;margin:10px 0 8px;position:relative;z-index:1}
.hd-t-hero-meta{font-size:13.5px;opacity:.88;margin-top:5px;display:flex;align-items:center;gap:7px;position:relative;z-index:1}
.hd-t-pills{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;position:relative;z-index:1}
.hd-t-pill{display:inline-flex;align-items:center;gap:4px;border-radius:999px;padding:5px 10px;font-size:12px;font-weight:700;background:#eef2ff;color:#4f46e5}
body.hd-dark .hd-t-pill{background:rgba(99,102,241,.2);color:#c7d2fe}
.hd-t-pill.warm{background:#fef3c7;color:#92400e}
body.hd-dark .hd-t-pill.warm{background:rgba(245,158,11,.18);color:#fcd34d}
.hd-t-pill.hero{background:rgba(255,255,255,.16);color:#fff}
.hd-t-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:16px;position:relative;z-index:1}
.hd-t-stat{background:rgba(255,255,255,.12);border-radius:14px;padding:9px 10px;text-align:center}
.hd-t-stat b{display:block;font-size:19px;line-height:1.1}
.hd-t-stat span{font-size:10.5px;opacity:.82}
.hd-t-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:10px 16px;border-radius:999px;border:none;font-family:inherit;font-size:14.5px;font-weight:800;cursor:pointer;width:100%;margin-top:10px;background:#4f46e5;color:#fff;transition:transform .08s ease,opacity .15s ease}
.hd-t-btn:active{transform:scale(.985)}
.hd-t-btn.secondary{background:#eef2ff;color:#4338ca}
body.hd-dark .hd-t-btn.secondary{background:#1e293b;color:#c7d2fe}
.hd-t-btn.soft{background:#f8fafc;color:#111827;border:1px solid #e5e7eb}
body.hd-dark .hd-t-btn.soft{background:#1e293b;color:#f1f5f9;border-color:#334155}
.hd-t-btn.ghost{background:transparent;color:#6b7280}
.hd-t-btn.mini{width:auto;min-height:38px;padding:7px 13px;font-size:13px;margin-top:0}
.hd-t-btn.danger{background:#fee2e2;color:#b91c1c}
body.hd-dark .hd-t-btn.danger{background:#3f1d1d;color:#fca5a5}
.hd-t-btn:disabled{opacity:.5}
.hd-t-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.hd-t-row .hd-t-btn{width:auto;flex:1;margin-top:0;min-width:140px}
.hd-t-head{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;margin:4px 2px 4px}
.hd-t-head h1{font-size:25px;font-weight:800;line-height:1.15;letter-spacing:-.2px}
.hd-t-head p{font-size:13.5px;color:#6b7280;margin-top:4px}
body.hd-dark .hd-t-head p{color:#94a3b8}
.hd-t-lbl{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.7px;color:#6b7280;margin-bottom:8px}
body.hd-dark .hd-t-lbl{color:#94a3b8}
.hd-t-chips{display:flex;gap:7px;flex-wrap:wrap}
.hd-t-chip{display:inline-flex;align-items:center;gap:5px;min-height:38px;padding:7px 13px;border-radius:999px;background:#f8fafc;border:1px solid #e5e7eb;color:#374151;font-family:inherit;font-size:13px;font-weight:700;cursor:pointer;-webkit-tap-highlight-color:transparent}
body.hd-dark .hd-t-chip{background:#1e293b;border-color:#334155;color:#e2e8f0}
.hd-t-chip.selected{background:#eef2ff;border-color:#6366f1;color:#4338ca}
body.hd-dark .hd-t-chip.selected{background:rgba(99,102,241,.25);color:#c7d2fe;border-color:#6366f1}
.hd-t-field{margin-top:13px}
.hd-t-field label{display:block;font-size:12.5px;font-weight:700;color:#374151;margin-bottom:6px}
body.hd-dark .hd-t-field label{color:#cbd5e1}
.hd-t-input{width:100%;min-height:46px;padding:10px 13px;border-radius:14px;border:1.5px solid #e5e7eb;background:#fff;color:#111827;font:inherit;font-size:15px}
body.hd-dark .hd-t-input{background:#0f172a;border-color:#334155;color:#f1f5f9}
.hd-t-input:focus{outline:none;border-color:#6366f1;box-shadow:0 0 0 3px rgba(99,102,241,.15)}
textarea.hd-t-input{min-height:84px;resize:vertical}
.hd-t-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.hd-t-switch{width:48px;height:28px;border-radius:999px;border:none;background:#cbd5e1;position:relative;cursor:pointer;flex:none;transition:background-color .18s ease}
.hd-t-switch::after{content:'';position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:transform .18s ease;box-shadow:0 2px 6px rgba(0,0,0,.2)}
.hd-t-switch.on{background:#4f46e5}
.hd-t-switch.on::after{transform:translateX(20px)}
.hd-t-modcard{width:100%;display:flex;align-items:flex-start;gap:12px;text-align:left;padding:14px;border-radius:18px;background:#fff;border:1.5px solid #e5e7eb;color:#111827;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;margin-top:9px}
body.hd-dark .hd-t-modcard{background:#111827;border-color:#1f2937;color:#f1f5f9}
.hd-t-modcard.on{border-color:#6366f1;box-shadow:0 6px 18px rgba(99,102,241,.12)}
.hd-t-mico{width:40px;height:40px;border-radius:12px;background:#f1f5f9;color:#64748b;display:grid;place-items:center;flex:none}
body.hd-dark .hd-t-mico{background:#1e293b}
.hd-t-modcard.on .hd-t-mico{background:#eef2ff;color:#4f46e5}
body.hd-dark .hd-t-modcard.on .hd-t-mico{background:rgba(99,102,241,.22);color:#c7d2fe}
.hd-t-mbody{flex:1;min-width:0}
.hd-t-mtitle{display:block;font-size:15px;font-weight:800;line-height:1.25}
.hd-t-mdesc{display:block;font-size:12.5px;color:#6b7280;line-height:1.4;margin-top:3px}
body.hd-dark .hd-t-mdesc{color:#94a3b8}
.hd-t-mfoot{display:flex;align-items:center;gap:8px;margin-top:8px;flex-wrap:wrap}
.hd-t-price{font-size:11.5px;font-weight:800;padding:3px 8px;border-radius:999px;background:#fef3c7;color:#92400e}
body.hd-dark .hd-t-price{background:rgba(245,158,11,.18);color:#fcd34d}
.hd-t-price.free{background:#dcfce7;color:#166534}
body.hd-dark .hd-t-price.free{background:rgba(34,197,94,.18);color:#86efac}
.hd-t-price.open{background:#e0e7ff;color:#3730a3}
body.hd-dark .hd-t-price.open{background:rgba(99,102,241,.25);color:#c7d2fe}
.hd-t-mgroup{font-size:11.5px;color:#9ca3af;margin-left:auto}
.hd-t-steps{display:flex;gap:6px;margin:2px 0 12px}
.hd-t-steps span{height:7px;flex:1;border-radius:999px;background:#e5e7eb;transition:background .25s ease,box-shadow .25s ease}
body.hd-dark .hd-t-steps span{background:#334155}
.hd-t-steps span.done{background:linear-gradient(90deg,#10b981,#34d399);box-shadow:0 0 0 1px rgba(16,185,129,.25)}
.hd-t-steps span.active:not(.done){background:linear-gradient(90deg,#4f46e5,#818cf8)}
.hd-t-stepbtn.done{background:#ecfdf5;border-color:#34d399;color:#047857}
body.hd-dark .hd-t-stepbtn.done{background:rgba(16,185,129,.16);border-color:#059669;color:#6ee7b7}
.hd-t-stepbtn.active.done{background:linear-gradient(135deg,#4f46e5,#7c3aed);border-color:#4f46e5;color:#fff}
.hd-t-file{width:100%;padding:10px;border:1.5px dashed #a5b4fc;border-radius:14px;background:#eef2ff;color:#3730a3;font:700 13px Inter,system-ui,sans-serif;cursor:pointer}
body.hd-dark .hd-t-file{background:rgba(99,102,241,.16);color:#c7d2fe;border-color:#6366f1}
.hd-t-bgprev{display:block;width:100%;max-height:200px;object-fit:cover;border-radius:14px;margin-top:10px;border:1px solid #e5e7eb}
.hd-t-price-pill{display:inline-flex;align-items:center;margin-left:6px;padding:2px 7px;border-radius:999px;font-size:10.5px;font-weight:800;background:#fef3c7;color:#92400e;vertical-align:middle}
body.hd-dark .hd-t-price-pill{background:rgba(245,158,11,.2);color:#fcd34d}
.hd-t-price-pill.free{background:#dcfce7;color:#166534}
body.hd-dark .hd-t-price-pill.free{background:rgba(34,197,94,.18);color:#86efac}
.hd-t-themerow{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.hd-t-themeopt{display:flex;flex-direction:column;align-items:flex-start;gap:8px;padding:12px;border-radius:18px;border:1.5px solid #e5e7eb;background:#fff;color:#111827;font-family:inherit;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent}
body.hd-dark .hd-t-themeopt{background:#0f172a;border-color:#1f2937;color:#f1f5f9}
.hd-t-themeopt.selected{border-color:#4f46e5;box-shadow:0 6px 18px rgba(79,70,229,.18)}
.hd-t-themeopt[data-val="light"] .hd-t-themeswatch{background:linear-gradient(135deg,#f6f3ed,#e3ede6)}
.hd-t-themeopt[data-val="dark"] .hd-t-themeswatch{background:linear-gradient(135deg,#1c1e1b,#2d3b32)}
body.hd-dark .hd-t-themeopt[data-val="light"] .hd-t-themeswatch{background:linear-gradient(135deg,#f6f3ed,#e3ede6);color:#4f46e5!important}
body.hd-dark .hd-t-themeopt[data-val="dark"] .hd-t-themeswatch{background:linear-gradient(135deg,#1c1e1b,#2d3b32);color:#fde68a!important}
.hd-t-themeswatch{width:100%;height:56px;border-radius:12px;display:grid;place-items:center;border:1px solid rgba(0,0,0,.08)}
.hd-t-themeopt .hd-t-mtitle{font-size:14px}
.hd-t-themeopt .hd-t-mdesc{font-size:11.5px;margin-top:0}
.hd-t-themeradio{width:22px;height:22px;border-radius:50%;border:2px solid #cbd5e1;display:grid;place-items:center;color:#fff;align-self:flex-end}
.hd-t-themeopt.selected .hd-t-themeradio{background:#4f46e5;border-color:#4f46e5}
.hd-t-admin-card{background:linear-gradient(135deg,#1e1b4b 0%,#4c1d95 60%,#7c3aed 100%);color:#fff;border:none}
.hd-t-admin-card .hd-t-lbl{color:#ddd6fe}
.hd-t-admin-card .hd-t-help{color:#e9d5ff}
.hd-t-admin-card .hd-t-btn{background:#facc15;color:#111827}
.hd-t-admin-card .hd-t-btn.soft{background:rgba(255,255,255,.16);color:#fff;border-color:rgba(255,255,255,.25)}
.hd-t-stepmeta{font-size:12px;font-weight:800;color:#4f46e5;text-transform:uppercase;letter-spacing:.6px}
.hd-t-steplist{display:flex;gap:6px;overflow-x:auto;padding:8px 2px 2px;scrollbar-width:none;margin-top:8px}
.hd-t-steplist::-webkit-scrollbar{display:none}
.hd-t-stepbtn{display:inline-flex;align-items:center;gap:5px;white-space:nowrap;min-height:34px;padding:6px 11px;border-radius:999px;border:1px solid #e5e7eb;background:#f8fafc;color:#6b7280;font:700 12px Inter,system-ui,sans-serif;cursor:pointer}
body.hd-dark .hd-t-stepbtn{background:#1e293b;border-color:#334155;color:#94a3b8}
.hd-t-stepbtn.active{background:#4f46e5;border-color:#4f46e5;color:#fff}
.hd-t-stepbtn.done{color:#4f46e5}
body.hd-dark .hd-t-stepbtn.done{color:#c7d2fe}
.hd-t-choice{width:100%;display:flex;align-items:center;gap:12px;text-align:left;padding:13px 14px;border-radius:16px;border:1.5px solid #e5e7eb;background:#fff;color:#111827;font-family:inherit;cursor:pointer;margin-top:9px}
body.hd-dark .hd-t-choice{background:#111827;border-color:#1f2937;color:#f1f5f9}
.hd-t-choice.selected{border-color:#6366f1;background:#eef2ff}
body.hd-dark .hd-t-choice.selected{border-color:#6366f1;background:rgba(99,102,241,.16)}
.hd-t-choice .rad{width:22px;height:22px;border-radius:50%;border:2px solid #cbd5e1;display:grid;place-items:center;flex:none;color:#fff}
.hd-t-choice.selected .rad{background:#4f46e5;border-color:#4f46e5}
.hd-t-choice b{display:block;font-size:14.5px;font-weight:800}
.hd-t-choice span.sub{display:block;font-size:12.5px;color:#6b7280;margin-top:2px}
body.hd-dark .hd-t-choice span.sub{color:#94a3b8}
.hd-t-answer{display:flex;gap:10px;align-items:center;padding:12px;border-radius:16px;background:#fff;border:1px solid #e5e7eb;margin-top:9px}
body.hd-dark .hd-t-answer{background:#111827;border-color:#1f2937}
.hd-t-av{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-weight:800;background:#eef2ff;color:#4f46e5;flex:none}
.hd-t-av.no{background:#fee2e2;color:#b91c1c}
.hd-t-av.wait{background:#f1f5f9;color:#64748b}
body.hd-dark .hd-t-av.wait{background:#1e293b}
.hd-t-tag{margin-left:auto;font-size:11.5px;font-weight:800;padding:4px 9px;border-radius:999px;background:#dcfce7;color:#166534;white-space:nowrap}
.hd-t-tag.no{background:#fee2e2;color:#b91c1c}
.hd-t-tag.wait{background:#f1f5f9;color:#64748b}
body.hd-dark .hd-t-tag.wait{background:#1e293b;color:#94a3b8}
.hd-t-help{font-size:12.5px;color:#6b7280;line-height:1.45;margin-top:8px}
body.hd-dark .hd-t-help{color:#94a3b8}
.hd-t-avatar-big{width:74px;height:74px;border-radius:50%;display:grid;place-items:center;font-size:28px;font-weight:800;color:#fff;background:linear-gradient(135deg,#a96743,#d4a84f);flex:none;overflow:hidden}
.hd-t-avatar-big img{width:100%;height:100%;object-fit:cover}
.hd-t-settings{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 0}
.hd-t-settings + .hd-t-settings{border-top:1px solid #f1f5f9}
body.hd-dark .hd-t-settings + .hd-t-settings{border-color:#1f2937}
.hd-t-settings b{display:block;font-size:14px}
.hd-t-settings span{display:block;font-size:12px;color:#6b7280;margin-top:2px}
body.hd-dark .hd-t-settings span{color:#94a3b8}
.hd-t-toast{position:fixed;left:50%;bottom:96px;transform:translateX(-50%) translateY(12px);z-index:400;background:#111827;color:#fff;padding:10px 16px;border-radius:999px;font:700 13px Inter,system-ui,sans-serif;opacity:0;pointer-events:none;transition:opacity .2s ease,transform .2s ease;max-width:90vw;text-align:center}
.hd-t-toast.show{opacity:1;transform:translateX(-50%) translateY(0)}
.hd-t-previewbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px}
.hd-t-previewbar .hd-t-chip{min-height:34px;padding:6px 11px;font-size:12px}
.hd-t-switchrow{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 0}
.hd-t-switchrow + .hd-t-switchrow{border-top:1px solid #f1f5f9}
body.hd-dark .hd-t-switchrow + .hd-t-switchrow{border-color:#1f2937}
.hd-t-switchrow b{display:block;font-size:14px}
.hd-t-switchrow span{display:block;font-size:12px;color:#6b7280}
body.hd-dark .hd-t-switchrow span{color:#94a3b8}
.hd-t-mhero{background:linear-gradient(135deg,#4c1d95 0%,#6d28d9 45%,#c026d3 100%);color:#fff;border:none;border-radius:24px;padding:20px 18px;margin-top:14px;position:relative;overflow:hidden;box-shadow:0 16px 34px rgba(109,40,217,.28)}
.hd-t-mhero::after{content:'';position:absolute;right:-50px;top:-70px;width:190px;height:190px;border-radius:50%;background:radial-gradient(circle,rgba(253,224,71,.45),transparent 65%);pointer-events:none}
.hd-t-mhero h2{font-size:21px;font-weight:800;line-height:1.15;margin:0 0 6px;position:relative;z-index:1}
.hd-t-mhero p{font-size:12.5px;line-height:1.45;opacity:.9;margin:0;position:relative;z-index:1}
.hd-t-mhero .hd-t-pills{margin-top:12px}
.hd-t-mhero .hd-t-pill{background:rgba(255,255,255,.18);color:#fff}
.hd-t-mhero .hd-t-pill.warm{background:rgba(253,224,71,.25);color:#fef08a}
.hd-t-filters{display:flex;gap:7px;overflow-x:auto;padding:4px 2px 6px;margin-top:10px;scrollbar-width:none}
.hd-t-filters::-webkit-scrollbar{display:none}
.hd-t-filter{flex:none;min-height:36px;padding:6px 13px;border-radius:999px;border:1px solid #e5e7eb;background:#fff;color:#4b5563;font:700 12.5px Inter,system-ui,sans-serif;cursor:pointer;-webkit-tap-highlight-color:transparent}
body.hd-dark .hd-t-filter{background:#111827;border-color:#334155;color:#cbd5e1}
.hd-t-filter.active{background:#4f46e5;border-color:#4f46e5;color:#fff}
.hd-t-mgroup-title{font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.7px;color:#6b7280;margin:18px 4px 2px}
body.hd-dark .hd-t-mgroup-title{color:#94a3b8}
.hd-t-mcard{width:100%;display:flex;align-items:flex-start;gap:12px;text-align:left;padding:14px;border-radius:20px;background:#fff;border:1.5px solid #e5e7eb;color:#111827;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;margin-top:9px;box-shadow:0 6px 16px rgba(15,23,42,.04);transition:border-color .15s ease,box-shadow .15s ease,transform .08s ease}
body.hd-dark .hd-t-mcard{background:#111827;border-color:#1f2937;color:#f1f5f9;box-shadow:none}
.hd-t-mcard:active{transform:scale(.992)}
.hd-t-mcard.on{border-color:#6366f1;box-shadow:0 8px 22px rgba(99,102,241,.16);background:linear-gradient(180deg,#ffffff 0%,#f5f3ff 100%)}
body.hd-dark .hd-t-mcard.on{background:linear-gradient(180deg,#111827 0%,#1e1b4b 100%)}
.hd-t-mcard .hd-t-mico{width:44px;height:44px;border-radius:14px;background:linear-gradient(135deg,#eef2ff,#e0e7ff);color:#4f46e5}
body.hd-dark .hd-t-mcard .hd-t-mico{background:rgba(99,102,241,.2);color:#c7d2fe}
.hd-t-mcard.grp-effect .hd-t-mico{background:linear-gradient(135deg,#fef3c7,#fde68a);color:#b45309}
.hd-t-mcard.grp-guests .hd-t-mico{background:linear-gradient(135deg,#dcfce7,#bbf7d0);color:#15803d}
.hd-t-mcard.grp-gifts .hd-t-mico{background:linear-gradient(135deg,#fce7f3,#fbcfe8);color:#be185d}
.hd-t-mcard.grp-protect .hd-t-mico{background:linear-gradient(135deg,#e0f2fe,#bae6fd);color:#0369a1}
.hd-t-mcard.grp-open .hd-t-mico{background:linear-gradient(135deg,#ede9fe,#ddd6fe);color:#6d28d9}
body.hd-dark .hd-t-mcard.grp-effect .hd-t-mico,body.hd-dark .hd-t-mcard.grp-guests .hd-t-mico,body.hd-dark .hd-t-mcard.grp-gifts .hd-t-mico,body.hd-dark .hd-t-mcard.grp-protect .hd-t-mico,body.hd-dark .hd-t-mcard.grp-open .hd-t-mico{background:rgba(255,255,255,.1);color:#fff}
.hd-t-mcard .hd-t-mtitle{font-size:15.5px;font-weight:800}
.hd-t-mcard .hd-t-mdesc{font-size:12.5px;line-height:1.42}
.hd-t-mcard .hd-t-switch{pointer-events:none;margin-top:2px}
.hd-t-mcard.on .hd-t-switch{background:#4f46e5}
.hd-t-mcard.on .hd-t-switch::after{transform:translateX(20px)}
.hd-t-mcard.locked{opacity:.55}
@media (max-width:420px){#hdTNav .hd-tn-item{font-size:9.5px}.hd-t-grid{grid-template-columns:1fr}}
`;
    var st = document.createElement('style'); st.id = 'hdTestCss'; st.textContent = css; document.head.appendChild(st);
  }

  function toast(msg) {
    var t = $('hdTToast');
    if (!t) { t = document.createElement('div'); t.id = 'hdTToast'; t.className = 'hd-t-toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._tm);
    t._tm = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }

  function ensureView() {
    var v = $('hdTView');
    if (!v) { v = document.createElement('div'); v.id = 'hdTView'; document.body.appendChild(v); }
    return v;
  }

  /* ── модули (зеркало из данных приложения) ─────────────────── */
  function readBool(id) { var el = $(id); return !!(el && el.checked); }
  function setBool(id, val) {
    var el = $(id); if (!el || !!el.checked === !!val) return;
    el.checked = !!val;
    try { el.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) {}
  }
  function selectVal(id, val) {
    var el = $(id); if (!el) return;
    if (el.value !== val) { el.value = val; try { el.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) {} }
  }
  function setInputVal(id, val) {
    var el = $(id); if (!el || el.value === val) return;
    el.value = val; try { el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) {}
  }
  var MOD_ATTR = '[data-hdt-mod]';
  function moduleEl(id) { return q(MOD_ATTR + '="' + id + '"', $('screenEditor') || document); }
  function moduleOn(id) {
    var el = moduleEl(id);
    if (el) { var inp = el.querySelector('input[type=checkbox]'); if (inp) return !!inp.checked; }
    return false;
  }
  function toggleModule(id, on) {
    var el = moduleEl(id);
    if (el) { var inp = el.querySelector('input[type=checkbox]'); if (inp) inp.click(); }
    syncWizardSteps();
    render();
  }

  /* ── мастер создания ─────────────────────────────────────────── */
  var WIZ = {
    draft: null,
    step: 0,
    returnTo: 'home',
    applied: {},
    customBgWanted: false
  };
  function currentStep() { var steps = wizardSteps(); return steps[WIZ.step] || steps[0] || { key: 'format', short: 'Формат', title: 'Формат приглашения' }; }
  function markApplied(key) {
    try { WIZ.applied[key || currentStep().key] = true; syncStepProgress(); } catch (e) {}
  }
  function stepDoneCount(steps) {
    var n = 0;
    steps.forEach(function (s, i) { if (i < WIZ.step || WIZ.applied[s.key]) n++; });
    return n;
  }
  function syncStepProgress() {
    var steps = wizardSteps();
    var bars = qa('.hd-t-steps span');
    var btns = qa('.hd-t-stepbtn');
    steps.forEach(function (s, i) {
      var done = i < WIZ.step || !!WIZ.applied[s.key];
      var isCur = i === WIZ.step;
      if (bars[i]) bars[i].className = (done ? 'done ' : '') + (isCur ? 'active' : '');
      if (btns[i]) {
        btns[i].className = 'hd-t-stepbtn' + (isCur ? ' active' : '') + (done ? ' done' : '');
        btns[i].textContent = (done ? '✓ ' : '') + s.short;
      }
    });
    var meta = $('wizMeta');
    if (meta) meta.textContent = 'Шаг ' + (WIZ.step + 1) + ' из ' + steps.length + ' · применено ' + stepDoneCount(steps) + ' из ' + steps.length + ' · модулей: ' + countActiveModules();
  }
  function isPollMode() { return !!q('#btnTypePoll.active'); }
  function wizardSteps() {
    var steps = [
      { key: 'format', title: 'Формат приглашения', short: 'Формат', icon: 'sparkle' },
      { key: 'open', title: 'Эффект открытия конверта', short: 'Открытие', icon: 'envelope' }
    ];
    if (readBool('chkSticker') || readBool('chkPin')) steps.push({ key: 'open_security', title: 'Защита конверта', short: 'Защита', icon: 'lock' });
    steps.push({ key: 'weather', title: 'Погода и фон', short: 'Погода', icon: 'sun' });
    steps.push({ key: 'design', title: 'Текст и стиль', short: 'Стиль', icon: 'pencil' });
    if (readBool('chkTimer')) steps.push({ key: 'timer', title: 'Таймер до старта', short: 'Таймер', icon: 'clock' });
    if (readBool('chkCustomAudio') || readBool('chkVoiceRec') || (($('selMusic') || {}).value && $('selMusic').value !== 'none')) steps.push({ key: 'music', title: 'Музыка и приветствие', short: 'Музыка', icon: 'music' });
    steps.push({ key: 'details', title: 'Важные детали', short: 'Детали', icon: 'pin' });
    if (isPollMode()) steps.push({ key: 'questions', title: 'Вопросы для гостей', short: 'Вопросы', icon: 'message' });
    if (readBool('chkSecretGuests') || readBool('chkSecretAddr')) steps.push({ key: 'secret', title: 'Секреты для гостей', short: 'Секреты', icon: 'eye' });
    if (readBool('chkWishlist')) steps.push({ key: 'gifts', title: 'Вишлист подарков', short: 'Вишлист', icon: 'gift' });
    if (readBool('chkSongReq') || readBool('chkSelfie') || readBool('chkGuestWall') || readBool('chkPartyAlbum')) steps.push({ key: 'guest_fun', title: 'Гости и контент', short: 'Гости', icon: 'camera' });
    if (readBool('chkPartyRoles')) steps.push({ key: 'roles', title: 'Секретные роли гостей', short: 'Роли', icon: 'sparkle' });
    if (readBool('chkFw') || readBool('chkRibbons') || readBool('chkClickFx') || readBool('chkFanfare') || readBool('chkRunaway') || readBool('chkRemoveWm')) steps.push({ key: 'finale', title: 'Сюрпризы и финал', short: 'Финал', icon: 'sparkle' });
    steps.push({ key: 'guests', title: 'Кому отправить', short: 'Гости', icon: 'people' });
    return steps;
  }
  function syncWizardSteps() {
    var steps = wizardSteps();
    if (WIZ.step >= steps.length) WIZ.step = Math.max(0, steps.length - 1);
  }

  function readSnapshot() {
    function val(id) { var el = $(id); return el ? el.value : ''; }
    return {
      mode: (q('#btnTypeReady.active') ? 'ready' : 'poll'),
      date: val('eventDateInput'),
      startType: val('selStartType'),
      envColor: val('envColor'),
      envAlpha: val('envAlpha'),
      envSub: val('txtEnvSub'),
      envBtn: val('txtEnvBtn'),
      sticker: readBool('chkSticker') ? val('txtSticker') : '',
      pin: readBool('chkPin') ? val('txtPinCode') : '',
      season: (window._seasonState && window._seasonState.season) || 'none',
      themeCls: (typeof currentThemeCls !== 'undefined' ? currentThemeCls : 'theme-night'),
      emoji: readBool('chkEmoji'),
      dressPalette: readBool('chkDressPalette'),
      dressCols: [val('dressCol1'), val('dressCol2'), val('dressCol3')],
      cardShape: val('selCardShape'),
      font: val('selFont'),
      badge: val('txtBadge'),
      accent: val('accentColor'),
      headline: val('txtHeadline'),
      timer: readBool('chkTimer'),
      timerStyle: val('selTimerStyle'),
      timerBg: val('timerBgColor'),
      timerColor: val('timerColor'),
      yesText: val('txtYes'),
      noText: val('txtNo'),
      runaway: readBool('chkRunaway'),
      music: val('selMusic'),
      customAudio: readBool('chkCustomAudio'),
      voiceRec: readBool('chkVoiceRec'),
      removeWm: readBool('chkRemoveWm'),
      secretGuests: readBool('chkSecretGuests'),
      secretAddr: readBool('chkSecretAddr'),
      wishlist: readBool('chkWishlist'),
      songReq: readBool('chkSongReq'),
      selfie: readBool('chkSelfie'),
      guestWall: readBool('chkGuestWall'),
      fanfare: readBool('chkFanfare'),
      fw: readBool('chkFw'),
      ribbons: readBool('chkRibbons'),
      clickFx: readBool('chkClickFx'),
      pollLoc: readBool('chkPollLoc'),
      pollDate: readBool('chkPollDate'),
      pollTime: readBool('chkPollTime'),
      pollFood: readBool('chkPollFood'),
      personal: readBool('chkPersonalName'),
      roles: readBool('chkPartyRoles'),
      album: readBool('chkPartyAlbum')
    };
  }
  function applySnapshot(s) {
    if (!s) return;
    try { if (typeof setEventType === 'function') setEventType(s.mode || 'poll'); } catch (e) {}
    setInputVal('eventDateInput', s.date);
    selectVal('selStartType', s.startType);
    setInputVal('envColor', s.envColor);
    setInputVal('envAlpha', s.envAlpha);
    setInputVal('txtEnvSub', s.envSub);
    setInputVal('txtEnvBtn', s.envBtn);
    setBool('chkSticker', !!s.sticker); if (s.sticker) setInputVal('txtSticker', s.sticker);
    setBool('chkPin', !!s.pin); if (s.pin) setInputVal('txtPinCode', s.pin);
    setBool('chkEmoji', !!s.emoji);
    setBool('chkDressPalette', !!s.dressPalette);
    if (s.dressCols && s.dressCols.length === 3) { setInputVal('dressCol1', s.dressCols[0]); setInputVal('dressCol2', s.dressCols[1]); setInputVal('dressCol3', s.dressCols[2]); }
    selectVal('selCardShape', s.cardShape || 'rounded');
    selectVal('selFont', s.font || 'Inter, sans-serif');
    setInputVal('txtBadge', s.badge);
    setInputVal('accentColor', s.accent || '#4f46e5');
    setInputVal('txtHeadline', s.headline);
    setBool('chkTimer', !!s.timer);
    selectVal('selTimerStyle', s.timerStyle);
    setInputVal('timerBgColor', s.timerBg); setInputVal('timerColor', s.timerColor);
    setInputVal('txtYes', s.yesText); setInputVal('txtNo', s.noText);
    setBool('chkRunaway', !!s.runaway);
    selectVal('selMusic', s.music || 'piano');
    setBool('chkCustomAudio', !!s.customAudio);
    setBool('chkVoiceRec', !!s.voiceRec);
    setBool('chkRemoveWm', !!s.removeWm);
    setBool('chkSecretGuests', !!s.secretGuests); setBool('chkSecretAddr', !!s.secretAddr);
    setBool('chkWishlist', !!s.wishlist); setBool('chkSongReq', !!s.songReq); setBool('chkSelfie', !!s.selfie);
    setBool('chkGuestWall', !!s.guestWall); setBool('chkFanfare', !!s.fanfare); setBool('chkFw', !!s.fw);
    setBool('chkRibbons', !!s.ribbons); setBool('chkClickFx', !!s.clickFx);
    setBool('chkPollLoc', !!s.pollLoc); setBool('chkPollDate', !!s.pollDate); setBool('chkPollTime', !!s.pollTime); setBool('chkPollFood', !!s.pollFood);
    setBool('chkPersonalName', !!s.personal);
    try { if (typeof updateAll === 'function') updateAll(); } catch (e) {}
  }

  function startWizard() {
    WIZ.draft = readSnapshot();
    WIZ.step = 0;
    WIZ.applied = {};
    WIZ.customBgWanted = false;
    WIZ.returnTo = view === 'create' ? 'home' : view;
    view = 'create';
    document.body.classList.add('hd-t-main');
    try { if (typeof paid !== 'undefined') paid.startFx = true; } catch (e) {}
    render();
    window.scrollTo(0, 0);
  }
  function cancelWizard() {
    WIZ.draft = null;
    WIZ.step = 0;
    WIZ.applied = {};
    WIZ.customBgWanted = false;
    if (WIZ.returnTo === 'modules' || WIZ.returnTo === 'profile') view = WIZ.returnTo; else view = 'home';
    render();
  }
  function finishWizard() {
    var steps = wizardSteps();
    steps.forEach(function (s) { WIZ.applied[s.key] = true; });
    WIZ.draft = null;
    view = 'responses';
    render();
    setTimeout(function () {
      try {
        if (typeof window.confirmCartAndPublish === 'function') window.confirmCartAndPublish();
        else if (typeof tryPublish === 'function') tryPublish();
      } catch (e) {}
    }, 200);
  }

  function renderWizard() {
    var steps = wizardSteps();
    syncWizardSteps();
    var cur = steps[WIZ.step] || steps[0];
    var doneN = stepDoneCount(steps);
    var html = '<div class="hd-t-head"><div><div class="hd-t-stepmeta">' + esc(cur.title) + '</div><div id="wizMeta" style="font-size:12px;color:#6b7280;margin-top:4px;">Шаг ' + (WIZ.step + 1) + ' из ' + steps.length + ' · применено ' + doneN + ' из ' + steps.length + ' · модулей: ' + countActiveModules() + '</div></div><button type="button" class="hd-t-btn ghost mini" data-t="cancel-wizard">Закрыть</button></div>';
    html += '<div class="hd-t-steps">' + steps.map(function (s, i) {
      var done = i < WIZ.step || !!WIZ.applied[s.key];
      return '<span class="' + (done ? 'done ' : '') + (i === WIZ.step ? 'active' : '') + '"></span>';
    }).join('') + '</div>';
    html += '<div class="hd-t-steplist">' + steps.map(function (s, i) {
      var done = i < WIZ.step || !!WIZ.applied[s.key];
      return '<button type="button" class="hd-t-stepbtn' + (i === WIZ.step ? ' active' : '') + (done ? ' done' : '') + '" data-t="wiz-goto" data-i="' + i + '">' + (done ? '✓ ' : '') + esc(s.short) + '</button>';
    }).join('') + '</div>';
    html += '<div class="hd-t-card" id="wizCard"></div>';
    html += '<p class="hd-t-help" style="text-align:center;margin-top:12px;">Порядок шагов — от самого важного (формат и открытие) к менее важному. Шаги появляются и исчезают в зависимости от подключённых модулей.</p>';
    html += '<div class="hd-t-grid" style="margin-top:8px;"><button type="button" class="hd-t-btn soft" data-t="wiz-prev"' + (WIZ.step === 0 ? ' disabled' : '') + '>' + ic('back', 18) + ' Назад</button>' + (WIZ.step >= steps.length - 1
      ? '<button type="button" class="hd-t-btn" data-t="wiz-finish">' + ic('check', 18) + ' Сохранить</button>'
      : '<button type="button" class="hd-t-btn" data-t="wiz-next">Далее ' + ic('chevron', 18) + '</button>') + '</div>';
    return html;
  }

  function countActiveModules() {
    var ids = MOD_CATALOG.map(function (m) { return m.id; });
    var n = 0;
    ids.forEach(function (id) { if (readBool(id)) n++; });
    ['chkPartyAlbum'].forEach(function (id) { if ($(id) && readBool(id) && ids.indexOf(id) < 0) n++; });
    return n;
  }

  var START_EFFECTS = {
    envelope: { title: 'Красивый конверт', desc: 'Гость видит конверт и нажимает «Открыть».', icon: 'envelope', price: 0, state: 'active' },
    none: { title: 'Без конверта', desc: 'Сразу показать текст приглашения.', icon: 'message', price: 0, state: 'active' },
    wax3d: { title: '3D-конверт с сургучной печатью', desc: 'Объёмный конверт и печать, которую нужно сломать — как настоящее письмо.', icon: 'envelope', price: 25 },
    giftbox: { title: 'Подарочная коробка', desc: 'Гость открывает коробку с лентой — внутри приглашение.', icon: 'gift', price: 20 },
    pinata: { title: 'Разбить пиньяту', desc: 'Игровая пиньята: пять ударов, и приглашение открыто.', icon: 'sparkle', price: 10 },
    scratch: { title: 'Стереть защитный слой монеткой', desc: 'Гость стирает монеткой слой и читает текст.', icon: 'pencil', price: 10 },
    flashlight: { title: 'Найти приглашение фонариком', desc: 'В темноте гость светит фонариком на спрятанный текст.', icon: 'sun', price: 10 },
    fogglass: { title: 'Запотевшее стекло', desc: 'Капли на стекле: гость протирает его и видит приглашение.', icon: 'eye', price: 20 },
    curtains: { title: 'Театральный занавес', desc: 'Гость раздвигает занавес — начинается праздник.', icon: 'layers', price: 20 }
  };
  function startEffectOptions() {
    var present = {};
    var sel = $('selStartType');
    if (sel) { for (var i = 0; i < sel.options.length; i++) present[sel.options[i].value] = true; }
    var order = ['envelope', 'none', 'wax3d', 'giftbox', 'pinata', 'scratch', 'flashlight', 'fogglass', 'curtains'];
    var list = [];
    order.forEach(function (k) {
      if (!present[k]) return;
      list.push({ key: k, title: START_EFFECTS[k].title, desc: START_EFFECTS[k].desc, icon: START_EFFECTS[k].icon, price: START_EFFECTS[k].price });
    });
    return list;
  }
  function startEffectPriceHtml(key) {
    var price = (START_EFFECTS[key] || {}).price || 0;
    if (!price) return '<span class="hd-t-price-pill free">Free</span>';
    var isPaid = window.paidFeaturesSnapshot && (window.paidFeaturesSnapshot['start_' + key] || window.paidFeaturesSnapshot.startFx);
    return '<span class="hd-t-price-pill">' + price + ' ✨' + (isPaid ? ' · оплачено' : '') + '</span>';
  }
  function applyCustomBgPhoto(file) {
    if (!file) return;
    try {
      if (typeof window.validateSafeRasterImage === 'function' && !window.validateSafeRasterImage(file)) { toast('Можно загрузить JPG, PNG или WebP до 12 МБ'); return; }
    } catch (e0) {}
    WIZ.customBgWanted = true;
    toast('Обрабатываю фото…');
    var tmpUrl = '';
    try { tmpUrl = URL.createObjectURL(file); } catch (e1) { toast('Не удалось открыть файл'); return; }
    var img = new Image();
    img.onload = function () {
      try { URL.revokeObjectURL(tmpUrl); } catch (e2) {}
      try {
        var maxSide = 1100;
        var ratio = Math.min(1, maxSide / Math.max(img.width || 1, img.height || 1));
        var w = Math.max(1, Math.round((img.width || 1) * ratio));
        var hgt = Math.max(1, Math.round((img.height || 1) * ratio));
        var c = document.createElement('canvas'); c.width = w; c.height = hgt;
        c.getContext('2d').drawImage(img, 0, 0, w, hgt);
        var dataUrl = '';
        try { dataUrl = c.toDataURL('image/jpeg', 0.82); } catch (e3) {}
        if (!dataUrl || dataUrl.indexOf('data:image/') !== 0) { toast('Не удалось обработать фото'); return; }
        window.__hdCustomBgDataUrl = dataUrl;
        window.customBgUrl = "url('" + dataUrl + "')";
        try { localStorage.setItem('hd_custom_bg_data_v1', dataUrl); } catch (e4) {}
        var btn = q('button[onclick*="setTheme(\'theme-custom\'"]');
        try { if (typeof setTheme === 'function') setTheme('theme-custom', 0, btn); } catch (e5) {}
        try { if (typeof updateAll === 'function') updateAll(); } catch (e6) {}
        WIZ.customBgWanted = false;
        markApplied('weather');
        render();
        toast('Фото применено как фон');
      } catch (e7) { toast('Не удалось обработать фото'); }
    };
    img.onerror = function () {
      try { URL.revokeObjectURL(tmpUrl); } catch (e8) {}
      toast('Не удалось открыть изображение');
    };
    img.src = tmpUrl;
  }

  function wizardCardHtml() {
    var steps = wizardSteps();
    var cur = steps[WIZ.step] || steps[0];
    var key = cur.key;
    var h = '<h2 style="font-size:20px;font-weight:800;line-height:1.2;">' + esc(cur.title) + '</h2>';
    if (key === 'format') {
      h += '<p class="hd-t-help">Самое важное: в каком формате гость получит приглашение и на какую дату.</p>';
      h += '<div class="hd-t-choice' + (!q('#btnTypeReady.active') ? ' selected' : '') + '" data-t="wiz-mode" data-val="poll"><span class="rad">' + (!q('#btnTypeReady.active') ? ic('check', 14) : '') + '</span><span><b>Собрать ответы гостей</b><span class="sub">Гость видит приглашение и отвечает: приду или не смогу. Вы видите список ответов.</span></span></div>';
      h += '<div class="hd-t-choice' + (q('#btnTypeReady.active') ? ' selected' : '') + '" data-t="wiz-mode" data-val="ready"><span class="rad">' + (q('#btnTypeReady.active') ? ic('check', 14) : '') + '</span><span><b>Готовое приглашение</b><span class="sub">Просто красивая открытка с деталями — без сбора ответов.</span></span></div>';
      h += '<div class="hd-t-field"><label for="wizDate">Дата праздника</label><input class="hd-t-input" id="wizDate" type="date" value="' + esc($('eventDateInput') ? $('eventDateInput').value : '') + '"></div>';
      h += '<div class="hd-t-field"><label for="wizTitle">Название и повод</label><input class="hd-t-input" id="wizTitle" type="text" maxlength="60" placeholder="День рождения Полины" value="' + esc($('txtBadge') ? $('txtBadge').value : '') + '"></div>';
      h += '<p class="hd-t-help">После мастера приглашение можно опубликовать и получить ссылку для гостей.</p>';
    } else if (key === 'open') {
      h += '<p class="hd-t-help">Что гость видит в самом начале, до текста приглашения. Платные эффекты списывают искры с баланса.</p>';
      if (window.__hdtStartWarn) { h += '<p class="hd-t-help" style="color:#b45309;font-weight:700;">' + esc(window.__hdtStartWarn) + '</p>'; window.__hdtStartWarn = ''; }
      var st = $('selStartType') ? $('selStartType').value : 'envelope';
      var opts = startEffectOptions();
      h += opts.map(function (o) {
        return '<button type="button" class="hd-t-choice' + (st === o.key ? ' selected' : '') + '" data-t="wiz-start" data-val="' + o.key + '"><span class="rad">' + (st === o.key ? ic('check', 14) : '') + '</span><span><b>' + esc(o.title) + startEffectPriceHtml(o.key) + '</b><span class="sub">' + esc(o.desc) + '</span></span></button>';
      }).join('');
      var isEnv = st === 'envelope';
      h += '<div id="wizEnvBox" style="' + (isEnv ? '' : 'opacity:.5;pointer-events:none;') + '"><div class="hd-t-grid"><div class="hd-t-field"><label for="wizEnvColor">Цвет конверта</label><input class="hd-t-input" style="min-height:44px;padding:4px;" id="wizEnvColor" type="color" value="' + esc($('envColor') ? $('envColor').value : '#0f172a') + '"></div><div class="hd-t-field"><label for="wizEnvAlpha">Прозрачность (<span id="wizEnvAlphaLbl">' + esc($('envAlpha') ? $('envAlpha').value : '92') + '</span>%)</label><input class="hd-t-input" id="wizEnvAlpha" type="range" min="35" max="100" value="' + esc($('envAlpha') ? $('envAlpha').value : '92') + '"></div></div>' +
        '<div class="hd-t-field"><label for="wizEnvSub">Подпись на конверте</label><input class="hd-t-input" id="wizEnvSub" type="text" maxlength="50" placeholder="Вам письмо" value="' + esc($('txtEnvSub') ? $('txtEnvSub').value : '') + '"></div>' +
        '<div class="hd-t-field"><label for="wizEnvBtn">Текст на кнопке</label><input class="hd-t-input" id="wizEnvBtn" type="text" maxlength="30" placeholder="Открыть приглашение" value="' + esc($('txtEnvBtn') ? $('txtEnvBtn').value : '') + '"></div></div>';
      h += '<p class="hd-t-help">Наклейка-печать и PIN-код поверх конверта включаются во вкладке «Модули».</p>';
    } else if (key === 'weather') {
      var sea = (window._seasonState && window._seasonState.season) || 'none';
      h += '<p class="hd-t-help">Живая атмосфера на экране приглашения: снег, лепестки, солнце или листопад.</p>';
      h += '<div class="hd-t-chips" style="margin-top:10px;">' + [['none', 'Без погоды'], ['winter', 'Зима'], ['spring', 'Весна'], ['summer', 'Лето'], ['autumn', 'Осень']].map(function (o) { return '<button type="button" class="hd-t-chip' + (sea === o[0] ? ' selected' : '') + '" data-t="wiz-season" data-val="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>';
      var tc = (typeof currentThemeCls !== 'undefined' ? currentThemeCls : 'theme-night');
      h += '<div class="hd-t-field"><label>Фон приглашения</label><div class="hd-t-chips">' + [['theme-night', 'Вечер'], ['theme-morning', 'Утро'], ['theme-sunset', 'Закат']].map(function (o) { return '<button type="button" class="hd-t-chip' + (tc === o[0] ? ' selected' : '') + '" data-t="wiz-theme" data-val="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '<button type="button" class="hd-t-chip' + (tc === 'theme-custom' ? ' selected' : '') + '" data-t="wiz-theme" data-val="theme-custom">Своё фото <span class="hd-t-price-pill">15 ✨</span></button></div></div>';
      if (tc === 'theme-custom' || WIZ.customBgWanted) {
        var hasBg = window.__hdCustomBgDataUrl && String(window.__hdCustomBgDataUrl).indexOf('data:image/') === 0;
        h += '<div class="hd-t-field"><label>Фото для фона</label><input id="wizBgFile" class="hd-t-file" type="file" accept="image/jpeg,image/png,image/webp"></div>';
        if (hasBg && tc === 'theme-custom') h += '<img class="hd-t-bgprev" src="' + esc(window.__hdCustomBgDataUrl) + '" alt="Выбранный фон">';
        h += '<p class="hd-t-help">' + (tc === 'theme-custom' ? (hasBg ? 'Фото применено. Можно выбрать другое.' : 'Выберите фото — оно сразу появится на экране приглашения.') : 'Сначала выберите «Своё фото», затем загрузите изображение JPG, PNG или WebP (до 12 МБ).') + ' Кадрирование, размытие и затемнение — в полном редакторе.</p>';
      }
      h += '<p class="hd-t-help">Погода списывает искры при публикации; точные настройки фона — в разделе «Модули» → Погода и фон.</p>';
    } else if (key === 'design') {
      var m = readSnapshot();
      h += '<p class="hd-t-help">Как выглядит текст приглашения: заголовок, шрифт, форма карточек и цвет кнопок.</p>';
      h += '<div class="hd-t-field"><label for="wizHeadline">Заголовок для гостя</label><input class="hd-t-input" id="wizHeadline" type="text" maxlength="60" placeholder="Приглашаем на ужин" value="' + esc(m.headline) + '"></div>';
      h += '<div class="hd-t-field"><label for="wizBadge">Повод над заголовком</label><input class="hd-t-input" id="wizBadge" type="text" maxlength="40" placeholder="День рождения" value="' + esc(m.badge) + '"></div>';
      h += '<div class="hd-t-field"><label>Форма карточек</label><div class="hd-t-chips">' + [['rounded', 'Скруглённые'], ['sharp', 'Прямые'], ['oval', 'Овальные']].map(function (o) { return '<button type="button" class="hd-t-chip' + (m.cardShape === o[0] ? ' selected' : '') + '" data-t="wiz-shape" data-val="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div></div>';
      h += '<div class="hd-t-field"><label>Стиль шрифта</label><div class="hd-t-chips">' + [["'Inter', sans-serif", 'Современный'], ["'Playfair Display', serif", 'Классический'], ["'Caveat', cursive", 'Рукописный']].map(function (o) { return '<button type="button" class="hd-t-chip' + (m.font === o[0] ? ' selected' : '') + '" data-t="wiz-font" data-val="' + esc(o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div></div>';
      h += '<div class="hd-t-field"><label for="wizAccent">Главный цвет кнопок</label><input class="hd-t-input" style="min-height:44px;padding:4px;" id="wizAccent" type="color" value="' + esc(m.accent) + '"></div>';
      var dressVal = '';
      if (typeof infoRows !== 'undefined' && Array.isArray(infoRows)) { for (var di = 0; di < infoRows.length; di++) { if (String(infoRows[di].key || '').indexOf('Дресс') === 0) { dressVal = infoRows[di].val || ''; break; } } }
      h += '<div class="hd-t-field"><label for="wizDressCode">Дресс-код (необязательно)</label><input class="hd-t-input" id="wizDressCode" type="text" maxlength="90" placeholder="Например: вечерние наряды" value="' + esc(dressVal) + '"></div>';
    } else if (key === 'open_security') {
      var sec = readSnapshot();
      h += '<p class="hd-t-help">Дополнительная защита конверта: наклейка-печать и секретный PIN-код.</p>';
      h += '<div class="hd-t-switchrow"><div><b>Наклейка-печать поверх конверта</b><span>Надпись, которую гость видит до открытия</span></div><button type="button" class="hd-t-switch' + (sec.sticker ? ' on' : '') + '" data-t="wiz-toggle" data-id="chkSticker"></button></div>';
      if (sec.sticker) h += '<div class="hd-t-field"><label for="wizSticker">Текст наклейки</label><input class="hd-t-input" id="wizSticker" type="text" maxlength="40" placeholder="VIP • ЛИЧНО В РУКИ" value="' + esc($('txtSticker') ? $('txtSticker').value : '') + '"></div>';
      h += '<div class="hd-t-switchrow"><div><b>Защита секретным PIN-кодом</b><span>Без кода приглашение не откроется</span></div><button type="button" class="hd-t-switch' + (sec.pin ? ' on' : '') + '" data-t="wiz-toggle" data-id="chkPin"></button></div>';
      if (sec.pin) h += '<div class="hd-t-field"><label for="wizPin">PIN-код (4 цифры)</label><input class="hd-t-input" id="wizPin" type="text" inputmode="numeric" maxlength="6" placeholder="2026" value="' + esc($('txtPinCode') ? $('txtPinCode').value : '') + '"></div>';
    } else if (key === 'timer') {
      var tm = readSnapshot();
      h += '<p class="hd-t-help">Обратный отсчёт до праздника — гости видят, сколько осталось до начала.</p>';
      h += '<div class="hd-t-switchrow"><div><b>Таймер до старта</b><span>Показывать, сколько дней осталось</span></div><button type="button" class="hd-t-switch' + (tm.timer ? ' on' : '') + '" data-t="wiz-toggle" data-id="chkTimer"></button></div>';
      h += '<div class="hd-t-field"><label>Дизайн таймера</label><div class="hd-t-chips">' + [['cards', 'Ячейки'], ['inline', 'Строка'], ['progress', 'Полоса'], ['oval', 'Овал'], ['round', 'Круг']].map(function (o) { return '<button type="button" class="hd-t-chip' + (tm.timerStyle === o[0] ? ' selected' : '') + '" data-t="wiz-timer" data-val="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div></div>';
    } else if (key === 'music') {
      var mu = readSnapshot();
      h += '<p class="hd-t-help">Что гость услышит при открытии приглашения.</p>';
      h += '<div class="hd-t-field"><label for="wizMusic">Фоновая мелодия</label><select class="hd-t-input" id="wizMusic">' + [['none', 'Без музыки'], ['piano', 'Уютное пианино'], ['lounge', 'Вечерний лаунж']].map(function (o) { return '<option value="' + o[0] + '"' + (mu.music === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>';
      h += '<div class="hd-t-switchrow"><div><b>Своя музыка (MP3)</b><span>Загрузить свой аудиофайл</span></div><button type="button" class="hd-t-switch' + (mu.customAudio ? ' on' : '') + '" data-t="wiz-toggle" data-id="chkCustomAudio"></button></div>';
      h += '<div class="hd-t-switchrow"><div><b>Голосовое приветствие</b><span>Записать голос с микрофона</span></div><button type="button" class="hd-t-switch' + (mu.voiceRec ? ' on' : '') + '" data-t="wiz-toggle" data-id="chkVoiceRec"></button></div>';
      h += '<p class="hd-t-help">Загрузка файла и запись голоса доступны в полном редакторе (кнопка «Редактор» в предпросмотре или вкладка «Модули»).</p>';
    } else if (key === 'details') {
      h += '<p class="hd-t-help">Место, время сбора, дресс-код, дополнительные детали. Нажмите на подсказку или добавьте свою строку.</p>';
      h += '<div class="hd-t-chips" style="margin-top:10px;">' + [['Алкоголь и меню', 'Игристое и закуски с нас 🥂', 'Алкоголь'], ['Парковка', 'Бесплатная во дворе со шлагбаумом', 'Парковка'], ['Пароль на входе', 'Сказать хостес: Мы от именинника', 'Пароль'], ['Программа', '20:00 сбор • 21:30 торт • 23:00 танцы', 'Тайминг']].map(function (o) { return '<button type="button" class="hd-t-chip" data-t="wiz-quick" data-k="' + esc(o[0]) + '" data-v="' + esc(o[1]) + '">+ ' + o[2] + '</button>'; }).join('') + '</div>';
      h += '<div class="hd-t-field"><label for="wizRowKey">Своя строка</label><div class="hd-t-grid"><select class="hd-t-input" id="wizRowKey">' + ['Место', 'Адрес', 'Время', 'Дресс-код', 'Алкоголь и меню', 'Парковка', 'Пароль на входе', 'Программа'].map(function (k) { return '<option value="' + k + '">' + k + '</option>'; }).join('') + '</select><input class="hd-t-input" id="wizRowVal" type="text" placeholder="Например: Лофт Крыша"></div></div>';
      h += '<button type="button" class="hd-t-btn secondary" data-t="wiz-addrow">' + ic('plus', 18) + ' Добавить строку</button>';
      var rows = (typeof infoRows !== 'undefined' &&Array.isArray(infoRows)) ? infoRows : [];
      if (rows.length) h += '<div style="margin-top:10px;">' + rows.map(function (r, i) { return '<div class="hd-t-answer"><div class="hd-t-mbody"><b>' + esc(r.key) + '</b><span class="sub" style="font-size:12.5px;color:#6b7280;">' + esc(r.val) + '</span></div><button type="button" class="hd-t-btn danger mini" data-t="wiz-delrow" data-i="' + i + '">Удалить</button></div>'; }).join('') + '</div>';
    } else if (key === 'questions') {
      var qs = readSnapshot();
      h += '<p class="hd-t-help">Что гость сможет уточнить после ответа «Приду».</p>';
      var toggles = [['chkPollLoc', qs.pollLoc, 'Варианты мест', 'Гости предлагают удобные места'], ['chkPollDate', qs.pollDate, 'Выбор дня', 'Заранее, в сам день или в полночь'], ['chkPollTime', qs.pollTime, 'Выбор удобного времени', 'Гости голосуют за время начала'], ['chkPollFood', qs.pollFood, 'Пожелания по еде и напиткам', 'Гости заранее пишут пожелания']];
      h += toggles.map(function (o) { return '<div class="hd-t-switchrow"><div><b>' + o[2] + '</b><span>' + o[3] + '</span></div><button type="button" class="hd-t-switch' + (o[1] ? ' on' : '') + '" data-t="wiz-toggle" data-id="' + o[0] + '"></button></div>'; }).join('');
    } else if (key === 'secret') {
      var sn = readSnapshot();
      h += '<p class="hd-t-help">Что откроется гостю только после ответа «Приду» — интрига и защита от лишних глаз.</p>';
      h += '<div class="hd-t-switchrow"><div><b>Скрытый список гостей</b><span>Гость увидит, кто уже идёт, только после «Да»</span></div><button type="button" class="hd-t-switch' + (sn.secretGuests ? ' on' : '') + '" data-t="wiz-toggle" data-id="chkSecretGuests"></button></div>';
      h += '<div class="hd-t-switchrow"><div><b>Секретный адрес</b><span>Адрес откроется только после ответа «Приду»</span></div><button type="button" class="hd-t-switch' + (sn.secretAddr ? ' on' : '') + '" data-t="wiz-toggle" data-id="chkSecretAddr"></button></div>';
      h += '<p class="hd-t-help">Адрес и список гостей всё равно останутся в полном редакторе — здесь мы лишь включаем их секретный показ.</p>';
    } else if (key === 'gifts') {
      var gf = readSnapshot();
      h += '<p class="hd-t-help">Гости видят список подарков и могут забронировать выбранный — вы не получите два одинаковых.</p>';
      h += '<div class="hd-t-switchrow"><div><b>Вишлист подарков с бронью</b><span>Гости бронируют подарки и видят, что уже выбрано</span></div><button type="button" class="hd-t-switch' + (gf.wishlist ? ' on' : '') + '" data-t="wiz-toggle" data-id="chkWishlist"></button></div>';
      h += '<div class="hd-t-field"><label for="wizWishlist">Что подарить (через запятую)</label><textarea class="hd-t-input" id="wizWishlist" maxlength="300" placeholder="Настольная игра, Сертификат в SPA, Игристое">' + esc($('txtWishlistItems') ? $('txtWishlistItems').value : '') + '</textarea></div>';
    } else if (key === 'guest_fun') {
      var gv = readSnapshot();
      h += '<p class="hd-t-help">Что гости смогут добавить сами: музыку, фото, пожелания и кадры с праздника.</p>';
      h += '<div class="hd-t-switchrow"><div><b>Стол заказов музыки</b><span>Гость предлагает трек для плейлиста</span></div><button type="button" class="hd-t-switch' + (gv.songReq ? ' on' : '') + '" data-t="wiz-toggle" data-id="chkSongReq"></button></div>';
      h += '<div class="hd-t-switchrow"><div><b>Фото-селфи гостя</b><span>Гость делает селфи или выбирает фото из галереи</span></div><button type="button" class="hd-t-switch' + (gv.selfie ? ' on' : '') + '" data-t="wiz-toggle" data-id="chkSelfie"></button></div>';
      h += '<div class="hd-t-switchrow"><div><b>Общая стена пожеланий</b><span>Тёплые слова и поздравления на одной стене</span></div><button type="button" class="hd-t-switch' + (gv.guestWall ? ' on' : '') + '" data-t="wiz-toggle" data-id="chkGuestWall"></button></div>';
      h += '<p class="hd-t-help">Эти модули появятся в приглашении у гостей; ответы и контент будут видны в сводке организатора.</p>';
    } else if (key === 'roles') {
      var rl = readSnapshot();
      h += '<p class="hd-t-help">Секретные роли и задания для гостей: каждому гостю достанется своя роль, которая откроется в финале.</p>';
      h += '<div class="hd-t-switchrow"><div><b>Секретные роли гостей</b><span>Ведущий, тамада, фотограф и другие задания</span></div><button type="button" class="hd-t-switch' + (rl.roles ? ' on' : '') + '" data-t="wiz-toggle" data-id="chkPartyRoles"></button></div>';
      h += '<p class="hd-t-help">Список ролей и заданий можно отредактировать в полном редакторе — в разделе сюрпризов.</p>';
    } else if (key === 'finale') {
      var f = readSnapshot();
      h += '<p class="hd-t-help">Праздничный финал после ответа «Приду» и эффекты, которые создают настроение.</p>';
      var fin = [['chkFw', f.fw, 'Фейерверки', 'Салют после ответа «Приду»'], ['chkRibbons', f.ribbons, 'Серпантин', 'Разноцветный серпантин при открытии'], ['chkClickFx', f.clickFx, 'Ракета по клику', 'Гость запускает ракету нажатием'], ['chkFanfare', f.fanfare, 'Фанфары', 'Торжественный звук в финале'], ['chkRunaway', f.runaway, 'Убегающая кнопка «Нет»', 'Шутливая кнопка отказа'], ['chkRemoveWm', f.removeWm, 'Без водяного знака', 'Убрать подпись HappyDays']];
      h += fin.map(function (o) { return '<div class="hd-t-switchrow"><div><b>' + o[2] + '</b><span>' + o[3] + '</span></div><button type="button" class="hd-t-switch' + (o[1] ? ' on' : '') + '" data-t="wiz-toggle" data-id="' + o[0] + '"></button></div>'; }).join('');
    } else {
      var ps = readSnapshot();
      h += '<p class="hd-t-help">Кому отправить приглашение. Добавьте имена — для каждого гостя получится личная ссылка с приветствием.</p>';
      h += '<div class="hd-t-switchrow"><div><b>Именное приглашение</b><span>Личные ссылки с именем гостя</span></div><button type="button" class="hd-t-switch' + (ps.personal ? ' on' : '') + '" data-t="wiz-toggle" data-id="chkPersonalName"></button></div>';
      var pgs = Array.isArray(window.personalGuests) ? window.personalGuests : [];
      h += '<div class="hd-t-field"><label for="wizGuest">Имя гостя</label><div style="display:flex;gap:8px;"><input class="hd-t-input" id="wizGuest" type="text" maxlength="40" placeholder="Например: Игорь" style="flex:1;"><button type="button" class="hd-t-btn mini" style="min-width:46px;" data-t="wiz-guest-add">' + ic('plus', 20) + '</button></div></div>';
      if (pgs.length) h += '<div class="hd-t-chips" style="margin-top:10px;">' + pgs.map(function (g, i) { return '<span class="hd-t-pill">' + esc(g.name) + '<button type="button" style="border:none;background:none;color:inherit;cursor:pointer;padding:0 0 0 4px;" data-t="wiz-guest-del" data-i="' + i + '">×</button></span>'; }).join('') + '</div>';
      h += '<p class="hd-t-help">Если имён пока нет — просто нажмите «Сохранить»: получите общую ссылку для всех гостей.</p>';
    }
    return h;
  }

  function renderModules() {
    var total = qa('#screenEditor .toggle-row input[type=checkbox]').length;
    var on = countActiveModules();
    var allRows = qa('#screenEditor .toggle-row');
    var html = '<div class="hd-t-head"><div><h1>Модули</h1><p>Включайте нужное для своего праздника. Чем больше включено — тем больше шагов в мастере.</p></div></div>';
    html += '<div class="hd-t-pills"><span class="hd-t-pill">' + ic('layers', 14) + ' Включено: ' + on + '</span><span class="hd-t-pill warm">' + ic('sparkle', 14) + ' Баланс: ' + esc($('balanceDisplay') ? $('balanceDisplay').textContent : '0') + ' ✨</span></div>';
    html += '<div class="hd-t-card"><div class="hd-t-pill warm" style="display:inline-flex;">Премиум 30 дней — все платные модули</div><p class="hd-t-help">Включает все платные модули для этого праздника. Активные модули подсвечиваются в списке и сразу переносятся в шаги мастера.</p></div>';
    var groupFilter = '';
    return html;
  }

  /* ── постоянный контейнер: нижняя навигация ─────────────────── */
  function ensureNav() {
    var nav = $('hdTNav');
    if (nav) return nav;
    nav = document.createElement('nav');
    nav.id = 'hdTNav';
    nav.setAttribute('aria-label', 'Основная навигация');
    var inner = document.createElement('div'); inner.className = 'hd-tn-inner';
    NAV.forEach(function (n) {
      var b = document.createElement('button'); b.type = 'button';
      b.className = 'hd-tn-item' + (n.key === 'create' ? ' hd-tn-create' : '');
      b.setAttribute('data-hdt-nav', n.key);
      b.innerHTML = '<span class="hd-tn-ico">' + ic(n.icon, 21) + '</span><span class="hd-tn-lbl">' + n.label + '</span>';
      b.onclick = function () { navigate(n.key); };
      inner.appendChild(b);
    });
    nav.appendChild(inner);
    document.body.appendChild(nav);
    return nav;
  }
  function setActiveNav() {
    var nav = $('hdTNav'); if (!nav) return;
    qa('.hd-tn-item', nav).forEach(function (b) {
      var on = b.getAttribute('data-hdt-nav') === view;
      b.classList.toggle('active', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
  }

  function navigate(key) {
    view = key;
    if (key === 'create') { startWizard(); return; }
    WIZ.draft = null;
    render();
    if (key === 'preview') { try { if (typeof switchScreen === 'function') switchScreen(2); } catch (e) {} }
    if (key !== 'preview') { try { if (typeof switchScreen === 'function' && currentScreen === 2) switchScreen(1); } catch (e) {} }
    render();
    window.scrollTo(0, 0);
  }

  /* ── рендер разделов ────────────────────────────────────────── */
  function poolEvents() {
    var list = window.hdCloudEventsPool;
    if (Array.isArray(list) && list.length) return list;
    return (typeof getOrganizerEventsPool === 'function' ? getOrganizerEventsPool() : []);
  }
  function currentPoolEvent() {
    var p = poolEvents();
    return p[0] || null;
  }
  function fmtDate(v) {
    if (!v) return 'Дата не выбрана';
    var d = new Date(v + 'T12:00:00');
    if (isNaN(d.getTime())) return v;
    return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  function userName() {
    try { var s = JSON.parse(localStorage.getItem('hd_session_v1') || 'null'); if (s && s.user && s.user.name) return String(s.user.name); } catch (e) {}
    return 'Организатор';
  }
  function renderHome() {
    var ev = currentPoolEvent();
    var html = '<div class="hd-t-head"><div><h1>Главная</h1><p>Приглашения, ответы гостей и модули в одном месте.</p></div></div>';
    if (ev) {
      html += '<div class="hd-t-card hero"><div class="hd-t-pills"><span class="hd-t-pill hero">' + ic('calendar', 14) + ' Ближайшее событие</span></div>' +
        '<div class="hd-t-hero-title">' + esc(ev.title || 'Праздник') + '</div>' +
        '<div class="hd-t-hero-meta">' + ic('calendar', 16) + ' ' + fmtDate(ev.date) + '</div>' +
        '<div class="hd-t-stats"><div class="hd-t-stat"><b>' + esc($('balanceDisplay') ? $('balanceDisplay').textContent : '0') + '</b><span>искр</span></div><div class="hd-t-stat"><b>' + countActiveModules() + '</b><span>модулей</span></div><div class="hd-t-stat"><b>' + qa('#screenPool .hd-pool-card').length + '</b><span>событий</span></div><div class="hd-t-stat"><b>' + (window.hdWallet ? 'VIP' : 'Базовый') + '</b><span>статус</span></div></div></div>';
    } else {
      html += '<div class="hd-t-card hero"><div class="hd-t-hero-title">Создайте первое приглашение</div><div class="hd-t-hero-meta">Мастер проведёт по шагам: формат, открытие конверта, оформление и гости.</div></div>';
    }
    html += '<div class="hd-t-row"><button type="button" class="hd-t-btn" data-t="nav" data-nav="create">' + ic('plus', 20) + ' Создать приглашение</button><button type="button" class="hd-t-btn secondary" data-t="nav" data-nav="modules">' + ic('layers', 20) + ' Модули</button></div>';
    html += '<div class="hd-t-row"><button type="button" class="hd-t-btn soft" data-t="nav" data-nav="preview">' + ic('eye', 20) + ' Предпросмотр</button><button type="button" class="hd-t-btn soft" data-t="nav" data-nav="responses">' + ic('people', 20) + ' Ответы гостей</button></div>';
    html += '<div class="hd-t-card"><div class="hd-t-lbl">Что уже работает</div><div class="hd-t-pills"><span class="hd-t-pill">' + ic('check', 13) + ' Облако HappyDays</span><span class="hd-t-pill">' + ic('check', 13) + ' Публикация ссылок</span><span class="hd-t-pill">' + ic('check', 13) + ' Ответы гостей</span><span class="hd-t-pill">' + ic('check', 13) + ' Профиль и кошелёк</span></div><p class="hd-t-help">Все изменения синхронизируются с облаком HappyDays: приглашения открываются по прежним ссылкам, ответы гостей сохраняются.</p></div>';
    return html;
  }

  function renderModulesView() {
    var html = '<div class="hd-t-mhero"><h2>Модули праздника</h2><p>Включайте нужное — приглашение сразу становится ярче, а мастер создания получает новые шаги. Чем больше модулей, тем подробнее настройка.</p>' +
      '<div class="hd-t-pills"><span class="hd-t-pill">' + ic('layers', 14) + ' Активно: ' + countActiveModules() + '</span><span class="hd-t-pill warm">' + ic('sparkle', 14) + ' Баланс: ' + esc($('balanceDisplay') ? $('balanceDisplay').textContent : '0') + ' ✨</span><span class="hd-t-pill">' + ic('check', 14) + ' Шагов в мастере: ' + wizardSteps().length + '</span></div></div>';
    html += '<div class="hd-t-filters">' + MOD_FILTERS.map(function (f) { return '<button type="button" class="hd-t-filter' + (modFilter === f[0] ? ' active' : '') + '" data-t="mod-filter" data-val="' + f[0] + '">' + f[1] + '</button>'; }).join('') + '</div>';
    var shown = {};
    Object.keys(MOD_GROUPS).forEach(function (g) {
      if (modFilter !== 'all' && modFilter !== g) return;
      var list = MOD_CATALOG.filter(function (m) { return m.group === g && $(m.id); });
      if (!list.length) return;
      html += '<div class="hd-t-mgroup-title">' + MOD_GROUPS[g] + '</div>';
      list.forEach(function (m) { shown[m.id] = 1; html += moduleCardHtml(m); });
    });
    var extra = qa('#screenEditor .toggle-row input[type=checkbox]').filter(function (inp) { return inp.id && !shown[inp.id] && MOD_CATALOG.map(function (m) { return m.id; }).indexOf(inp.id) < 0 && ['chkPollLoc', 'chkPollDate', 'chkPollTime', 'chkPollFood'].indexOf(inp.id) < 0; });
    if (extra.length && modFilter === 'all') {
      html += '<div class="hd-t-mgroup-title">Дополнительные модули</div>';
      extra.forEach(function (inp) {
        var row = inp.closest('.toggle-row'); var nmEl = row ? (row.querySelector('.toggle-name') || row) : inp;
        var raw = nmEl ? nmEl.textContent.replace(/\s+/g, ' ').trim() : inp.id;
        var pm = raw.match(/(\d+\s*✨|Free)\s*$/); var price = pm ? pm[1] : 'Free';
        var title = raw.replace(/(\d+\s*✨|Free)\s*$/, '').trim();
        var on = !!inp.checked;
        html += '<button type="button" class="hd-t-mcard' + (on ? ' on' : '') + '" data-t="mod-toggle" data-id="' + esc(inp.id) + '"><span class="hd-t-mico">' + ic('layers', 22) + '</span><span class="hd-t-mbody"><span class="hd-t-mtitle">' + esc(title) + '</span><span class="hd-t-mdesc">Дополнительная возможность приглашения</span><span class="hd-t-mfoot">' + (on ? '<span class="hd-t-price open">Включён</span>' : '<span class="hd-t-price' + (price === 'Free' ? ' free' : '') + '">' + esc(price) + '</span>') + '</span></span><span class="hd-t-switch' + (on ? ' on' : '') + '" aria-hidden="true"></span></button>';
      });
    }
    html += '<p class="hd-t-help" style="margin:16px 4px 0;">Платные модули списывают искры с баланса и остаются подключёнными к текущему приглашению. Отключить модуль можно повторным нажатием.</p>';
    return html;
  }

  function renderPreviewView() {
    var html = '<div class="hd-t-head"><div><h1>Предпросмотр</h1><p>Так приглашение увидит гость.</p></div><button type="button" class="hd-t-btn ghost mini" data-t="edit-preview">' + ic('pencil', 16) + ' Редактор</button></div>';
    html += '<div class="hd-t-card" style="padding:12px;"><div class="hd-t-previewbar"><span class="hd-t-pill">' + ic('eye', 14) + ' Экран гостя</span><span class="hd-t-pill warm">Открытие: ' + esc($('selStartType') ? $('selStartType').options[$('selStartType').selectedIndex].textContent : '') + '</span></div><div id="hdTPreviewHost"></div></div>';
    return html;
  }

  function renderResponsesView() {
    var events = window.hdCloudEventsPool && window.hdCloudEventsPool.length ? window.hdCloudEventsPool : (typeof getOrganizerEventsPool === 'function' ? getOrganizerEventsPool() : []);
    var html = '<div class="hd-t-head"><div><h1>Ответы гостей</h1><p>Кто идёт, кто не сможет и кто ещё думает.</p></div></div>';
    if (!events.length) {
      html += '<div class="hd-t-card"><h3 style="font-size:17px;font-weight:800;">Пока нет опубликованных мероприятий</h3><p class="hd-t-help">Создайте приглашение в мастере и опубликуйте его — здесь появится сводка по гостям с теми же данными, что и в основном приложении.</p><button type="button" class="hd-t-btn" data-t="nav" data-nav="create">' + ic('plus', 18) + ' Создать приглашение</button></div>';
      return html;
    }
    events.forEach(function (ev, idx) {
      var id = ev.slug || ev.id || '';
      html += '<div class="hd-t-card"><div class="hd-t-lbl">' + esc(ev.title || 'Праздник') + '</div><div class="hd-t-pills"><span class="hd-t-pill">' + ic('calendar', 14) + ' ' + fmtDate(ev.date) + '</span></div>';
      html += '<div class="hd-t-row"><button type="button" class="hd-t-btn" data-t="open-dash" data-slug="' + esc(id) + '" data-idx="' + idx + '">' + ic('layers', 18) + ' Открыть сводку</button><button type="button" class="hd-t-btn secondary" data-t="share-link" data-slug="' + esc(id) + '">' + ic('share', 18) + ' Ссылка гостям</button></div></div>';
    });
    return html;
  }

  var adminState = { loading: false, loaded: false, list: null, error: '' };
  function loadAdminRequests(force) {
    if (adminState.loading) return;
    if (adminState.loaded && !force) return;
    adminState.loading = true; adminState.error = '';
    Promise.resolve(window.hdRpc('hd_admin_list_topup_requests', {})).then(function (r) {
      var d = r && r.data;
      adminState.loading = false; adminState.loaded = true;
      if (!r || !r.ok || !d || d.ok !== true) {
        adminState.error = (d && (d.error || d.message)) || ('HTTP ' + (r ? r.status : 0));
        adminState.list = [];
      } else {
        adminState.list = Array.isArray(d.requests) ? d.requests : [];
      }
      if (view === 'admin') render();
    }).catch(function () {
      adminState.loading = false; adminState.loaded = true; adminState.error = 'Ошибка сети'; adminState.list = [];
      if (view === 'admin') render();
    });
  }
  function renderAdminView() {
    var isCr = !!(window.hdWallet && window.hdWallet.is_creator) || !!window.hdIsCreator;
    var html = '<div class="hd-t-head"><div><h1>Администрирование</h1><p>Начисление искр и заявки на оплату.</p></div><button type="button" class="hd-t-btn ghost mini" data-t="nav" data-nav="home">На главную</button></div>';
    if (!isCr) {
      html += '<div class="hd-t-card"><div class="hd-t-lbl">Нужен аккаунт создателя</div><p class="hd-t-help">Панель администратора доступна только аккаунту создателя HappyDays. Войдите под ним и нажмите «Проверить доступ».</p><button type="button" class="hd-t-btn" data-t="admin-refresh">Проверить доступ</button></div>';
      return html;
    }
    html += '<div class="hd-t-card"><div class="hd-t-lbl">Начислить искры</div><p class="hd-t-help">Себе — оставьте поле получателя пустым. Другому пользователю укажите его логин или email.</p>' +
      '<div class="hd-t-field"><label for="admTarget">Логин или email получателя</label><input class="hd-t-input" id="admTarget" type="text" placeholder="Пусто — начислить себе"></div>' +
      '<div class="hd-t-field"><label for="admAmount">Сколько искр</label><input class="hd-t-input" id="admAmount" type="number" min="1" step="1" value="100"></div>' +
      '<div class="hd-t-field"><label for="admNote">Комментарий</label><input class="hd-t-input" id="admNote" type="text" maxlength="120" placeholder="Например: за тестирование"></div>' +
      '<button type="button" class="hd-t-btn" data-t="admin-grant">' + ic('sparkle', 18) + ' Начислить</button></div>';
    html += '<div class="hd-t-card"><div class="hd-t-head" style="margin:0 0 4px;"><div><div class="hd-t-lbl" style="margin-bottom:0;">Заявки на оплату</div></div><button type="button" class="hd-t-btn soft mini" data-t="admin-req-refresh">' + ic('clock', 16) + ' Обновить</button></div>';
    if (adminState.loading) html += '<p class="hd-t-help">Загрузка заявок…</p>';
    else if (adminState.error) html += '<p class="hd-t-help" style="color:#b91c1c;">Не удалось загрузить: ' + esc(adminState.error) + '</p>';
    else if (!adminState.list || !adminState.list.length) html += '<p class="hd-t-help">Заявок пока нет.</p>';
    else {
      adminState.list.forEach(function (q) {
        var pending = q.status === 'pending';
        var statusTxt = pending ? 'Ожидает' : (q.status === 'confirmed' ? 'Подтверждена' : 'Отклонена');
        html += '<div class="hd-t-answer" style="align-items:flex-start;flex-direction:column;gap:6px;"><div style="display:flex;width:100%;justify-content:space-between;gap:8px;"><b>№' + esc(q.id) + ' · ' + esc(q.login || '—') + '</b><span class="hd-t-tag' + (pending ? ' wait' : '') + '">' + statusTxt + '</span></div>' +
          '<div class="hd-t-help" style="margin:0;">' + esc(q.sparks) + ' ✨ · ' + esc(q.price_rub) + ' ₽' + (q.created_at ? (' · ' + esc(String(q.created_at).slice(0, 10))) : '') + '</div>' +
          (pending ? '<div class="hd-t-row" style="margin-top:2px;width:100%;"><button type="button" class="hd-t-btn mini" style="flex:1;background:#16a34a;" data-t="admin-req-confirm" data-id="' + esc(q.id) + '">Подтвердить</button><button type="button" class="hd-t-btn secondary mini" style="flex:1;" data-t="admin-req-cancel" data-id="' + esc(q.id) + '">Отклонить</button></div>' : '') +
          '</div>';
      });
    }
    html += '</div>';
    return html;
  }
  function themeIsDark() { return document.body.classList.contains('hd-dark') || document.documentElement.classList.contains('hd-dark'); }
  function readThemePref() { try { return localStorage.getItem('hd_editor_theme') === 'dark' ? 'dark' : 'light'; } catch (e) { return 'light'; } }
  function setAppTheme(dark) {
    try { localStorage.setItem('hd_editor_theme', dark ? 'dark' : 'light'); } catch (e) {}
    document.body.classList.toggle('hd-dark', dark);
    document.documentElement.classList.toggle('hd-dark', dark);
    document.documentElement.classList.remove('hd-dark-pre');
    var sw = $('hdThemeToggleBtn'); if (sw) sw.classList.toggle('on', dark);
    updateThemePill();
  }
  function renderThemeCardHtml() {
    var dark = themeIsDark();
    var options = [['light', 'Светлая', 'Спокойный бумажный фон', '#f6f3ed', '#4f46e5'], ['dark', 'Тёмная', 'Бережнее для глаз вечером', '#1c1e1b', '#fde68a']];
    return '<div class="hd-t-card"><div class="hd-t-lbl">Тема приложения</div><div class="hd-t-themerow">' + options.map(function (o) {
      var on = (o[0] === 'dark') === dark;
      return '<button type="button" class="hd-t-themeopt' + (on ? ' selected' : '') + '" data-t="set-theme" data-val="' + o[0] + '">' +
        '<span class="hd-t-themeswatch" style="color:' + o[4] + '">' + ic(o[0] === 'dark' ? 'moon' : 'sun', 18) + '</span>' +
        '<span class="hd-t-mbody"><span class="hd-t-mtitle">' + o[1] + '</span><span class="hd-t-mdesc">' + o[2] + '</span></span>' +
        '<span class="hd-t-themeradio">' + (on ? ic('check', 14) : '') + '</span></button>';
    }).join('') + '</div></div>';
  }
  function updateThemePill() {
    var pill = $('hdThemePill'); if (!pill) return;
    var dark = themeIsDark();
    pill.innerHTML = ic(dark ? 'sun' : 'moon', 21);
    pill.setAttribute('aria-label', dark ? 'Включить светлую тему' : 'Включить тёмную тему');
    pill.setAttribute('title', dark ? 'Светлая тема' : 'Тёмная тема');
  }
  function setupThemePill() {
    var hdr = q('header'); var old = $('hdThemeToggleBtn');
    if (!hdr || !old) return;
    var pill = $('hdThemePill');
    if (!pill) {
      pill = document.createElement('button');
      pill.type = 'button'; pill.id = 'hdThemePill'; pill.className = 'hd-theme-pill';
      pill.onclick = function () { old.click(); setTimeout(function () { updateThemePill(); if (view === 'home' || view === 'profile') render(); }, 30); };
      if (old.parentNode === hdr) hdr.insertBefore(pill, old); else hdr.appendChild(pill);
    }
    updateThemePill();
  }

  function profileData() {
    try { return JSON.parse((localStorage.getItem('hd_profile_v1') || localStorage.getItem('hdtest_profile_v1')) || '{}'); } catch (e) { return {}; }
  }
  function saveProfile(p) { try { localStorage.setItem('hd_profile_v1', JSON.stringify(p)); } catch (e) {} }
  function renderProfileView() {
    loadProfileWallet();
    var p = profileData();
    var s = null; try { s = JSON.parse(localStorage.getItem('hd_session_v1') || 'null'); } catch (e) {}
    var nm = p.name || (s && s.user && s.user.name) || userName();
    var email = p.email || (s && s.user && s.user.email) || '';
    var initial = (nm || '?').trim().charAt(0).toUpperCase();
    var avatarEl = $('hdUserChip');
    var avatarSrc = '';
    try { if (avatarEl) { var im = avatarEl.querySelector('img'); if (im) avatarSrc = im.getAttribute('src') || ''; } } catch (e) {}
    var html = '<div class="hd-t-head"><div><h1>Профиль</h1><p>Ваши данные, кошелёк и настройки приложения.</p></div></div>';
    html += '<div class="hd-t-card" style="display:flex;align-items:center;gap:14px;"><div class="hd-t-avatar-big">' + (avatarSrc ? '<img src="' + esc(avatarSrc) + '" alt="Аватар">' : esc(initial)) + '</div><div style="min-width:0;"><div style="font-size:18px;font-weight:800;">' + esc(nm) + '</div><div class="hd-t-help" style="margin-top:2px;">' + esc(email || 'Организатор HappyDays') + '</div><button type="button" class="hd-t-btn secondary mini" style="margin-top:8px;" data-t="open-profile-modal">' + ic('camera', 16) + ' Фото профиля</button></div></div>';
    html += '<div class="hd-t-card"><div class="hd-t-lbl">Личные данные</div>' +
      '<div class="hd-t-field"><label for="profName">Имя</label><input class="hd-t-input" id="profName" type="text" maxlength="50" placeholder="Как к вам обращаться" value="' + esc(p.name || '') + '"></div>' +
      '<div class="hd-t-grid"><div class="hd-t-field"><label for="profPhone">Телефон</label><input class="hd-t-input" id="profPhone" type="tel" maxlength="20" placeholder="+7 900 000-00-00" value="' + esc(p.phone || '') + '"></div><div class="hd-t-field"><label for="profCity">Город</label><input class="hd-t-input" id="profCity" type="text" maxlength="40" placeholder="Москва" value="' + esc(p.city || '') + '"></div></div>' +
      '<div class="hd-t-field"><label for="profEmail">E-mail</label><input class="hd-t-input" id="profEmail" type="email" maxlength="60" placeholder="you@example.com" value="' + esc(email) + '"></div>' +
      '<div class="hd-t-field"><label for="profBirthday">День рождения</label><input class="hd-t-input" id="profBirthday" type="date" value="' + esc(p.birthday || '') + '"></div>' +
      '<div class="hd-t-field"><label for="profAbout">О себе</label><textarea class="hd-t-input" id="profAbout" maxlength="200" placeholder="Пара слов о вас — гостям будет приятно">' + esc(p.about || '') + '</textarea></div>' +
      '<button type="button" class="hd-t-btn" data-t="save-profile">' + ic('check', 18) + ' Сохранить профиль</button></div>';
    html += '<div class="hd-t-card"><div class="hd-t-lbl">Кошелёк</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;"><div><b style="font-size:24px;">' + esc($('balanceDisplay') ? $('balanceDisplay').textContent : '0') + ' ✨</b><div class="hd-t-help" style="margin-top:2px;">Искры для платных модулей и Премиума</div></div><button type="button" class="hd-t-btn soft mini" data-t="wallet">' + ic('wallet', 16) + ' Открыть</button></div></div>';
    var isCr = !!(window.hdWallet && window.hdWallet.is_creator) || !!window.hdIsCreator;
    html += '<div class="hd-t-card hd-t-admin-card"><div class="hd-t-lbl">Администрирование</div><p class="hd-t-help">' + (isCr ? 'Аккаунт создателя подтверждён: начисление искр и заявки на оплату.' : 'Панель администратора доступна аккаунту создателя. Войдите под ним и проверьте доступ.') + '</p>' +
      (isCr ? '<button type="button" class="hd-t-btn" data-t="open-admin">' + ic('lock', 18) + ' Открыть панель администратора</button>' : '<button type="button" class="hd-t-btn soft" data-t="admin-refresh">' + ic('check', 18) + ' Проверить доступ создателя</button>') + '</div>';
    html += '<div class="hd-t-card"><div class="hd-t-lbl">Настройки</div>' +
      '<div class="hd-t-settings"><div><b>Уведомления об ответах</b><span>Сообщать, когда гость ответил</span></div><button type="button" class="hd-t-switch' + (p.notify !== false ? ' on' : '') + '" data-t="prof-notify"></button></div>' +
      '<div class="hd-t-settings"><div><b>Очистить данные на устройстве</b><span>Выйти из аккаунта и удалить локальные данные приложения</span></div><button type="button" class="hd-t-btn danger mini" data-t="reset-test">Очистить</button></div></div>';
    html += '<div class="hd-t-row"><button type="button" class="hd-t-btn soft" data-t="open-dash">' + ic('layers', 18) + ' Сводка организатора</button><button type="button" class="hd-t-btn soft" data-t="open-pool">' + ic('calendar', 18) + ' Мои праздники</button></div>';
    return html;
  }

  function render() {
    if (isGuest()) { var n0 = $('hdTNav'); if (n0) n0.style.display = 'none'; return; }
    injectCss();
    ensureNav();
    var v = ensureView();
    var cont0 = q('.container');
    var phoneFrame = q('.phone-frame');
    if (phoneFrame && cont0 && !phoneFrame.closest('.container')) cont0.appendChild(phoneFrame);
    if (view === 'native') {
      document.body.classList.remove('hd-t-main');
      v.style.display = 'none';
      var navN = $('hdTNav'); if (navN) navN.style.display = 'none';
      syncBackButton();
      return;
    }
    v.style.display = '';
    var navShow = $('hdTNav'); if (navShow) navShow.style.display = '';
    document.body.classList.toggle('hd-t-main', view !== 'preview');
    setupThemePill();
    updateThemePill();
    var adminAllowed = !!(window.hdWallet && window.hdWallet.is_creator) || !!window.hdIsCreator;
    if (view === 'admin' && !adminAllowed) view = 'profile';
    if (view === 'admin' && !adminState.loaded && !adminState.loading) loadAdminRequests(false);
    setActiveNav();
    var html = '';
    if (view === 'home') html = renderHome();
    else if (view === 'create') html = renderWizard();
    else if (view === 'modules') html = renderModulesView();
    else if (view === 'preview') html = renderPreviewView();
    else if (view === 'responses') html = renderResponsesView();
    else if (view === 'profile') html = renderProfileView();
    else if (view === 'admin' && adminAllowed) html = renderAdminView();
    v.innerHTML = html;
    if (view === 'create') {
      var card = $('wizCard'); if (card) card.innerHTML = wizardCardHtml();
    }
    if (view === 'preview') {
      var host = $('hdTPreviewHost'); var pf = q('.phone-frame');
      if (host && pf) host.appendChild(pf);
    } else {
      var pf2 = q('.phone-frame');
      var cont = q('.container'); if (pf2 && cont && !pf2.closest('.container')) cont.appendChild(pf2);
    }
    syncBackButton();
  }

  function syncBackButton() {
    if (view === 'create') {
      window.__hdtBack = function () {
        if (WIZ.step > 0) { WIZ.step--; syncWizardSteps(); render(); return true; }
        cancelWizard(); return true;
      };
    } else if (view === 'native') {
      window.__hdtBack = function () { view = 'home'; render(); return true; };
    } else if (view !== 'home') {
      window.__hdtBack = function () { view = 'home'; render(); return true; };
    } else window.__hdtBack = null;
  }

  /* ── обработка действий ────────────────────────────────────── */
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-t]') : null;
    if (!el) return;
    var act = el.getAttribute('data-t');
    var val = el.getAttribute('data-val');
    if (act === 'nav') { navigate(el.getAttribute('data-nav')); return; }
    if (act === 'open-admin') {
      var isCr = !!(window.hdWallet && window.hdWallet.is_creator);
      if (!isCr) { toast('Панель доступна создателю (войдите в аккаунт создателя)'); return; }
      navigate('admin'); return;
    }
    if (act === 'admin-grant') {
      var login = ($('admTarget') || {}).value ? $('admTarget').value.trim() : '';
      var amount = parseInt(($('admAmount') || {}).value || '0', 10);
      var note = ($('admNote') || {}).value ? $('admNote').value.trim() : '';
      if (!amount || amount <= 0) { toast('Укажите количество искр'); return; }
      toast('Начисляю…');
      Promise.resolve(window.hdRpc('hd_admin_topup', { p_amount: amount, p_login: login || null, p_note: note || null })).then(function (r) {
        var d = r && r.data;
        if (!r || !r.ok || !d || d.ok !== true) { toast('Ошибка: ' + ((d && d.error) || 'сеть')); return; }
        toast('Начислено ' + amount + ' ✨' + (login ? (' для ' + (d.target_login || login)) : ' вам (баланс ' + d.balance + ' ✨)'));
        if (!login && typeof window.__hdSetServerBalance === 'function') window.__hdSetServerBalance(d.balance);
        render();
      }).catch(function () { toast('Ошибка сети'); });
      return;
    }
    if (act === 'admin-refresh') {
      if (typeof window.hdSyncWalletFromServer === 'function') { Promise.resolve(window.hdSyncWalletFromServer()).then(function () { render(); }).catch(function () {}); }
      else render();
      return;
    }
    if (act === 'admin-req-refresh') { adminState.loaded = false; loadAdminRequests(true); render(); return; }
    if (act === 'admin-req-confirm') {
      var rid = el.getAttribute('data-id');
      toast('Подтверждаю…');
      Promise.resolve(window.hdRpc('hd_admin_confirm_topup', { p_request_id: rid })).then(function (rr) {
        var dd = rr && rr.data;
        if (rr && rr.ok && dd && dd.ok) toast('Начислено ' + dd.sparks + ' ✨ для ' + (dd.login || 'пользователя')); else toast('Ошибка: ' + ((dd && dd.error) || 'сеть'));
        render();
      }).catch(function () { toast('Ошибка сети'); });
      return;
    }
    if (act === 'admin-req-cancel') {
      var rid2 = el.getAttribute('data-id');
      Promise.resolve(window.hdRpc('hd_admin_cancel_topup', { p_request_id: rid2 })).then(function () { toast('Заявка отклонена'); render(); }).catch(function () { toast('Ошибка сети'); });
      return;
    }
    if (act === 'theme-toggle') { setAppTheme(!themeIsDark()); setTimeout(render, 30); return; }
    if (act === 'set-theme') { setAppTheme(val === 'dark'); render(); return; }
    if (act === 'cancel-wizard') { cancelWizard(); return; }
    if (act === 'wiz-goto') { markApplied(); WIZ.step = +el.getAttribute('data-i') || 0; syncWizardSteps(); render(); return; }
    if (act === 'wiz-prev') { markApplied(); if (WIZ.step > 0) { WIZ.step--; syncWizardSteps(); render(); } return; }
    if (act === 'wiz-next') {
      var curKey = currentStep().key;
      markApplied(curKey);
      var stp = wizardSteps();
      if (WIZ.step >= stp.length - 1) { finishWizard(); return; }
      WIZ.step++;
      syncWizardSteps(); render(); return;
    }
    if (act === 'wiz-finish') { finishWizard(); return; }
    if (act === 'wiz-mode') { try { setEventType(val); } catch (err) {} markApplied('format'); render(); return; }
    if (act === 'wiz-start') {
      var prev = $('selStartType') ? $('selStartType').value : '';
      var stSel = $('selStartType');
      if (stSel) stSel.value = val;
      try { if (typeof handleStartType === 'function') handleStartType(); } catch (err) {}
      try { if (typeof updateAll === 'function') updateAll(); } catch (err1) {}
      try { if (typeof window.renderCartPanel === 'function') window.renderCartPanel(); } catch (err2) {}
      var curVal = stSel ? stSel.value : val;
      if (curVal !== prev) markApplied('open');
      if (val !== 'envelope' && val !== 'none' && curVal !== val) {
        var pp = (START_EFFECTS[val] || {}).price || 0;
        window.__hdtStartWarn = 'Не хватает искр для эффекта «' + (START_EFFECTS[val] || {}).title + '» (' + pp + ' ✨). Пополните баланс, и эффект включится после оплаты.';
      } else window.__hdtStartWarn = '';
      render(); return;
    }
    if (act === 'wiz-season') {
      var btnSeason = q('button[onclick*="setSeason(\'' + val + '\'"]');
      if (btnSeason) { try { setSeason(val, 0, btnSeason); } catch (err) {} }
      markApplied('weather');
      render(); return;
    }
    if (act === 'wiz-theme') {
      var btnTheme = q('button[onclick*="setTheme(\'' + val + '\'"]');
      if (val === 'theme-custom') {
        WIZ.customBgWanted = true;
        if (btnTheme) { try { setTheme('theme-custom', 0, btnTheme); } catch (eT) {} }
        try { if (typeof updateAll === 'function') updateAll(); } catch (eT2) {}
        markApplied('weather');
        render();
      } else {
        WIZ.customBgWanted = false;
        if (btnTheme) { try { setTheme(val, 0, btnTheme); } catch (eT3) {} }
        markApplied('weather');
        render();
      }
      return;
    }
    if (act === 'wiz-shape') { try { if (typeof applyCardShapeStyle === 'function') applyCardShapeStyle(val); else selectVal('selCardShape', val); } catch (err) { selectVal('selCardShape', val); } markApplied('design'); render(); return; }
    if (act === 'wiz-font') { selectVal('selFont', val); try { if (typeof updateAll === 'function') updateAll(); } catch (err) {} markApplied('design'); render(); return; }
    if (act === 'wiz-timer') { selectVal('selTimerStyle', val); try { if (typeof updateAll === 'function') updateAll(); } catch (err) {} markApplied('timer'); render(); return; }
    if (act === 'wiz-toggle') {
      var id = el.getAttribute('data-id'); var inp = $(id);
      markApplied();
      if (inp) { inp.click(); setTimeout(function () { syncWizardSteps(); render(); }, 40); }
      return;
    }
    if (act === 'wiz-quick') { var k = el.getAttribute('data-k'), v = el.getAttribute('data-v'); if (typeof quickAddDetail === 'function') quickAddDetail(k, v); markApplied('details'); render(); return; }
    if (act === 'wiz-addrow') {
      var keySel = $('wizRowKey'), valInp = $('wizRowVal');
      if (keySel && valInp && valInp.value.trim()) { if (typeof infoRows !== 'undefined' && Array.isArray(infoRows)) { infoRows.push({ key: keySel.value, val: valInp.value.trim(), lat: '', lon: '' }); try { renderInfoRows(); } catch (err) {} } valInp.value = ''; markApplied('details'); render(); }
      return;
    }
    if (act === 'wiz-delrow') { var i = +el.getAttribute('data-i'); if (typeof infoRows !== 'undefined' && Array.isArray(infoRows)) { infoRows.splice(i, 1); try { renderInfoRows(); } catch (err) {} } markApplied('details'); render(); return; }
    if (act === 'wiz-guest-add') {
      var gi = $('wizGuest'); var nm = gi ? gi.value.trim() : '';
      if (!nm) return;
      if (!Array.isArray(window.personalGuests)) window.personalGuests = [];
      var dup = window.personalGuests.some(function (g) { return String(g.name || '').toLowerCase() === nm.toLowerCase(); });
      if (dup) { toast('Такой гость уже есть'); return; }
      window.personalGuests.push({ id: 'g_' + Date.now(), name: nm, note: '', sentAt: '' });
      try { if (!readBool('chkPersonalName')) { setBool('chkPersonalName', true); try { window.renderPersonalGuests(); } catch (e1) {} try { if (typeof updateAll === 'function') updateAll(); } catch (e2) {} } } catch (e3) {}
      gi.value = ''; markApplied('guests'); render(); return;
    }
    if (act === 'wiz-guest-del') { var idx = +el.getAttribute('data-i'); if (Array.isArray(window.personalGuests)) { window.personalGuests.splice(idx, 1); try { if (typeof renderPersonalGuests === 'function') renderPersonalGuests(); } catch (err) {} } markApplied('guests'); render(); return; }
    if (act === 'mod-toggle') {
      var id2 = el.getAttribute('data-id'); var inp2 = $(id2);
      if (inp2) { inp2.click(); setTimeout(function () { syncWizardSteps(); render(); }, 40); }
      return;
    }
    if (act === 'mod-filter') { modFilter = val || 'all'; render(); window.scrollTo(0, 0); return; }
    if (act === 'edit-preview') { navigate('create'); return; }
    if (act === 'open-dash') {
      try { if (typeof openOrganizerDashboard === 'function') openOrganizerDashboard(); } catch (err) {}
      view = 'native'; WIZ.draft = null; render(); return;
    }
    if (act === 'share-link') {
      var slug = el.getAttribute('data-k') || el.getAttribute('data-slug') || '';
      var base = String(window.HD_PUBLIC_BASE || 'https://morphdeath12433-hue.github.io/happydays/').replace(/\?.*$/, '');
      var url = base + '?id=' + encodeURIComponent(slug);
      try {
        if (typeof window.nativeShareInviteLink === 'function') window.nativeShareInviteLink(url, '');
        else if (navigator.share) navigator.share({ title: 'Приглашение', url: url });
        else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { toast('Ссылка скопирована'); });
      } catch (err2) {}
      return;
    }
    if (act === 'open-profile-modal') { try { if (typeof hdOpenProfileModal === 'function') hdOpenProfileModal(); } catch (err) {} return; }
    if (act === 'save-profile') {
      var p = profileData();
      p.name = ($('profName') || {}).value || ''; p.phone = ($('profPhone') || {}).value || ''; p.city = ($('profCity') || {}).value || '';
      p.email = ($('profEmail') || {}).value || ''; p.birthday = ($('profBirthday') || {}).value || ''; p.about = ($('profAbout') || {}).value || '';
      saveProfile(p);
      try { var s = JSON.parse(localStorage.getItem('hd_session_v1') || 'null'); if (s) { s.user = s.user || {}; if (p.name) s.user.name = p.name; if (p.email) s.user.email = p.email; localStorage.setItem('hd_session_v1', JSON.stringify(s)); } } catch (err) {}
      try { document.dispatchEvent(new CustomEvent('hd-session-changed')); } catch (err3) {}
      toast('Профиль сохранён');
      render(); return;
    }
    if (act === 'prof-theme') { var sw = $('hdThemeToggleBtn'); if (sw) sw.click(); else { var dk2 = !themeIsDark(); document.body.classList.toggle('hd-dark', dk2); document.documentElement.classList.toggle('hd-dark', dk2); try { localStorage.setItem('hd_editor_theme', dk2 ? 'dark' : 'light'); } catch (e) {} } setTimeout(function () { updateThemePill(); render(); }, 60); return; }
    if (act === 'prof-notify') { var p2 = profileData(); p2.notify = p2.notify === false ? true : false; saveProfile(p2); render(); return; }
    if (act === 'wallet') { try { if (typeof window.hdOpenShop === 'function') window.hdOpenShop(); else if (typeof openWallet === 'function') openWallet(); } catch (err) {} return; }
    if (act === 'open-pool') { try { if (typeof window.switchScreen === 'function') window.switchScreen(0); } catch (err) {} view = 'native'; render(); return; }
    if (act === 'reset-test') {
      if (!confirm('Очистить локальные данные и выйти из аккаунта на этом устройстве? Облачные приглашения сохранятся.')) return;
      ['hd_profile_v1', 'hdtest_profile_v1', 'hd_session_v1', 'hd_owned_slugs_v1'].forEach(function (k) { try { localStorage.removeItem(k); } catch (err) {} });
      toast('Локальные данные очищены'); location.reload(); return;
    }
  });

  document.addEventListener('input', function (e) {
    var t = e.target; if (!t || !t.id) return;
    if (view !== 'create') return;
    if (t.id === 'wizDate') { setInputVal('eventDateInput', t.value); }
    else if (t.id === 'wizTitle') { setInputVal('txtBadge', t.value); }
    else if (t.id === 'wizEnvColor') { setInputVal('envColor', t.value); }
    else if (t.id === 'wizEnvAlpha') {
      setInputVal('envAlpha', t.value);
      var aLbl = $('wizEnvAlphaLbl'); if (aLbl) aLbl.textContent = t.value;
      var envLbl = $('envAlphaLbl'); if (envLbl) envLbl.textContent = t.value;
    }
    else if (t.id === 'wizEnvSub') { setInputVal('txtEnvSub', t.value); }
    else if (t.id === 'wizEnvBtn') { setInputVal('txtEnvBtn', t.value); }
    else if (t.id === 'wizHeadline') { setInputVal('txtHeadline', t.value); }
    else if (t.id === 'wizBadge') { setInputVal('txtBadge', t.value); }
    else if (t.id === 'wizAccent') { setInputVal('accentColor', t.value); }
    else if (t.id === 'wizSticker') { setInputVal('txtSticker', t.value); }
    else if (t.id === 'wizPin') { setInputVal('txtPinCode', t.value); }
    else if (t.id === 'wizWishlist') { setInputVal('txtWishlistItems', t.value); }
    else if (t.id === 'wizGuest') { /* значение читается по кнопке добавления */ }
    else if (t.id === 'wizDressCode') {
      try {
        if (typeof infoRows !== 'undefined' && Array.isArray(infoRows)) {
          var found = -1;
          for (var ri = 0; ri < infoRows.length; ri++) { if (String(infoRows[ri].key || '').indexOf('Дресс') === 0) { found = ri; break; } }
          if (t.value.trim()) {
            if (found >= 0) infoRows[found].val = t.value;
            else infoRows.push({ key: 'Дресс-код', val: t.value, lat: '', lon: '' });
          } else if (found >= 0) infoRows.splice(found, 1);
          try { renderInfoRows(); } catch (e4) {}
          try { if (typeof updateAll === 'function') updateAll(); } catch (e5) {}
        }
      } catch (e6) {}
    }
    if (t.id.indexOf('wiz') === 0 && t.id !== 'wizGuest' && t.id !== 'wizBgFile') markApplied(currentStep().key);
  });
  document.addEventListener('change', function (e) {
    var t = e.target; if (!t || !t.id) return;
    if (view !== 'create') return;
    if (t.id === 'wizBgFile') {
      var f = t.files && t.files[0];
      if (f) applyCustomBgPhoto(f);
      return;
    }
    if (t.id === 'wizMusic') { selectVal('selMusic', t.value); try { if (typeof updateAll === 'function') updateAll(); } catch (err) {} markApplied('music'); }
  });

  /* ── синхронизация с редактором и облаком ──────────────────── */
  function hook() {
    var prevSwitch = window.switchScreen;
    window.switchScreen = function (n) {
      var r = typeof prevSwitch === 'function' ? prevSwitch.apply(this, arguments) : undefined;
      if (n === 2 && view !== 'preview') { view = 'preview'; render(); }
      else if (n !== 2 && view === 'preview') { view = 'home'; render(); }
      return r;
    };
    window.addEventListener('hd-cloud-synced', function () { setTimeout(function () { if (view === 'profile') loadProfileWallet(); render(); }, 120); });
    window.addEventListener('online', function () { setTimeout(render, 500); });
    document.addEventListener('hd-wallet', function () { if (view === 'profile' || view === 'admin') render(); });
    document.addEventListener('hd-auth-changed', function () { if (view === 'profile') loadProfileWallet(); setTimeout(render, 150); });
    setInterval(function () { if (!document.hidden) { if (view === 'home' || view === 'responses') render(); } }, 5000);
  }
  var profileWalletAsked = 0;
  function loadProfileWallet() {
    if (profileWalletAsked && Date.now() - profileWalletAsked < 5000) return;
    profileWalletAsked = Date.now();
    try { if (typeof window.hdSyncWalletFromServer === 'function') Promise.resolve(window.hdSyncWalletFromServer()).catch(function () {}); } catch (e) {}
  }

  function boot() {
    if (loaded) return; loaded = true;
    try { if (typeof paid !== 'undefined') paid.startFx = true; } catch (e) {}
    injectCss();
    ensureNav();
    setupThemePill();
    hook();
    render();
    setTimeout(render, 150);
    setTimeout(render, 800);
    setTimeout(render, 2500);
  }

  window.hdTestGo = function (v) { if (v === 'create') { startWizard(); } else navigate(v); };
  window.hdTestState = function () {
    var steps = wizardSteps();
    return { view: view, step: WIZ.step, steps: steps.map(function (s) { return s.short; }), applied: steps.map(function (s, i) { return !!(i < WIZ.step || WIZ.applied[s.key]); }), startOptions: startEffectOptions().map(function (o) { return o.key; }) };
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
