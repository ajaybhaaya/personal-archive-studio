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
    { id: 'rec-01', title: 'Midnight Piano', sub: 'Upright Tape', img: 'assets/records/rec-01.jpg', freq: 196.0 },
    { id: 'rec-02', title: 'Rain on Conservatory', sub: 'Field Recording', img: 'assets/records/rec-02.jpg', freq: 220.0 },
    { id: 'rec-03', title: 'Quarter-Inch Dusk', sub: 'Analog Reel', img: 'assets/records/rec-03.jpg', freq: 246.94 },
    { id: 'rec-04', title: 'Solitude in E Minor', sub: 'Piano Sketch', img: 'assets/records/rec-04.jpg', freq: 164.81 },
    { id: 'rec-05', title: 'Harbor Fog Bell', sub: 'Ambient Drone', img: 'assets/records/rec-05.jpg', freq: 174.61 },
    { id: 'rec-06', title: 'Paper & Needle', sub: 'Vinyl Groove', img: 'assets/records/rec-06.jpg', freq: 261.63 },
    { id: 'rec-07', title: 'After the Lecture', sub: 'Room Tone', img: 'assets/records/rec-07.jpg', freq: 293.66 },
    { id: 'rec-08', title: 'Slow Meridian', sub: 'Warm Synth', img: 'assets/records/rec-08.jpg', freq: 185.0 },
    { id: 'rec-09', title: 'Open Windows', sub: 'Morning Air', img: 'assets/records/rec-09.jpg', freq: 233.08 },
    { id: 'rec-10', title: 'Noon in Ashes', sub: 'Minimalist Tape', img: 'assets/records/rec-10.jpg', freq: 146.83 },
    { id: 'rec-11', title: 'Climbing Glass', sub: 'Pulse Study', img: 'assets/records/rec-11.jpg', freq: 277.18 },
    { id: 'rec-12', title: 'Golden Hour Tapes', sub: 'Closing Reel', img: 'assets/records/rec-12.jpg', freq: 207.65 },
    { id: 'yt-playlist', title: 'Curated Playlist', sub: 'YouTube Stream', img: 'assets/records/yt-playlist.jpg?v=20261216p', isYouTube: true }
  ];
  var DEFAULT_YT_PLAYLIST = 'https://youtube.com/playlist?list=PL5I2WlqO6_vKl7uCi0EnUbE06ZoqMP_0q';
  var YT_STORAGE_KEY = 'personal_archive_yt_playlist_v1';
  var mobAudioIdx = 0;
  var mobAudioPlaying = false;
  var mobYouTubeActive = false;
  var mobYouTubeTab = 'playlist';
  var mobYouTubeMinimized = false;
  var mobAudioOsc = [];
  var mobAudioGain = null;
  var mobHtmlAudio = null;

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
        if (mobYouTubeActive) sendYouTubeCommand('playVideo');
      });
      navigator.mediaSession.setActionHandler('pause', function () {
        if (mobYouTubeActive) sendYouTubeCommand('pauseVideo');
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
      if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
      if (window.navigator && window.navigator.standalone === true) return true;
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

  var GH_RELEASE_URL = 'https://github.com/ajaybhaaya/personal-archive-studio/releases/tag/v1.0.1';
  var GH_APK_URL = 'https://github.com/ajaybhaaya/personal-archive-studio/releases/download/v1.0.1/personal-archive-studio.apk';

  function renderAndroidDownloadMarkup(prefix) {
    if (isAppInstalled()) return '';
    return [
      '<div class="app-download-card">',
      '  <img class="app-download-icon" src="assets/app-icon-192.png?v=20261216n" alt="Personal Archive Studio Android App Icon" width="68" height="68" />',
      '  <div class="app-download-meta">',
      '    <span class="mob-kicker">CHOOSE YOUR APP VERSION</span>',
      '    <h3 class="app-download-title">Personal Archive Studio</h3>',
      '    <select class="app-dl-select" id="app-dl-select-' + prefix + '" aria-label="Choose app version" style="width:100%;margin:6px 0 8px;padding:9px 12px;border-radius:10px;border:1px solid rgba(20,20,20,0.2);background:#F4F2ED;color:#141414;font-family:inherit;font-size:12.5px;">',
      '      <option value="web">Web App Shortcut (Browser / PWA)</option>',
      '      <option value="native">Native Android App (APK from GitHub)</option>',
      '    </select>',
      '    <div id="app-dl-web-' + prefix + '">',
      '      <p class="app-download-desc">Lightweight browser shortcut added to your home screen. Updates automatically with zero downloads.</p>',
      '      <div class="app-download-actions">',
      '        <button type="button" class="mob-pill-btn is-primary" data-install-android="' + prefix + '">Install Web App</button>',
      '      </div>',
      '    </div>',
      '    <div id="app-dl-native-' + prefix + '" hidden>',
      '      <p class="app-download-desc">Standalone Android APK hosted on GitHub Releases.</p>',
      '      <ol style="margin:6px 0 10px 16px;padding:0;font-size:11.5px;line-height:1.5;opacity:0.82;">',
      '        <li>Tap <strong>Download APK</strong> below.</li>',
      '        <li>Open the downloaded <code>personal-archive-studio.apk</code>.</li>',
      '        <li>Allow "Install unknown apps" if prompted &amp; tap <strong>Install</strong>.</li>',
      '      </ol>',
      '      <div class="app-download-actions">',
      '        <a class="mob-pill-btn is-primary" href="' + GH_APK_URL + '" target="_blank" rel="noopener" style="text-decoration:none;">Download APK</a>',
      '        <a class="mob-pill-btn" href="' + GH_RELEASE_URL + '" target="_blank" rel="noopener" style="text-decoration:none;">GitHub Release</a>',
      '      </div>',
      '    </div>',
      '    <div class="app-download-status" id="android-dl-status-' + prefix + '"></div>',
      '  </div>',
      '</div>'
    ].join('\n');
  }

  function bindDownloadButtons(root, prefix) {
    var statusEl = root.querySelector('#android-dl-status-' + prefix);
    var installBtn = root.querySelector('[data-install-android="' + prefix + '"]');
    var selectEl = root.querySelector('#app-dl-select-' + prefix);
    var webPanel = root.querySelector('#app-dl-web-' + prefix);
    var nativePanel = root.querySelector('#app-dl-native-' + prefix);

    if (selectEl && webPanel && nativePanel) {
      selectEl.addEventListener('change', function () {
        var isNative = selectEl.value === 'native';
        webPanel.hidden = isNative;
        nativePanel.hidden = !isNative;
        if (statusEl) statusEl.textContent = '';
      });
    }

    if (installBtn) {
      installBtn.addEventListener('click', async function () {
        if (window.ArchiveDevice && window.ArchiveDevice.canInstallPWA()) {
          var res = await window.ArchiveDevice.triggerInstallPWA();
          if (statusEl) {
            statusEl.textContent = res.outcome === 'accepted'
              ? 'Installing web app shortcut on your device...'
              : 'Install dismissed. You can install anytime from Chrome menu.';
          }
          return;
        }
        if (statusEl) {
          statusEl.textContent = 'On Chrome: tap the 3-dot menu -> "Add to Home screen" or "Install app".';
        }
      });
    }
  }

  function buildMobileHome(container) {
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
      '    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">',
      '      <span class="mob-kicker" style="color:#ffffff !important;opacity:0.9 !important;">STUDIO MARGIN NOTE</span>',
      '      <button type="button" class="mob-pill-btn" id="mob-quote-next" style="min-height:28px;padding:4px 10px;background:rgba(255,255,255,0.14);color:#ffffff;border-color:rgba(255,255,255,0.4);">Next Quote</button>',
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
    if (slide3 && window.mountAudioParticleSlide) {
      window.mountAudioParticleSlide(slide3, '/assets/mobile/slide-3-sculpture.jpg');
    }

    bindDownloadButtons(shell, 'mobile');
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

    nav.querySelectorAll('[data-mob-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tab = btn.getAttribute('data-mob-tab');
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

  function buildMobileAudio() {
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
        updateMediaSession('Curated YouTube Playlist', 'Personal Archive Studio');
        renderAudioUI();
        return;
      }
      mobYouTubeActive = false;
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
          '</form>'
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
        '    <div class="mob-audio-sub">' + cur.sub + (mobYouTubeActive ? ' · Streaming' : (mobAudioPlaying ? ' · Playing' : ' · Ready')) + '</div>',
        '  </div>',
        '  <div class="mob-audio-controls">',
        '    <button type="button" class="mob-audio-btn" id="mob-aud-prev" aria-label="Previous">&#9664;</button>',
        '    <button type="button" class="mob-audio-btn is-play" id="mob-aud-play" aria-label="Play or Pause">' + (mobAudioPlaying || mobYouTubeActive ? '&#10074;&#10074;' : '&#9654;') + '</button>',
        '    <button type="button" class="mob-audio-btn" id="mob-aud-next" aria-label="Next">&#9654;</button>',
        '  </div>',
        '</div>',
        '<div class="mob-audio-grid">' + cardsHtml + '</div>'
      ].join('');

      var ytClose = shell.querySelector('#mob-yt-close');
      if (ytClose) {
        ytClose.addEventListener('click', function () {
          mobYouTubeActive = false;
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
          var hide = mobYouTubeMinimized || mobYouTubeTab === 'playlist';
          if (frameBox) frameBox.classList.toggle('is-hidden-video', hide);
          if (pane) pane.hidden = mobYouTubeMinimized || mobYouTubeTab !== 'playlist';
          if (formEl) formEl.hidden = mobYouTubeMinimized;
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
      if (ytPlay) ytPlay.addEventListener('click', function () { sendYouTubeCommand('playVideo'); });
      if (ytPause) ytPause.addEventListener('click', function () { sendYouTubeCommand('pauseVideo'); });
      if (ytNext) ytNext.addEventListener('click', function () { sendYouTubeCommand('nextVideo'); });
      var ytForm = shell.querySelector('#mob-yt-edit-form');
      if (ytForm) {
        ytForm.addEventListener('submit', function (e) {
          e.preventDefault();
          var val = String(e.target.ytUrl.value || '').trim();
          if (!val) return;
          try { localStorage.setItem(YT_STORAGE_KEY, val); } catch (_) {}
          renderAudioUI();
        });
      }

      shell.querySelector('#mob-aud-prev').addEventListener('click', function () { playMobAudio(mobAudioIdx - 1); });
      shell.querySelector('#mob-aud-next').addEventListener('click', function () { playMobAudio(mobAudioIdx + 1); });
      shell.querySelector('#mob-aud-play').addEventListener('click', function () {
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
    }

    recSection.appendChild(shell);
    renderAudioUI();
  }

  function init() {
    buildBottomNav();
    syncBottomNavActive();
    window.addEventListener('hashchange', function () { syncBottomNavActive(); });
    window.addEventListener('archive:section-changed', function (e) {
      var homeEl = document.getElementById('section-home');
      if (homeEl && !homeEl.querySelector('#mobile-home-shell')) buildMobileHome(homeEl);
      syncBottomNavActive(e && e.detail ? e.detail.section : undefined);
    });
    window.addEventListener('archive:dashboard-closed', function () { syncBottomNavActive(); });
    window.addEventListener('archive:auth-changed', function () {
      var homeEl = document.getElementById('section-home');
      if (homeEl) buildMobileHome(homeEl);
      buildMobileAudio();
      mountDesktopDownloadSection();
      syncBottomNavActive();
    });
    var homeEl = document.getElementById('section-home');
    if (homeEl) buildMobileHome(homeEl);
    buildMobileAudio();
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

  function openBookReader(post) {
    var reader = document.getElementById('mobile-book-reader');
    if (!reader) {
      reader = document.createElement('div');
      reader.id = 'mobile-book-reader';
      document.body.appendChild(reader);
    }
    var chapters = splitBookIntoChapters(post);
    var chIdx = 0;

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
        '<article class="mob-reader-body" id="mob-reader-scroll">',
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
      if (scrollEl) scrollEl.scrollTop = 0;
      reader.querySelector('#mob-reader-back').addEventListener('click', function () {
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
        renderReader();
      });
      reader.querySelector('#mob-ch-prev').addEventListener('click', function () {
        if (chIdx > 0) { chIdx -= 1; renderReader(); }
      });
      reader.querySelector('#mob-ch-next').addEventListener('click', function () {
        if (chIdx < chapters.length - 1) { chIdx += 1; renderReader(); }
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
      '      <div class="mob-acct-row" style="cursor:default;"><div><div class="mob-acct-row-title">Spatial Tape Resonance</div><div class="mob-acct-row-sub">Ambient room-tone halo</div></div><button type="button" class="mob-switch" data-mob-pref="email_alerts" role="switch" aria-checked="' + Boolean(prefs.email_alerts) + '"><span class="mob-switch-knob"></span></button></div>',
      '      <div class="mob-acct-row" style="cursor:default;"><div><div class="mob-acct-row-title">3D Parallax Shelf</div><div class="mob-acct-row-sub">Depth-aware scroll physics</div></div><button type="button" class="mob-switch" data-mob-pref="in_app_alerts" role="switch" aria-checked="' + Boolean(prefs.in_app_alerts) + '"><span class="mob-switch-knob"></span></button></div>',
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
      '      <button type="button" class="mob-acct-row" id="mob-check-update"><span class="mob-acct-row-title">Check for Updates</span><span class="mob-acct-row-sub" id="mob-check-update-lbl">v1.0.1</span></button>',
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

    var checkUpdateBtn = shell.querySelector('#mob-check-update');
    var checkUpdateLbl = shell.querySelector('#mob-check-update-lbl');
    if (checkUpdateBtn && checkUpdateLbl) {
      checkUpdateBtn.addEventListener('click', async function () {
        var currentVer = '1.0.1';
        checkUpdateLbl.textContent = 'Checking...';
        try {
          var res = await fetch('/version.json?t=' + Date.now(), { cache: 'no-store' });
          var data = await res.json();
          if (data && data.version && data.version !== currentVer) {
            checkUpdateLbl.textContent = 'Update v' + data.version;
            if (window.confirm('New version v' + data.version + ' is available. Download and install now?')) {
              window.open(data.apkUrl || data.releaseUrl || GH_RELEASE_URL, '_blank', 'noopener');
            }
          } else {
            checkUpdateLbl.textContent = 'Up to date · v' + currentVer;
          }
        } catch (_) {
          checkUpdateLbl.textContent = 'Check failed';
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
      var homeEl = document.getElementById('section-home');
      if (homeEl) buildMobileHome(homeEl);
      buildMobileAudio();
      mountDesktopDownloadSection();
      syncBottomNavActive();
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
