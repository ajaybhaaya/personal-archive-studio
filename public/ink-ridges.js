(function () {
  'use strict';

  var MAX_LAYERS = 7;
  function clamp01(t) { return Math.min(1, Math.max(0, t)); }

  function layerAt(i, n, horizon) {
    var depth = n <= 1 ? 1 : i / (n - 1);
    var h = Math.min(0.82, Math.max(0.3, horizon));
    return {
      base: n <= 1 ? h : h - (h - 0.2) * depth,
      amp: 0.07 + 0.06 * depth,
      freq: 1.3 + 1.9 * depth,
      ink: 0.22 + 0.5 * depth,
      depth: depth
    };
  }

  function paintAt(p, i, n) {
    if (n <= 1) return clamp01(p);
    var stagger = Math.min(0.18, 0.6 / (n - 1));
    var span = 1 - stagger * (n - 1);
    return clamp01((p - i * stagger) / span);
  }

  function inkScaleFor(paper) {
    var lum = 0.2126 * paper[0] + 0.7152 * paper[1] + 0.0722 * paper[2];
    return lum < 0.35 ? 0.62 + (lum / 0.35) * 0.38 : 1;
  }

  function sunBloom(p) {
    var t = clamp01((p - 0.55) / 0.4);
    return 1 - Math.pow(1 - t, 3);
  }

  function moonFor(moon, paper) {
    if (moon !== 'auto') return Boolean(moon);
    return 0.2126 * paper[0] + 0.7152 * paper[1] + 0.0722 * paper[2] < 0.35;
  }

  function hashU(x, y) {
    var n = (Math.imul(x, 1664525) ^ (Math.imul(y, 22695477) + 12345)) >>> 0;
    n = (n ^ (n >>> 15)) >>> 0;
    n = Math.imul(n, 2246822519) >>> 0;
    n = (n ^ (n >>> 13)) >>> 0;
    n = Math.imul(n, 3266489917) >>> 0;
    n = (n ^ (n >>> 16)) >>> 0;
    return n;
  }

  function hash2(x, y) {
    return hashU(Math.floor(x) + 32768, Math.floor(y) + 32768) / 4294967295;
  }

  function mix(a, b, t) { return a + (b - a) * t; }

  function vnoise(x, y) {
    var ix = Math.floor(x), iy = Math.floor(y);
    var fx = x - ix, fy = y - iy;
    var ux = fx * fx * (3 - 2 * fx);
    var uy = fy * fy * (3 - 2 * fy);
    return mix(
      mix(hash2(ix, iy), hash2(ix + 1, iy), ux),
      mix(hash2(ix, iy + 1), hash2(ix + 1, iy + 1), ux),
      uy
    );
  }

  function fbm(x, y) {
    var v = 0, a = 0.5;
    for (var i = 0; i < 5; i++) {
      v += a * vnoise(x, y);
      var nx = (0.8 * x - 0.6 * y) * 2.03 + 11.7;
      var ny = (0.6 * x + 0.8 * y) * 2.03 + 11.7;
      x = nx; y = ny; a *= 0.5;
    }
    return v;
  }

  function ridgeLineAt(i, uvx, o) {
    var L = layerAt(i, o.n, o.horizon);
    var k = 0.25 + L.depth;
    var x = (uvx + o.shift[0] * k) * o.aspect;
    var n = fbm(x * L.freq + o.seed * 1.37 + i * 7.31, i * 3.7 + o.seed * 0.71);
    var ridged = 1 - Math.abs(2 * vnoise(x * L.freq * 2.3 + i * 5.1 + o.seed, i + o.seed * 0.3) - 1);
    var h = L.base + L.amp * ((n - 0.5) * 2 + (ridged - 0.5) * 0.35);
    return h - o.shift[1] * k - (o.drop || 0) * (1 - L.depth);
  }

  function scrollDrop(scrolled, height, strength) {
    return clamp01(scrolled / Math.max(1, height)) * Math.max(0, strength);
  }

  function birdsAt(f, t, o) {
    var u = clamp01(t / f.duration);
    var lead = f.dir > 0 ? -0.12 + 1.3 * u : 1.12 - 1.3 * u;
    var alpha = clamp01(Math.min(u / 0.08, (1 - u) / 0.08, 1));
    var L = layerAt(f.layer, o.n, o.horizon);
    var cruise = L.base + L.amp;
    var birds = [];
    for (var k = 0; k < f.count; k++) {
      var rank = Math.ceil(k / 2);
      var side = k === 0 ? 0 : (k % 2 ? 1 : -1);
      var r = hash2(k * 3.1 + f.seed * 7.7, f.seed * 1.3 + k);
      var x = lead - f.dir * rank * (0.028 + 0.008 * r);
      var ridge = ridgeLineAt(f.layer, x, o);
      var bob = 0.005 * Math.sin(t * 1.6 + k * 1.9);
      var y = Math.max(ridge + 0.07, 0.5 * (cruise + ridge) + 0.08) + side * rank * 0.018 + bob;
      var glide = 0.5 + 0.5 * Math.sin(t * 0.8 + k * 2.3);
      var flap = (0.15 + 0.4 * glide) * Math.sin(t * (8 + 2 * r) + k * 1.3);
      birds.push({ x: x, y: y, size: 0.011 + 0.004 * r, flap: flap });
    }
    return { alpha: alpha, birds: birds };
  }

  function damp(current, target, lambda, dt) {
    return target + (current - target) * Math.exp(-lambda * dt);
  }

  function cubicBezier(x1, y1, x2, y2) {
    var bx = function (t) { return 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t; };
    var by = function (t) { return 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t; };
    return function (x) {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      var lo = 0, hi = 1, t = x;
      for (var i = 0; i < 40; i++) {
        t = (lo + hi) / 2;
        if (bx(t) < x) lo = t; else hi = t;
      }
      return by(t);
    };
  }
  var inkCurve = cubicBezier(0.7, 0, 0.2, 1);

  function colorToRgb(css) {
    var s = String(css || '').trim();
    var m = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (m) {
      var hex = m[1].length === 3 ? m[1].split('').map(function (c) { return c + c; }).join('') : m[1];
      return [0, 2, 4].map(function (i) { return parseInt(hex.slice(i, i + 2), 16) / 255; });
    }
    m = s.match(/^rgba?\(\s*([\d.]+)\s*,?\s*([\d.]+)\s*,?\s*([\d.]+)/i);
    if (m) return [+m[1] / 255, +m[2] / 255, +m[3] / 255];
    return [0.1, 0.1, 0.1];
  }

  var VERT = '#version 300 es\nin vec2 aPos;\nout vec2 vUv;\nvoid main() {\n  vUv = aPos * 0.5 + 0.5;\n  gl_Position = vec4(aPos, 0.0, 1.0);\n}';
  var FRAG = '#version 300 es\nprecision highp float;\nin vec2 vUv;\nout vec4 fragColor;\nuniform vec2 uResolution;\nuniform float uTime;\nuniform float uSeed;\nuniform float uMist;\nuniform float uDrift;\nuniform float uGrain;\nuniform int uLayers;\nuniform vec4 uLayer[7];\nuniform float uPaint[7];\nuniform float uPaintAll;\nuniform vec2 uShift;\nuniform vec3 uPaper;\nuniform vec3 uInk;\nuniform vec3 uSunColor;\nuniform vec4 uSun;\nuniform float uInkScale;\nuniform float uClouds;\nuniform float uGlow;\nuniform float uHorizonY;\nuniform int uBirdCount;\nuniform vec4 uBird[8];\nuniform float uBirdAlpha;\nuniform float uBirdDir;\nuniform int uBirdLayer;\nuniform float uMoon;\nuniform float uSunGrow;\nuniform float uDrop;\n\nuint hashU(uvec2 p) {\n  uint n = p.x * 1664525u ^ (p.y * 22695477u + 12345u);\n  n ^= n >> 15u; n *= 2246822519u;\n  n ^= n >> 13u; n *= 3266489917u;\n  n ^= n >> 16u;\n  return n;\n}\nfloat hash2(vec2 p) {\n  ivec2 ip = ivec2(floor(p)) + 32768;\n  return float(hashU(uvec2(ip))) / 4294967295.0;\n}\nfloat vnoise(vec2 p) {\n  vec2 i = floor(p); vec2 f = fract(p);\n  vec2 u = f * f * (3.0 - 2.0 * f);\n  return mix(mix(hash2(i), hash2(i + vec2(1.0, 0.0)), u.x), mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), u.x), u.y);\n}\nfloat fbm(vec2 p) {\n  float v = 0.0; float a = 0.5;\n  mat2 m = mat2(0.8, 0.6, -0.6, 0.8);\n  for (int i = 0; i < 7; i++) { v += a * vnoise(p); p = m * p * 2.03 + 11.7; a *= 0.5; }\n  return v;\n}\nfloat fbm3(vec2 p) {\n  float v = 0.0; float a = 0.5;\n  mat2 m = mat2(0.8, 0.6, -0.6, 0.8);\n  for (int i = 0; i < 3; i++) { v += a * vnoise(p); p = m * p * 2.03 + 11.7; a *= 0.5; }\n  return v / 0.875 * 0.96875;\n}\nfloat birdInk(vec2 uv, float aspect) {\n  float ink = 0.0;\n  for (int b = 0; b < 8; b++) {\n    if (b >= uBirdCount) break;\n    vec4 B = uBird[b];\n    vec2 q = (uv - B.xy) * vec2(aspect, 1.0) / B.z;\n    if (abs(q.x) > 1.25 || abs(q.y) > 1.25) continue;\n    q.x *= uBirdDir;\n    float ax = abs(q.x);\n    float wingY = B.w * ax - 0.28 * ax * ax + 0.06;\n    float thick = 0.11 * (1.0 - ax) + 0.03;\n    float wing = (1.0 - smoothstep(thick, thick + 0.05, abs(q.y - wingY))) * (1.0 - smoothstep(0.95, 1.05, ax));\n    float body = 1.0 - smoothstep(0.08, 0.13, length(vec2(q.x * 0.8 - 0.05, q.y * 1.4)));\n    ink = max(ink, max(wing, body));\n  }\n  return ink * uBirdAlpha;\n}\nvoid main() {\n  vec2 uv = vUv;\n  float aspect = uResolution.x / uResolution.y;\n  vec3 col = uPaper;\n  col = mix(col, uInk, 0.05 * smoothstep(0.45, 1.0, uv.y) * uInkScale);\n  vec2 sc = uSun.xy + uShift * 0.1 - vec2(0.0, uDrop * 2.2);\n  float bloom = smoothstep(0.0, 0.2, uSunGrow);\n  if (uSun.w > 0.5 && uGlow > 0.0) {\n    float ds = length((uv - sc) * vec2(aspect, 1.0));\n    float halo = exp(-pow(ds / (uSun.z * 3.2), 2.0));\n    float haze = exp(-pow((uv.y + uDrop - uHorizonY) / 0.12, 2.0));\n    col = mix(col, uSunColor, uGlow * (mix(0.22, 0.12, uMoon) * halo + mix(0.06, 0.02, uMoon) * haze) * bloom);\n  }\n  vec3 skyBack = col;\n  if (uSun.w > 0.5) {\n    vec2 dv = (uv - sc) * vec2(aspect, 1.0);\n    float d = length(dv);\n    float R = uSun.z * mix(0.15, 1.0, uSunGrow);\n    if (d < R * 1.2) {\n      vec2 dir = dv / max(d, 1e-5);\n      float wob = (fbm3(dir * 1.6 + uSeed * 0.37) - 0.5) * mix(0.07, 0.025, uMoon) + (vnoise(dir * 11.0 + uSeed) - 0.5) * mix(0.03, 0.01, uMoon);\n      float r = R * (1.0 + wob);\n      float disc = 1.0 - smoothstep(r - R * 0.03, r + R * 0.02, d);\n      vec2 lq = dv / R;\n      float gran = fbm3(lq * 7.0 + uSeed * 1.3) - 0.5;\n      float pool = smoothstep(0.6, 1.0, d / r);\n      float wash = clamp(dot(lq, vec2(-0.6, 0.8)) * 0.5 + 0.5, 0.0, 1.0);\n      float dens = 0.78 + 0.16 * pool - 0.12 * wash + 0.16 * gran;\n      vec3 pig = uSunColor * (1.0 - 0.14 * pool * pool);\n      if (uMoon > 0.5) { dens = 0.86 - 0.16 * smoothstep(0.45, 0.72, fbm3(lq * 1.9 + 3.0 + uSeed * 0.2)) + 0.06 * gran; pig = uSunColor; }\n      col = mix(col, pig, clamp(disc * dens, 0.0, 1.0) * bloom);\n    }\n    if (uClouds > 0.0 && d < uSun.z * 3.2) {\n      vec2 mq = dv / uSun.z;\n      float streak = fbm3(vec2(mq.x * 0.55 + uTime * uDrift * 0.6 + uSeed * 0.7, mq.y * 2.6 + uSeed));\n      float strip = exp(-pow((mq.y + 0.42) / 0.32, 2.0));\n      float wisp = smoothstep(0.42, 0.72, streak) * strip * smoothstep(3.2, 1.4, length(mq)) * smoothstep(0.0, 0.5, uClouds);\n      col = mix(col, uPaper, wisp * 0.8 * bloom);\n    }\n  }\n  if (uClouds > 0.0) {\n    vec2 cq = vec2(uv.x * aspect * 0.8 + uTime * uDrift * 0.15 + uSeed * 0.53, (uv.y + uDrop) * 11.0);\n    float streak = smoothstep(0.5, 0.8, fbm3(cq));\n    float inSky = smoothstep(uHorizonY - 0.02, uHorizonY + 0.2, uv.y + uDrop) * (1.0 - smoothstep(0.92, 1.0, uv.y));\n    col = mix(col, uInk, uClouds * 0.26 * streak * inSky * uInkScale * smoothstep(0.0, 0.4, uPaintAll));\n  }\n  for (int i = 0; i < 7; i++) {\n    if (i >= uLayers) break;\n    vec4 L = uLayer[i];\n    float fi = float(i);\n    float depth = uLayers > 1 ? fi / float(uLayers - 1) : 1.0;\n    vec2 p = uv + uShift * (0.25 + depth) + vec2(0.0, uDrop * (1.0 - depth));\n    float x = p.x * aspect;\n    float n = fbm(vec2(x * L.z + uSeed * 1.37 + fi * 7.31, fi * 3.7 + uSeed * 0.71));\n    float ridged = 1.0 - abs(2.0 * vnoise(vec2(x * L.z * 2.3 + fi * 5.1 + uSeed, fi + uSeed * 0.3)) - 1.0);\n    float h = L.x + L.y * ((n - 0.5) * 2.0 + (ridged - 0.5) * 0.35);\n    float bleed = 0.0025 + 0.004 * vnoise(vec2(x * 40.0, fi * 9.0));\n    float below = smoothstep(h + bleed, h - bleed, p.y);\n    if (below > 0.0) {\n      if (i == 0) col = mix(col, skyBack, below);\n      float fall = clamp((h - p.y) / (0.12 + 0.08 * depth), 0.0, 1.0);\n      float tex = fbm3(vec2(x * 18.0, p.y * 22.0) + fi * 4.0 + uSeed);\n      float dens = L.w * uInkScale * (1.0 - uMist * 0.95 * fall) * (0.82 + 0.36 * tex);\n      float fog = smoothstep(0.42, 0.78, fbm3(vec2(x * 1.6 + uTime * uDrift * (0.4 + depth), p.y * 5.0 + fi * 2.0)));\n      dens *= 1.0 - uMist * fog * fall * 0.9;\n      float under = h - p.y;\n      if (under < 0.03) {\n        float crest = 1.0 - smoothstep(0.0, 0.004 + 0.01 * depth, under);\n        float press = smoothstep(0.25, 0.7, vnoise(vec2(x * 9.0 + fi * 13.0, fi * 2.0 + uSeed)));\n        dens += crest * crest * press * 0.45 * L.w * uInkScale;\n      }\n      float edge = mix(-0.2, 1.2, uPaint[i]) + (fbm3(vec2(p.y * 14.0, fi * 3.0 + uSeed)) - 0.5) * 0.18;\n      float painted = 1.0 - smoothstep(edge - 0.035, edge + 0.035, uv.x);\n      col = mix(col, uInk, clamp(below * dens * painted, 0.0, 1.0));\n    }\n    if (i == uBirdLayer && uBirdCount > 0) col = mix(col, uInk, birdInk(uv, aspect) * 0.8 * uInkScale);\n  }\n  col += (hash2(uv * uResolution * 0.5) - 0.5) * uGrain * 0.1;\n  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);\n}';

  var UNIFORMS = ['uResolution', 'uTime', 'uSeed', 'uMist', 'uDrift', 'uGrain', 'uLayers', 'uLayer', 'uPaint', 'uPaintAll', 'uShift', 'uPaper', 'uInk', 'uSunColor', 'uSun', 'uInkScale', 'uClouds', 'uGlow', 'uHorizonY', 'uBirdCount', 'uBird', 'uBirdAlpha', 'uBirdDir', 'uBirdLayer', 'uMoon', 'uSunGrow', 'uDrop'];

  window.mountInkRidges = function (container, options) {
    if (!container) return null;
    var o = Object.assign({
      layers: 4,
      seed: 7,
      horizon: 0.62,
      mist: 0.6,
      drift: 0.05,
      parallax: 0.03,
      paintIn: 2400,
      sun: true,
      sunPosition: [0.78, 0.74],
      sunSize: 0.07,
      sunColor: '#b5402a',
      moon: 'auto',
      scrollDepth: 0.35,
      scrollContainer: null,
      paperColor: '#EDEBE6',
      inkColor: '#141414',
      grain: 0.3,
      clouds: 0.35,
      glow: 0.45,
      birds: 5,
      birdsEvery: 14,
      dprCap: 1.5
    }, options || {});

    var canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:0;transform:translateZ(0);will-change:transform;';
    container.insertBefore(canvas, container.firstChild);

    var gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
    var ctx2d = !gl ? canvas.getContext('2d', { alpha: false }) : null;

    function sizeCanvas(rect) {
      var r = rect || container.getBoundingClientRect();
      var w = r && r.width > 0 ? r.width : (container.clientWidth || window.innerWidth || 1280);
      var h = r && r.height > 0 ? r.height : (container.clientHeight || Math.max(540, window.innerHeight * 0.84));
      var dpr = Math.min(window.devicePixelRatio || 1, o.dprCap);
      var nw = Math.max(1, Math.round(w * dpr));
      var nh = Math.max(1, Math.round(h * dpr));
      if (canvas.width !== nw || canvas.height !== nh) {
        canvas.width = nw;
        canvas.height = nh;
      }
    }
    sizeCanvas();

    if (!gl) {
      if (!ctx2d) return { kick: function () {}, pause: function () {}, resume: function () {}, setTheme: function () {}, repaint: function () {} };
      var paused2d = false;
      var raf2d = 0;
      var paintStart2d = performance.now();
      function rgbStr(c, a) {
        var r = Math.round(c[0] * 255), g = Math.round(c[1] * 255), b = Math.round(c[2] * 255);
        return a === undefined ? 'rgb(' + r + ',' + g + ',' + b + ')' : 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
      }
      function draw2d(now) {
        raf2d = 0;
        if (paused2d) return;
        sizeCanvas();
        var W = canvas.width, H = canvas.height;
        var paper2 = colorToRgb(o.paperColor), ink2 = colorToRgb(o.inkColor), night2 = moonFor(o.moon, paper2);
        var sun2 = !night2 && o.sunColor ? colorToRgb(o.sunColor) : ink2;
        ctx2d.fillStyle = rgbStr(paper2);
        ctx2d.fillRect(0, 0, W, H);
        var aspect2 = W / Math.max(1, H);
        var isP = aspect2 < 0.85;
        var sx2 = (isP ? 0.80 : o.sunPosition[0]) * W;
        var sy2 = (1 - (isP ? 0.55 : o.sunPosition[1])) * H;
        var sr2 = (isP ? o.sunSize * 0.76 : o.sunSize) * H;
        if (o.sun) {
          var grad = ctx2d.createRadialGradient(sx2, sy2, sr2 * 0.2, sx2, sy2, sr2 * 3);
          grad.addColorStop(0, rgbStr(sun2, 0.22 * o.glow));
          grad.addColorStop(1, rgbStr(sun2, 0));
          ctx2d.fillStyle = grad;
          ctx2d.beginPath(); ctx2d.arc(sx2, sy2, sr2 * 3, 0, Math.PI * 2); ctx2d.fill();
          ctx2d.fillStyle = rgbStr(sun2, 0.85);
          ctx2d.beginPath(); ctx2d.arc(sx2, sy2, sr2, 0, Math.PI * 2); ctx2d.fill();
        }
        var n2 = Math.max(1, Math.min(MAX_LAYERS, Math.round(o.layers)));
        var rOpts2 = { n: n2, horizon: o.horizon, seed: o.seed, aspect: isP ? Math.max(aspect2, 0.72) : aspect2, shift: [0, 0], drop: 0 };
        for (var i = 0; i < n2; i++) {
          var L2 = layerAt(i, n2, o.horizon);
          ctx2d.fillStyle = rgbStr(ink2, L2.ink * 0.72);
          ctx2d.beginPath();
          ctx2d.moveTo(0, H);
          for (var s = 0; s <= 64; s++) {
            var u = s / 64;
            var y = (1 - ridgeLineAt(i, u, rOpts2)) * H;
            ctx2d.lineTo(u * W, y);
          }
          ctx2d.lineTo(W, H);
          ctx2d.closePath();
          ctx2d.fill();
        }
        if ((now - paintStart2d) < o.paintIn && !paused2d) raf2d = requestAnimationFrame(draw2d);
      }
      function kick2d() { if (!paused2d && !raf2d) raf2d = requestAnimationFrame(draw2d); }
      kick2d();
      return {
        kick: kick2d,
        pause: function () { paused2d = true; if (raf2d) { cancelAnimationFrame(raf2d); raf2d = 0; } },
        resume: function () { paused2d = false; sizeCanvas(); kick2d(); },
        setTheme: function (next) {
          if (next.paperColor) o.paperColor = next.paperColor;
          if (next.inkColor) o.inkColor = next.inkColor;
          if (next.sunColor) o.sunColor = next.sunColor;
          if (next.moon !== undefined) o.moon = next.moon;
          kick2d();
        },
        repaint: function (newSeed) {
          if (typeof newSeed === 'number') o.seed = newSeed;
          paintStart2d = performance.now();
          kick2d();
        }
      };
    }

    function compile(type, src) {
      var sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
    }

    var vs = compile(gl.VERTEX_SHADER, VERT);
    var fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return { kick: function () {}, repaint: function () {} };

    var program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return { kick: function () {}, repaint: function () {} };

    gl.useProgram(program);
    gl.bindVertexArray(gl.createVertexArray());
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var aPos = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    var loc = {};
    UNIFORMS.forEach(function (name) { loc[name] = gl.getUniformLocation(program, name); });

    var paper = colorToRgb(o.paperColor);
    var inkRgb = colorToRgb(o.inkColor);
    var night = moonFor(o.moon, paper);
    var sunRgb = !night && o.sunColor ? colorToRgb(o.sunColor) : inkRgb;

    var reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    var raf = 0, last = 0, time = 0, visible = true, paused = false, paintStart = performance.now();
    var ptr = { x: 0, y: 0, tx: 0, ty: 0 };
    var flight = null, nextFlightAt = Infinity, flightTimer = null;

    function scheduleFlight(from, first) {
      if (o.birds <= 0 || reducedMq.matches) { nextFlightAt = Infinity; return; }
      var every = Math.max(1, o.birdsEvery) * 1000;
      nextFlightAt = from + (first ? Math.min(every, Math.max(0, o.paintIn) + 1500) : every * (0.6 + 0.8 * Math.random()));
    }
    scheduleFlight(paintStart, true);

    function kick() {
      if (!paused && !raf) raf = requestAnimationFrame(frame);
    }

    function frame(now) {
      raf = 0;
      if (paused) { last = 0; return; }
      if (canvas.width < 2 || canvas.height < 2) sizeCanvas();
      var reduced = reducedMq.matches;
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      var p = reduced || o.paintIn <= 0 ? 1 : clamp01((now - paintStart) / o.paintIn);
      if (reduced) {
        ptr.x = ptr.y = ptr.tx = ptr.ty = 0;
      } else {
        time += dt;
        ptr.x = damp(ptr.x, ptr.tx, 6, dt);
        ptr.y = damp(ptr.y, ptr.ty, 6, dt);
      }

      var n = Math.max(1, Math.min(MAX_LAYERS, Math.round(o.layers)));
      var ridges = [];
      for (var i = 0; i < n; i++) ridges.push(layerAt(i, n, o.horizon));
      var aspect = canvas.width / Math.max(1, canvas.height);
      var isPortrait = aspect < 0.85;
      var effAspect = isPortrait ? Math.max(aspect, 0.72) : aspect;
      var scrolledPx = o.scrollContainer ? o.scrollContainer.scrollTop : (window.scrollY || 0);
      var drop = reduced || o.scrollDepth <= 0 ? 0 : scrollDrop(scrolledPx, cachedHeight || container.clientHeight || 600, o.scrollDepth);
      var ridgeOpts = { n: n, horizon: o.horizon, seed: o.seed, aspect: effAspect, shift: [ptr.x, ptr.y], drop: drop };

      if (!flight && !reduced && visible && p >= 1 && o.birds > 0 && now >= nextFlightAt) {
        flight = { start: now, duration: 9 + Math.random() * 3, dir: Math.random() < 0.5 ? 1 : -1, count: Math.min(8, Math.round(o.birds)), layer: n >= 3 ? 1 : 0, seed: Math.floor(Math.random() * 1000) };
      }

      var flock = { alpha: 0, birds: [] };
      if (flight) {
        var t = (now - flight.start) / 1000;
        if (t >= flight.duration || reduced || o.birds <= 0) {
          flight = null;
          scheduleFlight(now, false);
        } else {
          flock = birdsAt(flight, t, ridgeOpts);
        }
      }

      var W = canvas.width, H = canvas.height;
      gl.viewport(0, 0, W, H);
      gl.uniform2f(loc.uResolution, W, H);
      gl.uniform1f(loc.uTime, time);
      gl.uniform1f(loc.uSeed, o.seed);
      gl.uniform1f(loc.uMist, clamp01(o.mist));
      gl.uniform1f(loc.uDrift, reduced ? 0 : Math.max(0, o.drift));
      gl.uniform1f(loc.uGrain, o.grain);
      gl.uniform1i(loc.uLayers, ridges.length);

      layerData.fill(0);
      paintData.fill(0);
      ridges.forEach(function (l, idx) {
        layerData.set([l.base, l.amp, l.freq, l.ink], idx * 4);
        paintData[idx] = inkCurve(paintAt(p, idx, n));
      });
      gl.uniform4fv(loc.uLayer, layerData);
      gl.uniform1fv(loc.uPaint, paintData);
      gl.uniform1f(loc.uPaintAll, p);
      gl.uniform2f(loc.uShift, ptr.x, ptr.y);
      gl.uniform3f(loc.uPaper, paper[0], paper[1], paper[2]);
      gl.uniform3f(loc.uInk, inkRgb[0], inkRgb[1], inkRgb[2]);
      gl.uniform3f(loc.uSunColor, sunRgb[0], sunRgb[1], sunRgb[2]);
      var isPortrait = aspect < 0.85;
      var sx = isPortrait ? 0.80 : o.sunPosition[0];
      var sy = isPortrait ? 0.55 : o.sunPosition[1];
      var sr = isPortrait ? o.sunSize * 0.76 : o.sunSize;
      gl.uniform4f(loc.uSun, sx, sy, sr, o.sun ? 1 : 0);
      gl.uniform1f(loc.uInkScale, inkScaleFor(paper));
      gl.uniform1f(loc.uClouds, clamp01(o.clouds));
      gl.uniform1f(loc.uGlow, clamp01(o.glow));
      gl.uniform1f(loc.uHorizonY, layerAt(0, n, o.horizon).base);

      birdData.fill(0);
      flock.birds.slice(0, 8).forEach(function (b, idx) { birdData.set([b.x, b.y, b.size, b.flap], idx * 4); });
      gl.uniform1i(loc.uBirdCount, Math.min(8, flock.birds.length));
      gl.uniform4fv(loc.uBird, birdData);
      gl.uniform1f(loc.uBirdAlpha, flock.alpha);
      gl.uniform1f(loc.uBirdDir, flight ? flight.dir : 1);
      gl.uniform1i(loc.uBirdLayer, flight ? flight.layer : -1);
      gl.uniform1f(loc.uMoon, night ? 1 : 0);
      gl.uniform1f(loc.uSunGrow, sunBloom(p));
      gl.uniform1f(loc.uDrop, drop);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      var settling = Math.abs(ptr.x - ptr.tx) > 1e-4 || Math.abs(ptr.y - ptr.ty) > 1e-4;
      var moving = p < 1 || o.drift > 0 || settling || Boolean(flight);
      clearTimeout(flightTimer);
      if (!paused && !reduced && visible && !document.hidden && moving) {
        raf = requestAnimationFrame(frame);
      } else {
        last = 0;
        if (!paused && !reduced && visible && !document.hidden && isFinite(nextFlightAt)) {
          flightTimer = setTimeout(kick, Math.max(0, nextFlightAt - performance.now()) + 16);
        }
      }
    }

    var cachedHeight = container.clientHeight || 600;
    var layerData = new Float32Array(MAX_LAYERS * 4);
    var paintData = new Float32Array(MAX_LAYERS);
    var birdData = new Float32Array(8 * 4);

    var resizeObs = new ResizeObserver(function (entries) {
      var r = entries[0] && entries[0].contentRect;
      if (!r || r.width <= 0 || r.height <= 0) return;
      cachedHeight = r.height;
      sizeCanvas(r);
      kick();
    });
    resizeObs.observe(container);

    var io = new IntersectionObserver(function (entries) {
      visible = Boolean(entries[0] && entries[0].isIntersecting);
      if (visible && !paused) kick();
    });
    io.observe(container);

    canvas.addEventListener('webglcontextlost', function (e) {
      e.preventDefault();
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      clearTimeout(flightTimer);
    }, false);
    canvas.addEventListener('webglcontextrestored', function () {
      sizeCanvas();
      kick();
    }, false);

    container.addEventListener('pointermove', function (e) {
      if (reducedMq.matches || o.parallax <= 0 || e.pointerType === 'touch') return;
      var r = container.getBoundingClientRect();
      ptr.tx = ((e.clientX - r.left) / r.width - 0.5) * o.parallax;
      ptr.ty = -((e.clientY - r.top) / r.height - 0.5) * o.parallax;
      kick();
    });
    container.addEventListener('pointerleave', function () {
      ptr.tx = 0; ptr.ty = 0; kick();
    });
    document.addEventListener('visibilitychange', kick);
    var scrollEl = o.scrollContainer || window;
    scrollEl.addEventListener('scroll', function () {
      if (visible && o.scrollDepth > 0 && !reducedMq.matches) kick();
    }, { passive: true });

    kick();
    return {
      kick: kick,
      pause: function () {
        paused = true;
        last = 0;
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        clearTimeout(flightTimer);
      },
      resume: function () {
        paused = false;
        last = 0;
        sizeCanvas();
        kick();
      },
      setTheme: function (next) {
        if (next.paperColor) o.paperColor = next.paperColor;
        if (next.inkColor) o.inkColor = next.inkColor;
        if (next.sunColor) o.sunColor = next.sunColor;
        if (next.moon !== undefined) o.moon = next.moon;
        paper = colorToRgb(o.paperColor);
        inkRgb = colorToRgb(o.inkColor);
        night = moonFor(o.moon, paper);
        sunRgb = !night && o.sunColor ? colorToRgb(o.sunColor) : inkRgb;
        kick();
      },
      repaint: function (newSeed) {
        if (typeof newSeed === 'number') o.seed = newSeed;
        paintStart = performance.now();
        flight = null;
        scheduleFlight(paintStart, true);
        kick();
      }
    };
  };
})();
