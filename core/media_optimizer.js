(function () {
  function cfg() {
    return window.HD_MEDIA_OPTIMIZATION || {};
  }
  function isEnabled() {
    try {
      var v = localStorage.getItem("hd_media_optimization");
      if (v === "0" || v === "off" || v === "false") return false;
      if (v === "1" || v === "on" || v === "true") return true;
    } catch (e) {}
    return !(window.HD_MEDIA_OPTIMIZATION && window.HD_MEDIA_OPTIMIZATION.enabled === false);
  }
  function setEnabled(v) {
    try {
      if (!window.HD_MEDIA_OPTIMIZATION) window.HD_MEDIA_OPTIMIZATION = {};
      window.HD_MEDIA_OPTIMIZATION.enabled = !!v;
      localStorage.setItem("hd_media_optimization", v ? "1" : "0");
    } catch (e) {}
  }
  function fitImageScale(w, h) {
    var maxW = Number((cfg().image || {}).maxWidth) || 1280;
    if (!w || !h) return 1;
    return Math.min(1, maxW / w);
  }
  function fitImageSize(w, h) {
    var s = fitImageScale(w, h);
    return {
      width: Math.max(1, Math.round(w * s)),
      height: Math.max(1, Math.round(h * s)),
      scale: s
    };
  }
  function canvasToDataUrl(canvas, opts) {
    var ic = cfg().image || {};
    var q = opts && opts.quality != null ? opts.quality : (ic.quality != null ? ic.quality : 0.9);
    var fmt = (opts && opts.format) || ic.format || "image/webp";
    try {
      var out = canvas.toDataURL(fmt, q);
      if (out && out.indexOf("data:" + fmt) === 0) return out;
    } catch (e) {}
    try {
      return canvas.toDataURL(ic.fallbackFormat || "image/jpeg", q);
    } catch (e2) {
      return "";
    }
  }
  function fitVideoSize(w, h) {
    var vc = cfg().video || {};
    var maxW = Number(vc.maxWidth) || 1280;
    var maxH = Number(vc.maxHeight) || 720;
    if (!w || !h) return { width: 1280, height: 720, scale: 1 };
    var portrait = h > w;
    var mw = portrait ? maxH : maxW;
    var mh = portrait ? maxW : maxH;
    var s = Math.min(1, mw / w, mh / h);
    var rw = Math.max(2, Math.round(w * s));
    var rh = Math.max(2, Math.round(h * s));
    rw -= rw % 2;
    rh -= rh % 2;
    return { width: Math.max(2, rw), height: Math.max(2, rh), scale: s };
  }
  function recorderOptions(mime, extra) {
    var vc = cfg().video || {};
    var o = {};
    if (extra) for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) o[k] = extra[k];
    if (mime) o.mimeType = mime;
    var bps = Number(vc.bitsPerSecond) || 1500000;
    var maxBps = Number(vc.maxBitsPerSecond) || 2000000;
    if (bps > maxBps) bps = maxBps;
    o.videoBitsPerSecond = bps;
    if (o.audio !== false) o.audioBitsPerSecond = 96000;
    return o;
  }
  function cameraConstraints(facingMode, audio) {
    var vc = cfg().video || {};
    return {
      video: {
        facingMode: { ideal: facingMode || "environment" },
        width: { ideal: Number(vc.maxWidth) || 1280 },
        height: { ideal: Number(vc.maxHeight) || 720 },
        frameRate: { ideal: Number(vc.frameRate) || 30 }
      },
      audio: !!audio
    };
  }
  function optimizeImageDataUrl(dataUrl) {
    return new Promise(function (resolve) {
      try {
        if (!dataUrl || dataUrl.indexOf("data:image/") !== 0) return resolve(dataUrl);
        var fmt = (cfg().image || {}).format || "image/webp";
        if (dataUrl.indexOf("data:" + fmt) === 0) return resolve(dataUrl);
        var img = new Image();
        img.onload = function () {
          try {
            var sz = fitImageSize(img.naturalWidth || img.width, img.naturalHeight || img.height);
            var c = document.createElement("canvas");
            c.width = sz.width;
            c.height = sz.height;
            var x = c.getContext("2d");
            if (!x) return resolve(dataUrl);
            x.drawImage(img, 0, 0, c.width, c.height);
            var out = canvasToDataUrl(c);
            resolve(out || dataUrl);
          } catch (e) {
            resolve(dataUrl);
          }
        };
        img.onerror = function () { resolve(dataUrl); };
        img.src = dataUrl;
      } catch (e) {
        resolve(dataUrl);
      }
    });
  }
  window.HDMediaOptimizer = {
    isEnabled: isEnabled,
    setEnabled: setEnabled,
    config: cfg,
    fitImageScale: fitImageScale,
    fitImageSize: fitImageSize,
    canvasToDataUrl: canvasToDataUrl,
    fitVideoSize: fitVideoSize,
    recorderOptions: recorderOptions,
    cameraConstraints: cameraConstraints,
    optimizeImageDataUrl: optimizeImageDataUrl
  };
})();
