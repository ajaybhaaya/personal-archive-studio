(function () {
  'use strict';

  var seed = 7;
  var themeMode = 'light';
  var ridgesCtrl = null;
  var rootEl = null;

  function getThemeColors(mode) {
    if (mode === 'dark') {
      return {
        paperColor: '#121316',
        inkColor: '#EDEBE6',
        sunColor: '#EDEBE6',
        moon: 'auto'
      };
    }
    return {
      paperColor: '#f6f4ef',
      inkColor: '#141414',
      sunColor: '#b5402a',
      moon: 'auto'
    };
  }

  function buildDOM(container) {
    rootEl = container;
    container.setAttribute('data-theme', themeMode);
    if (container.querySelector('.home-hero')) return;
    var existingMob = container.querySelector('#mobile-home-shell');
    var html = [
      '<div class="home-top-right">',
      '  <button type="button" class="home-theme-btn" id="home-theme-toggle" aria-label="Toggle dark and light mode">',
      '    <span class="home-theme-icon" aria-hidden="true">&#9790;</span>',
      '    <span class="home-theme-label">DARK MODE</span>',
      '  </button>',
      '</div>',
      '<section class="home-hero" aria-label="Ink Ridges Landscape">',
      '  <div class="home-hero-inner">',
      '    <div class="home-hero-copy">',
      '      <h1 class="home-title">Thoughts &amp; sound,<br />kept in place.</h1>',
      '      <div class="home-actions">',
      '        <button type="button" class="home-btn-pill" id="home-repaint-btn">Paint another range</button>',
      '        <button type="button" class="home-btn-pill" data-nav-section="books">Open Books</button>',
      '        <button type="button" class="home-btn-pill" data-nav-section="records">Open Audio Wall</button>',
      '      </div>',
      '    </div>',
      '  </div>',
      '</section>',
      '<article class="home-story" aria-label="About this personal archive">',
      '  <p class="home-story-kicker">WHY THIS WEBSITE EXISTS</p>',
      '  <h2 class="home-story-heading">A quiet place to keep what matters—written thoughts, lived lessons, and sound.</h2>',
      '  <div class="home-story-body">',
      '    <p>',
      '      This archive was created as a personal room away from noisy feeds—a place where he could share his honest opinions, reflections, and observations at his own pace. Rather than letting ideas disappear into scattered notes or algorithmic timelines, every thought here is bound into its own volume or pressed onto its own disc.',
      '    </p>',
      '    <p>',
      '      In the <strong>Books</strong> section, each volume explores a distinct human theme—happiness, sorrow, life lessons, courage, solitude, wonder, memory, patience, forgiveness, ambition, silence, and gratitude. Clicking any book opens its pages so new essays and personal notes can be written and saved directly.',
      '    </p>',
      '    <p>',
      '      In the <strong>Audio Wall</strong> section, forty-four color-coded vinyl records hold ambient soundscapes, field recordings, and future voice or video memos. Nothing here is rushed: pull a book off the shelf to read or write, or drop a needle on a record to listen.',
      '    </p>',
      '  </div>',
      '  <div class="home-story-cards">',
      '    <div class="home-card">',
      '      <div>',
      '        <h3 class="home-card-title">Books &amp; Personal Blog</h3>',
      '        <p class="home-card-desc">Twelve thematic volumes with bespoke illustrated covers. Open any book to read, edit, or publish a new entry.</p>',
      '      </div>',
      '      <div>',
      '        <button type="button" class="home-btn-pill" data-nav-section="books">Enter Books &rarr;</button>',
      '      </div>',
      '    </div>',
      '    <div class="home-card">',
      '      <div>',
      '        <h3 class="home-card-title">The Audio Wall</h3>',
      '        <p class="home-card-desc">Forty-four distinct audio discs with custom artwork, synthesized vinyl grooves, and local audio/video playback.</p>',
      '      </div>',
      '      <div>',
      '        <button type="button" class="home-btn-pill" data-nav-section="records">Enter Audio Wall &rarr;</button>',
      '      </div>',
      '    </div>',
      '  </div>',
      '  <div class="home-card" id="home-app-dl-card" style="margin-top:28px;">',
      '    <div>',
      '      <p class="home-card-label" style="margin:0 0 6px;">GET THE APP</p>',
      '      <h3 class="home-card-title" style="margin:0 0 8px;">Personal Archive Studio on Mobile</h3>',
      '      <select id="home-dl-select" aria-label="Choose app version" style="padding:9px 12px;border-radius:10px;border:1px solid var(--home-border);background:var(--home-bg);color:var(--home-fg);font-family:inherit;font-size:13px;max-width:340px;width:100%;">',
      '        <option value="web">Web App Shortcut (Browser / PWA)</option>',
      '        <option value="native">Native Android App (APK from GitHub)</option>',
      '      </select>',
      '      <div id="home-dl-web" style="margin-top:12px;">',
      '        <p class="home-card-desc" style="margin:0;">Stay on the browser version or add a lightweight shortcut to your device home screen via your browser menu.</p>',
      '      </div>',
      '      <div id="home-dl-native" hidden style="margin-top:12px;">',
      '        <p class="home-card-desc" style="margin:0 0 8px;">Download the standalone Android APK from GitHub Releases:</p>',
      '        <ol style="margin:0 0 12px 18px;padding:0;font-size:13px;line-height:1.6;color:var(--home-muted);">',
      '          <li>Click <strong>Download APK</strong> below on your Android phone (or transfer the file).</li>',
      '          <li>Open <code>app-debug.apk</code> and allow "Install unknown apps" if prompted.</li>',
      '          <li>Tap <strong>Install</strong> to launch Personal Archive natively.</li>',
      '        </ol>',
      '        <div style="display:flex;flex-wrap:wrap;gap:10px;">',
      '          <a class="home-btn-pill" href="https://github.com/ajaybhaaya/personal-archive-studio/releases/latest/download/app-debug.apk" target="_blank" rel="noopener" style="text-decoration:none;">Download Latest Android APK &rarr;</a>',
      '          <a class="home-btn-pill" href="https://github.com/ajaybhaaya" target="_blank" rel="noopener" style="text-decoration:none;">GitHub Projects</a>',
      '        </div>',
      '      </div>',
      '    </div>',
      '  </div>',
      '</article>'
    ].join('\n');
    container.insertAdjacentHTML('beforeend', html);
    if (existingMob) container.appendChild(existingMob);

    function mountRidgesIfDesktop() {
      var isMobile = Boolean(window.ArchiveDevice && window.ArchiveDevice.isMobile && window.ArchiveDevice.isMobile());
      if (isMobile) {
        if (ridgesCtrl && ridgesCtrl.pause) ridgesCtrl.pause();
        return;
      }
      if (ridgesCtrl) {
        if (ridgesCtrl.resume) ridgesCtrl.resume();
        else if (ridgesCtrl.kick) ridgesCtrl.kick();
        return;
      }
      var heroEl = container.querySelector('.home-hero');
      if (window.mountInkRidges && heroEl) {
        var colors = getThemeColors(themeMode);
        ridgesCtrl = window.mountInkRidges(heroEl, {
          layers: 7,
          seed: seed,
          horizon: 0.62,
          mist: 0.98,
          drift: 0.08,
          parallax: 0.03,
          paintIn: 2600,
          sun: true,
          sunColor: colors.sunColor,
          paperColor: colors.paperColor,
          inkColor: colors.inkColor,
          moon: colors.moon,
          scrollDepth: 0.35,
          scrollContainer: container,
          glow: 0.73,
          clouds: 0.57,
          birds: 8,
          birdsEvery: 8.6,
          grain: 0.49,
          dprCap: 1
        });
      }
    }

    mountRidgesIfDesktop();
    window.addEventListener('archive:device-changed', mountRidgesIfDesktop);

    var repaintBtn = container.querySelector('#home-repaint-btn');
    if (repaintBtn) {
      repaintBtn.addEventListener('click', function () {
        seed += 1;
        if (ridgesCtrl && ridgesCtrl.repaint) ridgesCtrl.repaint(seed);
      });
    }

    var themeBtn = container.querySelector('#home-theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        themeMode = themeMode === 'light' ? 'dark' : 'light';
        container.setAttribute('data-theme', themeMode);
        document.body.dataset.homeTheme = themeMode;
        var icon = themeBtn.querySelector('.home-theme-icon');
        var label = themeBtn.querySelector('.home-theme-label');
        if (icon) icon.innerHTML = themeMode === 'dark' ? '&#9728;' : '&#9790;';
        if (label) label.textContent = themeMode === 'dark' ? 'LIGHT MODE' : 'DARK MODE';
        if (ridgesCtrl && ridgesCtrl.setTheme) {
          ridgesCtrl.setTheme(getThemeColors(themeMode));
        }
      });
    }

    var dlSelect = container.querySelector('#home-dl-select');
    var dlWeb = container.querySelector('#home-dl-web');
    var dlNative = container.querySelector('#home-dl-native');
    if (dlSelect && dlWeb && dlNative) {
      dlSelect.addEventListener('change', function () {
        var isNative = dlSelect.value === 'native';
        dlWeb.hidden = isNative;
        dlNative.hidden = !isNative;
      });
    }

    var navBtns = container.querySelectorAll('[data-nav-section]');
    navBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-nav-section');
        if (target) window.location.hash = '#' + target;
      });
    });
  }

  window.HomeSection = {
    mount: function (container) {
      if (!container) return;
      buildDOM(container);
    },
    onShow: function () {
      if (window.ArchiveDevice && window.ArchiveDevice.isMobile && window.ArchiveDevice.isMobile()) {
        if (ridgesCtrl && ridgesCtrl.pause) ridgesCtrl.pause();
        return;
      }
      if (ridgesCtrl && ridgesCtrl.resume) ridgesCtrl.resume();
      else if (ridgesCtrl && ridgesCtrl.kick) ridgesCtrl.kick();
    },
    onHide: function () {
      if (ridgesCtrl && ridgesCtrl.pause) ridgesCtrl.pause();
    }
  };
})();
