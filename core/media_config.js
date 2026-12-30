/* HappyDays media optimization config.
   Set enabled:false (or localStorage hd_media_optimization='0') to disable all client-side media compression. */
window.HD_MEDIA_OPTIMIZATION = window.HD_MEDIA_OPTIMIZATION || {
  enabled: true,
  image: {
    format: "image/webp",
    maxWidth: 1280,
    quality: 0.9,
    fallbackFormat: "image/jpeg"
  },
  video: {
    maxWidth: 1280,
    maxHeight: 720,
    frameRate: 30,
    bitsPerSecond: 1500000,
    maxBitsPerSecond: 2000000
  }
};
