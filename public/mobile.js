(function () {
  'use strict';

  var currentSlide = 0;
  var roomToneActive = false;
  var sampleSeconds = 0;
  var sampleTimer = null;
  var audioCtx = null;
  var ambientGain = null;
  var quoteIdx = 0;

  var ARCHIVE_QUOTES = [
    {
      text: '“Do not judge the whole of life by the emotional weather of one afternoon.”',
      author: '— The Sunlit Almanac · Happiness'
    },
    {
      text: '“Unlike loneliness, solitude is chosen space—a clear pane of glass between the noise of the street and the quiet growth of thought.”',
      author: '— Winter Conservatory · Solitude'
    },
    {
      text: '“Gratitude turns what we already have into enough.”',
      author: '— Golden Hour Tapes · Gratitude'
    },
    {
      text: '“Grief is not a weakness to outrun; it is the measure of what mattered enough to leave a mark.”',
      author: '— Letters to the Rain · Sorrow'
    },
    {
      text: '“Courage rarely arrives as a roar. Most mornings, it is simply stepping onto the crossing before the fog clears.”',
      author: '— The Iron Crossing · Courage'
    },
    {
      text: '“Wonder asks you to slow your pace until the ordinary reveals its quiet geometry.”',
      author: '— Atlas of Small Miracles · Wonder'
    },
    {
      text: '“Memory is not a photograph kept flat in a drawer; it changes its light every time you hold it up.”',
      author: '— Salt & Aperture · Memory'
    },
    {
      text: '“Patience is refusing to mistake a slow season for a wasted one.”',
      author: '— The Slow Meridian · Patience'
    },
    {
      text: '“Forgiveness is opening the window after a long winter—not to forget the cold, but to let fresh air back inside.”',
      author: '— Open Windows · Forgiveness'
    },
    {
      text: '“Silence is not the absence of something to say; it is the room where honest thoughts finally settle.”',
      author: '— Noon in Ashes · Silence'
    }
  ];

  var MOBILE_RECORDS = [
    { id: 'rec-01', title: 'Midnight Piano', sub: 'Upright Tape', img: '/assets/records/rec-01.jpg', freq: 196.0 },
    { id: 'rec-02', title: 'Rain on Conservatory', sub: 'Field Recording', img: '/assets/records/rec-02.jpg', freq: 220.0 },
    { id: 'rec-03', title: 'Quarter-Inch Dusk', sub: 'Analog Reel', img: '/assets/records/rec-03.jpg', freq: 246.94 },
    { id: 'rec-04', title: 'Solitude in E Minor', sub: 'Piano Sketch', img: '/assets/records/rec-04.jpg', freq: 164.81 },
    { id: 'rec-05', title: 'Harbor Fog Bell', sub: 'Ambient Drone', img: '/assets/records/rec-05.jpg', freq: 174.61 },
    { id: 'rec-06', title: 'Paper & Needle', sub: 'Vinyl Groove', img: '/assets/records/rec-06.jpg', freq: 261.63 },
    { id: 'rec-07', title: 'After the Lecture', sub: 'Room Tone', img: '/assets/records/rec-07.jpg', freq: 293.66 },
    { id: 'rec-08', title: 'Slow Meridian', sub: 'Warm Synth', img: '/assets/records/rec-08.jpg', freq: 185.0 },
    { id: 'rec-09', title: 'Open Windows', sub: 'Morning Air', img: '/assets/records/rec-09.jpg', freq: 233.08 },
    { id: 'rec-10', title: 'Noon in Ashes', sub: 'Minimalist Tape', img: '/assets/records/rec-10.jpg', freq: 146.83 },
    { id: 'rec-11', title: 'Climbing Glass', sub: 'Pulse Study', img: '/assets/records/rec-11.jpg', freq: 277.18 },
    { id: 'rec-12', title: 'Golden Hour Tapes', sub: 'Closing Reel', img: '/assets/records/rec-12.jpg', freq: 207.65 },
    { id: 'yt-playlist', title: 'Curated Playlist', sub: 'YouTube Stream', img: '/assets/records/yt-playlist.jpg?v=20261216p', isYouTube: true }
  ];
  var DEFAULT_YT_PLAYLIST = 'https://youtube.com/playlist?list=PL5I2WlqO6_vKl7uCi0EnUbE06ZoqMP_0q';
  var YT_STORAGE_KEY = 'personal_archive_yt_playlist_v1';
  var mobAudioIdx = 0;
  var mobAudioPlaying = false;
  var mobYouTubeActive = false;
  var mobYouTubePaused = false;
  var mobYouTubeTab = 'playlist';
  var mobYouTubeMinimized = false;
  var mobAudioOsc = [];
  var mobAudioGain = null;
  var mobHtmlAudio = null;
  var activePlayMobAudio = null;

  function isMobileMode() {
    return Boolean(window.ArchiveDevice && typeof window.ArchiveDevice.isMobile === 'function' && window.ArchiveDevice.isMobile());
  }

  function ensureHtmlAudio() {
    if (!mobHtmlAudio) {
      mobHtmlAudio = new Audio();
      mobHtmlAudio.preload = 'auto';
      mobHtmlAudio.addEventListener('ended', function () {
        if (window.ArchiveMobile && window.ArchiveMobile.nextTrack) {
          window.ArchiveMobile.nextTrack();
        }
      });
    }
    return mobHtmlAudio;
  }

  function sendYouTubeCommand(func) {
    var frame = document.getElementById('mob-yt-iframe');
    if (!frame || !frame.contentWindow) return;
    frame.contentWindow.postMessage(JSON.stringify({
      event: 'command',
      func: func,
      args: []
    }), '*');
  }

  function updateMediaSession(title, artist) {
    if (!('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: title || 'Personal Archive Audio',
        artist: artist || 'Personal Archive Studio',
        artwork: [{ src: '/assets/app-icon-192.png', sizes: '192x192', type: 'image/png' }]
      });
      navigator.mediaSession.setActionHandler('play', function () {
        if (mobYouTubeActive) {
          mobYouTubePaused = false;
          sendYouTubeCommand('playVideo');
        }
      });
      navigator.mediaSession.setActionHandler('pause', function () {
        if (mobYouTubeActive) {
          mobYouTubePaused = true;
          sendYouTubeCommand('pauseVideo');
        }
      });
      navigator.mediaSession.setActionHandler('previoustrack', function () {
        if (mobYouTubeActive) sendYouTubeCommand('previousVideo');
      });
      navigator.mediaSession.setActionHandler('nexttrack', function () {
        if (mobYouTubeActive) sendYouTubeCommand('nextVideo');
      });
    } catch (_) {}
  }

  function getYouTubeListId() {
    var raw = DEFAULT_YT_PLAYLIST;
    try {
      var saved = localStorage.getItem(YT_STORAGE_KEY);
      if (saved) raw = saved;
    } catch (_) {}
    var m = String(raw).match(/[?&]list=([a-zA-Z0-9_-]+)/);
    return m ? m[1] : 'PL5I2WlqO6_vKl7uCi0EnUbE06ZoqMP_0q';
  }

  function isAppInstalled() {
    try {
      var ua = (window.navigator && window.navigator.userAgent) || '';
      if (/;\s*wv\)/i.test(ua) || ua.indexOf('PersonalArchiveAndroid') !== -1) return true;
      if (document.referrer && document.referrer.indexOf('android-app://') === 0) return true;
    } catch (_) {}
    return false;
  }

  function hideDownloadCards() {
    var cards = document.querySelectorAll('.app-download-card');
    for (var i = 0; i < cards.length; i++) {
      cards[i].style.display = 'none';
    }
  }

  window.addEventListener('archive:pwa-installed', function () {
    try { localStorage.setItem('archive_app_installed', '1'); } catch (_) {}
    hideDownloadCards();
  });

  var GH_RELEASE_URL = 'https://github.com/ajaybhaaya/personal-archive-studio/releases/latest';
  var GH_APK_URL = 'https://github.com/ajaybhaaya/personal-archive-studio/releases/latest/download/app-debug.apk';

  function renderAndroidDownloadMarkup(prefix) {
    if (isAppInstalled()) return '';
    return [
      '<div class="app-download-card">',
      '  <img class="app-download-icon" src="/assets/app-icon-192.png?v=20261216n" alt="Personal Archive Studio Android App Icon" width="68" height="68" />',
      '  <div class="app-download-meta">',
      '    <span class="mob-kicker">ANDROID MOBILE APPLICATION</span>',
      '    <h3 class="app-download-title">Personal Archive Studio</h3>',
      '    <p class="app-download-desc">Download the native Android APK directly from GitHub Releases and install it on your phone.</p>',
      '    <div class="app-download-actions">',
      '      <a class="mob-pill-btn is-primary" href="' + GH_APK_URL + '" target="_blank" rel="noopener" style="text-decoration:none;display:inline-flex;align-items:center;justify-content:center;">Download Android APK</a>',
      '      <a class="mob-pill-btn" href="https://github.com/ajaybhaaya" target="_blank" rel="noopener" style="text-decoration:none;display:inline-flex;align-items:center;justify-content:center;">GitHub Projects</a>',
      '    </div>',
      '    <div class="app-download-status" id="android-dl-status-' + prefix + '"></div>',
      '  </div>',
      '</div>'
    ].join('\n');
  }

  function buildMobileHome(container) {
    if (!isMobileMode()) return;
    if (!container || container.querySelector('#mobile-home-shell')) return;

    var shell = document.createElement('div');
    shell.id = 'mobile-home-shell';
    shell.innerHTML = [
      '<section class="mob-carousel-wrap" aria-label="Archive story carousel">',
      '  <div class="mob-carousel-track" id="mob-carousel-track">',
      '    <article class="mob-slide is-dark" data-mob-slide="0">',
      '      <img class="mob-slide-bg" src="/assets/mobile/slide-1.jpg" alt="Layered paper-craft illustration of a dusky mountain landscape with a setting sun" />',
      '      <div class="mob-slide-scrim"></div>',
      '      <div class="mob-slide-top">',
      '        <button type="button" class="mob-pill-btn" data-mob-goto="1">Scroll &darr;</button>',
      '      </div>',
      '      <div class="mob-slide-body">',
      '        <span class="mob-kicker">THOUGHTS &amp; SOUND</span>',
      '        <h1 class="mob-title-lg">Personal Archive Studio</h1>',
      '        <p class="mob-body">A quiet room for twelve thematic volumes and ambient audio recordings.</p>',
      '      </div>',
      '    </article>',
      '    <article class="mob-slide is-light" data-mob-slide="1">',
      '      <img class="mob-slide-bg" src="/assets/mobile/slide-2.jpg" alt="Paper-craft illustration of stacked open books, floating pages, and botanical leaves" />',
      '      <div class="mob-slide-scrim"></div>',
      '      <div class="mob-slide-top"><span class="mob-kicker">12 VOLUMES</span></div>',
      '      <div class="mob-slide-body">',
      '        <h2 class="mob-title-md">Written to outlast the feed.</h2>',
      '        <p class="mob-body">Twelve books exploring Happiness, Sorrow, Courage, Solitude, Memory, and Gratitude—complete with chapters, lived experience, and practice notes.</p>',
      '        <div style="margin-top:8px;">',
      '          <button type="button" class="mob-pill-btn" id="mob-why-btn" aria-expanded="false">Why 12 volumes?</button>',
      '          <p class="mob-note-box" id="mob-why-note" hidden>Each volume is bound around one human theme so reflections can breathe across chapters instead of vanishing in a feed.</p>',
      '        </div>',
      '      </div>',
      '      <div class="mob-slide-actions" style="display:flex;gap:8px;align-items:center;">',
      '        <button type="button" class="mob-pill-btn is-primary" data-mob-nav="books">Explore Books</button>',
      '        <button type="button" class="mob-icon-circle" data-mob-goto="2" aria-label="Next slide">&darr;</button>',
      '      </div>',
      '    </article>',
      '    <article class="mob-slide is-dark" data-mob-slide="2">',
      '      <img class="mob-slide-bg" src="/assets/mobile/slide-3-sculpture.jpg" alt="Interwoven vermilion and warm cream acoustic wave sculpture" />',
      '      <div class="mob-slide-scrim"></div>',
      '      <div class="mob-vert-progress" aria-hidden="true"><div class="mob-vert-progress-fill" id="mob-tone-fill"></div></div>',
      '      <button type="button" class="mob-raw-sound-vbtn" id="mob-raw-sound-btn" aria-expanded="false" aria-controls="mob-raw-sound-pop">Why we keep raw sound.</button>',
      '      <div class="mob-raw-sound-pop" id="mob-raw-sound-pop" role="dialog" aria-label="Why we keep raw sound" hidden>',
      '        <p>Some moments lose their honesty the second they are edited into words. Uncut sound holds the breath, the hesitation, and the silence between notes—so the feeling stays exactly as it happened.</p>',
      '      </div>',
      '      <div class="mob-slide-top"></div>',
      '      <div class="mob-slide-body mob-slide3-body">',
      '        <div class="mob-slide3-ctrl">',
      '          <button type="button" class="mob-tone-icon-btn" id="mob-tone-btn" aria-label="Play audio">',
      '            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6,4 20,12 6,20"/></svg>',
      '          </button>',
      '        </div>',
      '      </div>',
      '    </article>',
      '  </div>',
      '  <div class="mob-dots" aria-label="Slide indicators">',
      '    <button type="button" class="mob-dot active" data-mob-goto="0" aria-label="Slide 1"></button>',
      '    <button type="button" class="mob-dot" data-mob-goto="1" aria-label="Slide 2"></button>',
      '    <button type="button" class="mob-dot" data-mob-goto="2" aria-label="Slide 3"></button>',
      '  </div>',
      '</section>',
      '<div class="mob-section-stack">',
      '  <div class="mob-card">',
      '    <span class="mob-kicker">BEGIN HERE · SLOW ARCHIVE</span>',
      '    <h2 class="mob-title-md">Step out of the scroll and stay awhile.</h2>',
      '    <p class="mob-body">Open any of the twelve books to read chapters and lived reflections, or pull a vinyl record from the wall to listen.</p>',
      '  </div>',
      '  <div class="mob-card is-ink" style="background:#0d0d0d !important;color:#ffffff !important;border-color:#0d0d0d !important;">',
      '    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">',
      '      <span class="mob-kicker" style="color:#ffffff !important;opacity:0.9 !important;">STUDIO MARGIN NOTE</span>',
      '      <div style="display:flex;align-items:center;gap:6px;">',
      '        <button type="button" class="mob-pill-btn" id="mob-quote-share" style="min-height:28px;padding:4px 10px;background:rgba(255,255,255,0.14);color:#ffffff;border-color:rgba(255,255,255,0.4);">Share</button>',
      '        <button type="button" class="mob-pill-btn" id="mob-quote-next" style="min-height:28px;padding:4px 10px;background:rgba(255,255,255,0.14);color:#ffffff;border-color:rgba(255,255,255,0.4);">Next Quote</button>',
      '      </div>',
      '    </div>',
      '    <blockquote class="mob-quote" id="mob-quote-text" style="color:#ffffff !important;opacity:1 !important;">' + ARCHIVE_QUOTES[0].text + '</blockquote>',
      '    <cite class="mob-kicker" id="mob-quote-author" style="font-style:normal;color:#e8e6e1 !important;opacity:0.92 !important;">' + ARCHIVE_QUOTES[0].author + '</cite>',
      '  </div>',
      renderAndroidDownloadMarkup('mobile'),
      '</div>'
    ].join('\n');

    container.appendChild(shell);

    var track = shell.querySelector('#mob-carousel-track');
    var dots = shell.querySelectorAll('.mob-dot');

    function setActiveDot(idx) {
      currentSlide = idx;
      dots.forEach(function (d, i) { d.classList.toggle('active', i === idx); });
    }

    shell.querySelectorAll('[data-mob-goto]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = parseInt(btn.getAttribute('data-mob-goto'), 10) || 0;
        var target = track.querySelector('[data-mob-slide="' + idx + '"]');
        if (target) {
          track.scrollTo({ top: target.offsetTop, behavior: 'smooth' });
          setActiveDot(idx);
        }
      });
    });

    track.addEventListener('scroll', function () {
      var h = track.clientHeight || 1;
      var idx = Math.round(track.scrollTop / h);
      if (idx !== currentSlide && idx >= 0 && idx <= 2) setActiveDot(idx);
    }, { passive: true });

    shell.querySelectorAll('[data-mob-nav]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-mob-nav');
        if (target) window.location.hash = '#' + target;
      });
    });

    var whyBtn = shell.querySelector('#mob-why-btn');
    var whyNote = shell.querySelector('#mob-why-note');
    if (whyBtn && whyNote) {
      whyBtn.addEventListener('click', function () {
        var open = whyNote.hidden;
        whyNote.hidden = !open;
        whyBtn.setAttribute('aria-expanded', String(open));
      });
    }

    var quoteBtn = shell.querySelector('#mob-quote-next');
    if (quoteBtn) {
      quoteBtn.addEventListener('click', function () {
        quoteIdx = (quoteIdx + 1) % ARCHIVE_QUOTES.length;
        shell.querySelector('#mob-quote-text').textContent = ARCHIVE_QUOTES[quoteIdx].text;
        shell.querySelector('#mob-quote-author').textContent = ARCHIVE_QUOTES[quoteIdx].author;
      });
    }

    var quoteShareBtn = shell.querySelector('#mob-quote-share');
    if (quoteShareBtn) {
      quoteShareBtn.addEventListener('click', function () {
        shareQuoteCard(ARCHIVE_QUOTES[quoteIdx], quoteShareBtn);
      });
    }

    var rawBtn = shell.querySelector('#mob-raw-sound-btn');
    var rawPop = shell.querySelector('#mob-raw-sound-pop');
    if (rawBtn && rawPop) {
      rawBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var isOpen = !rawPop.hidden;
        rawPop.hidden = isOpen;
        rawBtn.setAttribute('aria-expanded', String(!isOpen));
        rawBtn.classList.toggle('is-open', !isOpen);
      });
      var slide3El = shell.querySelector('[data-mob-slide="2"]');
      if (slide3El) {
        slide3El.addEventListener('click', function (e) {
          if (!rawPop.hidden && !rawPop.contains(e.target) && e.target !== rawBtn) {
            rawPop.hidden = true;
            rawBtn.setAttribute('aria-expanded', 'false');
            rawBtn.classList.remove('is-open');
          }
        });
      }
    }

    var toneBtn = shell.querySelector('#mob-tone-btn');
    if (toneBtn) {
      toneBtn.addEventListener('click', function () {
        toggleRoomTone(toneBtn, shell);
      });
    }

    var slide3 = shell.querySelector('[data-mob-slide="2"]');
    if (slide3 && isMobileMode() && window.mountAudioParticleSlide) {
      window.mountAudioParticleSlide(slide3, '/assets/mobile/slide-3-sculpture.jpg');
    }
  }

  var roomToneAudio = null;
  var roomToneAnalyser = null;

  function fmtToneTime(sec) {
    var s = Math.max(0, Math.floor(sec || 0));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }

  var PLAY_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6,4 20,12 6,20"/></svg>';
  var PAUSE_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>';

  function setToneBtnIcon(btn, playing) {
    if (!btn) return;
    btn.innerHTML = playing ? PAUSE_SVG : PLAY_SVG;
    btn.setAttribute('aria-label', playing ? 'Pause audio' : 'Play audio');
    btn.classList.toggle('is-playing', playing);
  }

  function ensureRoomToneAudio(btn, fillEl) {
    if (roomToneAudio) return roomToneAudio;
    roomToneAudio = new Audio('/assets/mobile/room-tone.m4a');
    roomToneAudio.preload = 'auto';
    roomToneAudio.volume = 0.85;
    window.__roomToneAudio = roomToneAudio;
    roomToneAudio.addEventListener('timeupdate', function () {
      var dur = roomToneAudio.duration || 60;
      var cur = roomToneAudio.currentTime || 0;
      if (fillEl) fillEl.style.height = Math.min(100, (cur / dur) * 100) + '%';
    });
    roomToneAudio.addEventListener('ended', function () {
      roomToneActive = false;
      setToneBtnIcon(btn, false);
      if (fillEl) fillEl.style.height = '0%';
      window.dispatchEvent(new CustomEvent('archive:room-tone-state', { detail: { playing: false } }));
    });
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        if (!audioCtx) audioCtx = new Ctx();
        var src = audioCtx.createMediaElementSource(roomToneAudio);
        roomToneAnalyser = audioCtx.createAnalyser();
        roomToneAnalyser.fftSize = 256;
        src.connect(roomToneAnalyser);
        roomToneAnalyser.connect(audioCtx.destination);
        window.__roomToneAnalyser = roomToneAnalyser;
      }
    } catch (_) {}
    return roomToneAudio;
  }

  function toggleRoomTone(btn, shell) {
    var fillEl = shell.querySelector('#mob-tone-fill');
    var audio = ensureRoomToneAudio(btn, fillEl);
    roomToneActive = !roomToneActive;
    if (roomToneActive) {
      setToneBtnIcon(btn, true);
      try {
        if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
        var playPromise = audio.play();
        if (playPromise && playPromise.catch) {
          playPromise.catch(function () {
            roomToneActive = false;
            setToneBtnIcon(btn, false);
            window.dispatchEvent(new CustomEvent('archive:room-tone-state', { detail: { playing: false } }));
          });
        }
      } catch (_) {}
      window.dispatchEvent(new CustomEvent('archive:room-tone-state', { detail: { playing: true } }));
    } else {
      setToneBtnIcon(btn, false);
      try { audio.pause(); } catch (_) {}
      window.dispatchEvent(new CustomEvent('archive:room-tone-state', { detail: { playing: false } }));
    }
  }

  function buildBottomNav() {
    if (document.getElementById('mobile-bottom-nav')) return;
    var nav = document.createElement('nav');
    nav.id = 'mobile-bottom-nav';
    nav.className = 'mobile-bottom-nav';
    nav.setAttribute('aria-label', 'Mobile Primary Navigation');
    nav.innerHTML = [
      '<button type="button" class="mobile-nav-btn active" data-mob-tab="home">',
      '  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
      '  <span>Home</span>',
      '</button>',
      '<button type="button" class="mobile-nav-btn" data-mob-tab="books">',
      '  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
      '  <span>Books</span>',
      '</button>',
      '<button type="button" class="mobile-nav-btn" data-mob-tab="records">',
      '  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg>',
      '  <span>Audio</span>',
      '</button>',
      '<button type="button" class="mobile-nav-btn" data-mob-tab="account">',
      '  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
      '  <span>Account</span>',
      '</button>'
    ].join('');
    document.body.appendChild(nav);

    function hapticTick(ms) {
      var dur = Math.max(12, Math.min(50, parseInt(ms, 10) || 18));
      try {
        if (window.PASBridge && typeof window.PASBridge.vibrate === 'function') {
          window.PASBridge.vibrate(dur);
          return;
        }
      } catch (_) {}
      try {
        if (navigator && typeof navigator.vibrate === 'function') {
          navigator.vibrate(dur);
        }
      } catch (_) {}
    }
    window.__pasHaptic = hapticTick;

    nav.querySelectorAll('[data-mob-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tab = btn.getAttribute('data-mob-tab');
        hapticTick(12);
        if (tab === 'account') {
          if (window.ArchiveDashboard && window.ArchiveDashboard.open) {
            window.ArchiveDashboard.open('account');
          }
          syncBottomNavActive('account');
          return;
        }
        if (window.ArchiveDashboard && window.ArchiveDashboard.close) {
          window.ArchiveDashboard.close();
        }
        if (window.AppShell && window.AppShell.switchTo) {
          window.AppShell.switchTo(tab);
        } else {
          window.location.hash = '#' + tab;
        }
        syncBottomNavActive(tab);
      });
    });
  }

  function parseActiveSectionFromHash() {
    var h = String(window.location.hash || '').replace(/^#\/?/, '').toLowerCase();
    if (h === 'books') return 'books';
    if (h === 'records') return 'records';
    return 'home';
  }

  function syncBottomNavActive(overrideTab) {
    var nav = document.getElementById('mobile-bottom-nav');
    if (!nav) return;
    var dashModal = document.getElementById('dash-modal');
    var mobAcct = document.getElementById('mobile-account-shell');
    var isDashOpen = Boolean((dashModal && !dashModal.hidden) || (mobAcct && !mobAcct.hidden));
    var active = overrideTab || (isDashOpen ? 'account' : parseActiveSectionFromHash());
    nav.querySelectorAll('[data-mob-tab]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-mob-tab') === active);
    });
  }

  function mountDesktopDownloadSection() {
    var existing = document.getElementById('desktop-android-download');
    if (existing) existing.remove();
  }

  /* ========================================================================
     Shareable Quote Card (1080×1080 PNG on offscreen canvas)
     ======================================================================== */
  function wrapCanvasText(ctx, text, maxWidth) {
    var words = String(text || '').split(/\s+/).filter(Boolean);
    var lines = [];
    var current = '';
    for (var i = 0; i < words.length; i++) {
      var test = current ? (current + ' ' + words[i]) : words[i];
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = words[i];
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function renderQuoteCardCanvas(quoteObj) {
    var size = 1080;
    var canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    var ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = '#0d0d0d';
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 2;
    ctx.strokeRect(56, 56, size - 112, size - 112);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = 'rgba(255, 255, 255, 0.56)';
    ctx.font = '500 22px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText('STUDIO MARGIN NOTE', size / 2, 138);

    var text = (quoteObj && quoteObj.text) || ARCHIVE_QUOTES[0].text;
    var author = (quoteObj && quoteObj.author) || ARCHIVE_QUOTES[0].author;

    var fontSize = text.length > 130 ? 48 : (text.length > 90 ? 54 : 62);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic 400 ' + fontSize + 'px "Newsreader", Georgia, serif';
    var lines = wrapCanvasText(ctx, text, size - 200);
    var lineHeight = Math.round(fontSize * 1.42);
    var totalH = lines.length * lineHeight;
    var startY = (size / 2) - (totalH / 2) + (lineHeight / 2) - 24;
    for (var i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], size / 2, startY + i * lineHeight);
    }

    ctx.fillStyle = 'rgba(232, 230, 225, 0.85)';
    ctx.font = '400 24px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText(author, size / 2, Math.min(size - 200, startY + totalH + 54));

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.beginPath();
    ctx.moveTo(size / 2 - 48, size - 148);
    ctx.lineTo(size / 2 + 48, size - 148);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
    ctx.font = '400 21px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText('Personal Archive Studio', size / 2, size - 110);

    return canvas;
  }

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  async function shareQuoteCard(quoteObj, btn) {
    var origLabel = btn ? btn.textContent : 'Share';
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Preparing…';
    }
    try {
      if (document.fonts && document.fonts.ready) {
        try { await document.fonts.ready; } catch (_) {}
      }
      var canvas = renderQuoteCardCanvas(quoteObj);
      if (!canvas) throw new Error('Canvas unavailable');
      var blob = await new Promise(function (resolve) {
        canvas.toBlob(resolve, 'image/png');
      });
      if (!blob) throw new Error('Export failed');
      var file = null;
      try {
        file = new File([blob], 'archive-quote.png', { type: 'image/png' });
      } catch (_) {}

      if (file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: 'Personal Archive Studio',
            text: (quoteObj && quoteObj.text) || ''
          });
          if (btn) btn.textContent = 'Shared';
        } catch (err) {
          if (err && err.name === 'AbortError') {
            if (btn) btn.textContent = origLabel;
          } else {
            downloadBlob(blob, 'archive-quote.png');
            if (btn) btn.textContent = 'Saved PNG';
          }
        }
      } else {
        downloadBlob(blob, 'archive-quote.png');
        if (btn) btn.textContent = 'Saved PNG';
      }
    } catch (_) {
      if (btn) btn.textContent = 'Failed';
    } finally {
      if (btn) {
        btn.disabled = false;
        setTimeout(function () {
          if (btn && btn.textContent !== origLabel) btn.textContent = origLabel;
        }, 1600);
      }
    }
  }

  /* ========================================================================
     Ambient Noise Mixer & Sleep Timer State
     ======================================================================== */
  var ambientMode = 'off'; // 'off' | 'rain' | 'vinyl' | 'piano'
  var ambientVolume = 0.35;
  var ambientNodes = null;
  var ambientAudioEl = null;
  var sleepMinutes = 0; // 0 | 5 | 15 | 30
  var sleepEndsAt = 0;
  var sleepInterval = null;
  var stopAllPlaybackHook = null;

  function stopAmbientNoise() {
    if (ambientAudioEl) {
      try { ambientAudioEl.pause(); } catch (_) {}
    }
    if (!ambientNodes) return;
    try { if (ambientNodes.src) ambientNodes.src.stop(); } catch (_) {}
    try { if (ambientNodes.gain) ambientNodes.gain.disconnect(); } catch (_) {}
    try { if (ambientNodes.filter) ambientNodes.filter.disconnect(); } catch (_) {}
    try { if (ambientNodes.src) ambientNodes.src.disconnect(); } catch (_) {}
    ambientNodes = null;
  }

  function startAmbientPiano() {
    stopAmbientNoise();
    try {
      if (!ambientAudioEl) {
        ambientAudioEl = new Audio('/assets/mobile/ambient-piano.mp3');
        ambientAudioEl.loop = true;
        ambientAudioEl.preload = 'auto';
      }
      ambientAudioEl.volume = Math.max(0, Math.min(1, ambientVolume));
      var p = ambientAudioEl.play();
      if (p && typeof p.catch === 'function') p.catch(function () {});
    } catch (_) {}
  }

  function startAmbientNoise(mode) {
    stopAmbientNoise();
    if (!mode || mode === 'off') return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      var sr = audioCtx.sampleRate || 44100;
      var dur = 3;
      var bufLen = sr * dur;
      var buf = audioCtx.createBuffer(1, bufLen, sr);
      var data = buf.getChannelData(0);

      if (mode === 'rain') {
        var lastOut = 0;
        for (var i = 0; i < bufLen; i++) {
          var white = Math.random() * 2 - 1;
          lastOut = (lastOut + (0.04 * white)) / 1.04;
          data[i] = lastOut * 2.4;
        }
      } else {
        // subtle vinyl hiss + sparse soft crackle pops
        var prev = 0;
        for (var j = 0; j < bufLen; j++) {
          var n = (Math.random() * 2 - 1) * 0.045;
          prev = prev * 0.85 + n * 0.15;
          var pop = 0;
          if (Math.random() < 0.00045) {
            pop = (Math.random() * 2 - 1) * 0.42;
          }
          data[j] = prev + pop;
        }
      }

      var src = audioCtx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      var filter = audioCtx.createBiquadFilter();
      if (mode === 'rain') {
        filter.type = 'lowpass';
        filter.frequency.value = 950;
      } else {
        filter.type = 'bandpass';
        filter.frequency.value = 1800;
        filter.Q.value = 0.6;
      }

      var gain = audioCtx.createGain();
      var scaled = mode === 'rain' ? ambientVolume * 0.35 : ambientVolume * 0.5;
      gain.gain.setValueAtTime(Math.max(0, scaled), audioCtx.currentTime);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      src.start();
      ambientNodes = { src: src, filter: filter, gain: gain, mode: mode };
    } catch (_) {}
  }

  function updateAmbientVolume(vol) {
    ambientVolume = Math.max(0, Math.min(1, Number(vol) || 0));
    if (ambientAudioEl) {
      try { ambientAudioEl.volume = ambientVolume; } catch (_) {}
    }
    if (ambientNodes && ambientNodes.gain && audioCtx) {
      var scaled = ambientNodes.mode === 'rain' ? ambientVolume * 0.35 : ambientVolume * 0.5;
      try {
        ambientNodes.gain.gain.setTargetAtTime(Math.max(0, scaled), audioCtx.currentTime, 0.04);
      } catch (_) {}
    }
  }

  function setAmbientMode(mode) {
    ambientMode = (mode === 'on' || mode === 'piano') ? 'piano' : 'off';
    if (ambientMode === 'off') {
      stopAmbientNoise();
    } else {
      startAmbientPiano();
    }
  }

  function formatSleepRemaining(ms) {
    var totalSec = Math.max(0, Math.ceil(ms / 1000));
    var m = Math.floor(totalSec / 60);
    var s = totalSec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  function clearSleepTimer() {
    sleepMinutes = 0;
    sleepEndsAt = 0;
    if (sleepInterval) {
      clearInterval(sleepInterval);
      sleepInterval = null;
    }
  }

  function syncSleepUI(root) {
    var scope = root || document.getElementById('mobile-audio-shell');
    if (!scope) return;
    var badge = scope.querySelector('#mob-sleep-remaining');
    scope.querySelectorAll('[data-mob-sleep]').forEach(function (b) {
      var mins = parseInt(b.getAttribute('data-mob-sleep'), 10) || 0;
      b.classList.toggle('active', mins === sleepMinutes);
    });
    if (badge) {
      if (sleepMinutes > 0 && sleepEndsAt > Date.now()) {
        badge.textContent = formatSleepRemaining(sleepEndsAt - Date.now());
        badge.hidden = false;
      } else {
        badge.textContent = '';
        badge.hidden = true;
      }
    }
  }

  function setSleepTimer(minutes) {
    clearSleepTimer();
    var m = parseInt(minutes, 10) || 0;
    if (m <= 0) {
      syncSleepUI();
      return;
    }
    sleepMinutes = m;
    sleepEndsAt = Date.now() + m * 60 * 1000;
    syncSleepUI();
    sleepInterval = setInterval(function () {
      var rem = sleepEndsAt - Date.now();
      if (rem <= 0) {
        clearSleepTimer();
        setAmbientMode('off');
        if (stopAllPlaybackHook) stopAllPlaybackHook();
        var scope = document.getElementById('mobile-audio-shell');
        if (scope) {
          scope.querySelectorAll('[data-mob-ambient]').forEach(function (b) {
            b.classList.toggle('active', b.getAttribute('data-mob-ambient') === 'off');
          });
          syncSleepUI(scope);
        }
        return;
      }
      syncSleepUI();
    }, 1000);
  }

  function buildMobileAudio() {
    if (!isMobileMode()) return;
    var recSection = document.getElementById('section-records');
    if (!recSection || recSection.querySelector('#mobile-audio-shell')) return;

    var shell = document.createElement('div');
    shell.id = 'mobile-audio-shell';

    function stopMobAudio() {
      mobAudioPlaying = false;
      try {
        if (mobHtmlAudio) mobHtmlAudio.pause();
      } catch (_) {}
      try {
        mobAudioOsc.forEach(function (o) { try { o.stop(); } catch (_) {} });
      } catch (_) {}
      mobAudioOsc = [];
    }

    function playMobAudio(idx) {
      stopMobAudio();
      mobAudioIdx = (idx + MOBILE_RECORDS.length) % MOBILE_RECORDS.length;
      var rec = MOBILE_RECORDS[mobAudioIdx];
      if (rec.isYouTube) {
        mobYouTubeActive = true;
        mobYouTubePaused = false;
        updateMediaSession('Curated YouTube Playlist', 'Personal Archive Studio');
        renderAudioUI();
        return;
      }
      mobYouTubeActive = false;
      mobYouTubePaused = false;
      mobAudioPlaying = true;
      updateMediaSession(rec.title, rec.sub);
      if (rec.audioUrl) {
        var el = ensureHtmlAudio();
        el.src = rec.audioUrl;
        el.play().catch(function () {});
        renderAudioUI();
        return;
      }
      try {
        var Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) {
          if (!audioCtx) audioCtx = new Ctx();
          if (audioCtx.state === 'suspended') audioCtx.resume();
          mobAudioGain = audioCtx.createGain();
          mobAudioGain.gain.setValueAtTime(0.001, audioCtx.currentTime);
          mobAudioGain.gain.exponentialRampToValueAtTime(0.045, audioCtx.currentTime + 0.4);
          mobAudioGain.connect(audioCtx.destination);
          [rec.freq, rec.freq * 1.25, rec.freq * 1.5].forEach(function (f) {
            var osc = audioCtx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(f, audioCtx.currentTime);
            osc.connect(mobAudioGain);
            osc.start();
            mobAudioOsc.push(osc);
          });
        }
      } catch (_) {}
      renderAudioUI();
    }

    function renderAudioUI() {
      var cur = MOBILE_RECORDS[mobAudioIdx];
      var isAdmin = Boolean(window.ArchiveAuth && window.ArchiveAuth.isAdmin && window.ArchiveAuth.isAdmin());
      var listId = getYouTubeListId();
      var cardsHtml = MOBILE_RECORDS.map(function (r, idx) {
        var activeCls = idx === mobAudioIdx ? ' is-active' : '';
        return [
          '<button type="button" class="mob-record-card' + activeCls + '" data-mob-rec="' + idx + '">',
          '  <img src="' + r.img + '" alt="' + r.title + '" loading="lazy" />',
          '  <div class="mob-record-name">' + r.title + '</div>',
          '  <div class="mob-record-meta">' + r.sub + '</div>',
          '</button>'
        ].join('');
      }).join('');

      var hideVideo = mobYouTubeMinimized || mobYouTubeTab === 'playlist';
      var ytPlayerHtml = mobYouTubeActive ? [
        '<div class="mob-yt-player-wrap">',
        '  <div class="mob-yt-tabs">',
        '    <div class="mob-yt-tab-group">',
        '      <button type="button" class="mob-yt-tab' + (mobYouTubeTab === 'playlist' ? ' active' : '') + '" data-yt-tab="playlist">Playlist</button>',
        '      <button type="button" class="mob-yt-tab' + (mobYouTubeTab === 'stream' ? ' active' : '') + '" data-yt-tab="stream">YouTube Stream</button>',
        '    </div>',
        '    <div style="display:flex;gap:6px;">',
        '      <a class="mob-yt-tab" href="https://www.youtube.com/playlist?list=' + encodeURIComponent(listId) + '" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">Open App</a>',
        '      <button type="button" class="mob-yt-tab" id="mob-yt-min">' + (mobYouTubeMinimized ? 'Expand' : 'Minimize') + '</button>',
        '      <button type="button" class="mob-yt-tab" id="mob-yt-close">Close</button>',
        '    </div>',
        '  </div>',
        '  <div class="mob-yt-frame-box' + (hideVideo ? ' is-hidden-video' : '') + '">',
        '    <iframe id="mob-yt-iframe" class="mob-yt-frame" src="https://www.youtube.com/embed/videoseries?list=' + encodeURIComponent(listId) + '&autoplay=1&enablejsapi=1&playsinline=1" title="YouTube Playlist" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>',
        '  </div>',
        '  <div class="mob-yt-playlist-pane" ' + (mobYouTubeTab === 'playlist' && !mobYouTubeMinimized ? '' : 'hidden') + '>',
        '    <div class="mob-audio-title">Curated Playlist</div>',
        '    <div class="mob-audio-sub">Audio streaming · List ' + escapeHtml(listId.slice(0, 14)) + '...</div>',
        '    <div class="mob-yt-audio-ctrls">',
        '      <button type="button" class="mob-audio-btn" id="mob-yt-prev" aria-label="Previous track">&#9664;</button>',
        '      <button type="button" class="mob-audio-btn is-play" id="mob-yt-play" aria-label="Play">&#9654;</button>',
        '      <button type="button" class="mob-audio-btn" id="mob-yt-pause" aria-label="Pause">&#10074;&#10074;</button>',
        '      <button type="button" class="mob-audio-btn" id="mob-yt-next" aria-label="Next track">&#9654;</button>',
        '    </div>',
        '  </div>',
        isAdmin && !mobYouTubeMinimized ? [
          '<form class="mob-yt-edit-form" id="mob-yt-edit-form">',
          '  <input type="url" name="ytUrl" placeholder="Paste new YouTube playlist URL..." required />',
          '  <button type="submit" class="mob-pill-btn" style="min-height:34px;padding:0 12px;">Update</button>',
          '</form>',
          '<div class="mob-yt-edit-error" id="mob-yt-edit-error" role="alert" hidden></div>'
        ].join('') : '',
        '</div>'
      ].join('') : '';

      shell.innerHTML = [
        '<div class="mob-audio-header">',
        '  <span class="mob-kicker">AUDIO WALL</span>',
        '  <h2 class="mob-title-md">Sound &amp; Tape Recordings</h2>',
        '</div>',
        ytPlayerHtml,
        '<div class="mob-audio-player">',
        '  <img class="mob-audio-cover" src="' + cur.img + '" alt="' + cur.title + '" />',
        '  <div class="mob-audio-info">',
        '    <div class="mob-audio-title">' + cur.title + '</div>',
        '    <div class="mob-audio-sub">' + cur.sub + (mobYouTubeActive ? (mobYouTubePaused ? ' · Paused' : ' · Streaming') : (mobAudioPlaying ? ' · Playing' : ' · Ready')) + '</div>',
        '  </div>',
        '  <div class="mob-audio-controls">',
        '    <button type="button" class="mob-audio-btn" id="mob-aud-prev" aria-label="Previous">&#9664;</button>',
        '    <button type="button" class="mob-audio-btn is-play" id="mob-aud-play" aria-label="Play or Pause">' + ((mobAudioPlaying || (mobYouTubeActive && !mobYouTubePaused)) ? '&#10074;&#10074;' : '&#9654;') + '</button>',
        '    <button type="button" class="mob-audio-btn" id="mob-aud-next" aria-label="Next">&#9654;</button>',
        '  </div>',
        '</div>',
        '<div class="mob-audio-extras" aria-label="Ambient acoustic sound">',
        '  <div class="mob-extra-row">',
        '    <span class="mob-extra-label">AMBIENT</span>',
        '    <button type="button" class="mob-ambient-toggle' + (ambientMode === 'piano' ? ' active' : '') + '" id="mob-ambient-toggle" role="switch" aria-checked="' + (ambientMode === 'piano' ? 'true' : 'false') + '" aria-label="Toggle ambient acoustic sound">',
        '      <span class="mob-ambient-knob"></span>',
        '    </button>',
        '    <span class="mob-ambient-state" id="mob-ambient-state">' + (ambientMode === 'piano' ? 'On' : 'Off') + '</span>',
        '    <input type="range" class="mob-ambient-vol" id="mob-ambient-vol" min="0" max="100" value="' + Math.round(ambientVolume * 100) + '" aria-label="Ambient volume" />',
        '    <span class="mob-ambient-pct" id="mob-ambient-pct">' + Math.round(ambientVolume * 100) + '%</span>',
        '  </div>',
        '</div>',
        '<div class="mob-audio-grid">' + cardsHtml + '</div>'
      ].join('');

      function syncYouTubeTransportUI() {
        var playBtn = shell.querySelector('#mob-aud-play');
        if (playBtn) playBtn.innerHTML = mobYouTubePaused ? '&#9654;' : '&#10074;&#10074;';
        var subEl = shell.querySelector('.mob-audio-player .mob-audio-sub');
        if (subEl) subEl.textContent = MOBILE_RECORDS[mobAudioIdx].sub + (mobYouTubePaused ? ' · Paused' : ' · Streaming');
      }

      var ytClose = shell.querySelector('#mob-yt-close');
      if (ytClose) {
        ytClose.addEventListener('click', function () {
          mobYouTubeActive = false;
          mobYouTubePaused = false;
          renderAudioUI();
        });
      }
      var ytMin = shell.querySelector('#mob-yt-min');
      if (ytMin) {
        ytMin.addEventListener('click', function () {
          mobYouTubeMinimized = !mobYouTubeMinimized;
          var frameBox = shell.querySelector('.mob-yt-frame-box');
          var pane = shell.querySelector('.mob-yt-playlist-pane');
          var formEl = shell.querySelector('#mob-yt-edit-form');
          var errEl = shell.querySelector('#mob-yt-edit-error');
          var hide = mobYouTubeMinimized || mobYouTubeTab === 'playlist';
          if (frameBox) frameBox.classList.toggle('is-hidden-video', hide);
          if (pane) pane.hidden = mobYouTubeMinimized || mobYouTubeTab !== 'playlist';
          if (formEl) formEl.hidden = mobYouTubeMinimized;
          if (errEl && mobYouTubeMinimized) errEl.hidden = true;
          ytMin.textContent = mobYouTubeMinimized ? 'Expand' : 'Minimize';
        });
      }
      shell.querySelectorAll('[data-yt-tab]').forEach(function (tBtn) {
        tBtn.addEventListener('click', function () {
          mobYouTubeTab = tBtn.getAttribute('data-yt-tab');
          mobYouTubeMinimized = false;
          shell.querySelectorAll('[data-yt-tab]').forEach(function (b) {
            b.classList.toggle('active', b === tBtn);
          });
          var frameBox = shell.querySelector('.mob-yt-frame-box');
          var pane = shell.querySelector('.mob-yt-playlist-pane');
          var hide = mobYouTubeTab === 'playlist';
          if (frameBox) frameBox.classList.toggle('is-hidden-video', hide);
          if (pane) pane.hidden = mobYouTubeTab !== 'playlist';
          if (ytMin) ytMin.textContent = 'Minimize';
        });
      });
      var ytPrev = shell.querySelector('#mob-yt-prev');
      var ytPlay = shell.querySelector('#mob-yt-play');
      var ytPause = shell.querySelector('#mob-yt-pause');
      var ytNext = shell.querySelector('#mob-yt-next');
      if (ytPrev) ytPrev.addEventListener('click', function () { sendYouTubeCommand('previousVideo'); });
      if (ytPlay) ytPlay.addEventListener('click', function () {
        mobYouTubePaused = false;
        sendYouTubeCommand('playVideo');
        syncYouTubeTransportUI();
      });
      if (ytPause) ytPause.addEventListener('click', function () {
        mobYouTubePaused = true;
        sendYouTubeCommand('pauseVideo');
        syncYouTubeTransportUI();
      });
      if (ytNext) ytNext.addEventListener('click', function () { sendYouTubeCommand('nextVideo'); });
      var ytForm = shell.querySelector('#mob-yt-edit-form');
      if (ytForm) {
        ytForm.addEventListener('submit', function (e) {
          e.preventDefault();
          var val = String(e.target.ytUrl.value || '').trim();
          var errEl = shell.querySelector('#mob-yt-edit-error');
          if (!val || !/[?&]list=([a-zA-Z0-9_-]+)/.test(val)) {
            if (errEl) {
              errEl.textContent = 'Enter a valid YouTube playlist URL containing ?list=...';
              errEl.hidden = false;
            }
            return;
          }
          if (errEl) {
            errEl.textContent = '';
            errEl.hidden = true;
          }
          try { localStorage.setItem(YT_STORAGE_KEY, val); } catch (_) {}
          mobYouTubePaused = false;
          renderAudioUI();
        });
      }

      shell.querySelector('#mob-aud-prev').addEventListener('click', function () { playMobAudio(mobAudioIdx - 1); });
      shell.querySelector('#mob-aud-next').addEventListener('click', function () { playMobAudio(mobAudioIdx + 1); });
      shell.querySelector('#mob-aud-play').addEventListener('click', function () {
        if (mobYouTubeActive) {
          mobYouTubePaused = !mobYouTubePaused;
          sendYouTubeCommand(mobYouTubePaused ? 'pauseVideo' : 'playVideo');
          syncYouTubeTransportUI();
          return;
        }
        if (mobAudioPlaying) {
          stopMobAudio();
          renderAudioUI();
        } else {
          playMobAudio(mobAudioIdx);
        }
      });
      shell.querySelectorAll('[data-mob-rec]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var idx = parseInt(btn.getAttribute('data-mob-rec'), 10) || 0;
          if (idx === mobAudioIdx && mobAudioPlaying) {
            stopMobAudio();
            renderAudioUI();
          } else {
            playMobAudio(idx);
          }
        });
      });

      var ambToggle = shell.querySelector('#mob-ambient-toggle');
      var ambState = shell.querySelector('#mob-ambient-state');
      if (ambToggle) {
        ambToggle.addEventListener('click', function () {
          var nextOn = ambientMode !== 'piano';
          if (typeof window.__pasHaptic === 'function') window.__pasHaptic(10);
          setAmbientMode(nextOn ? 'piano' : 'off');
          ambToggle.classList.toggle('active', nextOn);
          ambToggle.setAttribute('aria-checked', nextOn ? 'true' : 'false');
          if (ambState) ambState.textContent = nextOn ? 'On' : 'Off';
        });
      }

      var ambVol = shell.querySelector('#mob-ambient-vol');
      var ambPct = shell.querySelector('#mob-ambient-pct');
      if (ambVol) {
        ambVol.addEventListener('input', function () {
          var v = Math.max(0, Math.min(100, parseInt(ambVol.value, 10) || 0));
          updateAmbientVolume(v / 100);
          if (ambPct) ambPct.textContent = v + '%';
        });
      }
    }

    stopAllPlaybackHook = function () {
      stopMobAudio();
      if (mobYouTubeActive) {
        mobYouTubePaused = true;
        sendYouTubeCommand('pauseVideo');
      }
      if (roomToneAudio) {
        try { roomToneAudio.pause(); } catch (_) {}
        roomToneActive = false;
        var homeToneBtn = document.getElementById('mob-tone-btn');
        if (homeToneBtn) setToneBtnIcon(homeToneBtn, false);
      }
      renderAudioUI();
    };

    activePlayMobAudio = playMobAudio;
    recSection.appendChild(shell);
    renderAudioUI();
  }

  /* ========================================================================
     Full-Text Search on Mobile Books
     ======================================================================== */
  var mobBooksCache = null;
  var mobBooksLoading = false;
  var mobBooksObserver = null;

  function loadBooksForSearch() {
    if (mobBooksCache && mobBooksCache.length > 0) return Promise.resolve(mobBooksCache);
    if (mobBooksLoading) return Promise.resolve(mobBooksCache || []);
    mobBooksLoading = true;

    function normalizeBookRow(row, idx) {
      return {
        id: row.id || ('book-' + idx),
        title: row.title || 'Untitled',
        romaji: row.romaji || row.subtitle || '',
        genre: row.genre || '',
        credit: row.credit || '',
        synopsis: row.synopsis || '',
        body: row.body || row.synopsis || '',
        tags: Array.isArray(row.tags) ? row.tags : [],
        coverUrl: row.cover_url || row.coverUrl || '',
        cropKey: row.crop_key || row.cropKey || ''
      };
    }

    var sb = window.ArchiveAuth && window.ArchiveAuth.getClient ? window.ArchiveAuth.getClient() : null;
    if (sb && window.ArchiveAuth && window.ArchiveAuth.getUser && window.ArchiveAuth.getUser()) {
      return sb
        .from('stories')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true })
        .then(function (res) {
          mobBooksLoading = false;
          if (res && !res.error && Array.isArray(res.data) && res.data.length > 0) {
            mobBooksCache = res.data.map(normalizeBookRow);
            return mobBooksCache;
          }
          return readLocalBooksCache(normalizeBookRow);
        })
        .catch(function () {
          mobBooksLoading = false;
          return readLocalBooksCache(normalizeBookRow);
        });
    }

    mobBooksLoading = false;
    return Promise.resolve(readLocalBooksCache(normalizeBookRow));
  }

  function readLocalBooksCache(normalizeBookRow) {
    try {
      var raw = localStorage.getItem('personal_archive_books_posts');
      if (raw) {
        var arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.length > 0) {
          mobBooksCache = arr.map(normalizeBookRow);
          return mobBooksCache;
        }
      }
    } catch (_) {}
    return mobBooksCache || [];
  }

  function getSearchSnippet(book, query) {
    var q = query.toLowerCase();
    var hay = String(book.body || book.synopsis || '').replace(/\s+/g, ' ').trim();
    var idx = hay.toLowerCase().indexOf(q);
    if (idx === -1) return String(book.synopsis || '').slice(0, 92);
    var start = Math.max(0, idx - 26);
    var end = Math.min(hay.length, idx + q.length + 58);
    return (start > 0 ? '…' : '') + hay.slice(start, end).trim() + (end < hay.length ? '…' : '');
  }

  function mountMobileBooksSearch() {
    if (!isMobileMode()) return;
    var booksSec = document.getElementById('section-books');
    if (!booksSec) return;
    var stageWrap = booksSec.querySelector('.books-stage-wrap');
    if (!stageWrap) {
      if (!mobBooksObserver && window.MutationObserver) {
        mobBooksObserver = new MutationObserver(function () {
          if (booksSec.querySelector('.books-stage-wrap')) {
            mobBooksObserver.disconnect();
            mobBooksObserver = null;
            mountMobileBooksSearch();
          }
        });
        mobBooksObserver.observe(booksSec, { childList: true, subtree: true });
      }
      return;
    }
    if (booksSec.querySelector('#mob-books-search-trigger')) return;

    var trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.id = 'mob-books-search-trigger';
    trigger.className = 'mob-books-search-trigger';
    trigger.setAttribute('aria-label', 'Search books');
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>';
    booksSec.appendChild(trigger);

    var modal = document.createElement('div');
    modal.id = 'mob-books-search-modal';
    modal.className = 'mob-books-search-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Search books');
    modal.hidden = true;
    modal.innerHTML = [
      '<div class="mob-books-search-dialog">',
      '  <div class="mob-books-search-bar">',
      '    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
      '    <input type="search" id="mob-books-search-input" placeholder="Search titles, themes, passages…" autocomplete="off" aria-label="Search books" />',
      '    <button type="button" id="mob-books-search-clear" class="mob-books-search-clear" aria-label="Clear search" hidden>&times;</button>',
      '    <button type="button" id="mob-books-search-close" class="mob-books-search-close" aria-label="Close search">&times;</button>',
      '  </div>',
      '  <div class="mob-books-search-results" id="mob-books-search-results" hidden></div>',
      '</div>'
    ].join('');
    document.body.appendChild(modal);

    var input = modal.querySelector('#mob-books-search-input');
    var clearBtn = modal.querySelector('#mob-books-search-clear');
    var closeBtn = modal.querySelector('#mob-books-search-close');
    var resultsEl = modal.querySelector('#mob-books-search-results');

    function closeResults() {
      resultsEl.hidden = true;
      resultsEl.innerHTML = '';
    }

    function openModal() {
      if (typeof window.__pasHaptic === 'function') window.__pasHaptic(8);
      modal.hidden = false;
      loadBooksForSearch();
      setTimeout(function () { input.focus(); }, 40);
    }

    function closeModal() {
      modal.hidden = true;
      input.blur();
    }

    trigger.addEventListener('click', openModal);
    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.hidden) closeModal();
    });

    async function runSearch() {
      var q = String(input.value || '').trim();
      clearBtn.hidden = !q;
      if (!q) {
        closeResults();
        return;
      }
      var books = await loadBooksForSearch();
      var tokens = q.toLowerCase().split(/\s+/).filter(Boolean);
      var matches = books.filter(function (b) {
        var hay = [b.title, b.romaji, b.genre, b.credit, (b.tags || []).join(' '), b.synopsis, b.body]
          .join(' ')
          .toLowerCase();
        return tokens.every(function (t) { return hay.indexOf(t) !== -1; });
      });

      if (matches.length === 0) {
        resultsEl.innerHTML = '<div class="mob-search-empty">No matching books found for “' + escapeHtml(q) + '”.</div>';
        resultsEl.hidden = false;
        return;
      }

      resultsEl.innerHTML = [
        '<div class="mob-search-count">' + matches.length + (matches.length === 1 ? ' match' : ' matches') + '</div>',
        matches.map(function (b, i) {
          var meta = [b.genre, b.romaji].filter(Boolean).join(' · ');
          return [
            '<button type="button" class="mob-search-item" data-mob-book-idx="' + i + '">',
            '  <div class="mob-search-title">' + escapeHtml(b.title) + '</div>',
            meta ? '  <div class="mob-search-meta">' + escapeHtml(meta) + '</div>' : '',
            '  <div class="mob-search-snippet">' + escapeHtml(getSearchSnippet(b, q)) + '</div>',
            '</button>'
          ].join('');
        }).join('')
      ].join('');
      resultsEl.hidden = false;

      resultsEl.querySelectorAll('[data-mob-book-idx]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var idx = parseInt(btn.getAttribute('data-mob-book-idx'), 10);
          var book = matches[idx];
          if (!book) return;
          closeResults();
          closeModal();
          if (window.ArchiveDashboard && window.ArchiveDashboard.recordReadingHistory) {
            window.ArchiveDashboard.recordReadingHistory(book);
          }
          openBookReader(book);
        });
      });
    }

    input.addEventListener('focus', function () {
      loadBooksForSearch();
      if (input.value.trim()) runSearch();
    });
    input.addEventListener('input', runSearch);
    clearBtn.addEventListener('click', function () {
      input.value = '';
      clearBtn.hidden = true;
      closeResults();
      input.focus();
    });
  }

  function init() {
    buildBottomNav();
    syncBottomNavActive();
    window.addEventListener('hashchange', function () { syncBottomNavActive(); });
    window.addEventListener('archive:section-changed', function (e) {
      if (isMobileMode()) {
        var homeEl = document.getElementById('section-home');
        if (homeEl && !homeEl.querySelector('#mobile-home-shell')) buildMobileHome(homeEl);
        mountMobileBooksSearch();
      }
      syncBottomNavActive(e && e.detail ? e.detail.section : undefined);
    });
    window.addEventListener('archive:dashboard-closed', function () { syncBottomNavActive(); });
    window.addEventListener('archive:auth-changed', function () {
      mobBooksCache = null;
      if (isMobileMode()) {
        var homeEl = document.getElementById('section-home');
        if (homeEl) buildMobileHome(homeEl);
        buildMobileAudio();
        mountMobileBooksSearch();
      }
      mountDesktopDownloadSection();
      syncBottomNavActive();
    });
    window.addEventListener('archive:device-changed', function () {
      if (isMobileMode()) {
        var homeEl = document.getElementById('section-home');
        if (homeEl) buildMobileHome(homeEl);
        buildMobileAudio();
        mountMobileBooksSearch();
        syncBottomNavActive();
      }
    });
    if (isMobileMode()) {
      var homeEl = document.getElementById('section-home');
      if (homeEl) buildMobileHome(homeEl);
      buildMobileAudio();
      mountMobileBooksSearch();
    }
    mountDesktopDownloadSection();
  }

  /* ========================================================================
     Full-Screen Dark Mobile Book Reader (with Chapter Switching)
     ======================================================================== */
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function splitBookIntoChapters(post) {
    var blocks = String((post && (post.body || post.synopsis)) || '')
      .split(/\n\s*\n/)
      .map(function (b) { return b.trim(); })
      .filter(Boolean);

    var chapters = [];
    var current = { label: 'Overview', title: post.title || 'Overview', blocks: [] };

    blocks.forEach(function (b) {
      if (/^CHAPTER\s+\d+/i.test(b)) {
        if (current.blocks.length > 0) chapters.push(current);
        var chNum = (b.match(/^CHAPTER\s+\d+/i) || ['Chapter'])[0];
        current = { label: chNum, title: b, blocks: [] };
      } else if (/^(Reflection:|PRACTICE\s+[—-])/i.test(b) && current.label.indexOf('CHAPTER') === 0 && !chapters.some(function (c) { return c.label === 'Practice'; })) {
        if (current.blocks.length > 0) chapters.push(current);
        current = { label: 'Practice', title: 'Reflection, Practice & Takeaway', blocks: [b] };
      } else {
        current.blocks.push(b);
      }
    });
    if (current.blocks.length > 0) chapters.push(current);
    if (chapters.length === 0) {
      chapters.push({ label: 'Overview', title: post.title || 'Book', blocks: [post.synopsis || ''] });
    }
    return chapters;
  }

  function formatReaderBlocks(blocks) {
    return blocks.map(function (b) {
      if (/^Central idea:/i.test(b)) {
        return '<div class="mob-reader-box"><span class="mob-reader-box-kicker">CENTRAL IDEA</span><p>' + escapeHtml(b.replace(/^Central idea:\s*/i, '')) + '</p></div>';
      }
      if (/^Lesson:/i.test(b)) {
        return '<div class="mob-reader-box"><span class="mob-reader-box-kicker">LESSON</span><p><em>' + escapeHtml(b.replace(/^Lesson:\s*/i, '')) + '</em></p></div>';
      }
      if (/^Reflection:/i.test(b)) {
        var items = b.split(/\r?\n/).slice(1).map(function (l) { return '<li>' + escapeHtml(l.replace(/^-\s*/, '').trim()) + '</li>'; }).join('');
        return '<div class="mob-reader-box"><span class="mob-reader-box-kicker">REFLECTION</span><ul>' + items + '</ul></div>';
      }
      if (/^PRACTICE\s+[—-]/i.test(b)) {
        var lines = b.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
        var rest = lines.slice(1).map(function (l) { return '<p>' + escapeHtml(l) + '</p>'; }).join('');
        return '<div class="mob-reader-box"><span class="mob-reader-box-kicker">' + escapeHtml(lines[0]) + '</span>' + rest + '</div>';
      }
      if (/^KEY TAKEAWAY:/i.test(b)) {
        return '<div class="mob-reader-box"><span class="mob-reader-box-kicker">KEY TAKEAWAY</span><p>' + escapeHtml(b.replace(/^KEY TAKEAWAY:\s*/i, '')) + '</p></div>';
      }
      return '<p>' + escapeHtml(b) + '</p>';
    }).join('');
  }

  var READER_PREFS_KEY = 'pas_reader_prefs_v1';
  var MOB_BOOK_PROGRESS_KEY = 'pas_mob_book_progress_v1';

  function loadReaderPrefs() {
    var defaults = { fontSize: 18, font: 'serif' };
    try {
      var raw = localStorage.getItem(READER_PREFS_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          var size = parseInt(parsed.fontSize, 10);
          var fontVal = parsed.font || parsed.fontFamily || 'serif';
          return Object.assign({}, defaults, parsed, {
            fontSize: (!isNaN(size) && size >= 14 && size <= 22) ? size : Math.max(14, Math.min(22, size || 18)),
            font: fontVal === 'sans' ? 'sans' : 'serif'
          });
        }
      }
    } catch (_) {}
    return defaults;
  }

  function saveReaderPrefs(patch) {
    try {
      var cur = {};
      var raw = localStorage.getItem(READER_PREFS_KEY);
      if (raw) cur = JSON.parse(raw) || {};
      var next = Object.assign({}, cur, patch);
      localStorage.setItem(READER_PREFS_KEY, JSON.stringify(next));
      return next;
    } catch (_) {
      return patch;
    }
  }

  function loadMobBookProgress(bookId) {
    try {
      var raw = localStorage.getItem(MOB_BOOK_PROGRESS_KEY);
      if (!raw) return null;
      var map = JSON.parse(raw);
      return (map && bookId && map[bookId]) || null;
    } catch (_) {
      return null;
    }
  }

  function saveMobBookProgress(bookId, chapter, scrollTop) {
    if (!bookId) return;
    try {
      var raw = localStorage.getItem(MOB_BOOK_PROGRESS_KEY);
      var map = raw ? (JSON.parse(raw) || {}) : {};
      map[bookId] = {
        chapter: Math.max(0, chapter || 0),
        scrollTop: Math.max(0, Math.round(scrollTop || 0)),
        updatedAt: Date.now()
      };
      localStorage.setItem(MOB_BOOK_PROGRESS_KEY, JSON.stringify(map));
    } catch (_) {}
  }

  function openBookReader(post) {
    var reader = document.getElementById('mobile-book-reader');
    if (!reader) {
      reader = document.createElement('div');
      reader.id = 'mobile-book-reader';
      document.body.appendChild(reader);
    }
    var chapters = splitBookIntoChapters(post);
    var saved = loadMobBookProgress(post.id);
    var chIdx = saved ? Math.max(0, Math.min(chapters.length - 1, parseInt(saved.chapter, 10) || 0)) : 0;
    var pendingRestoreScroll = saved ? Math.max(0, parseInt(saved.scrollTop, 10) || 0) : 0;
    var prefs = loadReaderPrefs();
    var scrollSaveTimer = null;

    function applyTypography(articleEl, sizeEl, fontBtn) {
      if (articleEl) {
        articleEl.style.fontSize = prefs.fontSize + 'px';
        articleEl.classList.toggle('is-sans', prefs.font === 'sans');
      }
      if (sizeEl) sizeEl.textContent = prefs.fontSize + 'px';
      if (fontBtn) fontBtn.textContent = prefs.font === 'sans' ? 'Sans' : 'Serif';
    }

    function renderReader() {
      var ch = chapters[chIdx];
      var isSaved = Boolean(window.ArchiveDashboard && window.ArchiveDashboard.isSaved && window.ArchiveDashboard.isSaved('story', post.id));

      reader.innerHTML = [
        '<header class="mob-reader-top">',
        '  <button type="button" class="mob-reader-back" id="mob-reader-back">&larr; Back</button>',
        '  <div class="mob-reader-title-wrap">',
        '    <div class="mob-reader-book-title">' + escapeHtml(post.title) + '</div>',
        '    <div class="mob-reader-ch-label">' + escapeHtml(ch.label) + ' · ' + (chIdx + 1) + ' / ' + chapters.length + '</div>',
        '  </div>',
        '  <button type="button" class="mob-reader-back" id="mob-reader-save">' + (isSaved ? 'Saved' : 'Save') + '</button>',
        '</header>',
        '<div class="mob-reader-toolbar" aria-label="Typography controls">',
        '  <div class="mob-reader-typo-group">',
        '    <button type="button" class="mob-typo-btn" id="mob-font-dec" aria-label="Decrease font size">A-</button>',
        '    <span class="mob-typo-size" id="mob-font-size">' + prefs.fontSize + 'px</span>',
        '    <button type="button" class="mob-typo-btn" id="mob-font-inc" aria-label="Increase font size">A+</button>',
        '  </div>',
        '  <button type="button" class="mob-typo-btn is-toggle" id="mob-font-family" aria-label="Toggle Serif or Sans">' + (prefs.font === 'sans' ? 'Sans' : 'Serif') + '</button>',
        '</div>',
        '<article class="mob-reader-body' + (prefs.font === 'sans' ? ' is-sans' : '') + '" id="mob-reader-scroll" style="font-size:' + prefs.fontSize + 'px;">',
        '  <h3>' + escapeHtml(ch.title) + '</h3>',
        formatReaderBlocks(ch.blocks),
        '  <nav class="mob-reader-foot" aria-label="Chapter navigation">',
        '    <button type="button" class="mob-reader-nav-btn" id="mob-ch-prev" ' + (chIdx === 0 ? 'disabled' : '') + '>&larr; Prev Chapter</button>',
        '    <button type="button" class="mob-reader-nav-btn is-next" id="mob-ch-next" ' + (chIdx >= chapters.length - 1 ? 'disabled' : '') + '>Next Chapter &rarr;</button>',
        '  </nav>',
        '</article>'
      ].join('');

      reader.hidden = false;
      var scrollEl = reader.querySelector('#mob-reader-scroll');
      var sizeEl = reader.querySelector('#mob-font-size');
      var fontBtn = reader.querySelector('#mob-font-family');

      if (scrollEl) {
        if (pendingRestoreScroll > 0) {
          var targetScroll = pendingRestoreScroll;
          pendingRestoreScroll = 0;
          requestAnimationFrame(function () {
            scrollEl.scrollTop = targetScroll;
          });
        } else {
          scrollEl.scrollTop = 0;
        }
        scrollEl.addEventListener('scroll', function () {
          if (scrollSaveTimer) clearTimeout(scrollSaveTimer);
          scrollSaveTimer = setTimeout(function () {
            saveMobBookProgress(post.id, chIdx, scrollEl.scrollTop);
          }, 180);
        }, { passive: true });
      }

      reader.querySelector('#mob-font-dec').addEventListener('click', function () {
        prefs.fontSize = Math.max(14, prefs.fontSize - 2);
        saveReaderPrefs({ fontSize: prefs.fontSize });
        applyTypography(scrollEl, sizeEl, fontBtn);
      });
      reader.querySelector('#mob-font-inc').addEventListener('click', function () {
        prefs.fontSize = Math.min(22, prefs.fontSize + 2);
        saveReaderPrefs({ fontSize: prefs.fontSize });
        applyTypography(scrollEl, sizeEl, fontBtn);
      });
      fontBtn.addEventListener('click', function () {
        prefs.font = prefs.font === 'sans' ? 'serif' : 'sans';
        saveReaderPrefs({ font: prefs.font });
        applyTypography(scrollEl, sizeEl, fontBtn);
      });

      reader.querySelector('#mob-reader-back').addEventListener('click', function () {
        if (scrollSaveTimer) clearTimeout(scrollSaveTimer);
        if (scrollEl) saveMobBookProgress(post.id, chIdx, scrollEl.scrollTop);
        reader.hidden = true;
      });
      reader.querySelector('#mob-reader-save').addEventListener('click', async function () {
        if (!window.ArchiveDashboard || !window.ArchiveDashboard.toggleSaved) return;
        await window.ArchiveDashboard.toggleSaved({
          item_type: 'story',
          item_id: post.id,
          title: post.title,
          subtitle: post.romaji || post.genre || 'Book'
        });
        pendingRestoreScroll = scrollEl ? scrollEl.scrollTop : 0;
        renderReader();
      });
      reader.querySelector('#mob-ch-prev').addEventListener('click', function () {
        if (chIdx > 0) {
          chIdx -= 1;
          pendingRestoreScroll = 0;
          saveMobBookProgress(post.id, chIdx, 0);
          renderReader();
        }
      });
      reader.querySelector('#mob-ch-next').addEventListener('click', function () {
        if (chIdx < chapters.length - 1) {
          chIdx += 1;
          pendingRestoreScroll = 0;
          saveMobBookProgress(post.id, chIdx, 0);
          renderReader();
        }
      });
    }

    renderReader();
  }

  /* ========================================================================
     Native Zero-Lag Mobile Account View (exact member_account.html design)
     ======================================================================== */
  var AVATAR_PRESETS = [
    'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#141414"/><circle cx="32" cy="24" r="11" fill="#F4F2ED"/><path d="M14 56c2-11 10-16 18-16s16 5 18 16" fill="#F4F2ED"/><circle cx="48" cy="16" r="4" fill="#b5402a"/></svg>'),
    'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#EDEBE6"/><circle cx="32" cy="25" r="10" fill="#141414"/><path d="M16 56c2-10 9-15 16-15s14 5 16 15" fill="#141414"/><circle cx="32" cy="25" r="3" fill="#D98A2B"/></svg>'),
    'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#2E4A62"/><circle cx="32" cy="32" r="18" fill="none" stroke="#F4F2ED" stroke-width="2"/><circle cx="32" cy="32" r="8" fill="#F4F2ED"/><circle cx="32" cy="32" r="2.5" fill="#2E4A62"/></svg>'),
    'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#2D5A3C"/><path d="M16 46 Q32 22 48 46 Z" fill="#F4F2ED"/><circle cx="44" cy="18" r="5" fill="#D98A2B"/></svg>'),
    'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#6E2535"/><rect x="18" y="16" width="28" height="32" rx="3" fill="#F4F2ED"/><line x1="32" y1="16" x2="32" y2="48" stroke="#6E2535" stroke-width="2"/></svg>'),
    'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#1C1B1B"/><circle cx="32" cy="32" r="16" fill="#b5402a"/><path d="M12 44 Q32 30 52 44 L52 64 L12 64 Z" fill="#F4F2ED"/></svg>')
  ];

  function openAccount() {
    var shell = document.getElementById('mobile-account-shell');
    if (!shell) {
      shell = document.createElement('div');
      shell.id = 'mobile-account-shell';
      document.body.appendChild(shell);
    }
    shell.hidden = false;
    renderAccount();
    syncBottomNavActive('account');
  }

  function closeAccount() {
    var shell = document.getElementById('mobile-account-shell');
    if (shell) shell.hidden = true;
  }

  function renderAccount() {
    var shell = document.getElementById('mobile-account-shell');
    if (!shell || shell.hidden) return;
    var auth = window.ArchiveAuth;
    var user = auth && auth.getUser ? auth.getUser() : null;
    var profile = auth && auth.getProfile ? auth.getProfile() : null;
    if (!user) return;

    var name = (profile && profile.display_name) || (user.email || '').split('@')[0] || 'Member';
    var email = user.email || '';
    var role = (profile && profile.role) || 'reader';
    var prefs = (profile && profile.preferences) || { email_alerts: true, in_app_alerts: true, offline_sync: false };
    var initials = name.split(/\s+/).map(function (p) { return p[0] || ''; }).join('').slice(0, 2).toUpperCase() || 'PA';
    var syncKey = 'AG-' + user.id.slice(0, 6).toUpperCase();
    var avatarHtml = (profile && profile.avatar_url)
      ? '<img src="' + escapeHtml(profile.avatar_url) + '" alt="' + escapeHtml(name) + '" />'
      : escapeHtml(initials);

    var presetHtml = AVATAR_PRESETS.map(function (src, i) {
      var sel = (profile && profile.avatar_url === src) ? ' is-selected' : '';
      return '<button type="button" class="mob-avatar-preset' + sel + '" data-mob-preset="' + i + '" aria-label="Avatar preset ' + (i + 1) + '"><img src="' + src + '" alt="Avatar ' + (i + 1) + '" /></button>';
    }).join('');

    shell.innerHTML = [
      '<div class="mob-acct-wrap">',
      '  <section class="mob-acct-hero" aria-label="Member Profile">',
      '    <div class="mob-acct-grid-bg"></div>',
      '    <div class="mob-acct-top" style="justify-content:flex-end;">',
      '      <button type="button" class="mob-acct-edit-btn" id="mob-acct-edit-toggle" aria-expanded="false">Edit Profile &amp; Avatar</button>',
      '    </div>',
      '    <div class="mob-acct-id-row">',
      '      <div class="mob-acct-avatar" id="mob-acct-avatar-tap" style="cursor:pointer;" title="Tap to change avatar">' + avatarHtml + '</div>',
      '      <div style="min-width:0;">',
      '        <div class="mob-kicker" style="color:#C4C7C7;">' + escapeHtml(role === 'admin' ? 'Lead Archivist · Admin' : 'Archive Reader') + '</div>',
      '        <h1 class="mob-acct-name">' + escapeHtml(name) + '</h1>',
      '        <div class="mob-acct-email">' + escapeHtml(email) + '</div>',
      '      </div>',
      '    </div>',
      '    <div class="mob-acct-stats">',
      '      <div><div class="mob-kicker" style="color:#C4C7C7;">Volumes</div><div class="mob-acct-stat-val">12 Active</div></div>',
      '      <div><div class="mob-kicker" style="color:#C4C7C7;">Reels</div><div class="mob-acct-stat-val">44 Master</div></div>',
      '      <div><div class="mob-kicker" style="color:#C4C7C7;">Sync</div><div class="mob-acct-stat-val">99.8%</div></div>',
      '    </div>',
      '    <form class="mob-acct-editor" id="mob-acct-editor" hidden>',
      '      <label class="mob-kicker" style="color:#C4C7C7;">Choose Avatar</label>',
      '      <div class="mob-avatar-grid">' + presetHtml + '</div>',
      '      <div style="display:flex;gap:8px;flex-wrap:wrap;">',
      '        <label class="mob-acct-edit-btn" style="display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex:1;">',
      '          <span>Upload Photo</span>',
      '          <input type="file" id="mob-acct-avatar-file" accept="image/*" hidden />',
      '        </label>',
      '        <button type="button" class="mob-acct-edit-btn" id="mob-acct-avatar-reset">Reset</button>',
      '      </div>',
      '      <div class="mob-kicker" id="mob-acct-avatar-status" style="color:#C4C7C7;"></div>',
      '      <label class="mob-kicker" style="color:#C4C7C7;">Display Name</label>',
      '      <input type="text" class="mob-acct-input" name="displayName" value="' + escapeHtml(name) + '" />',
      '      <label class="mob-kicker" style="color:#C4C7C7;">Studio Email</label>',
      '      <input type="email" class="mob-acct-input" value="' + escapeHtml(email) + '" readonly style="opacity:0.7;" />',
      '      <div style="display:flex;justify-content:flex-end;gap:8px;padding-top:4px;">',
      '        <button type="button" class="mob-acct-edit-btn" id="mob-acct-edit-cancel">Cancel</button>',
      '        <button type="submit" class="mob-acct-edit-btn" style="background:#C8C6C5;color:#1C1B1B;border-color:#C8C6C5;">Save Profile</button>',
      '      </div>',
      '    </form>',
      '  </section>',
      '  <section style="display:flex;flex-direction:column;gap:8px;">',
      '    <span class="mob-kicker">Account Preferences</span>',
      '    <div class="mob-acct-list-card">',
      '      <div class="mob-acct-row" style="cursor:default;"><div><div class="mob-acct-row-title">Email Alerts</div><div class="mob-acct-row-sub">New volume &amp; studio notices</div></div><button type="button" class="mob-switch" data-mob-pref="email_alerts" role="switch" aria-checked="' + Boolean(prefs.email_alerts) + '"><span class="mob-switch-knob"></span></button></div>',
      '      <div class="mob-acct-row" style="cursor:default;"><div><div class="mob-acct-row-title">In-App Alerts</div><div class="mob-acct-row-sub">Session &amp; reading updates</div></div><button type="button" class="mob-switch" data-mob-pref="in_app_alerts" role="switch" aria-checked="' + Boolean(prefs.in_app_alerts) + '"><span class="mob-switch-knob"></span></button></div>',
      '      <div class="mob-acct-row" style="cursor:default;"><div><div class="mob-acct-row-title">Offline Vault Sync</div><div class="mob-acct-row-sub">Preload 12 volumes &amp; reels</div></div><button type="button" class="mob-switch" data-mob-pref="offline_sync" role="switch" aria-checked="' + Boolean(prefs.offline_sync) + '"><span class="mob-switch-knob"></span></button></div>',
      '    </div>',
      '  </section>',
      '  <section style="display:flex;flex-direction:column;gap:8px;">',
      '    <span class="mob-kicker">Workspace &amp; Access</span>',
      '    <div class="mob-acct-list-card">',
      '      <button type="button" class="mob-acct-row" data-mob-drawer="mob-drw-plan"><span class="mob-acct-row-title">Archive Plan</span><span class="mob-acct-row-sub">' + escapeHtml(role === 'admin' ? 'Studio Owner' : 'Archive Reader') + '</span></button>',
      '      <div class="mob-acct-drawer" id="mob-drw-plan" hidden>Active Membership · Full Archive Read Access</div>',
      '      <button type="button" class="mob-acct-row" data-mob-drawer="mob-drw-team"><span class="mob-acct-row-title">Editorial Team</span><span class="mob-acct-row-sub">Active</span></button>',
      '      <div class="mob-acct-drawer" id="mob-drw-team" hidden>Signed in as ' + escapeHtml(name) + ' (' + escapeHtml(email) + ')</div>',
      '      <button type="button" class="mob-acct-row" id="mob-check-update"><span class="mob-acct-row-title">Check for Updates</span><span class="mob-acct-row-sub" id="mob-check-update-lbl">Check</span></button>',
      '      <div class="mob-update-drawer" id="mob-update-drawer" hidden>',
      '        <div class="mob-update-msg" id="mob-update-msg"></div>',
      '        <button type="button" class="mob-update-dl-btn" id="mob-update-dl-btn" hidden>Download &amp; Install</button>',
      '        <div class="mob-update-progress" id="mob-update-progress" hidden>',
      '          <div class="mob-update-bar-track"><div class="mob-update-bar-fill" id="mob-update-bar-fill" style="width:0%"></div></div>',
      '          <div class="mob-update-pct" id="mob-update-pct">Preparing…</div>',
      '        </div>',
      '      </div>',
      '      <button type="button" class="mob-acct-row" id="mob-copy-key"><span class="mob-acct-row-title">Studio Sync Key</span><span class="mob-acct-row-sub" id="mob-copy-key-lbl">' + escapeHtml(syncKey) + '</span></button>',
      '    </div>',
      '  </section>',
      '  <button type="button" class="mob-acct-logout-btn" id="mob-acct-logout">Log out</button>',
      '</div>'
    ].join('');

    var editor = shell.querySelector('#mob-acct-editor');
    var editBtn = shell.querySelector('#mob-acct-edit-toggle');
    var avatarTap = shell.querySelector('#mob-acct-avatar-tap');
    function toggleEditor() {
      var open = editor.hidden;
      editor.hidden = !open;
      editBtn.setAttribute('aria-expanded', String(open));
    }
    editBtn.addEventListener('click', toggleEditor);
    if (avatarTap) avatarTap.addEventListener('click', toggleEditor);

    async function saveAvatarUrl(url) {
      if (profile) profile.avatar_url = url;
      try {
        if (url) localStorage.setItem('personal_archive_avatar_' + user.id, url);
        else localStorage.removeItem('personal_archive_avatar_' + user.id);
      } catch (_) {}
      try {
        var sb = auth.getClient();
        if (sb) await sb.from('profiles').update({ avatar_url: url }).eq('id', user.id);
      } catch (_) {}
      renderAccount();
    }

    shell.querySelectorAll('[data-mob-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = parseInt(btn.getAttribute('data-mob-preset'), 10);
        if (!isNaN(idx) && AVATAR_PRESETS[idx]) saveAvatarUrl(AVATAR_PRESETS[idx]);
      });
    });

    var resetBtn = shell.querySelector('#mob-acct-avatar-reset');
    if (resetBtn) resetBtn.addEventListener('click', function () { saveAvatarUrl(''); });
    shell.querySelector('#mob-acct-edit-cancel').addEventListener('click', function () {
      editor.hidden = true;
      editBtn.setAttribute('aria-expanded', 'false');
    });
    editor.addEventListener('submit', async function (e) {
      e.preventDefault();
      var sb = auth.getClient();
      var newName = String(editor.displayName.value || '').trim();
      if (!newName) return;
      if (profile) profile.display_name = newName;
      editor.hidden = true;
      renderAccount();
      if (sb) await sb.from('profiles').update({ display_name: newName }).eq('id', user.id);
    });

    var avatarInput = shell.querySelector('#mob-acct-avatar-file');
    if (avatarInput) {
      avatarInput.addEventListener('change', function (e) {
        var file = e.target.files && e.target.files[0];
        if (!file) return;
        var st = shell.querySelector('#mob-acct-avatar-status');
        if (st) st.textContent = 'Updating photo...';
        var reader = new FileReader();
        reader.onload = function () {
          var img = new Image();
          img.onload = async function () {
            var scale = Math.min(180 / img.width, 180 / img.height, 1);
            var c = document.createElement('canvas');
            c.width = Math.max(1, Math.round(img.width * scale));
            c.height = Math.max(1, Math.round(img.height * scale));
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            var url = c.toDataURL('image/jpeg', 0.82);
            if (profile) profile.avatar_url = url;
            try { localStorage.setItem('personal_archive_avatar_' + user.id, url); } catch (_) {}
            try {
              var sb = auth.getClient();
              if (sb) await sb.from('profiles').update({ avatar_url: url }).eq('id', user.id);
            } catch (_) {}
            renderAccount();
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
      });
    }

    shell.querySelectorAll('[data-mob-pref]').forEach(function (sw) {
      sw.addEventListener('click', async function () {
        var key = sw.getAttribute('data-mob-pref');
        var next = sw.getAttribute('aria-checked') !== 'true';
        sw.setAttribute('aria-checked', String(next));
        var nextPrefs = Object.assign({}, (profile && profile.preferences) || {});
        nextPrefs[key] = next;
        if (profile) profile.preferences = nextPrefs;
        var sb = auth.getClient();
        if (sb) await sb.from('profiles').update({ preferences: nextPrefs }).eq('id', user.id);
      });
    });

    shell.querySelectorAll('[data-mob-drawer]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var drw = shell.querySelector('#' + btn.getAttribute('data-mob-drawer'));
        if (drw) drw.hidden = !drw.hidden;
      });
    });

    shell.querySelector('#mob-copy-key').addEventListener('click', function () {
      if (navigator.clipboard) navigator.clipboard.writeText(syncKey);
      var lbl = shell.querySelector('#mob-copy-key-lbl');
      lbl.textContent = 'Copied';
      setTimeout(function () { lbl.textContent = syncKey; }, 1400);
    });

    function getInstalledAppVersion() {
      try {
        if (window.PASBridge && typeof window.PASBridge.getAppVersion === 'function') {
          var v = String(window.PASBridge.getAppVersion() || '').trim();
          if (v) return v;
        }
      } catch (_) {}
      var m = String(navigator.userAgent || '').match(/PersonalArchiveAndroid\/([\d.]+)/);
      return m ? m[1] : '1.1.4';
    }

    function compareSemver(a, b) {
      var pa = String(a || '0').split('.').map(function (n) { return parseInt(n, 10) || 0; });
      var pb = String(b || '0').split('.').map(function (n) { return parseInt(n, 10) || 0; });
      var len = Math.max(pa.length, pb.length, 3);
      for (var i = 0; i < len; i++) {
        var da = pa[i] || 0;
        var db = pb[i] || 0;
        if (da > db) return 1;
        if (da < db) return -1;
      }
      return 0;
    }

    function ensureUpdateModal() {
      var existing = document.getElementById('mob-update-modal');
      if (existing) return existing;
      var modal = document.createElement('div');
      modal.id = 'mob-update-modal';
      modal.className = 'mob-update-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-label', 'Application Updates');
      modal.hidden = true;
      modal.innerHTML = [
        '<div class="mob-update-dialog">',
        '  <div class="mob-update-kicker" id="mob-um-kicker">APP UPDATE</div>',
        '  <h3 class="mob-update-title" id="mob-um-title">Checking for updates…</h3>',
        '  <p class="mob-update-body" id="mob-um-body"></p>',
        '  <div class="mob-update-notice" id="mob-um-notice" hidden></div>',
        '  <div class="mob-update-progress" id="mob-um-progress" hidden>',
        '    <div class="mob-update-bar-track"><div class="mob-update-bar-fill" id="mob-um-bar-fill" style="width:0%"></div></div>',
        '    <div class="mob-update-pct" id="mob-um-pct">Preparing…</div>',
        '  </div>',
        '  <div class="mob-update-actions">',
        '    <button type="button" class="mob-update-dl-btn" id="mob-um-primary" hidden>Update Now</button>',
        '    <button type="button" class="mob-update-sec-btn" id="mob-um-secondary">Close</button>',
        '  </div>',
        '</div>'
      ].join('');
      document.body.appendChild(modal);
      return modal;
    }

    var checkUpdateBtn = shell.querySelector('#mob-check-update');
    var checkUpdateLbl = shell.querySelector('#mob-check-update-lbl');
    var inlineDrawer = shell.querySelector('#mob-update-drawer');
    if (inlineDrawer) inlineDrawer.hidden = true;

    var updateModal = ensureUpdateModal();
    var umKicker = updateModal.querySelector('#mob-um-kicker');
    var umTitle = updateModal.querySelector('#mob-um-title');
    var umBody = updateModal.querySelector('#mob-um-body');
    var umNotice = updateModal.querySelector('#mob-um-notice');
    var umProgWrap = updateModal.querySelector('#mob-um-progress');
    var umBarFill = updateModal.querySelector('#mob-um-bar-fill');
    var umPct = updateModal.querySelector('#mob-um-pct');
    var umPrimary = updateModal.querySelector('#mob-um-primary');
    var umSecondary = updateModal.querySelector('#mob-um-secondary');

    var pendingApkUrl = '';
    var pendingReleaseUrl = GH_RELEASE_URL;
    var activeUpdateMode = 'idle'; // 'idle' | 'inapp' | 'github' | 'downloading'

    function closeUpdateModal() {
      if (activeUpdateMode === 'downloading') return;
      updateModal.hidden = true;
    }

    if (!updateModal.__pasBound) {
      updateModal.__pasBound = true;
      updateModal.addEventListener('click', function (e) {
        if (e.target === updateModal) closeUpdateModal();
      });
      umSecondary.addEventListener('click', function () {
        hapticTick(12);
        closeUpdateModal();
      });
    }

    function openUpdateModalState(opts) {
      umKicker.textContent = opts.kicker || 'APP UPDATE';
      umKicker.classList.toggle('is-alert', Boolean(opts.alert));
      umTitle.textContent = opts.title || '';
      umBody.textContent = opts.body || '';
      umBody.hidden = !opts.body;
      if (opts.notice) {
        umNotice.textContent = opts.notice;
        umNotice.hidden = false;
      } else {
        umNotice.hidden = true;
        umNotice.textContent = '';
      }
      umProgWrap.hidden = !opts.showProgress;
      if (opts.primaryText) {
        umPrimary.textContent = opts.primaryText;
        umPrimary.disabled = Boolean(opts.primaryDisabled);
        umPrimary.hidden = false;
      } else {
        umPrimary.hidden = true;
      }
      umSecondary.textContent = opts.secondaryText || 'Close';
      umSecondary.disabled = Boolean(opts.secondaryDisabled);
      updateModal.hidden = false;
    }

    window.__pasUpdateProgress = function (pct, msg) {
      updateModal.hidden = false;
      umProgWrap.hidden = false;
      if (pct < 0) {
        activeUpdateMode = 'github';
        umBarFill.style.width = '0%';
        umPct.textContent = msg || 'In-app download failed.';
        openUpdateModalState({
          kicker: 'MANUAL UPDATE REQUIRED',
          alert: true,
          title: 'Install from GitHub',
          body: 'This update could not be completed inside the app. Please download and install the latest APK directly from GitHub.',
          notice: msg || 'Download interrupted.',
          showProgress: false,
          primaryText: 'Download from GitHub',
          secondaryText: 'Close'
        });
        if (checkUpdateLbl) checkUpdateLbl.textContent = 'Install via GitHub';
        return;
      }
      var safePct = Math.max(0, Math.min(100, Number(pct) || 0));
      umBarFill.style.width = safePct + '%';
      umPct.textContent = msg || (safePct + '%');
      if (safePct >= 100) {
        activeUpdateMode = 'idle';
        umSecondary.disabled = false;
        umSecondary.textContent = 'Done';
        umPrimary.hidden = true;
        if (checkUpdateLbl) checkUpdateLbl.textContent = 'Installing…';
      }
    };

    umPrimary.onclick = function () {
      hapticTick(18);
      if (activeUpdateMode === 'github') {
        var targetUrl = pendingApkUrl || pendingReleaseUrl || GH_RELEASE_URL;
        closeUpdateModal();
        var isAndroidApp = /PersonalArchiveAndroid\//i.test(String(navigator.userAgent || '')) || Boolean(window.PASBridge);
        if (isAndroidApp) {
          // Navigating directly reliably triggers MainActivity.shouldOverrideUrlLoading -> ACTION_VIEW
          window.location.href = targetUrl;
        } else {
          var a = document.createElement('a');
          a.href = targetUrl;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        }
        return;
      }
      if (activeUpdateMode === 'inapp' && pendingApkUrl) {
        if (window.PASBridge && typeof window.PASBridge.downloadAndInstallApk === 'function') {
          activeUpdateMode = 'downloading';
          umKicker.textContent = 'DOWNLOADING UPDATE';
          umTitle.textContent = 'Updating Personal Archive Studio';
          umBody.textContent = 'Keep this screen open while the latest APK downloads. The Android installer will launch automatically.';
          umNotice.hidden = true;
          umProgWrap.hidden = false;
          umBarFill.style.width = '0%';
          umPct.textContent = 'Connecting…';
          umPrimary.disabled = true;
          umPrimary.textContent = 'Downloading…';
          umSecondary.disabled = true;
          window.PASBridge.downloadAndInstallApk(pendingApkUrl);
          return;
        }
        activeUpdateMode = 'github';
        openUpdateModalState({
          kicker: 'MANUAL UPDATE REQUIRED',
          alert: true,
          title: 'Install from GitHub',
          body: 'This version of the app does not support in-app installation. Please download the latest APK directly from GitHub.',
          showProgress: false,
          primaryText: 'Download from GitHub',
          secondaryText: 'Close'
        });
      }
    };

    if (checkUpdateBtn && checkUpdateLbl) {
      var initialVer = getInstalledAppVersion();
      checkUpdateLbl.textContent = 'v' + initialVer;
      checkUpdateBtn.addEventListener('click', async function () {
        hapticTick(14);
        var currentVer = getInstalledAppVersion();
        checkUpdateLbl.textContent = 'Checking…';
        activeUpdateMode = 'idle';
        openUpdateModalState({
          kicker: 'APP UPDATE',
          title: 'Checking for updates…',
          body: 'Current installed version: v' + currentVer,
          showProgress: false,
          secondaryText: 'Cancel'
        });

        try {
          var res = await fetch('/version.json?t=' + Date.now(), { cache: 'no-store' });
          var data = await res.json();
          var remoteVer = data && data.version ? String(data.version).trim() : '';
          pendingApkUrl = (data && data.apkUrl) || GH_RELEASE_URL;
          pendingReleaseUrl = (data && data.releaseUrl) || pendingApkUrl || GH_RELEASE_URL;

          if (remoteVer && compareSemver(remoteVer, currentVer) > 0) {
            var hasNativeUpdater = Boolean(window.PASBridge && typeof window.PASBridge.downloadAndInstallApk === 'function');
            var minInApp = (data && data.minInAppVersion) ? String(data.minInAppVersion) : '1.1.2';
            var mustUseGitHub = Boolean(data && data.requiresManualInstall) || !hasNativeUpdater || compareSemver(currentVer, minInApp) < 0;

            checkUpdateLbl.textContent = 'v' + remoteVer + ' available';
            if (mustUseGitHub) {
              activeUpdateMode = 'github';
              openUpdateModalState({
                kicker: 'MANUAL UPDATE REQUIRED',
                alert: true,
                title: 'Update v' + remoteVer + ' available',
                body: 'This update cannot be installed automatically inside the app. Please download and install the new APK directly from GitHub.',
                notice: (data && data.notes) ? String(data.notes) : ('Current version: v' + currentVer + ' → Latest: v' + remoteVer),
                showProgress: false,
                primaryText: 'Install from GitHub',
                secondaryText: 'Later'
              });
            } else {
              activeUpdateMode = 'inapp';
              openUpdateModalState({
                kicker: 'UPDATE AVAILABLE',
                title: 'Version v' + remoteVer + ' is ready',
                body: 'Update now to install the latest release directly inside the app (current: v' + currentVer + ').',
                notice: (data && data.notes) ? String(data.notes) : '',
                showProgress: false,
                primaryText: 'Update Now',
                secondaryText: 'Later'
              });
            }
          } else {
            activeUpdateMode = 'idle';
            checkUpdateLbl.textContent = 'Up to date · v' + currentVer;
            openUpdateModalState({
              kicker: 'UP TO DATE',
              title: 'No updates available',
              body: 'You are already running the latest version of Personal Archive Studio (v' + currentVer + ').',
              showProgress: false,
              secondaryText: 'Done'
            });
          }
        } catch (_) {
          activeUpdateMode = 'idle';
          checkUpdateLbl.textContent = 'Check failed';
          openUpdateModalState({
            kicker: 'UPDATE CHECK FAILED',
            alert: true,
            title: 'Could not check for updates',
            body: 'Please verify your internet connection and try again.',
            showProgress: false,
            secondaryText: 'Close'
          });
        }
      });
    }

    shell.querySelector('#mob-acct-logout').addEventListener('click', async function () {
      closeAccount();
      await auth.signOut();
    });
  }

  window.ArchiveMobile = {
    mount: function () {
      if (isMobileMode()) {
        var homeEl = document.getElementById('section-home');
        if (homeEl) buildMobileHome(homeEl);
        buildMobileAudio();
      }
      mountDesktopDownloadSection();
      syncBottomNavActive();
    },
    nextTrack: function () {
      if (activePlayMobAudio) activePlayMobAudio(mobAudioIdx + 1);
    },
    prevTrack: function () {
      if (activePlayMobAudio) activePlayMobAudio(mobAudioIdx - 1);
    },
    openBookReader: openBookReader,
    openAccount: openAccount,
    closeAccount: closeAccount,
    refreshAccount: renderAccount
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
