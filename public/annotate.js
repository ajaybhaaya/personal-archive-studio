(function () {
  'use strict';

  var STORAGE_KEY = 'personal_archive_annotations_v1';
  var POS_STORAGE_KEY = 'personal_archive_annotate_pos_v1';
  var isOpen = false;
  var mode = 'inspect'; // 'inspect' | 'pin'
  var dragMoveEnabled = false;
  var selectedEl = null;
  var selectedSelector = '';
  var state = { edits: {}, pins: [] };

  var triggerEl = null;
  var panelEl = null;
  var bodyEl = null;
  var highlightEl = null;
  var statusEl = null;
  var pinLayerEls = [];
  var dragInfo = null;

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          state.edits = parsed.edits || {};
          state.pins = Array.isArray(parsed.pins) ? parsed.pins : [];
        }
      }
    } catch (_) {}
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isStudioNode(el) {
    return Boolean(el && (el.closest('.ann-panel') || el.closest('.ann-trigger') || el.closest('.ann-pin') || el.closest('.ann-highlight-box')));
  }

  function getUniqueSelector(el) {
    if (!el || el === document.body || el === document.documentElement) return '';
    if (el.id) return '#' + CSS.escape(el.id);
    var parts = [];
    var cur = el;
    while (cur && cur.nodeType === 1 && cur !== document.body) {
      var tag = cur.tagName.toLowerCase();
      if (cur.id) {
        parts.unshift('#' + CSS.escape(cur.id));
        break;
      }
      var cls = Array.from(cur.classList || []).filter(function (c) {
        return c && c.indexOf('ann-') !== 0 && c !== 'active' && c !== 'is-center';
      });
      var seg = tag + (cls.length ? '.' + CSS.escape(cls[0]) : '');
      var parent = cur.parentElement;
      if (parent) {
        var same = Array.from(parent.children).filter(function (ch) { return ch.tagName === cur.tagName; });
        if (same.length > 1) {
          seg += ':nth-of-type(' + (same.indexOf(cur) + 1) + ')';
        }
      }
      parts.unshift(seg);
      cur = parent;
      if (parts.length >= 4) break;
    }
    return parts.join(' > ');
  }

  function applyEditToElement(el, edit) {
    if (!el || !edit) return;
    if (edit.erased) {
      el.dataset.annPrevDisplay = el.style.display || '';
      el.style.display = 'none';
    } else if (el.dataset.annPrevDisplay !== undefined) {
      el.style.display = el.dataset.annPrevDisplay;
      delete el.dataset.annPrevDisplay;
    }
    if (edit.text !== undefined && edit.text !== null && el.children.length === 0) {
      el.textContent = edit.text;
    }
    if (edit.fontFamily) el.style.fontFamily = edit.fontFamily;
    if (edit.fontSize) el.style.fontSize = edit.fontSize + 'px';
    if (edit.textAlign) el.style.textAlign = edit.textAlign;
    if (edit.width) el.style.width = edit.width;
    if (edit.height) el.style.height = edit.height;
    if (edit.padding) el.style.padding = edit.padding;
    if (edit.borderRadius !== undefined && edit.borderRadius !== '') el.style.borderRadius = edit.borderRadius + 'px';
    if (edit.color) el.style.color = edit.color;
    if (edit.bgColor) el.style.backgroundColor = edit.bgColor;
    if (edit.borderColor) el.style.borderColor = edit.borderColor;
    if (edit.dx || edit.dy) {
      el.style.transform = 'translate(' + (Number(edit.dx) || 0) + 'px, ' + (Number(edit.dy) || 0) + 'px)';
    }
    if (edit.btnStyle) {
      el.setAttribute('data-ann-style', edit.btnStyle);
    } else {
      el.removeAttribute('data-ann-style');
    }
  }

  function applyAllSavedEdits() {
    Object.keys(state.edits).forEach(function (sel) {
      try {
        var el = document.querySelector(sel);
        if (el) applyEditToElement(el, state.edits[sel]);
      } catch (_) {}
    });
  }

  function updateHighlight() {
    if (!highlightEl) return;
    if (!isOpen || !selectedEl || !document.body.contains(selectedEl)) {
      highlightEl.hidden = true;
      return;
    }
    var r = selectedEl.getBoundingClientRect();
    highlightEl.hidden = false;
    highlightEl.style.left = r.left + 'px';
    highlightEl.style.top = r.top + 'px';
    highlightEl.style.width = Math.max(4, r.width) + 'px';
    highlightEl.style.height = Math.max(4, r.height) + 'px';
  }

  function renderPins() {
    pinLayerEls.forEach(function (p) { p.remove(); });
    pinLayerEls = [];
    if (!isOpen) return;
    var sec = document.body.dataset.section || 'home';
    state.pins.forEach(function (pin, idx) {
      if (pin.section !== sec) return;
      var el = document.createElement('button');
      el.type = 'button';
      el.className = 'ann-pin';
      el.textContent = String(idx + 1);
      el.title = pin.note || 'Annotation pin';
      el.style.left = pin.xPct + '%';
      el.style.top = pin.yPct + '%';
      el.addEventListener('click', function (e) {
        e.stopPropagation();
        var next = window.prompt('Edit pin #' + (idx + 1) + ' note (leave empty to delete):', pin.note || '');
        if (next === null) return;
        if (!next.trim()) {
          state.pins.splice(idx, 1);
        } else {
          pin.note = next.trim();
        }
        saveState();
        renderPins();
        renderPanelBody();
      });
      document.body.appendChild(el);
      pinLayerEls.push(el);
    });
  }

  function getOrCreateEdit(sel, el) {
    if (!state.edits[sel]) {
      var cs = window.getComputedStyle(el);
      state.edits[sel] = {
        section: document.body.dataset.section || 'home',
        tag: el.tagName.toLowerCase(),
        originalText: el.children.length === 0 ? el.textContent.trim().slice(0, 160) : '',
        erased: false,
        dx: 0,
        dy: 0,
        note: ''
      };
      if (cs.fontSize) state.edits[sel].origFontSize = parseInt(cs.fontSize, 10) || '';
    }
    return state.edits[sel];
  }

  function renderPanelBody() {
    if (!bodyEl) return;
    var editCount = Object.keys(state.edits).length;
    var pinCount = state.pins.length;

    if (!selectedEl || !selectedSelector) {
      bodyEl.innerHTML = [
        '<div class="ann-empty">',
        mode === 'pin'
          ? 'Click anywhere on the page to drop a numbered annotation pin with an instruction.'
          : 'Click any button, heading, card, or container on the page to resize, move, recolor, restyle, edit text, or erase it.',
        '</div>',
        '<div class="ann-group">',
        '  <div class="ann-group-label">Summary (' + editCount + ' edits · ' + pinCount + ' pins)</div>',
        editCount || pinCount
          ? '<div class="ann-empty">Your changes are saved live. Use <strong>Copy Spec</strong> below when ready to send all annotations.</div>'
          : '<div class="ann-empty">No annotations recorded yet.</div>',
        '</div>'
      ].join('');
      return;
    }

    var ed = getOrCreateEdit(selectedSelector, selectedEl);
    var cs = window.getComputedStyle(selectedEl);
    var curText = ed.text !== undefined ? ed.text : (selectedEl.children.length === 0 ? selectedEl.textContent : '');
    var curFs = ed.fontSize || parseInt(cs.fontSize, 10) || 14;
    var curBr = ed.borderRadius !== undefined ? ed.borderRadius : (parseInt(cs.borderRadius, 10) || 0);

    bodyEl.innerHTML = [
      '<div class="ann-sel-bar">',
      '  <span class="ann-sel-name" title="' + escapeHtml(selectedSelector) + '">' + escapeHtml(selectedSelector) + '</span>',
      '  <span>' + escapeHtml(ed.tag) + '</span>',
      '</div>',

      '<div class="ann-group">',
      '  <div class="ann-group-label">Quick Actions</div>',
      '  <div class="ann-chip-grid">',
      '    <button type="button" class="ann-chip' + (dragMoveEnabled ? ' active' : '') + '" id="ann-drag-toggle">' + (dragMoveEnabled ? 'Drag Move: ON' : 'Move by Drag') + '</button>',
      '    <button type="button" class="ann-chip is-danger' + (ed.erased ? ' active' : '') + '" id="ann-erase-btn">' + (ed.erased ? 'Restore Element' : 'Erase / Hide') + '</button>',
      '    <button type="button" class="ann-chip" id="ann-reset-el">Reset</button>',
      '  </div>',
      '</div>',

      selectedEl.children.length === 0 ? [
        '<div class="ann-group">',
        '  <div class="ann-group-label">Text &amp; Typography</div>',
        '  <textarea class="ann-textarea" id="ann-text-input" placeholder="Edit text...">' + escapeHtml(curText) + '</textarea>',
        '  <div class="ann-row-3">',
        '    <label class="ann-field"><span>Font</span><select class="ann-select" id="ann-font-sel">',
        '      <option value="">Default</option>',
        '      <option value="\'Newsreader\', Georgia, serif"' + (ed.fontFamily && ed.fontFamily.indexOf('Newsreader') !== -1 ? ' selected' : '') + '>Newsreader</option>',
        '      <option value="\'Manrope\', sans-serif"' + (ed.fontFamily && ed.fontFamily.indexOf('Manrope') !== -1 ? ' selected' : '') + '>Manrope</option>',
        '      <option value="\'JetBrains Mono\', monospace"' + (ed.fontFamily && ed.fontFamily.indexOf('JetBrains') !== -1 ? ' selected' : '') + '>JetBrains Mono</option>',
        '    </select></label>',
        '    <label class="ann-field"><span>Size (px)</span><input type="number" class="ann-input" id="ann-fs-input" value="' + escapeHtml(curFs) + '" /></label>',
        '    <label class="ann-field"><span>Align</span><select class="ann-select" id="ann-align-sel">',
        '      <option value="">Auto</option>',
        '      <option value="left"' + (ed.textAlign === 'left' ? ' selected' : '') + '>Left</option>',
        '      <option value="center"' + (ed.textAlign === 'center' ? ' selected' : '') + '>Center</option>',
        '      <option value="right"' + (ed.textAlign === 'right' ? ' selected' : '') + '>Right</option>',
        '    </select></label>',
        '  </div>',
        '</div>'
      ].join('') : '',

      '<div class="ann-group">',
      '  <div class="ann-group-label">Resize &amp; Reposition</div>',
      '  <div class="ann-row">',
      '    <label class="ann-field"><span>Width (e.g. 220px)</span><input type="text" class="ann-input" id="ann-w-input" value="' + escapeHtml(ed.width || '') + '" placeholder="auto" /></label>',
      '    <label class="ann-field"><span>Height (e.g. 48px)</span><input type="text" class="ann-input" id="ann-h-input" value="' + escapeHtml(ed.height || '') + '" placeholder="auto" /></label>',
      '  </div>',
      '  <div class="ann-row-3">',
      '    <label class="ann-field"><span>Move X (px)</span><input type="number" class="ann-input" id="ann-dx-input" value="' + escapeHtml(ed.dx || 0) + '" /></label>',
      '    <label class="ann-field"><span>Move Y (px)</span><input type="number" class="ann-input" id="ann-dy-input" value="' + escapeHtml(ed.dy || 0) + '" /></label>',
      '    <label class="ann-field"><span>Radius (px)</span><input type="number" class="ann-input" id="ann-br-input" value="' + escapeHtml(curBr) + '" /></label>',
      '  </div>',
      '</div>',

      '<div class="ann-group">',
      '  <div class="ann-group-label">Colors</div>',
      '  <div class="ann-row-3">',
      '    <label class="ann-field"><span>Text</span><div class="ann-color-wrap"><input type="color" id="ann-fg-color" value="' + escapeHtml(ed.color || '#141414') + '" /></div></label>',
      '    <label class="ann-field"><span>Fill</span><div class="ann-color-wrap"><input type="color" id="ann-bg-color" value="' + escapeHtml(ed.bgColor || '#F4F2ED') + '" /></div></label>',
      '    <label class="ann-field"><span>Border</span><div class="ann-color-wrap"><input type="color" id="ann-bd-color" value="' + escapeHtml(ed.borderColor || '#141414') + '" /></div></label>',
      '  </div>',
      '</div>',

      '<div class="ann-group">',
      '  <div class="ann-group-label">Button / Surface Type</div>',
      '  <div class="ann-chip-grid">',
      ['matte', 'glossy', 'glass', 'outline', 'pill'].map(function (st) {
        var labels = { matte: 'Plain Matte', glossy: 'Glossy', glass: 'Glassmorphic', outline: 'Outline', pill: 'Solid Pill' };
        return '<button type="button" class="ann-chip' + (ed.btnStyle === st ? ' active' : '') + '" data-ann-preset="' + st + '">' + labels[st] + '</button>';
      }).join(''),
      '  </div>',
      '</div>',

      '<div class="ann-group">',
      '  <div class="ann-group-label">Instruction Note for This Element</div>',
      '  <textarea class="ann-textarea" id="ann-note-input" placeholder="e.g. Move above headline, make primary CTA...">' + escapeHtml(ed.note || '') + '</textarea>',
      '</div>'
    ].join('');

    bindSelectedControls(ed);
  }

  function bindSelectedControls(ed) {
    function commit() {
      applyEditToElement(selectedEl, ed);
      saveState();
      updateHighlight();
    }

    var dragBtn = bodyEl.querySelector('#ann-drag-toggle');
    if (dragBtn) {
      dragBtn.addEventListener('click', function () {
        dragMoveEnabled = !dragMoveEnabled;
        renderPanelBody();
      });
    }

    var eraseBtn = bodyEl.querySelector('#ann-erase-btn');
    if (eraseBtn) {
      eraseBtn.addEventListener('click', function () {
        ed.erased = !ed.erased;
        commit();
        renderPanelBody();
      });
    }

    var resetBtn = bodyEl.querySelector('#ann-reset-el');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        delete state.edits[selectedSelector];
        saveState();
        selectedEl.removeAttribute('style');
        selectedEl.removeAttribute('data-ann-style');
        if (ed.originalText && selectedEl.children.length === 0) selectedEl.textContent = ed.originalText;
        updateHighlight();
        renderPanelBody();
      });
    }

    var textInput = bodyEl.querySelector('#ann-text-input');
    if (textInput) textInput.addEventListener('input', function () { ed.text = textInput.value; commit(); });

    var fontSel = bodyEl.querySelector('#ann-font-sel');
    if (fontSel) fontSel.addEventListener('change', function () { ed.fontFamily = fontSel.value; commit(); });

    var fsInput = bodyEl.querySelector('#ann-fs-input');
    if (fsInput) fsInput.addEventListener('input', function () { ed.fontSize = fsInput.value; commit(); });

    var alignSel = bodyEl.querySelector('#ann-align-sel');
    if (alignSel) alignSel.addEventListener('change', function () { ed.textAlign = alignSel.value; commit(); });

    var wInput = bodyEl.querySelector('#ann-w-input');
    if (wInput) wInput.addEventListener('input', function () { ed.width = wInput.value.trim(); commit(); });

    var hInput = bodyEl.querySelector('#ann-h-input');
    if (hInput) hInput.addEventListener('input', function () { ed.height = hInput.value.trim(); commit(); });

    var dxInput = bodyEl.querySelector('#ann-dx-input');
    if (dxInput) dxInput.addEventListener('input', function () { ed.dx = Number(dxInput.value) || 0; commit(); });

    var dyInput = bodyEl.querySelector('#ann-dy-input');
    if (dyInput) dyInput.addEventListener('input', function () { ed.dy = Number(dyInput.value) || 0; commit(); });

    var brInput = bodyEl.querySelector('#ann-br-input');
    if (brInput) brInput.addEventListener('input', function () { ed.borderRadius = brInput.value; commit(); });

    var fgColor = bodyEl.querySelector('#ann-fg-color');
    if (fgColor) fgColor.addEventListener('input', function () { ed.color = fgColor.value; commit(); });

    var bgColor = bodyEl.querySelector('#ann-bg-color');
    if (bgColor) bgColor.addEventListener('input', function () { ed.bgColor = bgColor.value; commit(); });

    var bdColor = bodyEl.querySelector('#ann-bd-color');
    if (bdColor) bdColor.addEventListener('input', function () { ed.borderColor = bdColor.value; commit(); });

    bodyEl.querySelectorAll('[data-ann-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var st = btn.getAttribute('data-ann-preset');
        ed.btnStyle = ed.btnStyle === st ? '' : st;
        commit();
        renderPanelBody();
      });
    });

    var noteInput = bodyEl.querySelector('#ann-note-input');
    if (noteInput) noteInput.addEventListener('input', function () { ed.note = noteInput.value; saveState(); });
  }

  function buildExportPayload() {
    return {
      exportedAt: new Date().toISOString(),
      url: window.location.href,
      viewport: { width: window.innerWidth, height: window.innerHeight },
      edits: state.edits,
      pins: state.pins
    };
  }

  function buildUI() {
    highlightEl = document.createElement('div');
    highlightEl.className = 'ann-highlight-box';
    highlightEl.hidden = true;
    document.body.appendChild(highlightEl);

    triggerEl = document.createElement('button');
    triggerEl.type = 'button';
    triggerEl.className = 'ann-trigger';
    triggerEl.id = 'annotate-trigger';
    triggerEl.setAttribute('aria-label', 'Open Annotation Studio (Right-click and drag to move)');
    triggerEl.title = 'Click to open · Right-click & drag to move';
    triggerEl.innerHTML = '<span class="ann-trigger-dot" aria-hidden="true"></span><span>ANNOTATE</span>';
    try {
      var savedPos = JSON.parse(localStorage.getItem(POS_STORAGE_KEY) || 'null');
      if (savedPos && typeof savedPos.left === 'number' && typeof savedPos.top === 'number') {
        triggerEl.style.left = Math.max(8, Math.min(window.innerWidth - 110, savedPos.left)) + 'px';
        triggerEl.style.top = Math.max(8, Math.min(window.innerHeight - 44, savedPos.top)) + 'px';
        triggerEl.style.right = 'auto';
        triggerEl.style.bottom = 'auto';
      }
    } catch (_) {}
    document.body.appendChild(triggerEl);

    var btnDrag = null;
    triggerEl.addEventListener('contextmenu', function (e) {
      e.preventDefault();
    });
    triggerEl.addEventListener('pointerdown', function (e) {
      if (e.button !== 2) return;
      e.preventDefault();
      e.stopPropagation();
      var r = triggerEl.getBoundingClientRect();
      btnDrag = { startX: e.clientX, startY: e.clientY, origLeft: r.left, origTop: r.top };
    });
    window.addEventListener('pointermove', function (e) {
      if (!btnDrag || !triggerEl) return;
      var nx = Math.max(8, Math.min(window.innerWidth - triggerEl.offsetWidth - 8, btnDrag.origLeft + (e.clientX - btnDrag.startX)));
      var ny = Math.max(8, Math.min(window.innerHeight - triggerEl.offsetHeight - 8, btnDrag.origTop + (e.clientY - btnDrag.startY)));
      triggerEl.style.left = Math.round(nx) + 'px';
      triggerEl.style.top = Math.round(ny) + 'px';
      triggerEl.style.right = 'auto';
      triggerEl.style.bottom = 'auto';
    });
    window.addEventListener('pointerup', function () {
      if (!btnDrag || !triggerEl) return;
      btnDrag = null;
      try {
        localStorage.setItem(POS_STORAGE_KEY, JSON.stringify({
          left: parseInt(triggerEl.style.left, 10) || 0,
          top: parseInt(triggerEl.style.top, 10) || 0
        }));
      } catch (_) {}
    });

    panelEl = document.createElement('aside');
    panelEl.className = 'ann-panel';
    panelEl.id = 'annotate-panel';
    panelEl.hidden = true;
    panelEl.innerHTML = [
      '<div class="ann-panel-head">',
      '  <span class="ann-panel-title">Annotation Studio</span>',
      '  <button type="button" class="ann-close-btn" id="ann-close-btn" aria-label="Close Annotation Studio">&times;</button>',
      '</div>',
      '<div class="ann-modes">',
      '  <button type="button" class="ann-mode-btn active" data-ann-mode="inspect">Inspect &amp; Edit</button>',
      '  <button type="button" class="ann-mode-btn" data-ann-mode="pin">Add Pin Note</button>',
      '</div>',
      '<div class="ann-panel-body" id="ann-panel-body"></div>',
      '<div class="ann-panel-foot">',
      '  <button type="button" class="ann-btn-primary" id="ann-copy-btn">Copy Spec</button>',
      '  <button type="button" class="ann-btn-sec" id="ann-dl-btn">Download</button>',
      '  <button type="button" class="ann-btn-sec" id="ann-clear-btn">Clear</button>',
      '  <div class="ann-status" id="ann-status"></div>',
      '</div>'
    ].join('');
    document.body.appendChild(panelEl);

    bodyEl = panelEl.querySelector('#ann-panel-body');
    statusEl = panelEl.querySelector('#ann-status');

    triggerEl.addEventListener('click', function (e) {
      e.stopPropagation();
      isOpen = !isOpen;
      triggerEl.classList.toggle('is-active', isOpen);
      panelEl.hidden = !isOpen;
      if (!isOpen) {
        dragMoveEnabled = false;
        highlightEl.hidden = true;
      }
      renderPins();
      renderPanelBody();
      updateHighlight();
    });

    panelEl.querySelector('#ann-close-btn').addEventListener('click', function () {
      isOpen = false;
      triggerEl.classList.remove('is-active');
      panelEl.hidden = true;
      dragMoveEnabled = false;
      highlightEl.hidden = true;
      renderPins();
    });

    panelEl.querySelectorAll('[data-ann-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        mode = btn.getAttribute('data-ann-mode');
        panelEl.querySelectorAll('[data-ann-mode]').forEach(function (b) {
          b.classList.toggle('active', b.getAttribute('data-ann-mode') === mode);
        });
        renderPanelBody();
      });
    });

    panelEl.querySelector('#ann-copy-btn').addEventListener('click', function () {
      var json = JSON.stringify(buildExportPayload(), null, 2);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(json).then(function () {
          statusEl.textContent = 'Copied all annotations to clipboard!';
        }).catch(function () {
          statusEl.textContent = 'Clipboard blocked — use Download.';
        });
      }
    });

    panelEl.querySelector('#ann-dl-btn').addEventListener('click', function () {
      var json = JSON.stringify(buildExportPayload(), null, 2);
      var blob = new Blob([json], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'personal-archive-annotations.json';
      a.click();
      URL.revokeObjectURL(a.href);
      statusEl.textContent = 'Downloaded personal-archive-annotations.json';
    });

    panelEl.querySelector('#ann-clear-btn').addEventListener('click', function () {
      state = { edits: {}, pins: [] };
      saveState();
      window.location.reload();
    });

    document.addEventListener('click', function (e) {
      if (!isOpen || isStudioNode(e.target)) return;
      if (mode === 'pin') {
        e.preventDefault();
        e.stopPropagation();
        var note = window.prompt('Annotation note at this spot:');
        if (note && note.trim()) {
          state.pins.push({
            section: document.body.dataset.section || 'home',
            xPct: +((e.clientX / Math.max(1, window.innerWidth)) * 100).toFixed(2),
            yPct: +((e.clientY / Math.max(1, window.innerHeight)) * 100).toFixed(2),
            note: note.trim()
          });
          saveState();
          renderPins();
          renderPanelBody();
        }
        return;
      }

      if (mode === 'inspect') {
        e.preventDefault();
        e.stopPropagation();
        selectedEl = e.target;
        selectedSelector = getUniqueSelector(selectedEl);
        updateHighlight();
        renderPanelBody();
      }
    }, true);

    document.addEventListener('pointerdown', function (e) {
      if (!isOpen || !dragMoveEnabled || !selectedEl || isStudioNode(e.target)) return;
      e.preventDefault();
      var ed = getOrCreateEdit(selectedSelector, selectedEl);
      dragInfo = { startX: e.clientX, startY: e.clientY, baseDx: Number(ed.dx) || 0, baseDy: Number(ed.dy) || 0, ed: ed };
    });

    window.addEventListener('pointermove', function (e) {
      if (!dragInfo || !selectedEl) return;
      dragInfo.ed.dx = Math.round(dragInfo.baseDx + (e.clientX - dragInfo.startX));
      dragInfo.ed.dy = Math.round(dragInfo.baseDy + (e.clientY - dragInfo.startY));
      applyEditToElement(selectedEl, dragInfo.ed);
      updateHighlight();
    });

    window.addEventListener('pointerup', function () {
      if (!dragInfo) return;
      dragInfo = null;
      saveState();
      renderPanelBody();
    });

    window.addEventListener('hashchange', function () {
      setTimeout(function () {
        applyAllSavedEdits();
        renderPins();
        updateHighlight();
      }, 150);
    });
    window.addEventListener('resize', updateHighlight);
  }

  function isAdminUser() {
    var auth = window.ArchiveAuth;
    var user = auth && auth.getUser ? auth.getUser() : null;
    var profile = auth && auth.getProfile ? auth.getProfile() : null;
    if (user && profile) {
      return Boolean(profile.role === 'admin' && auth.isAdmin && auth.isAdmin());
    }
    if (!user) {
      try {
        return localStorage.getItem('personal_archive_admin_device_v1') === '1';
      } catch (_) {}
    }
    return false;
  }

  function teardownUI() {
    isOpen = false;
    dragMoveEnabled = false;
    selectedEl = null;
    selectedSelector = '';
    if (triggerEl) { triggerEl.remove(); triggerEl = null; }
    if (panelEl) { panelEl.remove(); panelEl = null; }
    if (highlightEl) { highlightEl.remove(); highlightEl = null; }
    pinLayerEls.forEach(function (p) { p.remove(); });
    pinLayerEls = [];
    bodyEl = null;
    statusEl = null;
  }

  function syncAuthAccess() {
    if (isAdminUser()) {
      if (!triggerEl) {
        loadState();
        buildUI();
        setTimeout(applyAllSavedEdits, 200);
      }
    } else {
      teardownUI();
    }
  }

  function init() {
    syncAuthAccess();
    window.addEventListener('archive:auth-changed', syncAuthAccess);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
