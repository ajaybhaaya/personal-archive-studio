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
    container.innerHTML = [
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
      '</article>'
    ].join('\n');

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
      if (ridgesCtrl && ridgesCtrl.resume) ridgesCtrl.resume();
      else if (ridgesCtrl && ridgesCtrl.kick) ridgesCtrl.kick();
    },
    onHide: function () {
      if (ridgesCtrl && ridgesCtrl.pause) ridgesCtrl.pause();
    }
  };
})();
