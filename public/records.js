(function () {
  'use strict';

  // =========================================================================
  // Constants & Design Tokens
  // =========================================================================
  var DESIGN_W = 1600;
  var DESIGN_H = 893;
  var WALL_X1 = 240;
  var WALL_X2 = 1265;
  var WALL_Y1 = 62;
  var WALL_Y2 = 640;
  var LEDGE_X1 = 420;
  var LEDGE_X2 = 1226;
  var LEDGE_Y = 669;
  var SPINE_PITCH = 18.3; // 17.4px width + 0.9px gap

  var AVATAR_URL =
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80';

  // 12 Curated Illustrated Audio Discs — each with its own distinct vision & color
  var ILLUSTRATED_ALBUMS = [
    {
      id: 'rec-01',
      title: 'Solaris Drift',
      artist: 'Klara Vane',
      vision: 'Solar Ambient',
      year: 2019,
      grade: 'NM',
      price: '€28',
      firstTrack: '01. Glass Meridian (Solar Ambient)',
      color: '#e07a2b',
      motif: 2,
      coverUrl: 'https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/records/rec-01.jpg'
    },
    {
      id: 'rec-02',
      title: 'Rain & Thunder',
      artist: 'Henrik Lind',
      vision: 'Storm Field Audio',
      year: 2014,
      grade: 'VG+',
      price: '€22',
      firstTrack: '01. Harbour Fog (Storm Field Audio)',
      color: '#253952',
      motif: 5,
      coverUrl: 'https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/records/rec-02.jpg'
    },
    {
      id: 'rec-03',
      title: 'Tape Echoes Vol. II',
      artist: 'Mirei Sato',
      vision: 'Analog Tape Loops',
      year: 2021,
      grade: 'M',
      price: '€34',
      firstTrack: '01. Shibuya Rain (Analog Tape Loops)',
      color: '#c8b89a',
      motif: 4,
      coverUrl: 'https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/records/rec-03.jpg'
    },
    {
      id: 'rec-04',
      title: 'Cobalt & Cedar',
      artist: 'The Northbound Trio',
      vision: 'Forest Dawn Audio',
      year: 2008,
      grade: 'VG+',
      price: '€19',
      firstTrack: '01. Cedar Street (Forest Dawn Audio)',
      color: '#225941',
      motif: 6,
      coverUrl: 'https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/records/rec-04.jpg'
    },
    {
      id: 'rec-05',
      title: 'Velvet Static',
      artist: 'Sora Takahashi',
      vision: 'Modular Synth',
      year: 2017,
      grade: 'NM',
      price: '€26',
      firstTrack: '01. Late Broadcast (Modular Synth)',
      color: '#7a284b',
      motif: 7,
      coverUrl: 'https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/records/rec-05.jpg'
    },
    {
      id: 'rec-06',
      title: 'Midnight Piano',
      artist: 'Julian Mercer',
      vision: 'Solo Piano Nocturne',
      year: 2016,
      grade: 'NM',
      price: '€32',
      firstTrack: '01. Monochrome Study (Solo Piano)',
      color: '#2d3038',
      motif: 0,
      coverUrl: 'https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/records/rec-06.jpg'
    },
    {
      id: 'rec-07',
      title: 'Warm Concrete',
      artist: 'Lukas Berg',
      vision: 'Acoustic Guitar',
      year: 2012,
      grade: 'VG',
      price: '€16',
      firstTrack: '01. Brutalist Sun (Acoustic Guitar)',
      color: '#b88b58',
      motif: 1,
      coverUrl: 'https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/records/rec-07.jpg'
    },
    {
      id: 'rec-08',
      title: 'Ocean Tide',
      artist: 'Inês Almeida',
      vision: 'Coastal Waves',
      year: 2020,
      grade: 'M',
      price: '€30',
      firstTrack: '01. Alfama Steps (Coastal Waves)',
      color: '#1e6b7b',
      motif: 0,
      coverUrl: 'https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/records/rec-08.jpg'
    },
    {
      id: 'rec-09',
      title: 'Quartz Pendulum',
      artist: 'Anselm K.',
      vision: 'Minimal Percussion',
      year: 2004,
      grade: 'VG+',
      price: '€24',
      firstTrack: '01. Second Hand (Minimal Percussion)',
      color: '#a33327',
      motif: 3,
      coverUrl: 'https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/records/rec-09.jpg'
    },
    {
      id: 'rec-10',
      title: 'Starlight Drone',
      artist: 'Nadia Chen',
      vision: 'Deep Space Pad',
      year: 2022,
      grade: 'M',
      price: '€35',
      firstTrack: '01. Dusk Over Water (Deep Space Pad)',
      color: '#1f2d6d',
      motif: 3,
      coverUrl: 'https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/records/rec-10.jpg'
    },
    {
      id: 'rec-11',
      title: 'Submarine Garden',
      artist: 'Echoes of Delft',
      vision: 'Underwater Hydrophone',
      year: 2011,
      grade: 'VG',
      price: '€18',
      firstTrack: '01. Kelp & Brass (Hydrophone)',
      color: '#2d5866',
      motif: 5,
      coverUrl: 'https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/records/rec-11.jpg'
    },
    {
      id: 'rec-12',
      title: 'Sunday Linen',
      artist: 'Clara & Emil',
      vision: 'Morning Strings',
      year: 2018,
      grade: 'NM',
      price: '€27',
      firstTrack: '01. Morning Kettle (Morning Strings)',
      color: '#dfd9cc',
      motif: 4,
      coverUrl: 'https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/records/rec-12.jpg'
    }
  ];

  // 32 Plain Album Titles & Artists (interleaved 3, 3, 2 after each group of 3 illustrated)
  var PLAIN_CATALOG = [
    ['Dry Reed', 'O. Halvorsen'],
    ['Static Bloom', 'K. Morita'],
    ['West Pier', 'B. Vance'],
    ['Amber Fuse', 'S. Lindqvist'],
    ['Signal Hill', 'T. Moreau'],
    ['Hollow Brass', 'P. Kowalski'],
    ['Rain on Slate', 'M. De Vries'],
    ['Parallel Fifths', 'E. Rossi'],
    ['Low Tide Study', 'A. Novak'],
    ['Felt & Wire', 'R. Takahashi'],
    ['Silver Halide', 'J. Mercer'],
    ['Cold Press', 'H. Weber'],
    ['Distant Tram', 'L. Costa'],
    ['Salt & Pine', 'N. Lindholm'],
    ['Copper Coil', 'D. Okafor'],
    ['Quiet Corridor', 'V. Petrov'],
    ['Chalk Outline', 'C. Bennett'],
    ['Dusty Needle', 'G. Bellini'],
    ['North Platform', 'F. Larsen'],
    ['Worn Sleeve', 'Y. Tanaka'],
    ['Soft Focus', 'I. Duarte'],
    ['Grey Harbour', 'W. Van Dijk'],
    ['Tinted Glass', 'E. Moreau'],
    ['Slow Shutter', 'K. Fischer'],
    ['Cedar Smoke', 'R. Alvarez'],
    ['Blue Hour', 'M. Solberg'],
    ['Inner Groove', 'P. Laurent'],
    ['Plaster & Light', 'A. Conti'],
    ['Late Train', 'S. Nakamura'],
    ['Faded Ink', 'T. Lind'],
    ['Open Window', 'L. Meyer'],
    ['Last Pressing', 'J. Park']
  ];

  var PLAIN_COLORS = [
    '#2f3640', '#c7b8a1', '#7c4d3b', '#3a5a6b', '#d9ceb8',
    '#4c5b48', '#8c3b3b', '#272932', '#b88f58', '#5e6472',
    '#dfd8cc', '#443850', '#6d7a6e', '#a45a3f', '#324a5f',
    '#c49a6c'
  ];

  var GRADES = ['VG+', 'NM', 'VG', 'M'];

  // Build exact 44-album shelf: 12 illustrated interleaved with 32 plain (3, 3, 2 per group of 3)
  function buildShelfCatalog() {
    var shelf = [];
    var plainIdx = 0;

    var VISIONS = [
      'Reed & Wind', 'Analog Synth', 'Harbour Fog', 'Warm Tape',
      'Radio Signal', 'Brass Drone', 'Rain on Slate', 'Chamber Strings',
      'Coastal Tide', 'Felt Piano', 'Darkroom Hum', 'Letterpress Loop',
      'Tramway Audio', 'Pine Forest', 'Copper Coil', 'Quiet Hallway',
      'Tibetan Gong', 'Snowfall Footsteps', 'Library Silence', 'Fountain Courtyard',
      'Ferry Engine', 'Loom Weaving', 'Bamboo Wind', 'Chalkboard & Chalk',
      'Midnight Radio', 'Harbour Foghorn', 'Ceramic Bowls', 'Metronome',
      'Stone Bridge', 'Tramway Bell', 'Candlewick', 'Archive Cabinet'
    ];

    for (var i = 0; i < ILLUSTRATED_ALBUMS.length; i++) {
      var ill = ILLUSTRATED_ALBUMS[i];
      var illCopy = Object.assign({}, ill, {
        illustrated: true,
        illustratedIndex: i,
        shelfIndex: shelf.length,
        height: 101 + ((shelf.length * 7 + 3) % 11),
        lean: (((shelf.length * 13) % 17) - 8) / 8 * 0.85
      });
      if (!illCopy.coverUrl) {
        var tmpCvs = document.createElement('canvas');
        drawProceduralSleeve(tmpCvs, illCopy);
        illCopy.coverUrl = tmpCvs.toDataURL('image/png');
      }
      shelf.push(illCopy);

      // 3 after each, 2 after every 3rd (i % 3 === 2)
      var plainCount = (i % 3 === 2) ? 2 : 3;
      for (var p = 0; p < plainCount && plainIdx < PLAIN_CATALOG.length; p++) {
        var meta = PLAIN_CATALOG[plainIdx];
        var sIdx = shelf.length;
        var color = PLAIN_COLORS[plainIdx % PLAIN_COLORS.length];
        var year = 1998 + ((plainIdx * 3 + 5) % 27);
        var grade = GRADES[plainIdx % GRADES.length];
        var price = '€' + (14 + ((plainIdx * 5 + 2) % 23));
        var motif = plainIdx % 8; // 8 distinct audio-vision motifs
        var vision = VISIONS[plainIdx % VISIONS.length];

        shelf.push({
          id: 'plain-' + String(plainIdx + 1).padStart(2, '0'),
          title: meta[0],
          artist: meta[1],
          vision: vision,
          year: year,
          grade: grade,
          price: price,
          firstTrack: '01. ' + meta[0] + ' (' + vision + ')',
          color: color,
          motif: motif,
          coverUrl: plainIdx >= 16 ? ('https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/records/plain-' + String(plainIdx + 1).padStart(2, '0') + '.jpg') : '',
          illustrated: false,
          illustratedIndex: -1,
          shelfIndex: sIdx,
          height: 101 + ((sIdx * 5 + 2) % 11),
          lean: (((sIdx * 11) % 19) - 9) / 9 * 0.85
        });
        plainIdx++;
      }
    }
    return shelf;
  }

  var SHELF_RECORDS = buildShelfCatalog();

  // =========================================================================
  // Color & Procedural Cover Helpers
  // =========================================================================
  function getLuminance(hex) {
    var clean = hex.replace('#', '');
    var r = parseInt(clean.slice(0, 2), 16) / 255;
    var g = parseInt(clean.slice(2, 4), 16) / 255;
    var b = parseInt(clean.slice(4, 6), 16) / 255;
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function adjustHex(hex, amount) {
    var clean = hex.replace('#', '');
    var r = Math.max(0, Math.min(255, parseInt(clean.slice(0, 2), 16) + amount));
    var g = Math.max(0, Math.min(255, parseInt(clean.slice(2, 4), 16) + amount));
    var b = Math.max(0, Math.min(255, parseInt(clean.slice(4, 6), 16) + amount));
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  // 5 Procedural Canvas Motifs for Plain Sleeves
  function drawProceduralSleeve(canvas, record) {
    var size = 260;
    canvas.width = size;
    canvas.height = size;
    var ctx = canvas.getContext('2d');
    var bg = record.color;
    var isLight = getLuminance(bg) > 0.45;
    var fg = isLight ? '#17181c' : '#f3f1eb';
    var accent = isLight ? adjustHex(bg, -38) : adjustHex(bg, 44);

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    ctx.save();
    ctx.strokeStyle = fg;
    ctx.fillStyle = fg;

    var motif = (record.motif || 0) % 8;
    if (motif === 0) {
      // 1. Concentric rings (Ocean / Resonance)
      ctx.globalAlpha = 0.24;
      ctx.lineWidth = 2;
      for (var r = 22; r <= 120; r += 16) {
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.75;
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, 16, 0, Math.PI * 2);
      ctx.fill();
    } else if (motif === 1) {
      // 2. Diagonal strings / stripes
      ctx.globalAlpha = 0.18;
      ctx.lineWidth = 8;
      for (var d = -size; d < size * 2; d += 26) {
        ctx.beginPath();
        ctx.moveTo(d, 0);
        ctx.lineTo(d - size, size);
        ctx.stroke();
      }
    } else if (motif === 2) {
      // 3. Sun disc over horizon (Solar Ambient)
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(size / 2, size * 0.48, 52, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = bg;
      ctx.fillRect(0, size * 0.56, size, size * 0.44);
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = fg;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(28, size * 0.56);
      ctx.lineTo(size - 28, size * 0.56);
      ctx.stroke();
    } else if (motif === 3) {
      // 4. Constellation dot grid (Space / Percussion)
      ctx.globalAlpha = 0.32;
      for (var gx = 36; gx <= size - 36; gx += 26) {
        for (var gy = 36; gy <= size - 36; gy += 26) {
          ctx.beginPath();
          ctx.arc(gx, gy, ((gx + gy) % 3) + 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (motif === 4) {
      // 5. Rounded waveform bars (Tape / Voice)
      ctx.globalAlpha = 0.36;
      var bars = 13;
      var barW = 8;
      var gap = 7;
      var startX = (size - (bars * barW + (bars - 1) * gap)) / 2;
      for (var b = 0; b < bars; b++) {
        var h = 24 + ((b * 37 + (record.shelfIndex || 0) * 19) % 92);
        var x = startX + b * (barW + gap);
        var y = (size - h) / 2;
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(x, y, barW, h, 4);
        } else {
          ctx.rect(x, y, barW, h);
        }
        ctx.fill();
      }
    } else if (motif === 5) {
      // 6. Rain streaks (Rain & Storm)
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 2;
      for (var rx = 24; rx < size - 20; rx += 18) {
        var ry = 38 + ((rx * 13) % 48);
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 8, ry + 78);
        ctx.stroke();
      }
    } else if (motif === 6) {
      // 7. Pine / Mountain ridges (Nature Field Audio)
      ctx.globalAlpha = 0.3;
      for (var row = 0; row < 3; row++) {
        ctx.beginPath();
        var baseY = 120 + row * 28;
        ctx.moveTo(20, baseY);
        ctx.lineTo(75 + row * 12, baseY - 38);
        ctx.lineTo(135, baseY - 12);
        ctx.lineTo(195 - row * 10, baseY - 46);
        ctx.lineTo(size - 20, baseY);
        ctx.closePath();
        ctx.fill();
      }
    } else {
      // 8. Sine oscilloscope wave (Modular Synth)
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 3;
      for (var wv = 0; wv < 3; wv++) {
        ctx.beginPath();
        for (var wx = 20; wx <= size - 20; wx += 4) {
          var wy = size / 2 + Math.sin((wx * 0.045) + wv * 1.1) * (24 + wv * 10);
          if (wx === 20) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);
        }
        ctx.stroke();
      }
    }
    ctx.restore();

    // Minimalist typography & vision stamp
    ctx.fillStyle = fg;
    ctx.globalAlpha = 0.88;
    ctx.font = '600 11px Manrope, sans-serif';
    ctx.fillText(record.artist.toUpperCase(), 20, 30);
    if (record.vision) {
      ctx.globalAlpha = 0.68;
      ctx.font = '500 9.5px "JetBrains Mono", monospace';
      ctx.fillText(record.vision.toUpperCase(), 20, 46);
    }
    ctx.globalAlpha = 0.55;
    ctx.font = '500 10px "JetBrains Mono", monospace';
    ctx.fillText(record.year + ' · ' + record.grade, 20, size - 20);
  }

  // =========================================================================
  // Web Audio API Synth (Vinyl Crackle + 3-note Triangle Pad + 6-note Plucked Sine Arp)
  // =========================================================================
  var SynthEngine = {
    ctx: null,
    masterGain: null,
    crackleNode: null,
    padOscs: [],
    arpTimer: null,
    isPlaying: false,

    ensureContext: function () {
      if (!this.ctx) {
        var AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return this.ctx;
    },

    start: function (shelfIndex) {
      this.stopImmediate();
      var ctx = this.ensureContext();
      if (!ctx) return;

      var now = ctx.currentTime;
      var master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(0.32, now + 1.2); // 1.2s fade in
      master.connect(ctx.destination);
      this.masterGain = master;
      this.isPlaying = true;

      // 1. Vinyl Crackle
      var bufferSize = ctx.sampleRate * 2;
      var noiseBuf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      var data = noiseBuf.getChannelData(0);
      for (var i = 0; i < bufferSize; i++) {
        var r = Math.random();
        data[i] = r > 0.9965 ? (Math.random() * 2 - 1) * 0.65 : (Math.random() * 2 - 1) * 0.015;
      }
      var crackle = ctx.createBufferSource();
      crackle.buffer = noiseBuf;
      crackle.loop = true;

      var crackleFilter = ctx.createBiquadFilter();
      crackleFilter.type = 'bandpass';
      crackleFilter.frequency.value = 3200;
      crackleFilter.Q.value = 0.8;

      var crackleGain = ctx.createGain();
      crackleGain.gain.value = 0.18;

      crackle.connect(crackleFilter);
      crackleFilter.connect(crackleGain);
      crackleGain.connect(master);
      crackle.start(now);
      this.crackleNode = crackle;

      // Unique scale/chord per shelf index
      var roots = [130.81, 146.83, 164.81, 174.61, 196.0, 220.0, 246.94];
      var root = roots[shelfIndex % roots.length];
      var isMinor = shelfIndex % 2 === 1;
      var thirdRatio = isMinor ? 1.1892 : 1.2599;
      var fifthRatio = 1.4983;

      // 2. 3-note Triangle Pad
      var padFreqs = [root, root * thirdRatio, root * fifthRatio];
      var padFilter = ctx.createBiquadFilter();
      padFilter.type = 'lowpass';
      padFilter.frequency.value = 640;
      padFilter.connect(master);

      this.padOscs = padFreqs.map(function (freq) {
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        g.gain.value = 0.14;
        osc.connect(g);
        g.connect(padFilter);
        osc.start(now);
        return osc;
      });

      // 3. 6-note Plucked Sine Arpeggio
      var arpRatios = isMinor
        ? [2, 2 * 1.1892, 2 * 1.4983, 2 * 1.7818, 2 * 1.4983, 2 * 1.1892]
        : [2, 2 * 1.2599, 2 * 1.4983, 2 * 1.8877, 2 * 1.4983, 2 * 1.2599];
      var step = 0;
      var self = this;

      var triggerPluck = function () {
        if (!self.isPlaying || !self.ctx || !self.masterGain) return;
        var t = self.ctx.currentTime;
        var osc = self.ctx.createOscillator();
        var g = self.ctx.createGain();
        osc.type = 'sine';
        var noteIdx = (step + (shelfIndex % 3)) % arpRatios.length;
        osc.frequency.setValueAtTime(root * arpRatios[noteIdx], t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.16, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
        osc.connect(g);
        g.connect(self.masterGain);
        osc.start(t);
        osc.stop(t + 0.6);
        step = (step + 1) % 6;
      };

      triggerPluck();
      this.arpTimer = window.setInterval(triggerPluck, 440 + (shelfIndex % 4) * 35);
    },

    stop: function () {
      if (!this.isPlaying || !this.ctx || !this.masterGain) {
        this.stopImmediate();
        return;
      }
      this.isPlaying = false;
      if (this.arpTimer) {
        clearInterval(this.arpTimer);
        this.arpTimer = null;
      }
      var now = this.ctx.currentTime;
      var gain = this.masterGain;
      var crackle = this.crackleNode;
      var oscs = this.padOscs.slice();

      try {
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(gain.gain.value, now);
        gain.gain.linearRampToValueAtTime(0.0001, now + 0.25); // 0.25s fade out
      } catch (e) {}

      window.setTimeout(function () {
        try { if (crackle) crackle.stop(); } catch (e) {}
        oscs.forEach(function (o) { try { o.stop(); } catch (e) {} });
      }, 270);

      this.masterGain = null;
      this.crackleNode = null;
      this.padOscs = [];
    },

    stopImmediate: function () {
      this.isPlaying = false;
      if (this.arpTimer) {
        clearInterval(this.arpTimer);
        this.arpTimer = null;
      }
      if (this.crackleNode) {
        try { this.crackleNode.stop(); } catch (e) {}
        this.crackleNode = null;
      }
      this.padOscs.forEach(function (o) {
        try { o.stop(); } catch (e) {}
      });
      this.padOscs = [];
      this.masterGain = null;
    }
  };

  // =========================================================================
  // Record Wall Module
  // =========================================================================
  var state = {
    container: null,
    active: false,
    mode: 'wall', // 'wall' | 'shelf'
    focusedIllusIdx: 5, // Starts on 6th cover ("Profile in Grey")
    pulledShelfIdx: -1,
    isPlaying: false,
    clockTimer: null,
    mediaLibrary: { audio: [], video: [], assignments: {} },
    audioEl: null,
    videoEl: null,
    mediaRecorder: null,
    recordedChunks: [],
    isRecording: false,
    els: {}
  };

  function formatClock() {
    var now = new Date();
    var hh = String(now.getHours()).padStart(2, '0');
    var mm = String(now.getMinutes()).padStart(2, '0');
    var weekday = now.toLocaleDateString('en-GB', { weekday: 'long' });
    var day = now.getDate();
    var month = now.toLocaleDateString('en-GB', { month: 'long' });
    return {
      time: hh + ':' + mm,
      date: weekday + ' ' + day + ' ' + month
    };
  }

  function updateClock() {
    if (!state.els.clockTime || !state.els.clockDate) return;
    var f = formatClock();
    state.els.clockTime.textContent = f.time;
    state.els.clockDate.textContent = f.date;
  }

  function showToast(msg) {
    var t = state.els.toast;
    if (!t) return;
    t.textContent = msg;
    t.classList.add('is-visible');
    clearTimeout(t._timer);
    t._timer = setTimeout(function () {
      t.classList.remove('is-visible');
    }, 2200);
  }

  // Responsive 1600x893 cover scaling + visible wall inset (8px) + visible ledge spines
  function updateLayout() {
    if (!state.els.viewport || !state.els.canvas || !state.els.wall || !state.els.shelf) return;
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var scale = Math.max(vw / DESIGN_W, vh / DESIGN_H);

    state.els.viewport.style.setProperty('--rw-scale', scale.toFixed(5));

    var visLeft = DESIGN_W / 2 - vw / (2 * scale);
    var visRight = DESIGN_W / 2 + vw / (2 * scale);
    var visTop = DESIGN_H / 2 - vh / (2 * scale);
    var visBottom = DESIGN_H / 2 + vh / (2 * scale);

    var wallLeft = Math.max(WALL_X1, visLeft + 8);
    var wallRight = Math.min(WALL_X2, visRight - 8);
    var wallTop = Math.max(WALL_Y1, visTop + 8);
    var wallBottom = Math.min(WALL_Y2, visBottom - 8);
    var wallWidth = Math.max(320, wallRight - wallLeft);
    var wallHeight = Math.max(300, wallBottom - wallTop);

    state.els.wall.style.left = wallLeft + 'px';
    state.els.wall.style.top = wallTop + 'px';
    state.els.wall.style.width = wallWidth + 'px';
    state.els.wall.style.height = wallHeight + 'px';

    if (wallWidth < 700) {
      state.els.wall.classList.add('rw-compact');
    } else {
      state.els.wall.classList.remove('rw-compact');
    }

    // Shelf shows only spines fitting visible ledge (18.3px each)
    var ledgeLeft = Math.max(LEDGE_X1, visLeft + 8);
    var ledgeRight = Math.min(LEDGE_X2, visRight - 8);
    var visibleLedgeW = Math.max(0, ledgeRight - ledgeLeft);
    var maxSpines = Math.min(SHELF_RECORDS.length, Math.floor(visibleLedgeW / SPINE_PITCH));

    state.els.shelf.style.left = ledgeLeft + 'px';
    state.els.shelf.style.width = visibleLedgeW + 'px';

    var spineEls = state.els.shelf.children;
    for (var i = 0; i < spineEls.length; i++) {
      spineEls[i].classList.toggle('is-hidden-responsive', i >= maxSpines);
    }

    updateCoverRowPosition();
  }

  function updateCoverRowPosition(dragOffsetPx) {
    if (!state.els.coverStrip) return;
    var items = state.els.coverStrip.children;
    for (var i = 0; i < items.length; i++) {
      items[i].classList.toggle('is-focused', i === state.focusedIllusIdx);
    }

    // Each non-focused item is 120px + 9px gap = 129px. Focused has 22px extra margin on left + right.
    var centerOfFocused = state.focusedIllusIdx * 129 + 22 + 60;
    var dx = -centerOfFocused + (dragOffsetPx || 0);
    state.els.coverStrip.style.transform = 'translate3d(' + dx + 'px, -50%, 0)';

    var focusedRecord = ILLUSTRATED_ALBUMS[state.focusedIllusIdx];
    if (focusedRecord && state.els.coverCaptionTitle && state.els.coverCaptionMeta) {
      state.els.coverCaptionTitle.textContent = focusedRecord.artist + ' — ' + focusedRecord.title;
      state.els.coverCaptionMeta.textContent =
        focusedRecord.year + ' · ' + focusedRecord.grade + ' · ' + focusedRecord.price;
    }
  }

  function setMode(mode) {
    state.mode = mode;
    if (state.els.btnWall) state.els.btnWall.classList.toggle('is-active', mode === 'wall');
    if (state.els.btnShelf) state.els.btnShelf.classList.toggle('is-active', mode === 'shelf');

    var showCoverRow = mode === 'wall' && state.pulledShelfIdx === -1;
    if (state.els.coverRowWrap) {
      state.els.coverRowWrap.classList.toggle('is-hidden', !showCoverRow);
    }
  }

  // =========================================================================
  // Media Resolution & Playback
  // =========================================================================
  function getAssignedMedia(record) {
    if (!record) return null;
    var assign = state.mediaLibrary.assignments && state.mediaLibrary.assignments[record.id];
    if (assign && assign.mediaUrl) return assign;

    // Auto-match by filename containing record.id or title slug
    var slug = record.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    var allVideo = state.mediaLibrary.video || [];
    for (var v = 0; v < allVideo.length; v++) {
      var vUrl = typeof allVideo[v] === 'string' ? allVideo[v] : allVideo[v].url || allVideo[v].name || '';
      var vLow = vUrl.toLowerCase();
      if (vLow.indexOf(record.id) !== -1 || vLow.indexOf(slug) !== -1) {
        return { mediaUrl: vUrl.startsWith('/') ? vUrl : '/media/video/' + vUrl, mediaType: 'video' };
      }
    }
    var allAudio = state.mediaLibrary.audio || [];
    for (var a = 0; a < allAudio.length; a++) {
      var aUrl = typeof allAudio[a] === 'string' ? allAudio[a] : allAudio[a].url || allAudio[a].name || '';
      var aLow = aUrl.toLowerCase();
      if (aLow.indexOf(record.id) !== -1 || aLow.indexOf(slug) !== -1) {
        return { mediaUrl: aUrl.startsWith('/') ? aUrl : '/media/audio/' + aUrl, mediaType: 'audio' };
      }
    }
    return null;
  }

  function stopAllPlayback() {
    state.isPlaying = false;
    SynthEngine.stop();
    if (state.audioEl) {
      state.audioEl.pause();
    }
    if (state.videoEl) {
      state.videoEl.pause();
    }
    if (state.els.videoOverlay) {
      state.els.videoOverlay.classList.remove('is-open');
    }
    updatePlaybackUI();
  }

  function togglePlayback() {
    if (state.pulledShelfIdx === -1) return;
    if (state.isPlaying) {
      stopAllPlayback();
      return;
    }

    var record = SHELF_RECORDS[state.pulledShelfIdx];
    var media = getAssignedMedia(record);
    state.isPlaying = true;

    if (media && media.mediaType === 'video' && state.videoEl) {
      SynthEngine.stopImmediate();
      if (state.audioEl) state.audioEl.pause();
      state.videoEl.src = media.mediaUrl;
      state.videoEl.play().catch(function () {});
      if (state.els.videoOverlay) state.els.videoOverlay.classList.add('is-open');
      if (state.els.videoLabel) state.els.videoLabel.textContent = record.title + ' — Video';
    } else if (media && media.mediaType === 'audio' && state.audioEl) {
      SynthEngine.stopImmediate();
      if (state.els.videoOverlay) state.els.videoOverlay.classList.remove('is-open');
      state.audioEl.src = media.mediaUrl;
      state.audioEl.play().catch(function () {
        SynthEngine.start(record.shelfIndex);
      });
    } else {
      if (state.els.videoOverlay) state.els.videoOverlay.classList.remove('is-open');
      SynthEngine.start(record.shelfIndex);
    }

    updatePlaybackUI();
  }

  function updatePlaybackUI() {
    if (state.els.pulledScene) {
      state.els.pulledScene.classList.toggle('is-playing', state.isPlaying);
    }
    if (state.els.vinylDisc) {
      state.els.vinylDisc.classList.toggle('is-spinning', state.isPlaying);
    }
    if (state.els.playerCard) {
      state.els.playerCard.classList.toggle('is-playing', state.isPlaying);
    }
    if (state.els.playBtn) {
      state.els.playBtn.innerHTML = state.isPlaying
        ? '<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><rect x="2" y="1.5" width="3" height="9" rx="0.7"/><rect x="7" y="1.5" width="3" height="9" rx="0.7"/></svg>'
        : '<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><path d="M3 1.6v8.8l7.5-4.4L3 1.6z"/></svg>';
      state.els.playBtn.setAttribute('aria-label', state.isPlaying ? 'Pause' : 'Play');
    }
  }

  // =========================================================================
  // Pulling & Returning a Record
  // =========================================================================
  function pullRecord(shelfIndex) {
    if (shelfIndex < 0 || shelfIndex >= SHELF_RECORDS.length) return;
    var record = SHELF_RECORDS[shelfIndex];

    // If clicking already pulled record, return it to shelf
    if (state.pulledShelfIdx === shelfIndex) {
      returnRecord();
      return;
    }

    var wasPlaying = state.isPlaying;
    stopAllPlayback();

    state.pulledShelfIdx = shelfIndex;

    // Update spine pulled state
    var spineEls = state.els.shelf.children;
    for (var i = 0; i < spineEls.length; i++) {
      spineEls[i].classList.toggle('is-pulled', i === shelfIndex);
    }

    // Hide cover row & hint
    if (state.els.coverRowWrap) state.els.coverRowWrap.classList.add('is-hidden');
    if (state.els.hint) state.els.hint.classList.add('is-hidden');

    // Render sleeve artwork (illustrated photo or procedural canvas)
    var sleeveEl = state.els.sleeve;
    // Keep close button
    var closeBtn = state.els.sleeveClose;
    sleeveEl.innerHTML = '';
    if (record.coverUrl) {
      var img = document.createElement('img');
      img.src = record.coverUrl;
      img.alt = record.title;
      img.onerror = function () {
        var fallback = document.createElement('canvas');
        drawProceduralSleeve(fallback, Object.assign({}, record, { motif: (record.illustratedIndex >= 0 ? record.illustratedIndex : record.shelfIndex) % 8 }));
        sleeveEl.replaceChild(fallback, img);
      };
      sleeveEl.appendChild(img);
    } else {
      var cvs = document.createElement('canvas');
      drawProceduralSleeve(cvs, record);
      sleeveEl.appendChild(cvs);
    }
    sleeveEl.appendChild(closeBtn);

    // Vinyl label color & text
    var isLight = getLuminance(record.color) > 0.45;
    state.els.vinylLabel.style.background = record.color;
    state.els.vinylLabel.style.color = isLight ? '#17181c' : '#f3f1eb';
    state.els.vinylLabelText.textContent = record.title;

    // Title block
    state.els.titleEyebrow.textContent = record.artist + ' · ' + record.year;
    state.els.titleHeading.textContent = record.title;
    state.els.titleSub.textContent = 'Grade ' + record.grade + '  ·  ' + record.price;

    // Player card
    state.els.trackName.textContent = record.firstTrack;
    var assigned = getAssignedMedia(record);
    state.els.trackSource.textContent = assigned
      ? (assigned.mediaType === 'video' ? 'Video: ' : 'Audio: ') + assigned.mediaUrl.split('/').pop()
      : 'Web Audio Synth';
    state.els.mediaBtn.classList.toggle('has-media', Boolean(assigned));

    // Activate scene
    state.els.pulledScene.classList.add('is-active');
    state.els.pulledScene.classList.remove('is-vinyl-out');

    // Unfold 260x260 sleeve from clicked spine in 0.82s cubic-bezier(.3, .7, .2, 1)
    // Midpoint (~0.5) is ~1/4 wide and most of height
    var spineEl = spineEls[shelfIndex];
    if (spineEl && sleeveEl.animate) {
      var spineRect = spineEl.getBoundingClientRect();
      var sleeveRect = sleeveEl.getBoundingClientRect();
      var scale = parseFloat(state.els.viewport.style.getPropertyValue('--rw-scale')) || 1;
      var dx = (spineRect.left + spineRect.width / 2 - (sleeveRect.left + sleeveRect.width / 2)) / scale;
      var dy = (spineRect.top + spineRect.height / 2 - (sleeveRect.top + sleeveRect.height / 2)) / scale;

      sleeveEl.animate(
        [
          {
            transform: 'translate(' + dx + 'px, ' + dy + 'px) scaleX(0.07) scaleY(0.42)',
            opacity: 0.65
          },
          {
            offset: 0.5,
            transform: 'translate(' + (dx * 0.22) + 'px, ' + (dy * 0.18) + 'px) scaleX(0.25) scaleY(0.88)',
            opacity: 0.95
          },
          {
            transform: 'translate(0px, 0px) scaleX(1) scaleY(1)',
            opacity: 1
          }
        ],
        {
          duration: 820,
          easing: 'cubic-bezier(0.3, 0.7, 0.2, 1)',
          fill: 'both'
        }
      );
    }

    // Slide vinyl 128px right (0.8s) and fade in tonearm at -8deg
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        if (state.pulledShelfIdx === shelfIndex) {
          state.els.pulledScene.classList.add('is-vinyl-out');
        }
      });
    });

    if (wasPlaying) {
      togglePlayback();
    }
  }

  function returnRecord() {
    stopAllPlayback();
    state.pulledShelfIdx = -1;
    var spineEls = state.els.shelf.children;
    for (var i = 0; i < spineEls.length; i++) {
      spineEls[i].classList.remove('is-pulled');
    }
    if (state.els.pulledScene) {
      state.els.pulledScene.classList.remove('is-active', 'is-vinyl-out', 'is-playing');
    }
    if (state.els.mediaModal) {
      state.els.mediaModal.classList.remove('is-open');
    }
    if (state.els.hint) {
      state.els.hint.classList.remove('is-hidden');
    }
    setMode(state.mode);
  }

  function stepPulledRecord(dir) {
    if (state.pulledShelfIdx === -1) return;
    var next = (state.pulledShelfIdx + dir + SHELF_RECORDS.length) % SHELF_RECORDS.length;
    pullRecord(next);
  }

  // =========================================================================
  // Backend /api/media Integration (Assign, Upload, Record)
  // =========================================================================
  function fetchMediaLibrary() {
    if (window.location.protocol === 'file:') return Promise.resolve();
    return fetch('/api/media')
      .then(function (res) {
        var ct = res.headers.get('content-type') || '';
        if (!res.ok || ct.indexOf('application/json') === -1) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        state.mediaLibrary = {
          audio: Array.isArray(data.audio) ? data.audio : [],
          video: Array.isArray(data.video) ? data.video : [],
          assignments: data.assignments || {}
        };
        renderMediaList();
      })
      .catch(function () {
        // Offline or server not running — gracefully keep empty library
      });
  }

  function assignMediaToCurrent(mediaUrl, mediaType) {
    if (state.pulledShelfIdx === -1) return;
    var record = SHELF_RECORDS[state.pulledShelfIdx];
    state.mediaLibrary.assignments[record.id] = { mediaUrl: mediaUrl, mediaType: mediaType };

    fetch('/api/media/assign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ recordId: record.id, mediaUrl: mediaUrl, mediaType: mediaType })
    }).catch(function () {});

    state.els.trackSource.textContent =
      (mediaType === 'video' ? 'Video: ' : 'Audio: ') + mediaUrl.split('/').pop();
    state.els.mediaBtn.classList.add('has-media');
    renderMediaList();

    if (state.isPlaying) {
      stopAllPlayback();
      togglePlayback();
    }
  }

  function renderMediaList() {
    var listEl = state.els.mediaList;
    if (!listEl) return;
    listEl.innerHTML = '';

    var currentRecord = state.pulledShelfIdx >= 0 ? SHELF_RECORDS[state.pulledShelfIdx] : null;
    var currentAssigned = currentRecord ? getAssignedMedia(currentRecord) : null;

    // Option to revert to built-in Web Audio synth
    var synthBtn = document.createElement('button');
    synthBtn.type = 'button';
    synthBtn.className = 'rw-media-item' + (!currentAssigned ? ' is-assigned' : '');
    synthBtn.innerHTML = '<span class="rw-media-item-name">Built-in Vinyl Synth</span><span>SYNTH</span>';
    synthBtn.addEventListener('click', function () {
      if (!currentRecord) return;
      delete state.mediaLibrary.assignments[currentRecord.id];
      fetch('/api/media/assign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recordId: currentRecord.id, mediaUrl: '', mediaType: '' })
      }).catch(function () {});
      state.els.trackSource.textContent = 'Web Audio Synth';
      state.els.mediaBtn.classList.remove('has-media');
      renderMediaList();
      if (state.isPlaying) {
        stopAllPlayback();
        togglePlayback();
      }
    });
    listEl.appendChild(synthBtn);

    var addItems = function (arr, type, prefix) {
      arr.forEach(function (item) {
        var name = typeof item === 'string' ? item : item.name || item.url || '';
        var url = typeof item === 'string'
          ? (item.startsWith('/') ? item : prefix + item)
          : (item.url || prefix + name);
        var btn = document.createElement('button');
        btn.type = 'button';
        var isAssigned = currentAssigned && currentAssigned.mediaUrl === url;
        btn.className = 'rw-media-item' + (isAssigned ? ' is-assigned' : '');
        btn.innerHTML =
          '<span class="rw-media-item-name">' + name.split('/').pop() + '</span>' +
          '<span>' + type.toUpperCase() + '</span>';
        btn.addEventListener('click', function () {
          assignMediaToCurrent(url, type);
        });
        listEl.appendChild(btn);
      });
    };

    addItems(state.mediaLibrary.audio, 'audio', '/media/audio/');
    addItems(state.mediaLibrary.video, 'video', '/media/video/');
  }

  function uploadMediaBlob(blob, filename, mediaType) {
    if (state.els.mediaStatus) state.els.mediaStatus.textContent = 'Uploading ' + filename + '...';
    var reader = new FileReader();
    reader.onload = function () {
      var base64 = String(reader.result || '').split(',')[1] || '';
      fetch('/api/media/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: filename, mediaType: mediaType, data: base64 })
      })
        .then(function (r) {
          if (!r.ok) throw new Error('Upload failed');
          return r.json();
        })
        .then(function (info) {
          var url = info.url || ('/media/' + mediaType + '/' + filename);
          if (state.els.mediaStatus) state.els.mediaStatus.textContent = 'Saved ' + filename;
          return fetchMediaLibrary().then(function () {
            assignMediaToCurrent(url, mediaType);
          });
        })
        .catch(function () {
          if (state.els.mediaStatus) state.els.mediaStatus.textContent = 'Upload failed (server offline?)';
        });
    };
    reader.readAsDataURL(blob);
  }

  function toggleMicRecording() {
    if (state.isRecording && state.mediaRecorder) {
      state.mediaRecorder.stop();
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (state.els.mediaStatus) state.els.mediaStatus.textContent = 'Microphone unavailable';
      return;
    }
    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(function (stream) {
        state.recordedChunks = [];
        var rec = new MediaRecorder(stream);
        state.mediaRecorder = rec;
        state.isRecording = true;
        if (state.els.recBtn) {
          state.els.recBtn.classList.add('is-recording');
          state.els.recBtn.textContent = 'Stop Rec';
        }
        if (state.els.mediaStatus) state.els.mediaStatus.textContent = 'Recording audio...';

        rec.ondataavailable = function (e) {
          if (e.data && e.data.size > 0) state.recordedChunks.push(e.data);
        };
        rec.onstop = function () {
          state.isRecording = false;
          stream.getTracks().forEach(function (t) { t.stop(); });
          if (state.els.recBtn) {
            state.els.recBtn.classList.remove('is-recording');
            state.els.recBtn.textContent = 'Record Audio';
          }
          var blob = new Blob(state.recordedChunks, { type: 'audio/webm' });
          var slug = state.pulledShelfIdx >= 0 ? SHELF_RECORDS[state.pulledShelfIdx].id : 'clip';
          var fname = slug + '-' + Date.now() + '.webm';
          uploadMediaBlob(blob, fname, 'audio');
        };
        rec.start();
      })
      .catch(function () {
        if (state.els.mediaStatus) state.els.mediaStatus.textContent = 'Microphone permission denied';
      });
  }

  // =========================================================================
  // DOM Construction & Events
  // =========================================================================
  function buildDOM(container) {
    container.innerHTML = [
      '<div class="rw-viewport">',
      '  <div class="rw-canvas">',
      '    <div class="rw-room-ledge-shadow"></div>',
      '    <div class="rw-wall">',
      '      <header class="rw-header">',
      '        <div class="rw-header-left"></div>',
      '        <div class="rw-header-right">',
      '          <div class="rw-weather">',
      '            <span class="rw-weather-temp">18°C</span>',
      '            <span class="rw-weather-desc">Little bit cloudy</span>',
      '          </div>',
      '          <div class="rw-clock-wrap">',
      '            <span class="rw-clock-time">00:00</span>',
      '            <span class="rw-clock-date">Monday 30 November</span>',
      '          </div>',
      '          <span class="rw-header-rule" aria-hidden="true"></span>',
      '          <button type="button" class="rw-bell-btn" aria-label="Notifications">',
      '            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">',
      '              <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/>',
      '              <path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
      '            </svg>',
      '          </button>',
      '        </div>',
      '      </header>',
      '      <div class="rw-mode-toggle-wrap">',
      '        <div class="rw-mode-toggle" role="tablist" aria-label="View mode">',
      '          <button type="button" class="rw-mode-btn is-active" data-mode="wall">Wall</button>',
      '          <button type="button" class="rw-mode-btn" data-mode="shelf">Shelf</button>',
      '        </div>',
      '      </div>',
      '      <div class="rw-stage">',
      '        <div class="rw-cover-row-wrap">',
      '          <div class="rw-cover-track">',
      '            <div class="rw-cover-strip"></div>',
      '          </div>',
      '          <div class="rw-cover-caption">',
      '            <div class="rw-cover-caption-title"></div>',
      '            <div class="rw-cover-caption-meta"></div>',
      '          </div>',
      '        </div>',
      '        <div class="rw-pulled-scene">',
      '          <div class="rw-turntable-wrap">',
      '            <div class="rw-vinyl-wrap">',
      '              <div class="rw-vinyl-disc">',
      '                <div class="rw-vinyl-sheen"></div>',
      '                <div class="rw-vinyl-label">',
      '                  <span class="rw-vinyl-label-text"></span>',
      '                  <span class="rw-vinyl-spindle"></span>',
      '                </div>',
      '              </div>',
      '            </div>',
      '            <svg class="rw-tonearm" viewBox="0 0 48 184" fill="none">',
      '              <circle cx="24" cy="18" r="11" fill="#2b2d35" stroke="rgba(255,255,255,0.28)" stroke-width="1.5"/>',
      '              <circle cx="24" cy="18" r="4" fill="#d9d7d0"/>',
      '              <path d="M24 24 L24 128 L16 164" stroke="#23252c" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
      '              <rect x="10" y="158" width="11" height="18" rx="2" transform="rotate(14 15 167)" fill="#17181c"/>',
      '            </svg>',
      '            <div class="rw-sleeve">',
      '              <button type="button" class="rw-sleeve-close-hint" aria-label="Return record to shelf">&times;</button>',
      '            </div>',
      '          </div>',
      '          <div class="rw-title-block">',
      '            <div class="rw-title-eyebrow"></div>',
      '            <h2 class="rw-title-heading"></h2>',
      '            <div class="rw-title-sub"></div>',
      '          </div>',
      '          <div class="rw-player-card">',
      '            <div class="rw-player-top">',
      '              <div class="rw-player-track">',
      '                <div class="rw-player-track-name"></div>',
      '                <div class="rw-player-track-source">Web Audio Synth</div>',
      '              </div>',
      '              <div class="rw-eq" aria-hidden="true"><span></span><span></span><span></span><span></span></div>',
      '            </div>',
      '            <div class="rw-player-controls">',
      '              <div class="rw-transport">',
      '                <button type="button" class="rw-ctrl-btn rw-prev-btn" aria-label="Previous record">',
      '                  <svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor"><path d="M2 2h1.6v8H2V2zm2.6 4L10 2v8L4.6 6z"/></svg>',
      '                </button>',
      '                <button type="button" class="rw-ctrl-btn is-play rw-play-btn" aria-label="Play">',
      '                  <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><path d="M3 1.6v8.8l7.5-4.4L3 1.6z"/></svg>',
      '                </button>',
      '                <button type="button" class="rw-ctrl-btn rw-next-btn" aria-label="Next record">',
      '                  <svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor"><path d="M10 2H8.4v8H10V2zM7.4 6L2 2v8l5.4-4z"/></svg>',
      '                </button>',
      '              </div>',
      '              <button type="button" class="rw-media-btn">Media</button>',
      '            </div>',
      '          </div>',
      '          <div class="rw-video-overlay">',
      '            <video playsinline controls></video>',
      '            <div class="rw-video-bar">',
      '              <span class="rw-video-label">Video</span>',
      '              <button type="button" class="rw-video-close" aria-label="Close video">&times;</button>',
      '            </div>',
      '          </div>',
      '          <div class="rw-media-modal">',
      '            <div class="rw-media-modal-head">',
      '              <span class="rw-media-modal-title">Assign or Record Media</span>',
      '              <button type="button" class="rw-media-modal-close">&times;</button>',
      '            </div>',
      '            <div class="rw-media-actions">',
      '              <label class="rw-media-action-btn">Upload File<input type="file" class="rw-media-file-input" accept="audio/*,video/*" hidden /></label>',
      '              <button type="button" class="rw-media-action-btn rw-rec-btn">Record Audio</button>',
      '            </div>',
      '            <div class="rw-media-list"></div>',
      '            <div class="rw-media-status">Select a file or record a voice/vinyl clip.</div>',
      '          </div>',
      '        </div>',
      '        <div class="rw-hint">Pull a record from the shelf</div>',
      '      </div>',
      '      <div class="rw-toast"></div>',
      '    </div>',
      '    <div class="rw-shelf" aria-label="Record Shelf"></div>',
      '  </div>',
      '</div>'
    ].join('\n');

    state.els = {
      viewport: container.querySelector('.rw-viewport'),
      canvas: container.querySelector('.rw-canvas'),
      wall: container.querySelector('.rw-wall'),
      bellBtn: container.querySelector('.rw-bell-btn'),
      clockTime: container.querySelector('.rw-clock-time'),
      clockDate: container.querySelector('.rw-clock-date'),
      btnWall: container.querySelector('[data-mode="wall"]'),
      btnShelf: container.querySelector('[data-mode="shelf"]'),
      coverRowWrap: container.querySelector('.rw-cover-row-wrap'),
      coverTrack: container.querySelector('.rw-cover-track'),
      coverStrip: container.querySelector('.rw-cover-strip'),
      coverCaptionTitle: container.querySelector('.rw-cover-caption-title'),
      coverCaptionMeta: container.querySelector('.rw-cover-caption-meta'),
      pulledScene: container.querySelector('.rw-pulled-scene'),
      sleeve: container.querySelector('.rw-sleeve'),
      sleeveClose: container.querySelector('.rw-sleeve-close-hint'),
      vinylDisc: container.querySelector('.rw-vinyl-disc'),
      vinylLabel: container.querySelector('.rw-vinyl-label'),
      vinylLabelText: container.querySelector('.rw-vinyl-label-text'),
      titleEyebrow: container.querySelector('.rw-title-eyebrow'),
      titleHeading: container.querySelector('.rw-title-heading'),
      titleSub: container.querySelector('.rw-title-sub'),
      playerCard: container.querySelector('.rw-player-card'),
      trackName: container.querySelector('.rw-player-track-name'),
      trackSource: container.querySelector('.rw-player-track-source'),
      prevBtn: container.querySelector('.rw-prev-btn'),
      playBtn: container.querySelector('.rw-play-btn'),
      nextBtn: container.querySelector('.rw-next-btn'),
      mediaBtn: container.querySelector('.rw-media-btn'),
      videoOverlay: container.querySelector('.rw-video-overlay'),
      videoLabel: container.querySelector('.rw-video-label'),
      videoClose: container.querySelector('.rw-video-close'),
      mediaModal: container.querySelector('.rw-media-modal'),
      mediaModalClose: container.querySelector('.rw-media-modal-close'),
      mediaFileInput: container.querySelector('.rw-media-file-input'),
      recBtn: container.querySelector('.rw-rec-btn'),
      mediaList: container.querySelector('.rw-media-list'),
      mediaStatus: container.querySelector('.rw-media-status'),
      hint: container.querySelector('.rw-hint'),
      toast: container.querySelector('.rw-toast'),
      shelf: container.querySelector('.rw-shelf')
    };

    state.audioEl = new Audio();
    state.audioEl.addEventListener('ended', function () {
      state.isPlaying = false;
      updatePlaybackUI();
    });
    state.videoEl = container.querySelector('.rw-video-overlay video');
    state.videoEl.addEventListener('ended', function () {
      state.isPlaying = false;
      updatePlaybackUI();
    });

    // Populate 12 Illustrated Covers in Wall View Row
    ILLUSTRATED_ALBUMS.forEach(function (album, idx) {
      var item = document.createElement('div');
      item.className = 'rw-cover-item';
      var img = document.createElement('img');
      img.src = album.coverUrl;
      img.alt = album.title;
      img.loading = 'eager';
      img.onerror = function () {
        var cvs = document.createElement('canvas');
        drawProceduralSleeve(cvs, Object.assign({}, album, { motif: idx % 5, shelfIndex: idx }));
        item.replaceChild(cvs, img);
      };
      item.appendChild(img);

      item.addEventListener('click', function () {
        if (state.coverDragged) return;
        if (state.focusedIllusIdx === idx) {
          // Clicking focused cover pulls its spine onto the wall
          var matchIdx = SHELF_RECORDS.findIndex(function (r) { return r.id === album.id; });
          if (matchIdx !== -1) pullRecord(matchIdx);
        } else {
          state.focusedIllusIdx = idx;
          updateCoverRowPosition();
        }
      });

      state.els.coverStrip.appendChild(item);
    });

    // Populate 44 Spines on Ledge
    SHELF_RECORDS.forEach(function (rec, idx) {
      var spine = document.createElement('div');
      spine.className = 'rw-spine';
      spine.style.height = rec.height + 'px';
      spine.style.backgroundColor = rec.color;
      spine.style.setProperty('--rw-lean', rec.lean.toFixed(2) + 'deg');

      var isLight = getLuminance(rec.color) > 0.45;
      spine.style.color = isLight ? '#17181c' : '#f3f1eb';

      var label = document.createElement('span');
      label.className = 'rw-spine-label';
      label.textContent = rec.title + ' — ' + rec.artist;

      var glyph = document.createElement('span');
      glyph.className = 'rw-spine-glyph';

      var tooltip = document.createElement('div');
      tooltip.className = 'rw-spine-tooltip';
      tooltip.textContent = rec.artist + ' — ' + rec.title + ' (' + rec.year + ' · ' + rec.grade + ' · ' + rec.price + ')';

      spine.appendChild(label);
      spine.appendChild(glyph);
      spine.appendChild(tooltip);

      spine.addEventListener('click', function () {
        pullRecord(idx);
      });

      state.els.shelf.appendChild(spine);
    });

    // Header & Toggle Listeners
    state.els.bellBtn.addEventListener('click', function () {
      showToast('12 illustrated pressings · 32 archive sleeves on ledge');
    });
    state.els.btnWall.addEventListener('click', function () {
      if (state.pulledShelfIdx !== -1) returnRecord();
      setMode('wall');
    });
    state.els.btnShelf.addEventListener('click', function () {
      setMode('shelf');
    });

    // Cover Row Drag & Wheel
    var dragStartX = 0;
    var isDragging = false;
    state.coverDragged = false;

    state.els.coverTrack.addEventListener('pointerdown', function (e) {
      isDragging = true;
      state.coverDragged = false;
      dragStartX = e.clientX;
      state.els.coverStrip.classList.add('is-dragging');
      state.els.coverTrack.setPointerCapture(e.pointerId);
    });

    state.els.coverTrack.addEventListener('pointermove', function (e) {
      if (!isDragging) return;
      var delta = e.clientX - dragStartX;
      if (Math.abs(delta) > 5) state.coverDragged = true;
      var scale = parseFloat(state.els.viewport.style.getPropertyValue('--rw-scale')) || 1;
      updateCoverRowPosition(delta / scale);
    });

    var endDrag = function (e) {
      if (!isDragging) return;
      isDragging = false;
      state.els.coverStrip.classList.remove('is-dragging');
      var scale = parseFloat(state.els.viewport.style.getPropertyValue('--rw-scale')) || 1;
      var delta = (e.clientX - dragStartX) / scale;
      var stepShift = Math.round(-delta / 129);
      if (stepShift !== 0) {
        state.focusedIllusIdx = Math.max(0, Math.min(ILLUSTRATED_ALBUMS.length - 1, state.focusedIllusIdx + stepShift));
      }
      updateCoverRowPosition();
      setTimeout(function () { state.coverDragged = false; }, 50);
    };

    state.els.coverTrack.addEventListener('pointerup', endDrag);
    state.els.coverTrack.addEventListener('pointercancel', endDrag);

    var wheelLock = 0;
    state.els.coverRowWrap.addEventListener('wheel', function (e) {
      e.preventDefault();
      var now = Date.now();
      if (now - wheelLock < 140) return;
      var delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 8) return;
      wheelLock = now;
      state.focusedIllusIdx = Math.max(
        0,
        Math.min(ILLUSTRATED_ALBUMS.length - 1, state.focusedIllusIdx + (delta > 0 ? 1 : -1))
      );
      updateCoverRowPosition();
    }, { passive: false });

    // Pulled Scene Controls
    state.els.sleeveClose.addEventListener('click', function (e) {
      e.stopPropagation();
      returnRecord();
    });
    state.els.sleeve.addEventListener('click', function () {
      returnRecord();
    });
    state.els.playBtn.addEventListener('click', togglePlayback);
    state.els.prevBtn.addEventListener('click', function () { stepPulledRecord(-1); });
    state.els.nextBtn.addEventListener('click', function () { stepPulledRecord(1); });

    state.els.videoClose.addEventListener('click', function () {
      stopAllPlayback();
    });

    // Media Modal Controls
    state.els.mediaBtn.addEventListener('click', function () {
      state.els.mediaModal.classList.toggle('is-open');
      if (state.els.mediaModal.classList.contains('is-open')) {
        fetchMediaLibrary();
      }
    });
    state.els.mediaModalClose.addEventListener('click', function () {
      state.els.mediaModal.classList.remove('is-open');
    });
    state.els.mediaFileInput.addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var mType = file.type.startsWith('video') ? 'video' : 'audio';
      uploadMediaBlob(file, file.name, mType);
      e.target.value = '';
    });
    state.els.recBtn.addEventListener('click', toggleMicRecording);
  }

  function onKeyDown(e) {
    if (!state.active) return;
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;

    if (e.key === 'Escape') {
      if (state.els.mediaModal && state.els.mediaModal.classList.contains('is-open')) {
        state.els.mediaModal.classList.remove('is-open');
      } else if (state.pulledShelfIdx !== -1) {
        returnRecord();
      }
      return;
    }

    if (e.key === ' ' && state.pulledShelfIdx !== -1) {
      e.preventDefault();
      togglePlayback();
      return;
    }

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (state.pulledShelfIdx !== -1) {
        stepPulledRecord(-1);
      } else if (state.mode === 'wall') {
        state.focusedIllusIdx = Math.max(0, state.focusedIllusIdx - 1);
        updateCoverRowPosition();
      }
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      if (state.pulledShelfIdx !== -1) {
        stepPulledRecord(1);
      } else if (state.mode === 'wall') {
        state.focusedIllusIdx = Math.min(ILLUSTRATED_ALBUMS.length - 1, state.focusedIllusIdx + 1);
        updateCoverRowPosition();
      }
    }
  }

  // =========================================================================
  // Public Section Lifecycle
  // =========================================================================
  window.RecordsSection = {
    mount: function (container) {
      if (!container) return;
      state.container = container;
      buildDOM(container);
      updateClock();
      updateLayout();
      fetchMediaLibrary();
      window.addEventListener('resize', updateLayout);
    },

    onShow: function () {
      state.active = true;
      updateClock();
      updateLayout();
      requestAnimationFrame(updateLayout);
      if (!state.clockTimer) {
        state.clockTimer = window.setInterval(updateClock, 15000);
      }
      window.addEventListener('keydown', onKeyDown);
      fetchMediaLibrary();
    },

    onHide: function () {
      state.active = false;
      stopAllPlayback();
      if (state.clockTimer) {
        clearInterval(state.clockTimer);
        state.clockTimer = null;
      }
      window.removeEventListener('keydown', onKeyDown);
    }
  };
})();
