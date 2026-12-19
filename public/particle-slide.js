/* ==========================================================================
   Audio-Reactive Liquid Particle Slide (Mobile Slide 3 Only)
   - Samples sculpture pixels (keying out flat dark #141414 background)
   - Driven STRICTLY by audio intensity: live Web Audio AnalyserNode RMS,
     with seamless fallback to the exact 600-point (100ms) RMS envelope of
     room-tone.m4a synced to audio.currentTime so it works on 100% of phones
   - Curl-like liquid swirl + radial outward blast + velocity streaks
   - Damped spring return (~6-8s settle) when audio pauses or ends
   ========================================================================== */
(function () {
  'use strict';

  var ROOM_TONE_ENVELOPE = [0.032,0.063,0.089,0.14,0.145,0.154,0.259,0.31,0.276,0.278,0.311,0.392,0.414,0.387,0.422,0.402,0.417,0.402,0.735,0.56,0.432,0.435,0.431,0.395,0.391,0.701,0.6,0.37,0.379,0.413,0.383,0.339,0.453,0.434,0.432,0.434,0.582,0.819,0.553,0.493,0.557,0.55,0.552,0.744,0.627,0.547,0.525,0.464,0.457,0.42,0.352,0.403,0.389,0.331,0.33,0.658,0.553,0.423,0.43,0.408,0.464,0.456,0.719,0.606,0.467,0.467,0.507,0.591,0.532,0.715,0.642,0.713,0.606,0.753,1.0,0.654,0.723,0.574,0.61,0.533,0.804,0.672,0.566,0.534,0.442,0.443,0.395,0.466,0.459,0.438,0.537,0.464,0.759,0.552,0.42,0.46,0.433,0.432,0.457,0.707,0.589,0.469,0.435,0.377,0.415,0.447,0.548,0.458,0.414,0.372,0.674,0.899,0.598,0.604,0.541,0.488,0.426,0.665,0.616,0.422,0.462,0.414,0.446,0.446,0.463,0.47,0.471,0.547,0.518,0.772,0.576,0.486,0.425,0.452,0.475,0.535,0.667,0.577,0.402,0.446,0.471,0.426,0.509,0.603,0.461,0.484,0.416,0.788,0.868,0.534,0.592,0.569,0.499,0.466,0.709,0.562,0.478,0.55,0.516,0.604,0.56,0.55,0.51,0.481,0.513,0.559,0.828,0.549,0.486,0.457,0.439,0.425,0.529,0.808,0.572,0.482,0.47,0.453,0.436,0.495,0.515,0.476,0.456,0.463,0.812,0.733,0.424,0.434,0.463,0.467,0.452,0.635,0.592,0.395,0.392,0.348,0.324,0.3,0.368,0.335,0.344,0.328,0.462,0.654,0.482,0.315,0.35,0.33,0.361,0.511,0.674,0.507,0.42,0.37,0.381,0.389,0.502,0.637,0.522,0.491,0.454,0.885,0.801,0.694,0.534,0.467,0.438,0.441,0.593,0.441,0.457,0.344,0.422,0.248,0.262,0.562,0.387,0.376,0.279,0.304,0.266,0.422,0.25,0.242,0.246,0.289,0.262,0.245,0.247,0.257,0.345,0.246,0.245,0.24,0.303,0.277,0.258,0.258,0.837,0.647,0.275,0.307,0.272,0.235,0.257,0.677,0.317,0.356,0.388,0.314,0.31,0.377,0.596,0.482,0.429,0.396,0.387,0.454,0.454,0.38,0.384,0.368,0.376,0.35,0.331,0.346,0.331,0.351,0.278,0.3,0.269,0.274,0.26,0.251,0.467,0.958,0.718,0.531,0.494,0.499,0.44,0.352,0.72,0.504,0.332,0.294,0.305,0.279,0.49,0.684,0.456,0.405,0.344,0.395,0.307,0.324,0.323,0.244,0.403,0.238,0.269,0.265,0.293,0.331,0.308,0.395,0.329,0.488,0.32,0.292,0.281,0.287,0.817,0.578,0.361,0.365,0.362,0.283,0.311,0.71,0.392,0.332,0.282,0.227,0.208,0.484,0.523,0.396,0.42,0.265,0.269,0.23,0.248,0.23,0.264,0.334,0.271,0.328,0.244,0.224,0.242,0.224,0.226,0.26,0.338,0.286,0.383,0.376,0.678,0.771,0.639,0.603,0.507,0.459,0.389,0.546,0.754,0.541,0.453,0.366,0.317,0.326,0.324,0.285,0.274,0.295,0.289,0.607,0.611,0.352,0.325,0.302,0.341,0.334,0.673,0.554,0.406,0.339,0.348,0.329,0.286,0.276,0.299,0.294,0.277,0.45,0.695,0.532,0.383,0.398,0.407,0.36,0.528,0.647,0.492,0.433,0.384,0.355,0.356,0.399,0.399,0.371,0.4,0.399,0.749,0.663,0.463,0.411,0.402,0.411,0.34,0.68,0.533,0.428,0.368,0.387,0.33,0.319,0.562,0.47,0.436,0.464,0.703,0.784,0.571,0.519,0.469,0.529,0.459,0.578,0.673,0.523,0.543,0.429,0.412,0.303,0.399,0.422,0.384,0.386,0.344,0.678,0.64,0.377,0.379,0.413,0.463,0.339,0.718,0.666,0.485,0.382,0.373,0.41,0.371,0.416,0.409,0.39,0.42,0.529,0.611,0.491,0.369,0.42,0.398,0.376,0.611,0.587,0.424,0.334,0.345,0.319,0.282,0.28,0.301,0.312,0.305,0.304,0.722,0.653,0.334,0.411,0.349,0.371,0.336,0.289,0.285,0.449,0.369,0.268,0.331,0.286,0.34,0.264,0.282,0.302,0.693,0.965,0.625,0.576,0.468,0.474,0.464,0.651,0.759,0.478,0.379,0.347,0.402,0.425,0.411,0.456,0.409,0.383,0.404,0.739,0.596,0.369,0.383,0.414,0.44,0.427,0.687,0.624,0.391,0.387,0.471,0.444,0.401,0.42,0.435,0.392,0.374,0.652,0.721,0.492,0.44,0.476,0.487,0.451,0.696,0.57,0.435,0.371,0.382,0.461,0.35,0.382,0.455,0.394,0.364,0.394,0.74,0.607,0.404,0.331,0.401,0.311,0.348,0.572,0.433,0.271,0.263,0.274,0.25,0.266,0.294,0.217,0.227,0.169,0.278,0.256,0.149,0.142,0.124,0.102,0.063,0.061,0.035,0.011];

  function clamp(v, a, b) {
    return v < a ? a : (v > b ? b : v);
  }

  function flowField(x, y, t) {
    var s = 0.009;
    var a = Math.sin(x * s + t * 1.1) * Math.cos(y * s * 1.15 - t * 0.85);
    var b = Math.cos(x * s * 1.1 - t * 0.9) * Math.sin(y * s + t * 1.05);
    return [a, b];
  }

  function mountAudioParticleSlide(slideEl, imageSrc) {
    if (!slideEl || slideEl.dataset.particleMounted === '1') return;
    slideEl.dataset.particleMounted = '1';
    slideEl.style.overflow = 'hidden';

    var existingImg = slideEl.querySelector('.mob-slide-bg');
    if (existingImg) {
      existingImg.src = imageSrc;
      existingImg.style.transition = 'opacity 0.55s ease';
    }

    var canvas = document.createElement('canvas');
    canvas.className = 'mob-particle-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText =
      'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:1;';

    var scrim = slideEl.querySelector('.mob-slide-scrim');
    if (scrim) {
      scrim.style.zIndex = '1';
      scrim.style.background = 'linear-gradient(to top, rgba(20,20,20,0.82) 0%, rgba(20,20,20,0.12) 48%, rgba(20,20,20,0.1) 100%)';
      slideEl.insertBefore(canvas, scrim);
    } else {
      slideEl.appendChild(canvas);
    }

    var ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    var img = new Image();
    img.decoding = 'async';

    var particles = [];
    var count = 0;
    var W = 1, H = 1, dpr = 1;
    var imgReady = false;
    var drawRect = { x: 0, y: 0, w: 1, h: 1 };
    var raf = 0;
    var running = false;
    var lastTime = 0;
    var simTime = 0;
    var smoothedIntensity = 0;
    var timeData = null;
    var isPlaying = false;
    var settleEnergy = 0;
    var imageFade = 1;

    function computeDrawRect() {
      if (!img.naturalWidth || !img.naturalHeight) return;
      var scale = Math.max(W / img.naturalWidth, H / img.naturalHeight);
      var dw = img.naturalWidth * scale;
      var dh = img.naturalHeight * scale;
      drawRect.x = (W - dw) * 0.5;
      drawRect.y = (H - dh) * 0.5;
      drawRect.w = dw;
      drawRect.h = dh;
    }

    function buildParticles() {
      particles = [];
      if (!img.naturalWidth || !img.naturalHeight) return;

      var gw = 132;
      var gh = Math.max(80, Math.round(gw * (img.naturalHeight / img.naturalWidth)));
      var off = document.createElement('canvas');
      off.width = gw;
      off.height = gh;
      var octx = off.getContext('2d', { willReadFrequently: true });
      if (!octx) return;
      octx.drawImage(img, 0, 0, gw, gh);
      var data;
      try {
        data = octx.getImageData(0, 0, gw, gh).data;
      } catch (_) {
        return;
      }

      var br = 0, bg = 0, bb = 0, bn = 0;
      var corners = [[0, 0], [gw - 1, 0], [0, gh - 1], [gw - 1, gh - 1]];
      for (var c = 0; c < corners.length; c++) {
        var ci = (corners[c][1] * gw + corners[c][0]) * 4;
        br += data[ci]; bg += data[ci + 1]; bb += data[ci + 2]; bn++;
      }
      br /= bn; bg /= bn; bb /= bn;

      for (var y = 0; y < gh; y++) {
        for (var x = 0; x < gw; x++) {
          var i = (y * gw + x) * 4;
          var r = data[i], g = data[i + 1], b = data[i + 2];
          var dev = Math.hypot(r - br, g - bg, b - bb);
          if (dev < 22) continue;
          if (dev < 42 && Math.random() > (dev - 22) / 20) continue;

          var nx = (x + 0.5 + (Math.random() - 0.5) * 0.65) / gw;
          var ny = (y + 0.5 + (Math.random() - 0.5) * 0.65) / gh;
          var lum = clamp((r * 0.2126 + g * 0.7152 + b * 0.0722) / 255, 0.25, 1);
          var seed = Math.random();
          particles.push({
            hx: 0,
            hy: 0,
            isText: false,
            nx: nx,
            ny: ny,
            ox: 0,
            oy: 0,
            vx: 0,
            vy: 0,
            seed: seed,
            light: 0.55 + seed * 1.15,
            size: (1.55 + lum * 1.75) * (0.85 + Math.random() * 0.35),
            col: 'rgb(' + Math.min(255, Math.round(r * 1.08)) + ',' + Math.min(255, Math.round(g * 1.06)) + ',' + Math.min(255, Math.round(b * 1.04)) + ')'
          });
        }
      }
      buildTextParticles();
      count = particles.length;
    }

    function buildTextParticles() {
      var btn = slideEl.querySelector('#mob-raw-sound-btn');
      var text = (btn && btn.textContent ? btn.textContent.trim() : 'Why we keep raw sound.');
      var bw = Math.max(24, Math.ceil(W));
      var bh = Math.max(200, Math.ceil(H));
      var tCanvas = document.createElement('canvas');
      tCanvas.width = bw;
      tCanvas.height = bh;
      var tctx = tCanvas.getContext('2d', { willReadFrequently: true });
      if (!tctx) return;

      // Render text vertically top-to-bottom with tops facing right (rotate +90deg)
      // matching .mob-raw-sound-vbtn exact position & size
      var btnX = btn ? (btn.offsetLeft + btn.offsetWidth * 0.5) : 24;
      var btnY = btn ? (btn.offsetTop) : (H * 0.5);

      tctx.save();
      tctx.translate(btnX, btnY);
      tctx.rotate(Math.PI * 0.5);
      tctx.font = '500 15.5px "Newsreader", Georgia, serif';
      tctx.fillStyle = '#EDEBE6';
      tctx.textAlign = 'center';
      tctx.textBaseline = 'middle';
      tctx.fillText(text, 0, 0);
      tctx.restore();

      var td;
      try {
        td = tctx.getImageData(0, 0, bw, bh).data;
      } catch (_) {
        return;
      }

      var step = 2;
      for (var y = 0; y < bh; y += step) {
        for (var x = 0; x < bw; x += step) {
          var idx = (y * bw + x) * 4;
          var a = td[idx + 3];
          if (a < 85) continue;
          var seed = Math.random();
          particles.push({
            hx: x,
            hy: y,
            isText: true,
            nx: 0,
            ny: 0,
            ox: 0,
            oy: 0,
            vx: 0,
            vy: 0,
            seed: seed,
            light: 0.65 + seed * 1.15,
            size: 1.55 + Math.random() * 0.65,
            col: 'rgb(237,235,230)'
          });
        }
      }
    }

    function resize() {
      W = Math.max(1, slideEl.clientWidth || window.innerWidth || 390);
      H = Math.max(1, slideEl.clientHeight || window.innerHeight || 720);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      computeDrawRect();
      if (!running && imgReady) {
        buildParticles();
        drawIdle();
      }
    }

    function sampleEnvelopeIntensity() {
      var audio = window.__roomToneAudio;
      if (!audio || audio.paused) return 0;
      var t = clamp(audio.currentTime || 0, 0, 59.9);
      var idx = Math.min(ROOM_TONE_ENVELOPE.length - 1, Math.floor(t * 10));
      return ROOM_TONE_ENVELOPE[idx] || 0;
    }

    function sampleAudioIntensity() {
      if (!isPlaying) return 0;
      var env = sampleEnvelopeIntensity();
      var analyser = window.__roomToneAnalyser;
      if (analyser) {
        if (!timeData || timeData.length !== analyser.fftSize) {
          timeData = new Uint8Array(analyser.fftSize);
        }
        try {
          analyser.getByteTimeDomainData(timeData);
          var sum = 0;
          for (var i = 0; i < timeData.length; i++) {
            var v = (timeData[i] - 128) / 128;
            sum += v * v;
          }
          var rms = Math.sqrt(sum / timeData.length);
          if (rms > 0.008) {
            return clamp(rms / 0.14, 0, 1);
          }
        } catch (_) {}
      }
      return env;
    }

    function drawIdle() {
      ctx.clearRect(0, 0, W, H);
      if (existingImg) existingImg.style.opacity = '1';
      var rawBtn = slideEl.querySelector('#mob-raw-sound-btn');
      if (rawBtn) {
        rawBtn.style.opacity = '1';
        rawBtn.style.pointerEvents = 'auto';
      }
    }

    function step(now) {
      if (!running) return;
      var rawMs = lastTime ? now - lastTime : 16.67;
      lastTime = now;
      var dt = clamp(rawMs / 16.6667, 0.25, 2.5);

      var rawInt = sampleAudioIntensity();
      var lerpK = rawInt > smoothedIntensity ? 0.34 : 0.10;
      smoothedIntensity += (rawInt - smoothedIntensity) * (1 - Math.pow(1 - lerpK, dt));
      if (!isPlaying && smoothedIntensity < 0.002) smoothedIntensity = 0;

      simTime += dt * (0.018 + smoothedIntensity * 0.065);

      var targetFade = (isPlaying || settleEnergy > 0.35) ? 0 : 1;
      imageFade += (targetFade - imageFade) * (1 - Math.pow(1 - (targetFade < imageFade ? 0.22 : 0.032), dt));
      if (existingImg) existingImg.style.opacity = String(clamp(imageFade, 0, 1));
      var rawBtn = slideEl.querySelector('#mob-raw-sound-btn');
      if (rawBtn) {
        rawBtn.style.opacity = String(clamp(imageFade, 0, 1));
        rawBtn.style.pointerEvents = imageFade > 0.65 && !isPlaying ? 'auto' : 'none';
      }

      var cx = W * 0.5;
      var cy = H * 0.44;
      // Calibrated dynamic intensity physics:
      // - When audio is QUIET: strong elastic spring pulls particles tightly back home
      // - When audio SPIKES: sharp outward radial blast + swirl
      var drive = Math.pow(smoothedIntensity, 1.75);
      var quietFactor = clamp(1 - smoothedIntensity * 1.45, 0, 1);
      var returnK = isPlaying
        ? (0.0022 + quietFactor * 0.020)
        : 0.0052;
      var damping = isPlaying
        ? (0.946 - quietFactor * 0.020)
        : 0.955;

      var energySum = 0;
      var padLeft = 8;
      var padRight = 8;
      var padTop = 8;
      var padBottom = 8;
      ctx.clearRect(0, 0, W, H);

      for (var i = 0; i < count; i++) {
        var pt = particles[i];
        var hx = pt.isText ? pt.hx : (drawRect.x + pt.nx * drawRect.w);
        var hy = pt.isText ? pt.hy : (drawRect.y + pt.ny * drawRect.h);
        var px = hx + pt.ox;
        var py = hy + pt.oy;

        var ax = -pt.ox * returnK * (0.7 + pt.seed * 0.6);
        var ay = -pt.oy * returnK * (0.7 + pt.seed * 0.6);

        if (smoothedIntensity > 0.02) {
          var dx = px - cx;
          var dy = py - cy;
          var dist = Math.sqrt(dx * dx + dy * dy) + 1;
          var nx = dx / dist;
          var ny = dy / dist;

          // Strong dynamic radial blast + swirl scaled strictly by intensity^1.75
          var force = drive * 7.2 * pt.light;
          ax += nx * force * 0.95;
          ay += ny * force * 0.95;
          ax += -ny * force * 0.85;
          ay += nx * force * 0.85;

          var fl = flowField(px, py, simTime * 2.5);
          ax += fl[0] * drive * 4.4 * pt.light;
          ay += fl[1] * drive * 4.4 * pt.light;
        }

        pt.vx = (pt.vx + ax * dt) * Math.pow(damping, dt);
        pt.vy = (pt.vy + ay * dt) * Math.pow(damping, dt);
        pt.ox += pt.vx * dt;
        pt.oy += pt.vy * dt;

        // Asymmetric trapped elastic ricochet inside slide 3 bounds:
        // Dedicated left border line keeps particles clear of the Y-axis text rail.
        var sx = hx + pt.ox;
        var sy = hy + pt.oy;
        var hitX = false;
        var hitY = false;
        if (sx < padLeft) {
          pt.ox = padLeft - hx;
          pt.vx = Math.abs(pt.vx) * 0.88 + (0.6 + drive * 3.8) * (0.5 + pt.seed);
          pt.vy += (cy - sy) * 0.008;
          sx = padLeft;
          hitX = true;
        } else if (sx > W - padRight) {
          pt.ox = (W - padRight) - hx;
          pt.vx = -(Math.abs(pt.vx) * 0.88 + (0.6 + drive * 3.8) * (0.5 + pt.seed));
          pt.vy += (cy - sy) * 0.008;
          sx = W - padRight;
          hitX = true;
        }
        if (sy < padTop) {
          pt.oy = padTop - hy;
          pt.vy = Math.abs(pt.vy) * 0.88 + (0.6 + drive * 3.8) * (0.5 + pt.seed);
          pt.vx += (cx - sx) * 0.008;
          sy = padTop;
          hitY = true;
        } else if (sy > H - padBottom) {
          pt.oy = (H - padBottom) - hy;
          pt.vy = -(Math.abs(pt.vy) * 0.88 + (0.6 + drive * 3.8) * (0.5 + pt.seed));
          pt.vx += (cx - sx) * 0.008;
          sy = H - padBottom;
          hitY = true;
        }
        // Corner impact: extra diagonal kick toward the opposite corner
        if (hitX && hitY) {
          var toOppX = (cx - sx);
          var toOppY = (cy - sy);
          var tLen = Math.sqrt(toOppX * toOppX + toOppY * toOppY) || 1;
          var kick = 1.8 + drive * 4.5;
          pt.vx += (toOppX / tLen) * kick;
          pt.vy += (toOppY / tLen) * kick;
        }

        var mag2 = pt.ox * pt.ox + pt.oy * pt.oy;
        if (!isPlaying && mag2 < 0.09 && (pt.vx * pt.vx + pt.vy * pt.vy) < 0.09) {
          pt.ox = 0; pt.oy = 0; pt.vx = 0; pt.vy = 0;
        } else {
          energySum += Math.sqrt(mag2);
        }

        var speed = Math.sqrt(pt.vx * pt.vx + pt.vy * pt.vy);
        if (speed > 2.0) {
          ctx.strokeStyle = pt.col;
          ctx.lineWidth = pt.size * 0.72;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx - pt.vx * 2.0, sy - pt.vy * 2.0);
          ctx.stroke();
        } else {
          ctx.fillStyle = pt.col;
          ctx.fillRect(sx - pt.size * 0.45, sy - pt.size * 0.45, pt.size * 0.9, pt.size * 0.9);
        }
      }

      settleEnergy = count > 0 ? energySum / count : 0;

      if (!isPlaying && settleEnergy < 0.3 && imageFade > 0.985) {
        running = false;
        raf = 0;
        drawIdle();
        return;
      }

      raf = requestAnimationFrame(step);
    }

    function wake() {
      if (!imgReady) return;
      if (W <= 1 || H <= 1) resize();
      if (!count) buildParticles();
      if (running) return;
      running = true;
      lastTime = 0;
      raf = requestAnimationFrame(step);
    }

    window.addEventListener('archive:room-tone-state', function (e) {
      isPlaying = Boolean(e && e.detail && e.detail.playing);
      if (isPlaying) {
        var rawPop = slideEl.querySelector('#mob-raw-sound-pop');
        var rawBtn = slideEl.querySelector('#mob-raw-sound-btn');
        if (rawPop) rawPop.hidden = true;
        if (rawBtn) {
          rawBtn.setAttribute('aria-expanded', 'false');
          rawBtn.classList.remove('is-open');
        }
        wake();
      }
    });

    if ('ResizeObserver' in window) {
      new ResizeObserver(resize).observe(slideEl);
    } else {
      window.addEventListener('resize', resize);
    }

    img.onload = function () {
      imgReady = true;
      resize();
      buildParticles();
      drawIdle();
      if (isPlaying) wake();
    };
    img.src = imageSrc;
  }

  window.mountAudioParticleSlide = mountAudioParticleSlide;
})();
