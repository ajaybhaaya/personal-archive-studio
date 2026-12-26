/* ==========================================================================
   Personal Archive Studio — Opening Sunrise & God-Rays Animation
   Plays briefly on app open:
     1) Layered ink mountains rise individually (back -> front)
     2) Half-sun rises behind the mountains (50% visible above horizon)
     3) Clockwise god rays sweep from left -> top -> right, fading behind
   Click/tap anywhere to skip immediately. Honors prefers-reduced-motion.
   ========================================================================== */
(function () {
  'use strict';

  var PLAY_KEY = 'pas_intro_seen_session';
  var DURATION_MS = 3100;

  // Respect reduced motion preference
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  // Play once per app launch / tab session (avoids annoying repeats on internal reloads)
  try {
    if (sessionStorage.getItem(PLAY_KEY) === '1') return;
    sessionStorage.setItem(PLAY_KEY, '1');
  } catch (_) {}

  var SVG_NS = 'http://www.w3.org/2000/svg';

  // Center of the half-sun sits right on the back horizon line (y = 268)
  // Upper visible semicircle: 180 deg (left) -> 270 deg (top) -> 360 deg (right)
  var SUN_X = 320;
  var SUN_Y = 268;
  var SUN_R = 76;
  var NUM_RAYS = 13;

  function buildRayPaths() {
    var rays = [];
    for (var i = 0; i < NUM_RAYS; i++) {
      // Sweep clockwise from 184 deg (left horizon) to 356 deg (right horizon)
      var frac = i / (NUM_RAYS - 1);
      var deg = 184 + frac * 172;
      var rad = (deg * Math.PI) / 180;
      var spread = 0.055; // half angular width of each subtle beam
      var innerR = SUN_R + 6;
      var outerR = i % 2 === 0 ? 310 : 255;

      var x1 = SUN_X + Math.cos(rad - spread * 0.45) * innerR;
      var y1 = SUN_Y + Math.sin(rad - spread * 0.45) * innerR;
      var x2 = SUN_X + Math.cos(rad + spread * 0.45) * innerR;
      var y2 = SUN_Y + Math.sin(rad + spread * 0.45) * innerR;
      var x3 = SUN_X + Math.cos(rad + spread * 1.15) * outerR;
      var y3 = SUN_Y + Math.sin(rad + spread * 1.15) * outerR;
      var x4 = SUN_X + Math.cos(rad - spread * 1.15) * outerR;
      var y4 = SUN_Y + Math.sin(rad - spread * 1.15) * outerR;

      // Stagger clockwise delay: left rays ignite first, preceding rays deplete as wave sweeps right
      var delay = (0.95 + frac * 1.15).toFixed(2) + 's';
      var peak = (i % 2 === 0 ? 0.36 : 0.24).toFixed(2);
      var d =
        'M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
        ' L ' + x2.toFixed(1) + ' ' + y2.toFixed(1) +
        ' L ' + x3.toFixed(1) + ' ' + y3.toFixed(1) +
        ' L ' + x4.toFixed(1) + ' ' + y4.toFixed(1) + ' Z';

      rays.push(
        '<path class="pas-god-ray" d="' + d + '" fill="url(#pasRayGrad)" ' +
        'style="--ray-delay:' + delay + ';--ray-peak:' + peak + ';" />'
      );
    }
    return rays.join('');
  }

  function mount() {
    if (document.getElementById('pas-intro-splash')) return;

    var overlay = document.createElement('div');
    overlay.id = 'pas-intro-splash';
    overlay.setAttribute('aria-label', 'Personal Archive Studio');
    overlay.setAttribute('role', 'presentation');

    overlay.innerHTML = [
      '<div class="pas-intro-stage">',
      '  <svg class="pas-intro-svg" viewBox="0 0 640 400" xmlns="' + SVG_NS + '" preserveAspectRatio="xMidYMid slice">',
      '    <defs>',
      '      <radialGradient id="pasSunHalo" cx="50%" cy="50%" r="50%">',
      '        <stop offset="0%" stop-color="#b5402a" stop-opacity="0.22" />',
      '        <stop offset="55%" stop-color="#d46a4e" stop-opacity="0.09" />',
      '        <stop offset="100%" stop-color="#F4F2ED" stop-opacity="0" />',
      '      </radialGradient>',
      '      <linearGradient id="pasSunGrad" x1="0%" y1="0%" x2="0%" y2="100%">',
      '        <stop offset="0%" stop-color="#c84b31" />',
      '        <stop offset="100%" stop-color="#9e3320" />',
      '      </linearGradient>',
      '      <radialGradient id="pasRayGrad" cx="' + SUN_X + '" cy="' + SUN_Y + '" r="300" gradientUnits="userSpaceOnUse">',
      '        <stop offset="22%" stop-color="#e89a70" stop-opacity="0.95" />',
      '        <stop offset="65%" stop-color="#d87a56" stop-opacity="0.35" />',
      '        <stop offset="100%" stop-color="#F4F2ED" stop-opacity="0" />',
      '      </radialGradient>',
      '      <clipPath id="pasUpperSky">',
      '        <rect x="0" y="0" width="640" height="' + SUN_Y + '" />',
      '      </clipPath>',
      '    </defs>',
      '',
      '    <!-- Warm paper sky -->',
      '    <rect x="0" y="0" width="640" height="400" fill="#F4F2ED" />',
      '',
      '    <!-- Clockwise sweeping god rays (clipped above horizon) -->',
      '    <g clip-path="url(#pasUpperSky)">',
      '      <circle class="pas-sun-halo" cx="' + SUN_X + '" cy="' + SUN_Y + '" r="190" fill="url(#pasSunHalo)" style="transform-origin:' + SUN_X + 'px ' + SUN_Y + 'px;" />',
             buildRayPaths(),
      '    </g>',
      '',
      '    <!-- Half-risen vermilion sun (50% above horizon, 50% behind mountains) -->',
      '    <g class="pas-sun-group">',
      '      <circle cx="' + SUN_X + '" cy="' + SUN_Y + '" r="' + SUN_R + '" fill="url(#pasSunGrad)" />',
      '    </g>',
      '',
      '    <!-- Distant ink ridge 1 (backmost) -->',
      '    <path class="pas-ridge pas-ridge-1" fill="rgba(20,20,20,0.22)"',
      '      d="M-10,410 L-10,276 C60,250 110,242 175,260 C235,277 278,256 320,264 C378,274 432,240 495,256 C552,271 605,248 650,264 L650,410 Z" />',
      '',
      '    <!-- Ink ridge 2 -->',
      '    <path class="pas-ridge pas-ridge-2" fill="rgba(20,20,20,0.40)"',
      '      d="M-10,410 L-10,302 C55,272 118,266 188,288 C250,308 286,272 342,278 C406,284 468,264 528,282 C580,297 618,276 650,292 L650,410 Z" />',
      '',
      '    <!-- Ink ridge 3 -->',
      '    <path class="pas-ridge pas-ridge-3" fill="rgba(20,20,20,0.64)"',
      '      d="M-10,410 L-10,326 C42,300 96,294 162,314 C236,336 298,298 370,312 C442,326 508,294 575,310 C612,319 634,308 650,316 L650,410 Z" />',
      '',
      '    <!-- Foreground ink ridge 4 -->',
      '    <path class="pas-ridge pas-ridge-4" fill="#141414"',
      '      d="M-10,410 L-10,350 C68,328 134,332 212,348 C288,364 368,326 452,340 C526,352 590,330 650,344 L650,410 Z" />',
      '  </svg>',
      '</div>',
      '<div class="pas-intro-caption">Personal Archive Studio</div>',
      '<div class="pas-intro-skip">Tap to enter</div>'
    ].join('\n');

    document.body.appendChild(overlay);

    var dismissed = false;
    function dismiss() {
      if (dismissed) return;
      dismissed = true;
      overlay.classList.add('is-leaving');
      setTimeout(function () {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      }, 620);
    }

    overlay.addEventListener('click', dismiss);

    // Start choreography on next animation frame
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        overlay.classList.add('is-playing');
      });
    });

    setTimeout(dismiss, DURATION_MS);
  }

  if (document.body) {
    mount();
  } else {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  }
})();
