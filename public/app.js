(function () {
  'use strict';

  const SECTIONS = {
    home: {
      elId: 'section-home',
      hash: '#home',
      getApi: () => window.HomeSection,
    },
    books: {
      elId: 'section-books',
      hash: '#books',
      getApi: () => window.BooksSection,
    },
    records: {
      elId: 'section-records',
      hash: '#records',
      getApi: () => window.RecordsSection,
    },
  };

  let activeKey = null;
  let initialized = false;

  function parseHash(hash) {
    const cleaned = String(hash || '').replace(/^#\/?/, '').toLowerCase();
    if (cleaned === 'books') return 'books';
    if (cleaned === 'records') return 'records';
    return 'home';
  }

  const SECTION_LABELS = {
    home: 'HOME',
    books: 'BOOKS',
    records: 'AUDIO WALL',
  };

  function setPillExpanded(expanded) {
    const switcher = document.getElementById('section-switcher');
    const toggle = document.getElementById('section-pill-toggle');
    const menu = document.getElementById('section-pill-menu');
    if (!switcher || !toggle || !menu) return;
    const isOpen = Boolean(expanded);
    switcher.classList.toggle('is-expanded', isOpen);
    toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    menu.hidden = !isOpen;
  }

  function updatePillAccountMeta() {
    const nameEl = document.getElementById('pill-user-name');
    const roleEl = document.getElementById('pill-user-role');
    const auth = window.ArchiveAuth;
    const user = auth && auth.getUser ? auth.getUser() : null;
    const profile = auth && auth.getProfile ? auth.getProfile() : null;
    if (nameEl) {
      nameEl.textContent = (profile && profile.display_name) || (user && user.email) || 'Member';
    }
    if (roleEl) {
      roleEl.textContent = (profile && profile.role) || 'reader';
    }
  }

  function updateSwitcherUI(key) {
    document.body.dataset.section = key;
    const labelEl = document.getElementById('section-pill-label');
    if (labelEl) labelEl.textContent = SECTION_LABELS[key] || 'HOME';
    const buttons = document.querySelectorAll('.section-switcher-btn[data-target]');
    buttons.forEach((btn) => {
      const isTarget = btn.dataset.target === key;
      btn.classList.toggle('active', isTarget);
      btn.setAttribute('aria-pressed', isTarget ? 'true' : 'false');
    });
  }

  function activateSection(nextKey, { updateHash = false } = {}) {
    if (!SECTIONS[nextKey]) nextKey = 'home';
    if (initialized && activeKey === nextKey) return;

    const prevKey = activeKey;
    if (prevKey && prevKey !== nextKey) {
      const prevCfg = SECTIONS[prevKey];
      const prevEl = document.getElementById(prevCfg.elId);
      try {
        prevCfg.getApi()?.onHide?.();
      } catch (err) {
        console.error(`[app] Error in ${prevKey}.onHide():`, err);
      }
      if (prevEl) {
        prevEl.classList.remove('active');
        prevEl.setAttribute('aria-hidden', 'true');
      }
    }

    const nextCfg = SECTIONS[nextKey];
    const nextEl = document.getElementById(nextCfg.elId);
    if (nextEl) {
      nextEl.removeAttribute('hidden');
      nextEl.removeAttribute('aria-hidden');
      nextEl.classList.add('active');
    }

    Object.keys(SECTIONS).forEach((key) => {
      if (key !== nextKey) {
        const el = document.getElementById(SECTIONS[key].elId);
        if (el) {
          el.classList.remove('active');
          el.setAttribute('aria-hidden', 'true');
        }
      }
    });

    activeKey = nextKey;
    updateSwitcherUI(nextKey);
    window.dispatchEvent(new CustomEvent('archive:section-changed', { detail: { section: nextKey } }));

    if (updateHash && window.location.hash !== nextCfg.hash) {
      window.location.hash = nextCfg.hash;
    }

    requestAnimationFrame(() => {
      try {
        nextCfg.getApi()?.onShow?.();
      } catch (err) {
        console.error(`[app] Error in ${nextKey}.onShow():`, err);
      }
    });

    if (window.ArchiveAuth && window.ArchiveAuth.logVisit) {
      setTimeout(() => window.ArchiveAuth.logVisit(nextKey), 0);
    }

    window.requestAnimationFrame(() => {
      window.dispatchEvent(new Event('resize'));
    });
  }

  function init() {
    if (initialized) return;

    const homeEl = document.getElementById(SECTIONS.home.elId);
    const booksEl = document.getElementById(SECTIONS.books.elId);
    const recordsEl = document.getElementById(SECTIONS.records.elId);

    try {
      window.HomeSection?.mount?.(homeEl);
    } catch (err) {
      console.error('[app] Error mounting HomeSection:', err);
    }

    try {
      window.ArchiveMobile?.mount?.();
    } catch (err) {
      console.error('[app] Error mounting ArchiveMobile:', err);
    }

    try {
      window.BooksSection?.mount?.(booksEl);
    } catch (err) {
      console.error('[app] Error mounting BooksSection:', err);
    }

    try {
      window.RecordsSection?.mount?.(recordsEl);
    } catch (err) {
      console.error('[app] Error mounting RecordsSection:', err);
    }

    const initialKey = parseHash(window.location.hash);

    // Park inactive sections cleanly before showing the active one
    Object.keys(SECTIONS).forEach((key) => {
      if (key !== initialKey) {
        try {
          SECTIONS[key].getApi()?.onHide?.();
        } catch (err) {
          console.error(`[app] Error in ${key}.onHide():`, err);
        }
      }
    });

    activateSection(initialKey, { updateHash: false });
    initialized = true;

    const switcher = document.getElementById('section-switcher');
    const pillToggle = document.getElementById('section-pill-toggle');
    let lastTouchToggle = 0;
    if (pillToggle) {
      const togglePill = (e) => {
        if (e.type === 'touchend') {
          lastTouchToggle = Date.now();
          e.preventDefault();
        } else if (Date.now() - lastTouchToggle < 400) {
          return;
        }
        e.stopPropagation();
        const isOpen = switcher && switcher.classList.contains('is-expanded');
        setPillExpanded(!isOpen);
      };
      pillToggle.addEventListener('touchend', togglePill, { passive: false });
      pillToggle.addEventListener('click', togglePill);
    }

    const buttons = document.querySelectorAll('.section-switcher-btn[data-target]');
    buttons.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const target = btn.dataset.target;
        setPillExpanded(false);
        if (!SECTIONS[target]) return;
        if (window.location.hash !== SECTIONS[target].hash) {
          window.location.hash = SECTIONS[target].hash;
        } else {
          activateSection(target);
        }
      });
    });

    document.querySelectorAll('[data-dash-tab]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const tab = btn.getAttribute('data-dash-tab');
        setPillExpanded(false);
        if (window.ArchiveDashboard && window.ArchiveDashboard.open) {
          window.ArchiveDashboard.open(tab);
        }
      });
    });

    const logoutBtn = document.getElementById('pill-logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        setPillExpanded(false);
        if (window.ArchiveAuth && window.ArchiveAuth.signOut) {
          await window.ArchiveAuth.signOut();
        }
      });
    }

    document.addEventListener('pointerdown', (e) => {
      if (switcher && switcher.classList.contains('is-expanded') && !switcher.contains(e.target)) {
        setPillExpanded(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setPillExpanded(false);
    });

    updatePillAccountMeta();
    window.addEventListener('archive:auth-changed', updatePillAccountMeta);

    window.addEventListener('hashchange', () => {
      const target = parseHash(window.location.hash);
      activateSection(target);
    });

    window.addEventListener('resize', () => {
      if (activeKey) updateSwitcherUI(activeKey);
    });

    // Position sliding indicator after fonts/layout settle
    window.requestAnimationFrame(() => {
      if (activeKey) updateSwitcherUI(activeKey);
    });
  }

  window.AppShell = {
    switchTo(key) {
      if (!SECTIONS[key]) return;
      if (window.location.hash !== SECTIONS[key].hash) {
        window.location.hash = SECTIONS[key].hash;
      } else {
        activateSection(key);
      }
    },
    getActiveSection() {
      return activeKey;
    },
  };

  function boot() {
    if (window.ArchiveAuth && window.ArchiveAuth.whenReady) {
      window.ArchiveAuth.whenReady(init);
    } else {
      init();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
