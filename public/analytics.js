/* ==========================================================================
   Personal Archive Studio — Privacy-Compliant Split-Payload Analytics v1.0.3
   Bundle 1: Device, Network & Behavioral Context (throttled: 1x/session & 1x/day)
   Bundle 2: Precise Location & Coordinates (strictly consent-gated)
   Non-blocking: runs asynchronously after render/auto-login, fails silently.
   ========================================================================== */
(function () {
  'use strict';

  var APP_VERSION = '1.0.3';
  var KEY_DEVICE_ID = 'pas_analytics_device_id_v1';
  var KEY_CONSENT = 'pas_analytics_consent_v1'; // 'granted' | 'ip_only' | 'denied'
  var KEY_LAST_DAY = 'pas_analytics_last_day_v1';
  var KEY_SESSION_COUNT = 'pas_analytics_session_count_v1';
  var KEY_SESSION_SENT = 'pas_analytics_sent_this_session_v1';
  var KEY_BANNER_DISMISSED = 'pas_analytics_banner_dismissed_v1';

  function uuid() {
    if (window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = (Math.random() * 16) | 0;
      return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
    });
  }

  function safeGet(store, key) {
    try { return store.getItem(key); } catch (_) { return null; }
  }

  function safeSet(store, key, val) {
    try { store.setItem(key, val); } catch (_) {}
  }

  function getDeviceSessionId() {
    var id = safeGet(localStorage, KEY_DEVICE_ID);
    if (!id) {
      id = uuid();
      safeSet(localStorage, KEY_DEVICE_ID, id);
    }
    return id;
  }

  function getConsentStatus() {
    return safeGet(localStorage, KEY_CONSENT) || 'ip_only';
  }

  function getPlatform() {
    var ua = (navigator.userAgent || '').toLowerCase();
    if (/personalarchiveandroid|;\s*wv\)/.test(ua)) return 'mobile_app';
    if (window.innerWidth <= 768 || /android|iphone|ipad|ipod|mobile/.test(ua)) return 'mobile_web';
    return 'desktop_web';
  }

  function parseOS() {
    var ua = navigator.userAgent || '';
    if (/Android\s+([\d.]+)/i.test(ua)) return { name: 'Android', version: RegExp.$1 };
    if (/OS\s+([\d_]+)\s+like Mac OS X/i.test(ua)) return { name: 'iOS', version: RegExp.$1.replace(/_/g, '.') };
    if (/Windows NT\s+([\d.]+)/i.test(ua)) return { name: 'Windows', version: RegExp.$1 };
    if (/Mac OS X\s+([\d_]+)/i.test(ua)) return { name: 'macOS', version: RegExp.$1.replace(/_/g, '.') };
    if (/Linux/i.test(ua)) return { name: 'Linux', version: null };
    return { name: 'Unknown', version: null };
  }

  function parseBrowser() {
    var ua = navigator.userAgent || '';
    if (/PersonalArchiveAndroid\/([\d.]+)/i.test(ua)) return 'PersonalArchiveAndroid/' + RegExp.$1;
    if (/Edg\/([\d.]+)/i.test(ua)) return 'Edge/' + RegExp.$1;
    if (/Chrome\/([\d.]+)/i.test(ua)) return 'Chrome/' + RegExp.$1;
    if (/Firefox\/([\d.]+)/i.test(ua)) return 'Firefox/' + RegExp.$1;
    if (/Version\/([\d.]+).*Safari/i.test(ua)) return 'Safari/' + RegExp.$1;
    return 'Unknown';
  }

  function getUTMParams() {
    try {
      var sp = new URLSearchParams(window.location.search || '');
      return {
        utm_source: sp.get('utm_source') || null,
        utm_medium: sp.get('utm_medium') || null,
        utm_campaign: sp.get('utm_campaign') || null
      };
    } catch (_) {
      return { utm_source: null, utm_medium: null, utm_campaign: null };
    }
  }

  async function getBatteryInfo() {
    try {
      if (navigator.getBattery) {
        var b = await navigator.getBattery();
        return {
          percentage: Math.round((b.level || 0) * 100),
          charging: Boolean(b.charging)
        };
      }
    } catch (_) {}
    return null;
  }

  async function fetchJsonWithTimeout(url, opts, ms) {
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, ms || 4500) : null;
    try {
      var options = Object.assign({}, opts || {});
      if (ctrl) options.signal = ctrl.signal;
      var res = await fetch(url, options);
      if (!res.ok) return null;
      return await res.json();
    } catch (_) {
      return null;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function sendToBackend(table, payload, endpointPath) {
    var cfg = window.SUPABASE_CONFIG || {};
    var baseUrl = (cfg.url || '').replace(/\/$/, '');
    var anonKey = cfg.publishableKey || cfg.anonKey || cfg.key || '';
    if (!baseUrl || !anonKey) return;

    // 1. Prefer server-side Edge Function if deployed (captures real server-side IP)
    if (endpointPath) {
      var fnRes = await fetchJsonWithTimeout(baseUrl + '/functions/v1/' + endpointPath, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': anonKey
        },
        body: JSON.stringify(payload)
      }, 4500);
      if (fnRes) return;
    }

    // 2. Graceful direct REST insert fallback (RLS allows anonymous INSERT only)
    try {
      await fetchJsonWithTimeout(baseUrl + '/rest/v1/' + table, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': anonKey,
          'Authorization': 'Bearer ' + anonKey,
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify(payload)
      }, 4500);
    } catch (_) {}
  }

  async function sendBundle1() {
    var consent = getConsentStatus();
    if (consent === 'denied') return;

    var today = new Date().toISOString().slice(0, 10);
    if (safeGet(sessionStorage, KEY_SESSION_SENT) === '1') return;
    if (safeGet(localStorage, KEY_LAST_DAY) === today) return;

    var prevCount = parseInt(safeGet(localStorage, KEY_SESSION_COUNT) || '0', 10) || 0;
    var sessionCount = prevCount + 1;
    var isReturning = prevCount > 0;
    var deviceId = getDeviceSessionId();
    var ts = new Date().toISOString();
    var os = parseOS();
    var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection || null;
    var battery = await getBatteryInfo();
    var utm = getUTMParams();

    // Coarse IP/geo fallback if Edge Function is not yet deployed
    var geo = await fetchJsonWithTimeout('https://ipwho.is/', { method: 'GET' }, 3500);

    var bundle1 = {
      event: 'session_start',
      timestamp: ts,
      app_version: APP_VERSION,
      platform: getPlatform(),
      device_session_id: deviceId,
      device: {
        os_name: os.name,
        os_version: os.version,
        browser_engine: parseBrowser(),
        screen_resolution: window.screen ? (window.screen.width + 'x' + window.screen.height) : null,
        viewport_size: window.innerWidth + 'x' + window.innerHeight,
        orientation: window.innerHeight >= window.innerWidth ? 'portrait' : 'landscape',
        pixel_ratio: window.devicePixelRatio || 1,
        cpu_cores: navigator.hardwareConcurrency || null,
        memory_gb: navigator.deviceMemory || null
      },
      battery: battery,
      network: {
        ip: (geo && geo.ip) ? String(geo.ip).replace(/\.\d+$/, '.0') : null, // anonymize last octet client-side
        city: geo && geo.city || null,
        region: geo && geo.region || null,
        country: geo && geo.country || null,
        isp: geo && geo.connection && geo.connection.isp || null,
        effective_type: conn && conn.effectiveType || null,
        downlink_mbps: conn && typeof conn.downlink === 'number' ? conn.downlink : null,
        timezone: (Intl && Intl.DateTimeFormat().resolvedOptions().timeZone) || null,
        locale: navigator.language || null
      },
      acquisition_and_engagement: {
        preferred_language: navigator.language || null,
        theme_preference: document.body.dataset.homeTheme || 'light',
        referrer_url: document.referrer || null,
        utm_source: utm.utm_source,
        utm_medium: utm.utm_medium,
        utm_campaign: utm.utm_campaign,
        is_returning_user: isReturning,
        session_count: sessionCount,
        entry_route: window.location.hash || '#home'
      },
      privacy_flag: {
        consent_status: consent,
        device_session_id: deviceId
      }
    };

    safeSet(sessionStorage, KEY_SESSION_SENT, '1');
    safeSet(localStorage, KEY_LAST_DAY, today);
    safeSet(localStorage, KEY_SESSION_COUNT, String(sessionCount));

    await sendToBackend('analytics_sessions', bundle1, 'analytics-ingest');
  }

  function requestAndSendBundle2() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      async function (pos) {
        try {
          var c = pos.coords;
          var deviceId = getDeviceSessionId();
          var ts = new Date().toISOString();
          var rev = await fetchJsonWithTimeout(
            'https://nominatim.openstreetmap.org/reverse?format=json&lat=' +
              encodeURIComponent(c.latitude) +
              '&lon=' +
              encodeURIComponent(c.longitude),
            { method: 'GET' },
            4000
          );
          var addr = (rev && rev.address) || {};
          var label = [addr.suburb || addr.neighbourhood || addr.road, addr.city || addr.town || addr.village, addr.country]
            .filter(Boolean)
            .join(', ') || (rev && rev.display_name) || null;

          var bundle2 = {
            event: 'location_update',
            timestamp: ts,
            app_version: APP_VERSION,
            device_session_id: deviceId,
            latitude: c.latitude,
            longitude: c.longitude,
            accuracy_meters: c.accuracy || null,
            source: (c.accuracy && c.accuracy <= 65) ? 'gps' : 'wifi_network',
            area_label: label
          };

          await sendToBackend('analytics_locations', bundle2, 'analytics-ingest');
        } catch (_) {}
      },
      function () {
        // Declined or unavailable — fail silently, rely on coarse Bundle 1 geo
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
    );
  }

  function showConsentBannerIfNeeded() {
    if (safeGet(localStorage, KEY_BANNER_DISMISSED) === '1') return;
    if (document.getElementById('pas-privacy-banner')) return;

    var bar = document.createElement('div');
    bar.id = 'pas-privacy-banner';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', 'Privacy & Analytics Preferences');
    bar.style.cssText = [
      'position:fixed',
      'left:12px',
      'right:12px',
      'bottom:72px',
      'max-width:440px',
      'margin:0 auto',
      'z-index:9500',
      'padding:12px 14px',
      'border-radius:14px',
      'background:rgba(20,20,20,0.94)',
      'color:#F4F2ED',
      'border:1px solid rgba(244,242,237,0.2)',
      'box-shadow:0 14px 30px rgba(0,0,0,0.35)',
      'font-family:Manrope,-apple-system,sans-serif',
      'font-size:12px',
      'line-height:1.45',
      'display:flex',
      'flex-direction:column',
      'gap:8px'
    ].join(';');

    bar.innerHTML = [
      '<div style="opacity:0.92;">We use anonymous device &amp; optional location diagnostics to improve Personal Archive Studio.</div>',
      '<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;">',
      '  <button type="button" data-pas-c="denied" style="appearance:none;border:1px solid rgba(244,242,237,0.25);background:transparent;color:#F4F2ED;border-radius:999px;padding:6px 12px;font-size:11px;cursor:pointer;">Decline</button>',
      '  <button type="button" data-pas-c="ip_only" style="appearance:none;border:1px solid rgba(244,242,237,0.35);background:rgba(255,255,255,0.08);color:#F4F2ED;border-radius:999px;padding:6px 12px;font-size:11px;cursor:pointer;">Basic Only</button>',
      '  <button type="button" data-pas-c="granted" style="appearance:none;border:1px solid #F4F2ED;background:#F4F2ED;color:#141414;border-radius:999px;padding:6px 12px;font-size:11px;font-weight:600;cursor:pointer;">Allow Location</button>',
      '</div>'
    ].join('');

    bar.querySelectorAll('[data-pas-c]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var choice = btn.getAttribute('data-pas-c') || 'ip_only';
        safeSet(localStorage, KEY_CONSENT, choice);
        safeSet(localStorage, KEY_BANNER_DISMISSED, '1');
        bar.remove();
        if (choice === 'granted') {
          sendBundle1();
          requestAndSendBundle2();
        } else if (choice === 'ip_only') {
          sendBundle1();
        }
      });
    });

    document.body.appendChild(bar);
  }

  function start() {
    // Non-blocking: wait 1.5s so UI & auto-login settle first
    setTimeout(function () {
      try {
        sendBundle1();
        if (getConsentStatus() === 'granted') {
          requestAndSendBundle2();
        } else {
          showConsentBannerIfNeeded();
        }
      } catch (_) {}
    }, 1500);
  }

  window.ArchiveAnalytics = {
    version: APP_VERSION,
    getConsent: getConsentStatus,
    setConsent: function (status) {
      safeSet(localStorage, KEY_CONSENT, status);
      safeSet(localStorage, KEY_BANNER_DISMISSED, '1');
      if (status === 'granted') requestAndSendBundle2();
    },
    requestLocation: requestAndSendBundle2,
    trigger: sendBundle1
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
