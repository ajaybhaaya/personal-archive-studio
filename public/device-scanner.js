(function () {
  'use strict';

  var deferredInstallPrompt = null;

  function scanDevice() {
    var vw = window.innerWidth || document.documentElement.clientWidth || 1024;
    var vh = window.innerHeight || document.documentElement.clientHeight || 768;
    var sw = window.screen ? window.screen.width : vw;
    var sh = window.screen ? window.screen.height : vh;
    var dpr = window.devicePixelRatio || 1;
    var coarse = Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    var noHover = Boolean(window.matchMedia && window.matchMedia('(hover: none)').matches);
    var ua = navigator.userAgent || '';
    var isMobileUA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
    var isAndroid = /Android/i.test(ua);

    var isMobile = vw <= 768 || (coarse && vw <= 900) || (isMobileUA && Math.min(vw, sw) <= 900);
    var mode = isMobile ? 'mobile' : 'desktop';
    var orientation = vh >= vw ? 'portrait' : 'landscape';

    var info = {
      mode: mode,
      isMobile: isMobile,
      isAndroid: isAndroid,
      orientation: orientation,
      viewportWidth: vw,
      viewportHeight: vh,
      screenWidth: sw,
      screenHeight: sh,
      dpr: dpr,
      coarsePointer: coarse || noHover
    };

    if (document.body) {
      var prev = document.body.dataset.device;
      document.body.dataset.device = mode;
      document.body.dataset.orientation = orientation;
      document.body.dataset.viewport = vw + 'x' + vh;
      if (prev !== mode) {
        window.dispatchEvent(new CustomEvent('archive:device-changed', { detail: info }));
      }
    }

    return info;
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredInstallPrompt = e;
    window.dispatchEvent(new CustomEvent('archive:pwa-installable', { detail: { ready: true } }));
  });

  window.addEventListener('appinstalled', function () {
    deferredInstallPrompt = null;
    window.dispatchEvent(new CustomEvent('archive:pwa-installed'));
  });

  if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    });
  }

  window.ArchiveDevice = {
    scan: scanDevice,
    isMobile: function () { return scanDevice().isMobile; },
    canInstallPWA: function () { return Boolean(deferredInstallPrompt); },
    triggerInstallPWA: async function () {
      if (!deferredInstallPrompt) return { outcome: 'unavailable' };
      deferredInstallPrompt.prompt();
      var choice = await deferredInstallPrompt.userChoice;
      if (choice && choice.outcome === 'accepted') deferredInstallPrompt = null;
      return choice || { outcome: 'dismissed' };
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scanDevice);
  } else {
    scanDevice();
  }
  window.addEventListener('resize', scanDevice);
  window.addEventListener('orientationchange', scanDevice);
})();
