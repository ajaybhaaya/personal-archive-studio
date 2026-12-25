(function () {
  'use strict';

  const BOOK_COVERS = {
    happiness: '/assets/books/happiness.webp',
    sorrow: '/assets/books/sorrow.webp',
    lessons: '/assets/books/lessons.webp',
    courage: '/assets/books/courage.webp',
    solitude: '/assets/books/solitude.webp',
    wonder: '/assets/books/wonder.webp',
    memory: '/assets/books/memory.webp',
    patience: '/assets/books/patience.webp',
    forgiveness: '/assets/books/forgiveness.webp',
    ambition: '/assets/books/ambition.webp',
    silence: '/assets/books/silence.webp',
    gratitude: '/assets/books/gratitude.webp',
  };

  const CROP_KEYS = [
    'happiness', 'sorrow', 'lessons', 'courage', 'solitude', 'wonder',
    'memory', 'patience', 'forgiveness', 'ambition', 'silence', 'gratitude',
  ];

  const DEFAULT_POSTS = [
    {
      id: 'happiness',
      cropKey: 'happiness',
      coverUrl: '/assets/books/happiness.webp',
      title: 'The Sunlit Almanac',
      romaji: 'CHAPTER 01 / HAPPINESS',
      year: 1958,
      decade: '1950s',
      genre: 'Happiness',
      minutes: 104,
      credit: 'Personal Archive — Volume on Joy & Light.',
      tags: ['Happiness', 'Joy', 'Light'],
      palette: ['#F2B705', '#17181C', '#1F3FB0'],
      synopsis: 'Happiness is not a permanent mood to capture. It is a changing human experience shaped by attention, meaning, relationships, and how ordinary moments are noticed.',
      body: 'Central idea: Happiness is not a permanent mood to capture. It is a changing human experience shaped by attention, meaning, relationships, expectations, and the way ordinary moments are noticed.',
      mediaFile: '',
    },
  ];

  const sheetImages = {};
  const coverCanvasCache = {};
  let cachedMetrics = null;
  let lastTickTime = 0;
  let pendingTilt = null;
  let pendingCursorUpdate = false;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let rootEl = null;
  let stageEl = null;
  let shelfEl = null;
  let captionEl = null;
  let cursorEl = null;
  let detailEl = null;
  let tabIndEl = null;

  let posts = [];
  let filtered = [];
  let activeDecade = 'all';
  let target = 17;
  let smooth = 17;
  let rafId = null;
  let isVisible = true;
  let isDetailOpen = false;
  let isEditMode = false;
  let isCreatingNew = false;
  let activePost = null;
  let activeSheetAnim = null;
  let mediaCatalog = { audio: [], video: [] };

  const PROGRESS_STORAGE_KEY = 'pas_book_progress_v1';
  const READER_PREFS_STORAGE_KEY = 'pas_reader_prefs_v1';
  const DEFAULT_READER_PREFS = { fontSize: 17, fontFamily: 'serif', lineHeight: 'relaxed' };
  const PROGRESS_MIN_SAVE_PX = 40;

  let progressScrollTimer = null;
  let activeDetailScrollHandler = null;
  let searchInputEl = null;
  let searchClearEl = null;
  let searchResultsEl = null;
  let searchWrapEl = null;
  let isSearchOpen = false;
  let searchMatches = [];

  let itemNodes = [];
  let hoverIdx = -1;
  let pointerX = 0;
  let pointerY = 0;
  let dragState = { active: false, startX: 0, startTarget: 0, moved: false };
  let lastCenterDataIdx = -1;
  let keyHandler = null;
  let resizeHandler = null;

  function loadBookProgressMap() {
    try {
      const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function getBookProgress(postId) {
    if (!postId) return null;
    const map = loadBookProgressMap();
    const entry = map[postId];
    if (!entry || typeof entry !== 'object') return null;
    const scrollTop = Number(entry.scrollTop) || 0;
    if (scrollTop < PROGRESS_MIN_SAVE_PX) return null;
    return {
      scrollTop,
      pct: clamp(Math.round(Number(entry.pct) || 0), 1, 100),
      updatedAt: Number(entry.updatedAt) || 0,
    };
  }

  function saveBookProgress(postId, scrollEl) {
    if (!postId || !scrollEl) return;
    const scrollTop = Math.max(0, Math.round(scrollEl.scrollTop || 0));
    const maxScroll = Math.max(0, (scrollEl.scrollHeight || 0) - (scrollEl.clientHeight || 0));
    const pct = maxScroll > 0 ? clamp(Math.round((scrollTop / maxScroll) * 100), 1, 100) : 0;

    try {
      const map = loadBookProgressMap();
      if (scrollTop < PROGRESS_MIN_SAVE_PX) {
        if (map[postId]) {
          delete map[postId];
          localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(map));
        }
      } else {
        map[postId] = { scrollTop, pct, updatedAt: Date.now() };
        localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(map));
      }
    } catch (_) {}

    const barEl = detailEl && detailEl.querySelector('.detail-progress-fill');
    if (barEl) {
      barEl.style.width = `${scrollTop < PROGRESS_MIN_SAVE_PX ? 0 : pct}%`;
    }
  }

  function syncResumeBadges() {
    itemNodes.forEach((node) => {
      if (!node || !node.cover || !node.post) return;
      const prog = getBookProgress(node.post.id);
      let badge = node.cover.querySelector('.vhs-resume-badge');
      if (prog) {
        if (!badge) {
          badge = document.createElement('span');
          badge.className = 'vhs-resume-badge';
          node.cover.appendChild(badge);
        }
        badge.textContent = 'Resume';
        badge.title = `Resume reading (${prog.pct}%)`;
      } else if (badge) {
        badge.remove();
      }
    });

    if (filtered.length > 0 && lastCenterDataIdx >= 0 && lastCenterDataIdx < filtered.length) {
      updateCaption(filtered[lastCenterDataIdx], false);
    }
  }

  function loadReaderPrefs() {
    try {
      const raw = localStorage.getItem(READER_PREFS_STORAGE_KEY);
      if (!raw) return { ...DEFAULT_READER_PREFS };
      const parsed = JSON.parse(raw);
      return {
        fontSize: clamp(parseInt(parsed && parsed.fontSize, 10) || DEFAULT_READER_PREFS.fontSize, 14, 24),
        fontFamily: parsed && parsed.fontFamily === 'sans' ? 'sans' : 'serif',
        lineHeight: parsed && parsed.lineHeight === 'normal' ? 'normal' : 'relaxed',
      };
    } catch (_) {
      return { ...DEFAULT_READER_PREFS };
    }
  }

  function saveReaderPrefs(prefs) {
    const clean = {
      fontSize: clamp(parseInt(prefs.fontSize, 10) || DEFAULT_READER_PREFS.fontSize, 14, 24),
      fontFamily: prefs.fontFamily === 'sans' ? 'sans' : 'serif',
      lineHeight: prefs.lineHeight === 'normal' ? 'normal' : 'relaxed',
    };
    try {
      localStorage.setItem(READER_PREFS_STORAGE_KEY, JSON.stringify(clean));
    } catch (_) {}
    return clean;
  }

  function applyReaderPrefs(leftEl, prefs) {
    if (!leftEl) return;
    const p = prefs || loadReaderPrefs();
    leftEl.style.setProperty('--reader-font-size', `${p.fontSize}px`);
    leftEl.style.setProperty(
      '--reader-font-family',
      p.fontFamily === 'sans'
        ? "'Manrope', -apple-system, BlinkMacSystemFont, sans-serif"
        : "'Newsreader', Georgia, serif"
    );
    leftEl.style.setProperty('--reader-line-height', p.lineHeight === 'normal' ? '1.45' : '1.72');
    leftEl.dataset.readerFont = p.fontFamily;
    leftEl.dataset.readerLeading = p.lineHeight;

    const sizeVal = leftEl.querySelector('.reader-typo-size-val');
    if (sizeVal) sizeVal.textContent = `${p.fontSize}px`;
    const decBtn = leftEl.querySelector('.reader-typo-dec');
    if (decBtn) decBtn.disabled = p.fontSize <= 14;
    const incBtn = leftEl.querySelector('.reader-typo-inc');
    if (incBtn) incBtn.disabled = p.fontSize >= 24;
    leftEl.querySelectorAll('.reader-typo-font').forEach((btn) => {
      const active = btn.dataset.font === p.fontFamily;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    leftEl.querySelectorAll('.reader-typo-lh').forEach((btn) => {
      const active = btn.dataset.lh === p.lineHeight;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function escapeRegExp(str) {
    return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function highlightMatches(text, terms) {
    let html = escapeHtml(text);
    if (!terms || terms.length === 0) return html;
    const unique = Array.from(new Set(terms.map((t) => escapeHtml(t)).filter(Boolean)));
    if (unique.length === 0) return html;
    const re = new RegExp(`(${unique.map(escapeRegExp).join('|')})`, 'gi');
    return html.replace(re, '<mark class="books-search-mark">$1</mark>');
  }

  function extractChaptersFromBody(bodyText) {
    const matches = [];
    String(bodyText || '').split(/\r?\n/).forEach((line) => {
      const trimmed = line.trim();
      if (/^CHAPTER\s+\d+/i.test(trimmed)) matches.push(trimmed);
    });
    return matches;
  }

  function searchAllVolumes(rawQuery) {
    const query = String(rawQuery || '').trim();
    if (!query) return [];
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (terms.length === 0) return [];

    const results = [];
    posts.forEach((post) => {
      const chapters = extractChaptersFromBody(post.body);
      const tagsText = Array.isArray(post.tags) ? post.tags.join(' ') : '';
      const haystack = [
        post.title || '',
        post.genre || '',
        post.romaji || '',
        tagsText,
        post.credit || '',
        post.synopsis || '',
        post.body || '',
      ].join('\n').toLowerCase();

      if (!terms.every((t) => haystack.includes(t))) return;

      const titleLower = (post.title || '').toLowerCase();
      const genreLower = (post.genre || '').toLowerCase();
      const romajiLower = (post.romaji || '').toLowerCase();
      let score = 0;
      terms.forEach((t) => {
        if (titleLower.includes(t)) score += 10;
        if (genreLower.includes(t)) score += 6;
        if (romajiLower.includes(t)) score += 5;
        if (tagsText.toLowerCase().includes(t)) score += 4;
      });

      const firstTerm = terms[0];
      let snippet = '';
      let matchedChapter = chapters.find((ch) => terms.some((t) => ch.toLowerCase().includes(t)));
      if (matchedChapter) {
        snippet = matchedChapter;
      } else {
        const bodySource = String(post.body || post.synopsis || '').replace(/\s+/g, ' ').trim();
        const idx = bodySource.toLowerCase().indexOf(firstTerm);
        if (idx >= 0) {
          const start = Math.max(0, idx - 32);
          const end = Math.min(bodySource.length, idx + 84);
          snippet = (start > 0 ? '…' : '') + bodySource.slice(start, end).trim() + (end < bodySource.length ? '…' : '');
        } else {
          snippet = bodySource.slice(0, 100) + (bodySource.length > 100 ? '…' : '');
        }
      }

      results.push({ post, snippet, score, terms });
    });

    results.sort((a, b) => b.score - a.score);
    return results;
  }

  function closeSearchDropdown() {
    isSearchOpen = false;
    if (searchResultsEl) {
      searchResultsEl.hidden = true;
      searchResultsEl.innerHTML = '';
    }
  }

  function openSearchResult(post) {
    closeSearchDropdown();
    if (searchInputEl) searchInputEl.blur();

    const idx = filtered.findIndex((p) => p.id === post.id);
    if (idx >= 0) {
      const N = filtered.length;
      target = idx + (idx < N * 0.5 ? N : 0);
      smooth = target;
      lastCenterDataIdx = idx;
      updateCaption(filtered[idx], false);
    }
    const matchingNode = itemNodes.find((n) => n.post && n.post.id === post.id && n.el.classList.contains('is-center'))
      || itemNodes.find((n) => n.post && n.post.id === post.id);
    openDetail(post, matchingNode ? matchingNode.cover : null);
  }

  function renderSearchResults() {
    if (!searchInputEl || !searchResultsEl) return;
    const q = searchInputEl.value.trim();
    if (searchClearEl) searchClearEl.hidden = !q;

    if (!q) {
      searchMatches = [];
      closeSearchDropdown();
      return;
    }

    searchMatches = searchAllVolumes(q);
    isSearchOpen = true;
    searchResultsEl.hidden = false;

    const countLabel = searchMatches.length === 0
      ? 'No matching volumes'
      : `${searchMatches.length} matching ${searchMatches.length === 1 ? 'volume' : 'volumes'}`;

    const itemsHtml = searchMatches.map((m, i) => {
      const prog = getBookProgress(m.post.id);
      const resumeTag = prog ? `<span class="books-search-resume">Resume · ${prog.pct}%</span>` : '';
      return `
        <button type="button" class="books-search-item" role="option" data-search-idx="${i}">
          <div class="books-search-item-head">
            <span class="books-search-item-title">${highlightMatches(m.post.title, m.terms)}</span>
            <span class="books-search-item-meta">${escapeHtml(m.post.genre)}${resumeTag}</span>
          </div>
          <div class="books-search-item-snippet">${highlightMatches(m.snippet, m.terms)}</div>
        </button>
      `;
    }).join('');

    searchResultsEl.innerHTML = `
      <div class="books-search-count">${escapeHtml(countLabel)}</div>
      <div class="books-search-list">${itemsHtml}</div>
    `;

    searchResultsEl.querySelectorAll('.books-search-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.searchIdx, 10);
        if (searchMatches[idx]) openSearchResult(searchMatches[idx].post);
      });
    });
  }

  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function normalizeAssetPath(url) {
    const s = String(url || '').trim();
    if (!s) return '';
    if (/^(https?:|data:|blob:|\/)/i.test(s)) return s;
    return '/' + s;
  }

  function inferDecade(year) {
    const y = parseInt(year, 10) || 1980;
    if (y < 1960) return '1950s';
    if (y < 1970) return '1960s';
    if (y < 1980) return '1970s';
    return '1980s';
  }

  function normalizePost(raw, idx) {
    const fallback = DEFAULT_POSTS[idx % DEFAULT_POSTS.length];
    const year = parseInt(raw.year, 10) || fallback.year;
    const cropKey =
      raw.cropKey ||
      (BOOK_COVERS[raw.id] ? raw.id : null) ||
      (!raw.userCreated && idx < CROP_KEYS.length ? CROP_KEYS[idx] : null);

    return {
      id: raw.id || `post-${Date.now()}-${idx}`,
      cropKey,
      coverUrl: normalizeAssetPath(raw.coverUrl || (cropKey && BOOK_COVERS[cropKey]) || ''),
      title: raw.title || fallback.title,
      romaji: raw.romaji || raw.subtitle || fallback.romaji,
      year,
      decade: raw.decade || inferDecade(year),
      genre: raw.genre || fallback.genre,
      minutes: parseInt(raw.minutes, 10) || fallback.minutes,
      credit: raw.credit || fallback.credit,
      tags: Array.isArray(raw.tags)
        ? raw.tags
        : typeof raw.tags === 'string'
        ? raw.tags.split(',').map((s) => s.trim()).filter(Boolean)
        : fallback.tags,
      palette: Array.isArray(raw.palette) && raw.palette.length >= 2 ? raw.palette : fallback.palette,
      synopsis: raw.synopsis || fallback.synopsis,
      body: raw.body || raw.synopsis || fallback.body,
      mediaFile: raw.mediaFile || raw.mediaUrl || '',
      userCreated: Boolean(raw.userCreated),
    };
  }

  function buildCoverCanvas(post, isSpine) {
    const key = (post.cropKey || post.id) + (isSpine ? ':s' : ':c');
    let cached = coverCanvasCache[key];
    if (!cached) {
      cached = document.createElement('canvas');
      cached.width = isSpine ? 76 : 352;
      cached.height = 544;
      renderCoverCanvas(cached, post, isSpine);
      coverCanvasCache[key] = cached;
    }
    const c = document.createElement('canvas');
    c.width = cached.width;
    c.height = cached.height;
    const ctx = c.getContext('2d');
    if (ctx) ctx.drawImage(cached, 0, 0);
    return c;
  }

  function redrawKeyCanvases(coverKey) {
    if (coverKey) {
      delete coverCanvasCache[coverKey + ':c'];
      delete coverCanvasCache[coverKey + ':s'];
    }
    itemNodes.forEach((node) => {
      const k = node.post.cropKey || node.post.id;
      if (coverKey && k !== coverKey) return;
      const cCan = node.cover.querySelector('canvas');
      const slCan = node.spineL.querySelector('canvas');
      if (cCan) {
        const srcC = buildCoverCanvas(node.post, false);
        const ctx = cCan.getContext('2d');
        if (ctx) ctx.drawImage(srcC, 0, 0);
      }
      if (slCan) {
        const srcS = buildCoverCanvas(node.post, true);
        const ctxL = slCan.getContext('2d');
        if (ctxL) ctxL.drawImage(srcS, 0, 0);
      }
    });
    if (isDetailOpen && activePost && detailEl) {
      const k = activePost.cropKey || activePost.id;
      if (!coverKey || k === coverKey) {
        const artCanvas = detailEl.querySelector('.detail-art-canvas');
        if (artCanvas) renderCoverCanvas(artCanvas, activePost, false, true);
      }
    }
  }

  function loadCoverImage(coverKey, url) {
    const localUrl = BOOK_COVERS[coverKey] || '';
    const src = url || localUrl;
    if (!src) return null;
    if (sheetImages[src]) return sheetImages[src];
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      redrawKeyCanvases(coverKey);
    };
    img.onerror = () => {
      if (localUrl && img.src.indexOf(localUrl) === -1) {
        img.src = localUrl;
      }
    };
    img.src = src;
    sheetImages[src] = img;
    return img;
  }

  function preloadSheets() {
    Object.keys(BOOK_COVERS).forEach((key) => {
      loadCoverImage(key, BOOK_COVERS[key]);
    });
  }

  function renderCoverCanvas(canvas, post, isSpine = false, hiRes = false) {
    const w = hiRes ? 550 : (isSpine ? 76 : 352);
    const h = hiRes ? 850 : 544;
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const coverKey = post.cropKey || post.id;
    const coverUrl = post.coverUrl || BOOK_COVERS[coverKey];
    const img = coverUrl ? (sheetImages[coverUrl] || loadCoverImage(coverKey, coverUrl)) : null;

    const [bg, fg, accent] = post.palette || ['#1D2B44', '#EDEBE6', '#1F3FB0'];

    if (img && img.complete && img.naturalWidth > 0) {
      // Object-fit cover draw
      const ir = img.naturalWidth / img.naturalHeight;
      const cr = w / h;
      let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
      if (ir > cr) {
        sw = img.naturalHeight * cr;
        sx = (img.naturalWidth - sw) * 0.5;
      } else {
        sh = img.naturalWidth / cr;
        sy = (img.naturalHeight - sh) * 0.5;
      }

      if (!isSpine) {
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
        return;
      }

      // Spine / side panel: uses a matching vertical slice of the book's own poster
      // with a deep theme tint so spine, front cover, and back/detail stay unified
      ctx.drawImage(img, img.naturalWidth * 0.35, 0, img.naturalWidth * 0.3, img.naturalHeight, 0, 0, w, h);
      ctx.fillStyle = bg;
      ctx.globalAlpha = 0.72;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;

      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, w, 26);

      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 26px "Manrope", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const shortTitle = post.title.length > 22 ? post.title.slice(0, 21) + '...' : post.title;
      ctx.fillText(shortTitle.toUpperCase(), 0, 0);
      ctx.restore();

      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillRect(14, 52, w - 28, 2);
      ctx.fillRect(14, h - 82, w - 28, 2);
      return;
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    for (let y = 0; y < h; y += 6) {
      ctx.fillRect(0, y, w, 1);
    }

    if (isSpine) {
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, w, 26);

      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = fg;
      ctx.font = '700 28px "Manrope", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const shortTitle = post.title.length > 22 ? post.title.slice(0, 21) + '...' : post.title;
      ctx.fillText(shortTitle.toUpperCase(), 0, 0);
      ctx.restore();

      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(14, 52, w - 28, 2);
      ctx.fillRect(14, h - 86, w - 28, 2);
      return;
    }

    ctx.fillStyle = fg;
    ctx.fillRect(28, 28, w - 56, 3);

    ctx.font = '500 17px "JetBrains Mono", monospace';
    ctx.fillStyle = fg;
    ctx.textAlign = 'left';
    ctx.fillText('ARCHIVE', 28, 64);
    ctx.textAlign = 'right';
    ctx.fillText(`${post.minutes} MIN`, w - 28, 64);

    const cx = w / 2;
    const cy = h * 0.46;
    const seed = String(post.id).split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    const motif = seed % 3;

    ctx.save();
    if (motif === 0) {
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(cx, cy, 138, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = fg;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 168, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = bg;
      ctx.fillRect(cx - 175, cy - 18, 350, 36);
    } else if (motif === 1) {
      ctx.fillStyle = accent;
      ctx.fillRect(48, cy - 150, w - 96, 300);
      ctx.fillStyle = fg;
      for (let i = -3; i <= 3; i++) {
        ctx.fillRect(72, cy + i * 36, w - 144, 6);
      }
    } else {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 22;
      ctx.strokeRect(72, cy - 140, w - 144, 280);
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(cx, cy, 62, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.fillStyle = fg;
    ctx.textAlign = 'left';
    ctx.font = '500 14px "JetBrains Mono", monospace';
    ctx.fillText(String(post.genre || 'ARCHIVE').toUpperCase(), 28, h - 156);

    ctx.font = '400 40px "Newsreader", Georgia, serif';
    const words = String(post.title).split(' ');
    let line1 = '';
    let line2 = '';
    for (const word of words) {
      if ((line1 + ' ' + word).trim().length <= 16 && !line2) {
        line1 = (line1 + ' ' + word).trim();
      } else {
        line2 = (line2 + ' ' + word).trim();
      }
    }
    ctx.fillText(line1, 28, h - 104);
    if (line2) {
      ctx.fillText(line2, 28, h - 58);
    }

    ctx.fillStyle = accent;
    ctx.fillRect(28, h - 32, w - 56, 6);
  }

  function getShelfMetrics() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const H = vw <= 767 ? Math.min(vw * 0.56, vh * 0.4) : Math.min(vh * 0.46, vw * 0.28);
    const ws = (H * 20) / 85;
    const d = (H * 55) / 85;
    const gap = H * 0.04;
    return { H, ws, d, gap };
  }

  function F(r, m) {
    const ar = Math.abs(r);
    const sg = r < 0 ? -1 : 1;
    const t = Math.min(ar, 1);
    const e = t * t * (3 - 2 * t);
    const centerSpread = m.d * 0.56 + m.ws * 0.5 + m.gap * 1.4;
    const step = m.ws + m.gap;
    return sg * (centerSpread * e + step * Math.max(0, ar - 1));
  }

  function B(r) {
    const ar = Math.abs(r);
    const t = Math.min(ar, 1);
    const e = 1 - t * t * (3 - 2 * t);
    const sideRot = (r < 0 ? 1 : -1) * (1 - e) * 62;
    const rotY = sideRot + e * 16;
    const z = e * 125 - Math.min(ar, 5) * 14;
    const y = e * -6;
    const shade = clamp((1 - e) * 0.24 + Math.max(0, ar - 1) * 0.04, 0, 0.52);
    return { rotY, z, y, shade };
  }

  function buildShelfItems(initialStartIdx = null) {
    if (!shelfEl) return;
    shelfEl.innerHTML = '';
    itemNodes = [];

    const N = filtered.length;
    if (N === 0) return;

    for (let copy = 0; copy < 2; copy++) {
      for (let idx = 0; idx < N; idx++) {
        const post = filtered[idx];
        const vhs = document.createElement('div');
        vhs.className = 'vhs-item';
        vhs.dataset.copy = String(copy);
        vhs.dataset.idx = String(idx);
        vhs.setAttribute('role', 'button');
        vhs.setAttribute('tabindex', '-1');
        vhs.setAttribute('aria-label', `${post.title}, ${post.genre}`);
        vhs.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            vhs.click();
          }
        });
        const globalIdx = copy * N + idx;

        const tilt = document.createElement('div');
        tilt.className = 'vhs-tilt';

        const cover = document.createElement('div');
        cover.className = 'vhs-cover';
        cover.appendChild(buildCoverCanvas(post, false));

        const shadeEl = document.createElement('div');
        shadeEl.className = 'vhs-shade';
        cover.appendChild(shadeEl);

        const playRing = document.createElement('div');
        playRing.className = 'vhs-play-ring';
        playRing.innerHTML = '<svg viewBox="0 0 16 16"><polygon points="3,2 14,8 3,14"/></svg>';
        cover.appendChild(playRing);

        const savedProg = getBookProgress(post.id);
        if (savedProg) {
          const resumeBadge = document.createElement('span');
          resumeBadge.className = 'vhs-resume-badge';
          resumeBadge.textContent = 'Resume';
          resumeBadge.title = `Resume reading (${savedProg.pct}%)`;
          cover.appendChild(resumeBadge);
        }

        const spineL = document.createElement('div');
        spineL.className = 'vhs-spine';
        spineL.appendChild(buildCoverCanvas(post, true));
        const spineShadeL = document.createElement('div');
        spineShadeL.className = 'vhs-shade';
        spineL.appendChild(spineShadeL);

        const spineR = document.createElement('div');
        spineR.className = 'vhs-spine-r';
        const spineShadeR = document.createElement('div');
        spineShadeR.className = 'vhs-shade';
        spineR.appendChild(spineShadeR);

        const pagesTop = document.createElement('div');
        pagesTop.className = 'vhs-pages-top';

        const back = document.createElement('div');
        back.className = 'vhs-back';
        back.style.background = (post.palette && post.palette[0]) || '#17181c';

        tilt.appendChild(cover);
        tilt.appendChild(spineL);
        tilt.appendChild(spineR);
        tilt.appendChild(pagesTop);
        tilt.appendChild(back);
        vhs.appendChild(tilt);

        vhs.addEventListener('mouseenter', () => {
          if (isDetailOpen) return;
          hoverIdx = globalIdx;
          pendingCursorUpdate = true;
          startLoop();
        });

        vhs.addEventListener('mouseleave', () => {
          if (hoverIdx === globalIdx) hoverIdx = -1;
          if (pendingTilt && pendingTilt.tilt === tilt) pendingTilt = null;
          tilt.style.transform = '';
          pendingCursorUpdate = true;
          startLoop();
        });

        vhs.addEventListener('mousemove', (e) => {
          if (reduced || isDetailOpen || dragState.active || !vhs.classList.contains('is-center')) return;
          pendingTilt = { tilt, x: e.offsetX, y: e.offsetY };
          startLoop();
        });

        vhs.addEventListener('click', () => {
          if (dragState.moved || isDetailOpen) return;
          const centerGlobal = Math.round(target);
          if (Math.abs(globalIdx - centerGlobal) < 0.45) {
            openDetail(post, cover);
          } else {
            target = globalIdx;
            startLoop();
          }
        });

        shelfEl.appendChild(vhs);
        itemNodes.push({ el: vhs, tilt, cover, spineL, spineR, shadeEl, spineShadeL, spineShadeR, post, globalIdx, dataIdx: idx });
      }
    }

    const startOffset =
      initialStartIdx !== null
        ? initialStartIdx
        : N >= 6
        ? 5
        : Math.floor(N / 2);
    let initT = clamp(startOffset, 0, N - 1);
    if (initT < N * 0.5) initT += N;
    target = initT;
    smooth = target;
    lastCenterDataIdx = -1;
    updateCaption(filtered[target % N], false);
  }

  function updateCaption(post, animate = true) {
    if (!captionEl || !post) return;
    const render = () => {
      const tagsHtml = (post.tags || [])
        .slice(0, 4)
        .map((t) => `<span class="books-tag-pill">${escapeHtml(t)}</span>`)
        .join('');
      const prog = getBookProgress(post.id);
      const resumePill = prog
        ? `<span class="books-resume-pill" title="Saved reading position: ${prog.pct}%">Resume · ${prog.pct}%</span>`
        : '';
      captionEl.innerHTML = `
        <span class="mask-line books-cap-sub"><span>${escapeHtml(post.romaji || '')} · ${escapeHtml(post.genre)}</span></span>
        <h2 class="mask-line books-cap-title"><span>${escapeHtml(post.title)}</span></h2>
        <span class="mask-line"><span class="books-cap-tags">${resumePill}${tagsHtml}</span></span>
      `;
    };

    if (!animate) {
      render();
      return;
    }

    try {
      if (typeof window.__pasHaptic === 'function') {
        window.__pasHaptic(8);
      } else if (navigator && typeof navigator.vibrate === 'function') {
        navigator.vibrate(8);
      }
    } catch (_) {}

    captionEl.classList.add('is-swapping');
    setTimeout(() => {
      render();
      requestAnimationFrame(() => {
        captionEl.classList.remove('is-swapping');
      });
    }, 170);
  }

  function updateCursorState() {
    if (!cursorEl) return;
    const centerNode = itemNodes[hoverIdx];
    const isOverCenter = Boolean(centerNode && centerNode.el.classList.contains('is-center') && !isDetailOpen && isVisible);
    cursorEl.classList.toggle('visible', isOverCenter);
    if (isOverCenter) {
      cursorEl.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0) scale(1)`;
    } else {
      cursorEl.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0) scale(.6)`;
    }
  }

  function tick(now) {
    if (!isVisible || isDetailOpen) {
      rafId = null;
      lastTickTime = 0;
      return;
    }

    const dt = lastTickTime ? Math.min(0.05, Math.max(0.004, (now - lastTickTime) / 1000)) : 0.016;
    lastTickTime = now;

    if (pendingTilt) {
      const mt = cachedMetrics || getShelfMetrics();
      const nx = (pendingTilt.x / Math.max(1, mt.d)) - 0.5;
      const ny = (pendingTilt.y / Math.max(1, mt.H)) - 0.5;
      pendingTilt.tilt.style.transform = `rotateX(${(-ny * 8).toFixed(2)}deg) rotateY(${(nx * 10).toFixed(2)}deg) translateY(-6px)`;
      pendingTilt = null;
    }

    if (pendingCursorUpdate) {
      updateCursorState();
      pendingCursorUpdate = false;
    }

    const N = filtered.length;
    let settled = false;
    if (N > 0 && itemNodes.length > 0) {
      const diff = target - smooth;
      if (reduced || (!dragState.active && Math.abs(diff) < 0.0008)) {
        smooth = target;
        settled = true;
      } else {
        const alpha = 1 - Math.exp(-11 * dt);
        smooth += diff * alpha;
      }

      if (smooth < N * 0.5) {
        smooth += N;
        target += N;
      } else if (smooth >= N * 1.5) {
        smooth -= N;
        target -= N;
      }

      const m = cachedMetrics || (cachedMetrics = getShelfMetrics());
      const nearestGlobal = Math.round(smooth);
      const centerDataIdx = ((nearestGlobal % N) + N) % N;

      if (centerDataIdx !== lastCenterDataIdx) {
        lastCenterDataIdx = centerDataIdx;
        updateCaption(filtered[centerDataIdx], true);
      }

      for (let i = 0; i < itemNodes.length; i++) {
        const node = itemNodes[i];
        const r = i - smooth;
        const ar = Math.abs(r);

        if (ar > 4.2) {
          if (node.visible !== false) {
            node.el.style.display = 'none';
            node.visible = false;
          }
          continue;
        }
        if (node.visible !== true) {
          node.el.style.display = 'block';
          node.visible = true;
        }

        const x = F(r, m);
        const { rotY, z, y, shade } = B(r);
        const showL = rotY > 0.8;
        const showR = rotY < -0.8;
        if (node.lastShowL !== showL) {
          node.spineL.style.display = showL ? 'block' : 'none';
          node.lastShowL = showL;
        }
        if (node.lastShowR !== showR) {
          node.spineR.style.display = showR ? 'block' : 'none';
          node.lastShowR = showR;
        }
        const isHovered = hoverIdx === i && ar > 0.45;
        const hoverY = isHovered ? -10 : 0;

        node.el.style.transform = `translate3d(${x.toFixed(1)}px, ${(y + hoverY).toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg)`;
        const zi = Math.round(100 - ar * 5);
        if (node.lastZ !== zi) {
          node.el.style.zIndex = String(zi);
          node.lastZ = zi;
        }
        const isCenter = ar < 0.35;
        if (node.lastCenter !== isCenter) {
          node.el.classList.toggle('is-center', isCenter);
          node.el.setAttribute('tabindex', isCenter ? '0' : '-1');
          node.lastCenter = isCenter;
        }

        const sh = (shade * 0.65).toFixed(3);
        if (node.lastShade !== sh) {
          node.lastShade = sh;
          node.shadeEl.style.opacity = sh;
          const shSpine = (shade * 0.9).toFixed(3);
          if (node.spineShadeL) node.spineShadeL.style.opacity = shSpine;
          if (node.spineShadeR) node.spineShadeR.style.opacity = shSpine;
        }
      }
    }

    if (settled) {
      rafId = null;
      lastTickTime = 0;
      return;
    }

    rafId = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (!rafId && isVisible && !isDetailOpen) {
      lastTickTime = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  function updateTabIndicator() {
    if (!rootEl || !tabIndEl) return;
    const activeBtn = rootEl.querySelector('.books-tab.active');
    if (!activeBtn) return;
    tabIndEl.style.width = `${activeBtn.offsetWidth}px`;
    tabIndEl.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
  }

  function setDecade(decade, startIdx = null) {
    activeDecade = decade;
    filtered = decade === 'all' ? [...posts] : posts.filter((p) => p.decade === decade);
    if (filtered.length === 0) filtered = [...posts];
    const mobShelfLbl = rootEl && rootEl.querySelector('#books-mob-shelf-label');
    if (mobShelfLbl) {
      mobShelfLbl.textContent = `BOOKSHELF · ${filtered.length} ${filtered.length === 1 ? 'VOLUME' : 'VOLUMES'}`;
    }

    if (rootEl) {
      rootEl.querySelectorAll('.books-tab').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.decade === decade);
      });
      updateTabIndicator();
    }
    buildShelfItems(startIdx);
    startLoop();
  }

  function openDetail(post, sourceCoverEl = null, startInEdit = false) {
    if (!detailEl) return;

    // Snap shelf and clear any tilt immediately so there is zero jitter
    target = Math.round(target);
    smooth = target;
    itemNodes.forEach((n) => {
      if (n.tilt) n.tilt.style.transform = '';
    });

    if (window.ArchiveDevice && window.ArchiveDevice.isMobile && window.ArchiveDevice.isMobile() && !startInEdit && window.ArchiveMobile && window.ArchiveMobile.openBookReader) {
      if (window.ArchiveDashboard && window.ArchiveDashboard.recordReadingHistory) {
        window.ArchiveDashboard.recordReadingHistory(post);
      }
      window.ArchiveMobile.openBookReader(post);
      return;
    }

    const fromRect = sourceCoverEl ? sourceCoverEl.getBoundingClientRect() : null;

    activePost = post;
    isDetailOpen = true;
    isEditMode = startInEdit;
    isCreatingNew = startInEdit && !posts.some((p) => p.id === post.id);

    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }

    renderDetailContent();
    detailEl.classList.remove('revealed');
    detailEl.classList.add('open');
    updateCursorState();

    const sheetEl = detailEl.querySelector('.detail-sheet');
    if (sheetEl && !reduced) {
      if (activeSheetAnim) {
        activeSheetAnim.cancel();
        activeSheetAnim = null;
      }

      if (fromRect) {
        const toRect = sheetEl.getBoundingClientRect();
        const dx = fromRect.left + fromRect.width / 2 - (toRect.left + toRect.width / 2);
        const dy = fromRect.top + fromRect.height / 2 - (toRect.top + toRect.height / 2);
        const uniformScale = clamp(Math.min(fromRect.width / Math.max(1, toRect.width), fromRect.height / Math.max(1, toRect.height)), 0.24, 0.85);

        activeSheetAnim = sheetEl.animate(
          [
            {
              opacity: 0.2,
              transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${uniformScale.toFixed(3)})`,
            },
            {
              opacity: 1,
              transform: 'translate3d(0, 0, 0) scale(1)',
            },
          ],
          {
            duration: 540,
            easing: 'cubic-bezier(.22, 1, .36, 1)',
            fill: 'both',
          }
        );
      } else {
        activeSheetAnim = sheetEl.animate(
          [
            { opacity: 0, transform: 'translate3d(0, 18px, 0) scale(0.96)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
          ],
          {
            duration: 380,
            easing: 'cubic-bezier(.22, 1, .36, 1)',
            fill: 'both',
          }
        );
      }
    }

    if (!startInEdit && window.ArchiveDashboard && window.ArchiveDashboard.recordReadingHistory) {
      window.ArchiveDashboard.recordReadingHistory(post);
    }

    requestAnimationFrame(() => {
      if (isDetailOpen) detailEl.classList.add('revealed');
    });
  }

  function closeDetail() {
    if (!detailEl || !isDetailOpen) return;
    const leftEl = detailEl.querySelector('.detail-left');
    if (leftEl && activePost && !isEditMode) {
      if (progressScrollTimer) {
        clearTimeout(progressScrollTimer);
        progressScrollTimer = null;
      }
      saveBookProgress(activePost.id, leftEl);
    }
    if (leftEl && activeDetailScrollHandler) {
      leftEl.removeEventListener('scroll', activeDetailScrollHandler);
      activeDetailScrollHandler = null;
    }
    if (activeSheetAnim) {
      activeSheetAnim.cancel();
      activeSheetAnim = null;
    }
    isDetailOpen = false;
    isEditMode = false;
    isCreatingNew = false;
    detailEl.classList.remove('revealed');
    detailEl.classList.remove('open');
    const mediaBox = detailEl.querySelector('.detail-media-box');
    if (mediaBox) mediaBox.remove();
    syncResumeBadges();
    updateCursorState();
    startLoop();
  }

  function renderDetailContent() {
    if (!detailEl || !activePost) return;
    const leftEl = detailEl.querySelector('.detail-left');
    const rightEl = detailEl.querySelector('.detail-right');
    if (!leftEl || !rightEl) return;

    rightEl.innerHTML = `
      <div class="detail-art-frame">
        <canvas class="detail-art-canvas"></canvas>
      </div>
    `;
    const artCanvas = rightEl.querySelector('.detail-art-canvas');
    renderCoverCanvas(artCanvas, activePost, false, true);

    if (isEditMode && !canEditArchive()) {
      isEditMode = false;
      isCreatingNew = false;
    }

    if (isEditMode) {
      const mediaOptions = [
        '<option value="">-- No attached media --</option>',
        ...(mediaCatalog.audio || []).map((f) => {
          const val = f.url || `/media/audio/${f.name || f}`;
          const label = `AUDIO: ${f.name || f}`;
          const sel = activePost.mediaFile === val ? 'selected' : '';
          return `<option value="${escapeHtml(val)}" ${sel}>${escapeHtml(label)}</option>`;
        }),
        ...(mediaCatalog.video || []).map((f) => {
          const val = f.url || `/media/video/${f.name || f}`;
          const label = `VIDEO: ${f.name || f}`;
          const sel = activePost.mediaFile === val ? 'selected' : '';
          return `<option value="${escapeHtml(val)}" ${sel}>${escapeHtml(label)}</option>`;
        }),
      ].join('');

      leftEl.innerHTML = `
        <div class="detail-head-actions">
          <span class="lbl"><span>${isCreatingNew ? 'NEW ARCHIVE ENTRY' : 'EDIT ENTRY'}</span></span>
          <div class="detail-action-group">
            <button type="button" class="box lbl detail-cancel-edit"><span>CANCEL</span></button>
          </div>
        </div>
        <form class="detail-editor">
          <div class="detail-field">
            <label>Title</label>
            <input type="text" name="title" value="${escapeHtml(activePost.title)}" required />
          </div>
          <div class="detail-field">
            <label>Subtitle / Folio</label>
            <input type="text" name="romaji" value="${escapeHtml(activePost.romaji)}" />
          </div>
          <div class="detail-field-row-3">
            <div class="detail-field">
              <label>Year</label>
              <input type="number" name="year" value="${escapeHtml(activePost.year)}" min="1900" max="2099" />
            </div>
            <div class="detail-field">
              <label>Genre</label>
              <input type="text" name="genre" value="${escapeHtml(activePost.genre)}" />
            </div>
            <div class="detail-field">
              <label>Minutes</label>
              <input type="number" name="minutes" value="${escapeHtml(activePost.minutes)}" min="1" max="999" />
            </div>
          </div>
          <div class="detail-field">
            <label>Tags (comma separated)</label>
            <input type="text" name="tags" value="${escapeHtml((activePost.tags || []).join(', '))}" />
          </div>
          <div class="detail-field">
            <label>Synopsis / Body (paragraphs separated by blank lines)</label>
            <textarea name="body">${escapeHtml(activePost.body || activePost.synopsis || '')}</textarea>
          </div>
          <div class="detail-field">
            <label>Attached Audio / Video (/api/media)</label>
            <select name="mediaFile">${mediaOptions}</select>
          </div>
          <div class="detail-head-actions" style="margin-top: 6px;">
            <span class="detail-editor-status"></span>
            <button type="submit" class="box cobalt lbl"><span>SAVE POST</span></button>
          </div>
        </form>
      `;

      leftEl.querySelector('.detail-cancel-edit').addEventListener('click', () => {
        if (isCreatingNew) {
          closeDetail();
        } else {
          isEditMode = false;
          renderDetailContent();
          detailEl.classList.add('revealed');
        }
      });

      const form = leftEl.querySelector('.detail-editor');
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const statusEl = form.querySelector('.detail-editor-status');
        const fd = new FormData(form);
        const yearVal = parseInt(fd.get('year'), 10) || 1984;
        const bodyVal = String(fd.get('body') || '').trim();
        const firstPara = bodyVal.split(/\n\s*\n/)[0] || bodyVal;

        const payload = {
          ...activePost,
          title: String(fd.get('title') || 'Untitled Entry').trim(),
          romaji: String(fd.get('romaji') || '').trim(),
          year: yearVal,
          decade: inferDecade(yearVal),
          genre: String(fd.get('genre') || 'Essay').trim(),
          minutes: parseInt(fd.get('minutes'), 10) || 60,
          tags: String(fd.get('tags') || '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          synopsis: firstPara,
          body: bodyVal,
          mediaFile: String(fd.get('mediaFile') || '').trim(),
          userCreated: activePost.userCreated || isCreatingNew,
        };

        statusEl.textContent = 'Saving to archive...';
        try {
          const sb = getSupabaseClient();
          if (sb && window.ArchiveAuth && window.ArchiveAuth.getUser()) {
            const row = toSupabaseRow(payload, isCreatingNew ? posts.length + 1 : (activePost.order || posts.length));
            const query = isCreatingNew
              ? sb.from('stories').insert(row).select('*').single()
              : sb.from('stories').update(row).eq('id', activePost.id).select('*').single();
            const { data: sbData, error: sbErr } = await query;
            if (sbErr) throw sbErr;
            const saved = normalizePost(fromSupabaseRow(sbData), posts.length);
            applySavedPost(saved);
            statusEl.textContent = 'Saved to Supabase.';
            return;
          }

          const url = isCreatingNew ? '/api/posts' : `/api/posts/${encodeURIComponent(activePost.id)}`;
          const method = isCreatingNew ? 'POST' : 'PUT';
          const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const saved = normalizePost(await res.json(), posts.length);
          applySavedPost(saved);
          statusEl.textContent = 'Saved.';
        } catch (err) {
          if (getSupabaseClient()) {
            statusEl.textContent = (err && err.message) || 'Permission denied or save failed.';
            return;
          }
          const saved = normalizePost(payload, posts.length);
          applySavedPost(saved);
          try { localStorage.setItem('personal_archive_books_posts', JSON.stringify(posts)); } catch (_) {}
          statusEl.textContent = 'Saved locally (server offline).';
        }
      });
      return;
    }

    function renderSingleBlock(block) {
      if (/^Central idea:/i.test(block)) {
        const text = block.replace(/^Central idea:\s*/i, '');
        return `<div class="d-mask"><div class="detail-central-idea"><span class="detail-block-kicker">CENTRAL IDEA</span><p>${escapeHtml(text)}</p></div></div>`;
      }
      if (/^Lesson:/i.test(block)) {
        const text = block.replace(/^Lesson:\s*/i, '');
        return `<div class="d-mask"><div class="detail-lesson"><span class="detail-block-kicker">LESSON</span><p>${escapeHtml(text)}</p></div></div>`;
      }
      if (/^Reflection:/i.test(block)) {
        const lines = block.split(/\r?\n/).slice(1).map((l) => l.replace(/^-\s*/, '').trim()).filter(Boolean);
        const items = lines.map((l) => `<li>${escapeHtml(l)}</li>`).join('');
        return `<div class="d-mask"><div class="detail-reflection"><span class="detail-block-kicker">REFLECTION</span><ul>${items}</ul></div></div>`;
      }
      if (/^PRACTICE\s+[—-]/i.test(block)) {
        const lines = block.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        const heading = lines[0];
        const rest = lines.slice(1).map((l) => `<p>${escapeHtml(l)}</p>`).join('');
        return `<div class="d-mask"><div class="detail-practice"><span class="detail-block-kicker">${escapeHtml(heading)}</span>${rest}</div></div>`;
      }
      if (/^KEY TAKEAWAY:/i.test(block)) {
        const text = block.replace(/^KEY TAKEAWAY:\s*/i, '');
        return `<div class="d-mask"><div class="detail-takeaway"><span class="detail-block-kicker">KEY TAKEAWAY</span><p>${escapeHtml(text)}</p></div></div>`;
      }
      return `<div class="d-mask"><p>${escapeHtml(block)}</p></div>`;
    }

    function renderBodyBlocks(rawText) {
      const blocks = String(rawText || '')
        .split(/\n\s*\n/)
        .map((b) => b.trim())
        .filter(Boolean);

      const out = [];
      let curChapter = null;
      let curChapterBlocks = [];
      const takeawaysBlocks = [];
      let inTakeaways = false;

      function flushChapter() {
        if (!curChapter) return;
        out.push(
          `<div class="detail-chapter-acc">` +
            `<button type="button" class="detail-chapter-toggle" aria-expanded="false">` +
              `<span class="detail-chapter-chevron" aria-hidden="true">&#9656;</span>` +
              `<span class="detail-chapter-label">${escapeHtml(curChapter)}</span>` +
            `</button>` +
            `<div class="detail-chapter-body" hidden>${curChapterBlocks.join('')}</div>` +
          `</div>`
        );
        curChapter = null;
        curChapterBlocks = [];
      }

      blocks.forEach((block) => {
        if (/^CHAPTER\s+\d+/i.test(block)) {
          flushChapter();
          inTakeaways = false;
          curChapter = block;
          return;
        }
        if (/^(Reflection:|PRACTICE\s+[—-]|KEY TAKEAWAY:|={3,}|CLOSING NOTE)/i.test(block)) {
          flushChapter();
          inTakeaways = true;
          takeawaysBlocks.push(renderSingleBlock(block));
          return;
        }
        if (inTakeaways) {
          takeawaysBlocks.push(renderSingleBlock(block));
        } else if (curChapter) {
          curChapterBlocks.push(renderSingleBlock(block));
        } else {
          out.push(renderSingleBlock(block));
        }
      });
      flushChapter();

      if (takeawaysBlocks.length > 0) {
        out.push(
          `<div class="detail-chapter-acc">` +
            `<button type="button" class="detail-chapter-toggle" aria-expanded="false">` +
              `<span class="detail-chapter-chevron" aria-hidden="true">&#9656;</span>` +
              `<span class="detail-chapter-label">Reflection, Practice &amp; Key Takeaways</span>` +
            `</button>` +
            `<div class="detail-chapter-body" hidden>${takeawaysBlocks.join('')}</div>` +
          `</div>`
        );
      }
      return out.join('');
    }

    const paragraphs = renderBodyBlocks(activePost.body || activePost.synopsis || '');

    const tagsHtml = (activePost.tags || [])
      .map((t) => `<span class="books-tag-pill">${escapeHtml(t)}</span>`)
      .join('');

    const hasMedia = Boolean(activePost.mediaFile);

    const canEdit = canEditArchive();
    const isSavedBook = Boolean(window.ArchiveDashboard && window.ArchiveDashboard.isSaved && window.ArchiveDashboard.isSaved('story', activePost.id));
    const savedProgress = getBookProgress(activePost.id);
    const readerPrefs = loadReaderPrefs();

    if (activeDetailScrollHandler) {
      leftEl.removeEventListener('scroll', activeDetailScrollHandler);
      activeDetailScrollHandler = null;
    }

    leftEl.innerHTML = `
      <div class="detail-progress-track" aria-hidden="true">
        <div class="detail-progress-fill" style="width:${savedProgress ? savedProgress.pct : 0}%"></div>
      </div>

      <div class="detail-head-actions">
        <button type="button" class="box lbl detail-close-btn detail-back-pill" aria-label="Back to Books"><span>&larr; Back</span></button>
        <div class="detail-action-group">
          <button type="button" class="box lbl detail-save-btn"><span>${isSavedBook ? 'SAVED' : 'SAVE BOOK'}</span></button>
          ${hasMedia ? `<button type="button" class="box cobalt lbl detail-watch-btn"><span>WATCH THE FILM</span></button>` : ''}
          ${canEdit ? `<button type="button" class="box lbl detail-edit-btn"><span>EDIT POST</span></button>` : ''}
          ${canEdit ? `<button type="button" class="box lbl detail-delete-btn"><span>DELETE</span></button>` : ''}
        </div>
      </div>

      <div class="reader-typo-toolbar" role="toolbar" aria-label="Reader typography controls">
        <div class="reader-typo-group">
          <button type="button" class="reader-typo-btn reader-typo-dec" aria-label="Decrease font size">A-</button>
          <span class="reader-typo-size-val">${readerPrefs.fontSize}px</span>
          <button type="button" class="reader-typo-btn reader-typo-inc" aria-label="Increase font size">A+</button>
        </div>
        <span class="reader-typo-sep" aria-hidden="true"></span>
        <div class="reader-typo-group" role="group" aria-label="Font family">
          <button type="button" class="reader-typo-btn reader-typo-font" data-font="serif" aria-pressed="${readerPrefs.fontFamily === 'serif'}">Serif</button>
          <button type="button" class="reader-typo-btn reader-typo-font" data-font="sans" aria-pressed="${readerPrefs.fontFamily === 'sans'}">Sans</button>
        </div>
        <span class="reader-typo-sep" aria-hidden="true"></span>
        <div class="reader-typo-group" role="group" aria-label="Line height">
          <button type="button" class="reader-typo-btn reader-typo-lh" data-lh="normal" aria-pressed="${readerPrefs.lineHeight === 'normal'}">Normal</button>
          <button type="button" class="reader-typo-btn reader-typo-lh" data-lh="relaxed" aria-pressed="${readerPrefs.lineHeight === 'relaxed'}">Relaxed</button>
        </div>
        ${savedProgress ? `<span class="reader-typo-resume" title="Resuming from saved position">Resumed · ${savedProgress.pct}%</span>` : ''}
      </div>

      <div class="d-mask"><div class="detail-subtitle">${escapeHtml(activePost.romaji || '')}</div></div>
      <div class="d-mask"><h2 class="detail-title">${escapeHtml(activePost.title)}</h2></div>
      <div class="d-mask"><div class="detail-meta">${escapeHtml(activePost.genre)} · ${escapeHtml(activePost.minutes)} MIN</div></div>
      ${tagsHtml ? `<div class="d-mask"><div class="detail-tags">${tagsHtml}</div></div>` : ''}
      <div class="detail-body">${paragraphs}</div>
      <div class="d-mask"><div class="detail-credit">${escapeHtml(activePost.credit || '')}</div></div>
    `;

    applyReaderPrefs(leftEl, readerPrefs);

    const decBtn = leftEl.querySelector('.reader-typo-dec');
    const incBtn = leftEl.querySelector('.reader-typo-inc');
    if (decBtn) {
      decBtn.addEventListener('click', () => {
        const cur = loadReaderPrefs();
        const next = saveReaderPrefs({ ...cur, fontSize: cur.fontSize - 1 });
        applyReaderPrefs(leftEl, next);
      });
    }
    if (incBtn) {
      incBtn.addEventListener('click', () => {
        const cur = loadReaderPrefs();
        const next = saveReaderPrefs({ ...cur, fontSize: cur.fontSize + 1 });
        applyReaderPrefs(leftEl, next);
      });
    }
    leftEl.querySelectorAll('.reader-typo-font').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cur = loadReaderPrefs();
        const next = saveReaderPrefs({ ...cur, fontFamily: btn.dataset.font });
        applyReaderPrefs(leftEl, next);
      });
    });
    leftEl.querySelectorAll('.reader-typo-lh').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cur = loadReaderPrefs();
        const next = saveReaderPrefs({ ...cur, lineHeight: btn.dataset.lh });
        applyReaderPrefs(leftEl, next);
      });
    });

    const readingPostId = activePost.id;
    let isRestoringScroll = Boolean(savedProgress && savedProgress.scrollTop >= PROGRESS_MIN_SAVE_PX);
    if (isRestoringScroll) {
      requestAnimationFrame(() => {
        setTimeout(() => {
          if (!isDetailOpen || !activePost || activePost.id !== readingPostId) return;
          const maxScroll = Math.max(0, leftEl.scrollHeight - leftEl.clientHeight);
          const targetTop = Math.min(savedProgress.scrollTop, maxScroll);
          if (targetTop > 0) {
            leftEl.scrollTo({ top: targetTop, behavior: reduced ? 'auto' : 'smooth' });
          }
          setTimeout(() => { isRestoringScroll = false; }, 450);
        }, 180);
      });
    } else {
      leftEl.scrollTop = 0;
    }

    activeDetailScrollHandler = () => {
      if (isRestoringScroll || !isDetailOpen || isEditMode || !activePost) return;
      if (progressScrollTimer) clearTimeout(progressScrollTimer);
      progressScrollTimer = setTimeout(() => {
        progressScrollTimer = null;
        if (isDetailOpen && !isEditMode && activePost && activePost.id === readingPostId) {
          saveBookProgress(readingPostId, leftEl);
        }
      }, 120);
    };
    leftEl.addEventListener('scroll', activeDetailScrollHandler, { passive: true });

    leftEl.querySelectorAll('.detail-chapter-toggle').forEach((btn) => {
      btn.addEventListener('click', () => {
        const acc = btn.closest('.detail-chapter-acc');
        const body = acc && acc.querySelector('.detail-chapter-body');
        if (!acc || !body) return;
        const isOpen = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
        acc.classList.toggle('is-open', !isOpen);
        body.hidden = isOpen;
      });
    });

    leftEl.querySelector('.detail-close-btn').addEventListener('click', closeDetail);

    const saveBookBtn = leftEl.querySelector('.detail-save-btn');
    if (saveBookBtn) {
      saveBookBtn.addEventListener('click', async () => {
        if (!window.ArchiveDashboard || !window.ArchiveDashboard.toggleSaved) return;
        const nowSaved = await window.ArchiveDashboard.toggleSaved({
          item_type: 'story',
          item_id: activePost.id,
          title: activePost.title,
          subtitle: activePost.romaji || activePost.genre || 'Book'
        });
        saveBookBtn.querySelector('span').textContent = nowSaved ? 'SAVED' : 'SAVE BOOK';
      });
    }

    const editBtn = leftEl.querySelector('.detail-edit-btn');
    if (editBtn) {
      editBtn.addEventListener('click', async () => {
        await fetchMediaCatalog();
        isEditMode = true;
        renderDetailContent();
      });
    }

    const watchBtn = leftEl.querySelector('.detail-watch-btn');
    if (watchBtn) {
      watchBtn.addEventListener('click', () => toggleMediaPlayer(rightEl, activePost.mediaFile));
    }

    const delBtn = leftEl.querySelector('.detail-delete-btn');
    if (delBtn) {
      delBtn.addEventListener('click', async () => {
        if (!canEditArchive()) return;
        delBtn.disabled = true;
        try {
          const sb = getSupabaseClient();
          if (sb && window.ArchiveAuth && window.ArchiveAuth.getUser()) {
            const { error: delErr } = await sb.from('stories').delete().eq('id', activePost.id);
            if (delErr) throw delErr;
          } else {
            const res = await fetch(`/api/posts/${encodeURIComponent(activePost.id)}`, { method: 'DELETE' });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
          }
          posts = posts.filter((p) => p.id !== activePost.id);
          closeDetail();
          setDecade(activeDecade);
        } catch (err) {
          delBtn.disabled = false;
          alert((err && err.message) || 'Could not delete this book.');
        }
      });
    }
  }

  function applySavedPost(saved) {
    if (isCreatingNew) {
      posts.push(saved);
    } else {
      const idx = posts.findIndex((p) => p.id === saved.id);
      if (idx >= 0) posts[idx] = saved;
      else posts.push(saved);
    }
    activePost = saved;
    isCreatingNew = false;
    isEditMode = false;
    const nextDecade = activeDecade === 'all' || activeDecade === saved.decade ? activeDecade : 'all';
    const nextList = nextDecade === 'all' ? posts : posts.filter((p) => p.decade === nextDecade);
    const focusIdx = nextList.findIndex((p) => p.id === saved.id);
    setDecade(nextDecade, focusIdx >= 0 ? focusIdx : null);
    renderDetailContent();
    detailEl.classList.add('revealed');
  }

  function toggleMediaPlayer(rightEl, mediaUrl) {
    const existing = rightEl.querySelector('.detail-media-box');
    if (existing) {
      existing.remove();
      return;
    }
    const isVideo = /\.(mp4|webm|mov)(\?.*)?$/i.test(mediaUrl);
    const box = document.createElement('div');
    box.className = 'detail-media-box';
    box.innerHTML = `
      <div class="detail-media-label">${isVideo ? 'VIDEO PLAYBACK' : 'AUDIO PLAYBACK'}</div>
      ${
        isVideo
          ? `<video src="${escapeHtml(mediaUrl)}" controls autoplay playsinline></video>`
          : `<audio src="${escapeHtml(mediaUrl)}" controls autoplay></audio>`
      }
      <button type="button" class="box lbl" style="color:#F4F2ED;border-color:rgba(244,242,237,.5)"><span>HIDE MEDIA</span></button>
    `;
    box.querySelector('button').addEventListener('click', () => box.remove());
    rightEl.appendChild(box);
  }

  function getSupabaseClient() {
    return window.ArchiveAuth && window.ArchiveAuth.getClient ? window.ArchiveAuth.getClient() : null;
  }

  function canEditArchive() {
    if (window.ArchiveAuth && window.ArchiveAuth.isAdmin) {
      return Boolean(window.ArchiveAuth.isAdmin());
    }
    return false;
  }

  function fromSupabaseRow(row) {
    return {
      id: row.id,
      order: row.sort_order,
      cropKey: row.crop_key,
      coverUrl: row.cover_url,
      palette: Array.isArray(row.palette) ? row.palette : undefined,
      title: row.title,
      romaji: row.romaji,
      kanji: row.kanji,
      year: row.year,
      decade: row.decade,
      genre: row.genre,
      minutes: row.minutes,
      credit: row.credit,
      synopsis: row.synopsis,
      body: row.body,
      tags: Array.isArray(row.tags) ? row.tags : [],
      mediaFile: row.media_file || '',
      isDefault: Boolean(row.is_default),
      userCreated: Boolean(row.user_created),
    };
  }

  function toSupabaseRow(post, sortOrder) {
    const user = window.ArchiveAuth && window.ArchiveAuth.getUser ? window.ArchiveAuth.getUser() : null;
    return {
      id: post.id,
      sort_order: typeof sortOrder === 'number' ? sortOrder : (post.order || 0),
      crop_key: post.cropKey || 'happiness',
      cover_url: post.coverUrl || '',
      palette: Array.isArray(post.palette) ? post.palette : ['#1F3FB0', '#F4F2ED', '#141414'],
      title: post.title || 'Untitled Entry',
      romaji: post.romaji || '',
      kanji: post.kanji || '',
      year: Number(post.year) || 1984,
      decade: post.decade || inferDecade(post.year),
      genre: post.genre || 'Essay',
      minutes: Number(post.minutes) || 45,
      credit: post.credit || '',
      synopsis: post.synopsis || '',
      body: post.body || '',
      tags: Array.isArray(post.tags) ? post.tags : [],
      media_file: post.mediaFile || '',
      is_default: Boolean(post.isDefault),
      user_created: Boolean(post.userCreated),
      author_id: user ? user.id : null,
    };
  }

  function updateAdminUI() {
    if (!rootEl) return;
    const allowed = canEditArchive();
    const newBtn = rootEl.querySelector('.books-new-btn');
    if (newBtn) {
      newBtn.hidden = !allowed;
      newBtn.style.display = allowed ? '' : 'none';
    }
    if (!allowed && isEditMode) {
      isEditMode = false;
      isCreatingNew = false;
    }
    if (isDetailOpen && !isEditMode) renderDetailContent();
  }

  async function fetchPosts() {
    const sb = getSupabaseClient();
    if (sb && window.ArchiveAuth && window.ArchiveAuth.getUser()) {
      try {
        const { data, error } = await sb
          .from('stories')
          .select('*')
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: true });
        if (!error && Array.isArray(data)) {
          posts = data.map((row, idx) => normalizePost(fromSupabaseRow(row), idx));
          return;
        }
      } catch (err) {
        console.warn('[books] Supabase fetchPosts fallback:', err && err.message ? err.message : err);
      }
    }

    try {
      const cached = localStorage.getItem('personal_archive_books_posts');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          posts = parsed.map((item, idx) => normalizePost(item, idx));
          return;
        }
      }
    } catch (_) {}
    posts = DEFAULT_POSTS.map((p, idx) => normalizePost(p, idx));
  }

  async function fetchMediaCatalog() {
    mediaCatalog = { audio: [], video: [] };
  }

  function openNewEntryEditor() {
    if (!canEditArchive()) return;
    fetchMediaCatalog().then(() => {
      const blank = normalizePost(
        {
          id: `archive-${Date.now()}`,
          title: 'Untitled Archival Note',
          romaji: 'NEW ARCHIVE FOLIO',
          year: 1984,
          decade: '1980s',
          genre: 'Essay / Archive',
          minutes: 45,
          tags: ['1980s', 'Journal'],
          body: 'Write your archival notes or film essay here...',
          credit: 'Personal Archive Studio entry.',
          userCreated: true,
        },
        posts.length
      );
      openDetail(blank, null, true);
    });
  }

  function buildDOM(container) {
    container.innerHTML = `
      <div class="books-root">
        <h1 class="sr-only">Books &amp; Personal Blog</h1>
        <div class="books-grain" aria-hidden="true"></div>

        <header class="books-topbar">
          <div class="books-top-left">
            <button type="button" class="box lbl books-back-btn">
              <span>BACK</span>
            </button>
            <button type="button" class="box cobalt lbl books-new-btn">
              <span>+ NEW ENTRY</span>
            </button>
          </div>

          <div class="books-logo" title="Reset to All">
            <span class="books-logo-en">BOOKSHELF</span>
          </div>

          <div class="books-top-right">
            <button type="button" class="books-search-trigger" aria-label="Search all volumes" aria-haspopup="dialog" title="Search volumes">
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <circle cx="6.8" cy="6.8" r="4.8" fill="none" stroke="currentColor" stroke-width="1.5"/>
                <line x1="10.4" y1="10.4" x2="14" y2="14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
            </button>
            <div class="books-search-modal" role="dialog" aria-modal="true" aria-label="Search all volumes" hidden>
              <div class="books-search-wrap" role="search">
                <svg class="books-search-icon" viewBox="0 0 16 16" aria-hidden="true">
                  <circle cx="6.8" cy="6.8" r="4.8" fill="none" stroke="currentColor" stroke-width="1.4"/>
                  <line x1="10.4" y1="10.4" x2="14" y2="14" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
                </svg>
                <input
                  type="search"
                  class="books-search-input"
                  placeholder="Search titles, themes, passages..."
                  aria-label="Search all volumes"
                  autocomplete="off"
                  spellcheck="false"
                />
                <button type="button" class="books-search-clear" aria-label="Clear search" hidden>&times;</button>
                <button type="button" class="books-search-close" aria-label="Close search">&times;</button>
                <div class="books-search-results" role="listbox" aria-label="Search results" hidden></div>
              </div>
            </div>
          </div>
        </header>

        <main class="books-stage-wrap">
          <div class="books-mob-shelf-label" id="books-mob-shelf-label">BOOKSHELF · 12 VOLUMES</div>
          <div class="books-stage">
            <button type="button" class="books-arrow prev" aria-label="Previous work">&#8592;</button>
            <div class="books-shelf"></div>
            <button type="button" class="books-arrow next" aria-label="Next work">&#8594;</button>
          </div>
          <div class="books-caption"></div>
          <div class="books-mobile-controls" aria-label="Book Carousel Controls">
            <button type="button" class="books-mob-arrow prev" aria-label="Previous book">&larr;</button>
            <button type="button" class="books-mob-read-btn">READ BOOK</button>
            <button type="button" class="books-mob-arrow next" aria-label="Next book">&rarr;</button>
          </div>
        </main>

        <div class="books-cursor" aria-hidden="true">
          <span class="books-cursor-en">OPEN</span>
        </div>

        <div class="detail" role="dialog" aria-modal="true" aria-label="Archive Entry Detail">
          <div class="detail-backdrop"></div>
          <div class="detail-sheet">
            <div class="detail-left"></div>
            <div class="detail-right"></div>
          </div>
        </div>
      </div>
    `;

    rootEl = container.querySelector('.books-root');
    stageEl = rootEl.querySelector('.books-stage');
    shelfEl = rootEl.querySelector('.books-shelf');
    captionEl = rootEl.querySelector('.books-caption');
    cursorEl = rootEl.querySelector('.books-cursor');
    detailEl = rootEl.querySelector('.detail');
    tabIndEl = rootEl.querySelector('.books-tab-ind');
    searchWrapEl = rootEl.querySelector('.books-search-wrap');
    searchInputEl = rootEl.querySelector('.books-search-input');
    searchClearEl = rootEl.querySelector('.books-search-clear');
    searchResultsEl = rootEl.querySelector('.books-search-results');
  }

  function bindEvents() {
    rootEl.querySelector('.books-back-btn').addEventListener('click', () => {
      if (isDetailOpen) closeDetail();
      else window.location.hash = '#home';
    });

    rootEl.querySelector('.books-new-btn').addEventListener('click', openNewEntryEditor);
    rootEl.querySelector('.books-logo').addEventListener('click', () => setDecade('all'));
    window.addEventListener('archive:auth-changed', updateAdminUI);

    const searchTriggerEl = rootEl.querySelector('.books-search-trigger');
    const searchModalEl = rootEl.querySelector('.books-search-modal');
    const searchCloseEl = rootEl.querySelector('.books-search-close');
    const openSearchModal = () => {
      if (!searchModalEl) return;
      searchModalEl.hidden = false;
      setTimeout(() => { if (searchInputEl) searchInputEl.focus(); }, 30);
    };
    const closeSearchModal = () => {
      if (!searchModalEl) return;
      searchModalEl.hidden = true;
      closeSearchDropdown();
      if (searchInputEl) searchInputEl.blur();
    };
    if (searchTriggerEl) searchTriggerEl.addEventListener('click', openSearchModal);
    if (searchCloseEl) searchCloseEl.addEventListener('click', closeSearchModal);
    if (searchModalEl) {
      searchModalEl.addEventListener('click', (e) => {
        if (e.target === searchModalEl) closeSearchModal();
      });
    }

    if (searchInputEl) {
      searchInputEl.addEventListener('input', renderSearchResults);
      searchInputEl.addEventListener('focus', () => {
        if (searchInputEl.value.trim()) renderSearchResults();
      });
      searchInputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          closeSearchModal();
        } else if (e.key === 'Enter' && searchMatches.length > 0) {
          e.preventDefault();
          const top = searchMatches[0].post;
          closeSearchModal();
          openSearchResult(top);
        }
      });
    }
    if (searchClearEl) {
      searchClearEl.addEventListener('click', () => {
        if (searchInputEl) {
          searchInputEl.value = '';
          searchInputEl.focus();
        }
        renderSearchResults();
      });
    }
    document.addEventListener('pointerdown', (e) => {
      if (isSearchOpen && searchWrapEl && !searchWrapEl.contains(e.target)) {
        closeSearchDropdown();
      }
    });

    rootEl.querySelectorAll('.books-tab').forEach((btn) => {
      btn.addEventListener('click', () => setDecade(btn.dataset.decade));
    });

    rootEl.querySelector('.books-arrow.prev').addEventListener('click', () => {
      target -= 1;
      startLoop();
    });
    rootEl.querySelector('.books-arrow.next').addEventListener('click', () => {
      target += 1;
      startLoop();
    });

    const mobPrev = rootEl.querySelector('.books-mob-arrow.prev');
    const mobNext = rootEl.querySelector('.books-mob-arrow.next');
    const mobRead = rootEl.querySelector('.books-mob-read-btn');
    if (mobPrev) mobPrev.addEventListener('click', () => {
      try { if (typeof window.__pasHaptic === 'function') window.__pasHaptic(8); } catch (_) {}
      target -= 1;
      startLoop();
    });
    if (mobNext) mobNext.addEventListener('click', () => {
      try { if (typeof window.__pasHaptic === 'function') window.__pasHaptic(8); } catch (_) {}
      target += 1;
      startLoop();
    });
    if (mobRead) {
      mobRead.addEventListener('click', () => {
        try { if (typeof window.__pasHaptic === 'function') window.__pasHaptic(12); } catch (_) {}
        if (filtered.length === 0) return;
        const centerNode = itemNodes.find((n) => n.el.classList.contains('is-center')) || itemNodes[Math.round(clamp(target, 0, itemNodes.length - 1))];
        if (centerNode) openDetail(centerNode.post, centerNode.cover);
      });
    }

    detailEl.querySelector('.detail-backdrop').addEventListener('click', closeDetail);

    stageEl.addEventListener(
      'wheel',
      (e) => {
        if (isDetailOpen) return;
        e.preventDefault();
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        target += delta * 0.0045;
        startLoop();
      },
      { passive: false }
    );

    stageEl.addEventListener('pointerdown', (e) => {
      if (isDetailOpen || e.target.closest('.books-arrow')) return;
      dragState.active = true;
      dragState.moved = false;
      dragState.startX = e.clientX;
      dragState.startTarget = target;
      startLoop();
    });

    window.addEventListener('pointermove', (e) => {
      if (!isVisible || isDetailOpen) return;
      pointerX = e.clientX;
      pointerY = e.clientY;
      pendingCursorUpdate = true;

      if (!dragState.active) {
        if (hoverIdx >= 0) startLoop();
        return;
      }
      const dx = e.clientX - dragState.startX;
      if (Math.abs(dx) > 5) dragState.moved = true;
      target = dragState.startTarget - dx * 0.012;
      startLoop();
    });

    window.addEventListener('pointerup', () => {
      if (!dragState.active) return;
      dragState.active = false;
      target = Math.round(target);
      startLoop();
      setTimeout(() => {
        dragState.moved = false;
      }, 40);
    });

    keyHandler = (e) => {
      if (!isVisible) return;
      if (e.key === 'Escape' && isSearchOpen) {
        closeSearchDropdown();
        return;
      }
      if (e.key === 'Escape' && isDetailOpen) {
        closeDetail();
        return;
      }
      if (isDetailOpen) return;
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft') { target -= 1; startLoop(); }
      else if (e.key === 'ArrowRight') { target += 1; startLoop(); }
      else if (e.key === 'Enter' && filtered.length > 0) {
        const centerNode = itemNodes.find((n) => n.el.classList.contains('is-center'));
        if (centerNode) openDetail(centerNode.post, centerNode.cover);
      }
    };

    resizeHandler = () => {
      cachedMetrics = getShelfMetrics();
      updateTabIndicator();
      startLoop();
    };
  }

  window.BooksSection = {
    async mount(container) {
      if (!container) return;
      preloadSheets();
      buildDOM(container);
      bindEvents();
      updateAdminUI();
      await fetchPosts();
      setDecade('all');
      requestAnimationFrame(updateTabIndicator);
      startLoop();
    },
    onShow() {
      isVisible = true;
      window.addEventListener('keydown', keyHandler);
      window.addEventListener('resize', resizeHandler);
      requestAnimationFrame(updateTabIndicator);
      startLoop();
    },
    onHide() {
      isVisible = false;
      if (keyHandler) window.removeEventListener('keydown', keyHandler);
      if (resizeHandler) window.removeEventListener('resize', resizeHandler);
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (cursorEl) cursorEl.classList.remove('visible');
    },
  };
})();
