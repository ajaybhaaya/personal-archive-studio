(function () {
  'use strict';

  var HISTORY_KEY = 'personal_archive_reading_history_v1';
  var SAVED_KEY = 'personal_archive_saved_contents_v1';

  var triggerWrap = null;
  var dropdownEl = null;
  var modalEl = null;
  var activeTab = 'account';
  var readingHistory = [];
  var savedContents = [];
  var teamMembers = [];
  var teamInvites = [];
  var analyticsSessions = [];
  var analyticsLocations = [];
  var analyticsError = null;
  var analyticsLoading = false;
  var analyticsLoaded = false;
  var isDropdownOpen = false;

  var NAV_ITEMS = [
    { id: 'account', label: 'My account', icon: 'user' },
    { id: 'settings', label: 'Settings', icon: 'settings' },
    { id: 'billing', label: 'Billing', icon: 'card' },
    { id: 'team', label: 'Manage team', icon: 'users' },
    { id: 'invite', label: 'Add team account', icon: 'plus' },
    { id: 'customization', label: 'Customization', icon: 'palette' },
    { id: 'analytics', label: 'Analytics', icon: 'chart', adminOnly: true }
  ];

  function getIcon(name) {
    var map = {
      user: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
      settings: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
      card: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>',
      users: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
      plus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 12h8"/><path d="M12 8v8"/></svg>',
      palette: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
      chart: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 16v-5"/><path d="M12 16V8"/><path d="M17 16v-3"/></svg>',
      logout: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>'
    };
    return map[name] || '';
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getAuth() {
    return window.ArchiveAuth || null;
  }

  function getInitials(name, email) {
    var src = (name || email || 'PA').trim();
    var parts = src.split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return src.slice(0, 2).toUpperCase();
  }

  function renderAvatarHtml(profile, user, sizeClass) {
    var url = profile && profile.avatar_url ? profile.avatar_url : '';
    var name = (profile && profile.display_name) || (user && user.email) || 'Member';
    var initials = getInitials(name, user && user.email);
    return '<span class="dash-avatar ' + (sizeClass || '') + '">' +
      (url ? '<img src="' + escapeHtml(url) + '" alt="' + escapeHtml(name) + '" />' : escapeHtml(initials)) +
      '</span>';
  }

  function buildDOM() {
    if (modalEl) return;

    modalEl = document.createElement('div');
    modalEl.className = 'dash-modal';
    modalEl.id = 'dash-modal';
    modalEl.hidden = true;
    modalEl.setAttribute('data-theme', 'light');
    modalEl.innerHTML = [
      '<div class="dash-shell" role="dialog" aria-modal="true" aria-label="User Dashboard">',
      '  <aside class="dash-sidebar">',
      '    <div>',
      '      <div class="dash-brand">',
      '        <div class="dash-brand-title">Member Studio</div>',
      '      </div>',
      '      <nav class="dash-nav" id="dash-nav"></nav>',
      '    </div>',
      '    <div class="dash-sidebar-foot">',
      '      <button type="button" class="dash-btn is-danger" id="dash-sidebar-logout">Log Out</button>',
      '    </div>',
      '  </aside>',
      '  <div class="dash-main">',
      '    <header class="dash-topbar">',
      '      <h2 class="dash-page-title" id="dash-page-title">My Account</h2>',
      '      <button type="button" class="dash-close-btn" id="dash-close-btn">CLOSE · ESC</button>',
      '    </header>',
      '    <div class="dash-content" id="dash-content"></div>',
      '  </div>',
      '</div>'
    ].join('');
    document.body.appendChild(modalEl);

    modalEl.addEventListener('click', function (e) {
      if (e.target === modalEl) closeDashboard();
    });
    modalEl.querySelector('#dash-close-btn').addEventListener('click', closeDashboard);
    modalEl.querySelector('#dash-sidebar-logout').addEventListener('click', handleLogout);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (modalEl && !modalEl.hidden) closeDashboard();
      }
    });
  }

  function toggleDropdown() {}

  function renderTrigger() {
    var auth = getAuth();
    var user = auth && auth.getUser ? auth.getUser() : null;
    var profile = auth && auth.getProfile ? auth.getProfile() : null;
    if (!user) {
      closeDashboard();
      return;
    }
    var prefTheme = (profile && profile.preferences && profile.preferences.theme) || 'light';
    applyThemePreference(prefTheme, false);
  }

  function renderDropdown() {
    var auth = getAuth();
    var user = auth && auth.getUser ? auth.getUser() : null;
    var profile = auth && auth.getProfile ? auth.getProfile() : null;
    if (!dropdownEl || !user) return;
    var name = (profile && profile.display_name) || (user.email || '').split('@')[0];
    var email = user.email || '';

    dropdownEl.innerHTML = [
      '<div class="dash-dd-header">',
      '  <div class="dash-dd-avatar-wrap">' + renderAvatarHtml(profile, user, 'is-lg') + '<span class="dash-online-dot"></span></div>',
      '  <div class="dash-dd-meta">',
      '    <span class="dash-dd-name">' + escapeHtml(name) + '</span>',
      '    <span class="dash-dd-email">' + escapeHtml(email) + '</span>',
      '  </div>',
      '</div>',
      '<div class="dash-dd-sep"></div>',
      '<button type="button" class="dash-dd-item" data-dash-open="account">' + getIcon('user') + '<span>My account</span></button>',
      '<button type="button" class="dash-dd-item" data-dash-open="settings">' + getIcon('settings') + '<span>Settings</span></button>',
      '<button type="button" class="dash-dd-item" data-dash-open="billing">' + getIcon('card') + '<span>Billing</span></button>',
      '<div class="dash-dd-sep"></div>',
      '<button type="button" class="dash-dd-item" data-dash-open="team">' + getIcon('users') + '<span>Manage team</span></button>',
      '<button type="button" class="dash-dd-item" data-dash-open="customization">' + getIcon('palette') + '<span>Customization</span></button>',
      '<button type="button" class="dash-dd-item" data-dash-open="invite">' + getIcon('plus') + '<span>Add team account</span></button>',
      '<div class="dash-dd-sep"></div>',
      '<button type="button" class="dash-dd-item is-destructive" id="dash-dd-logout">' + getIcon('logout') + '<span>Logout</span></button>'
    ].join('');

    dropdownEl.querySelectorAll('[data-dash-open]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tab = btn.getAttribute('data-dash-open');
        toggleDropdown(false);
        openDashboard(tab);
      });
    });
    dropdownEl.querySelector('#dash-dd-logout').addEventListener('click', handleLogout);
  }

  async function openDashboard(tab) {
    if (window.ArchiveDevice && window.ArchiveDevice.isMobile && window.ArchiveDevice.isMobile() && window.ArchiveMobile && window.ArchiveMobile.openAccount) {
      window.ArchiveMobile.openAccount();
      syncDashboardData().then(function () {
        if (window.ArchiveMobile && window.ArchiveMobile.refreshAccount) {
          window.ArchiveMobile.refreshAccount();
        }
      });
      return;
    }
    if (!modalEl) return;
    activeTab = tab || 'account';
    modalEl.hidden = false;
    await syncDashboardData();
    renderNav();
    renderTabContent();
  }

  function closeDashboard() {
    if (modalEl) modalEl.hidden = true;
    if (window.ArchiveMobile && window.ArchiveMobile.closeAccount) {
      window.ArchiveMobile.closeAccount();
    }
    window.dispatchEvent(new CustomEvent('archive:dashboard-closed'));
  }

  async function handleLogout() {
    toggleDropdown(false);
    closeDashboard();
    var auth = getAuth();
    if (auth && auth.signOut) await auth.signOut();
  }

  async function syncDashboardData() {
    var auth = getAuth();
    var sb = auth && auth.getClient ? auth.getClient() : null;
    var user = auth && auth.getUser ? auth.getUser() : null;
    if (!sb || !user) return;

    try {
      var histRes = await sb.from('reading_history').select('*').eq('user_id', user.id).order('read_at', { ascending: false }).limit(20);
      if (!histRes.error && Array.isArray(histRes.data)) readingHistory = histRes.data;
    } catch (_) {}

    try {
      var savedRes = await sb.from('saved_contents').select('*').eq('user_id', user.id).order('saved_at', { ascending: false });
      if (!savedRes.error && Array.isArray(savedRes.data)) savedContents = savedRes.data;
    } catch (_) {}

    try {
      var teamRes = await sb.from('profiles').select('id, email, display_name, role, membership_status, last_login_at').order('created_at', { ascending: true });
      if (!teamRes.error && Array.isArray(teamRes.data)) teamMembers = teamRes.data;
    } catch (_) {}

    try {
      var invRes = await sb.from('team_invitations').select('*').order('created_at', { ascending: false });
      if (!invRes.error && Array.isArray(invRes.data)) teamInvites = invRes.data;
    } catch (_) {}
  }

  function getVisibleNavItems() {
    var auth = getAuth();
    var isAdmin = Boolean(auth && auth.isAdmin && auth.isAdmin());
    return NAV_ITEMS.filter(function (item) {
      return !item.adminOnly || isAdmin;
    });
  }

  function renderNav() {
    var navEl = modalEl.querySelector('#dash-nav');
    var items = getVisibleNavItems();
    navEl.innerHTML = items.map(function (item) {
      var cls = 'dash-nav-btn' + (item.id === activeTab ? ' active' : '');
      return '<button type="button" class="' + cls + '" data-tab="' + item.id + '">' + getIcon(item.icon) + '<span>' + escapeHtml(item.label) + '</span></button>';
    }).join('');
    navEl.querySelectorAll('[data-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeTab = btn.getAttribute('data-tab');
        renderNav();
        renderTabContent();
        if (activeTab === 'analytics' && !analyticsLoaded && !analyticsLoading) {
          fetchAnalyticsData(false);
        }
      });
    });
  }

  var ANALYTICS_SQL_SNIPPET = [
    '-- Run in Supabase SQL Editor to grant admins SELECT access:',
    'DROP POLICY IF EXISTS "admins_select_analytics_sessions" ON public.analytics_sessions;',
    'CREATE POLICY "admins_select_analytics_sessions"',
    '  ON public.analytics_sessions FOR SELECT',
    '  TO authenticated',
    '  USING (EXISTS (',
    '    SELECT 1 FROM public.profiles',
    '    WHERE id = auth.uid() AND role = \'admin\'',
    '  ));',
    '',
    'DROP POLICY IF EXISTS "admins_select_analytics_locations" ON public.analytics_locations;',
    'CREATE POLICY "admins_select_analytics_locations"',
    '  ON public.analytics_locations FOR SELECT',
    '  TO authenticated',
    '  USING (EXISTS (',
    '    SELECT 1 FROM public.profiles',
    '    WHERE id = auth.uid() AND role = \'admin\'',
    '  ));'
  ].join('\n');

  async function fetchAnalyticsData(force) {
    var auth = getAuth();
    var sb = auth && auth.getClient ? auth.getClient() : null;
    var isAdmin = Boolean(auth && auth.isAdmin && auth.isAdmin());
    if (!sb || !isAdmin) return;
    if (analyticsLoading && !force) return;

    analyticsLoading = true;
    analyticsError = null;
    if (modalEl && !modalEl.hidden && activeTab === 'analytics') renderTabContent();

    try {
      var sessPromise = sb
        .from('analytics_sessions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);
      var locPromise = sb
        .from('analytics_locations')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);
      var results = await Promise.all([sessPromise, locPromise]);
      var sessRes = results[0];
      var locRes = results[1];

      if (sessRes.error) {
        analyticsError = sessRes.error.message || 'Unable to read analytics_sessions.';
        analyticsSessions = [];
      } else {
        analyticsSessions = Array.isArray(sessRes.data) ? sessRes.data : [];
      }

      if (locRes.error) {
        if (!analyticsError) analyticsError = locRes.error.message || 'Unable to read analytics_locations.';
        analyticsLocations = [];
      } else {
        analyticsLocations = Array.isArray(locRes.data) ? locRes.data : [];
      }
    } catch (err) {
      analyticsError = (err && err.message) || 'Failed to load analytics data.';
    } finally {
      analyticsLoading = false;
      analyticsLoaded = true;
      if (modalEl && !modalEl.hidden && activeTab === 'analytics') renderTabContent();
    }
  }

  function renderBarChartHtml(entries, colorClass, emptyText) {
    if (!entries.length) {
      return '<div class="dash-empty">' + escapeHtml(emptyText || 'No data yet.') + '</div>';
    }
    var maxVal = entries.reduce(function (m, e) { return e.count > m ? e.count : m; }, 0) || 1;
    return '<div class="dash-chart-list">' + entries.map(function (entry) {
      var pct = Math.max(entry.count > 0 ? 4 : 0, Math.round((entry.count / maxVal) * 100));
      return [
        '<div class="dash-bar-row">',
        '  <div class="dash-bar-meta">',
        '    <span class="dash-bar-label">' + escapeHtml(entry.label) + '</span>',
        '    <span class="dash-bar-count">' + entry.count + '</span>',
        '  </div>',
        '  <div class="dash-bar-track"><div class="dash-bar-fill ' + (colorClass || '') + '" style="width:' + pct + '%;"></div></div>',
        '</div>'
      ].join('');
    }).join('') + '</div>';
  }

  function countMapToSortedEntries(map, limit) {
    return Object.keys(map).map(function (k) {
      return { label: k, count: map[k] };
    }).sort(function (a, b) {
      return b.count - a.count || a.label.localeCompare(b.label);
    }).slice(0, limit || 6);
  }

  function renderAnalyticsTab(contentEl) {
    if (analyticsLoading) {
      contentEl.innerHTML = '<div class="dash-card"><div class="dash-empty">Loading analytics telemetry from Supabase&hellip;</div></div>';
      return;
    }

    var totalSessions = analyticsSessions.length;
    var returningUsers = 0;
    var uniqueDevicesSet = Object.create(null);
    var consentGranted = 0;
    var platformCounts = { desktop_web: 0, mobile_web: 0, mobile_app: 0 };
    var geoCounts = Object.create(null);
    var routeCounts = Object.create(null);

    analyticsSessions.forEach(function (s) {
      if (s.device_session_id) uniqueDevicesSet[s.device_session_id] = true;
      var acq = s.acquisition_and_engagement || {};
      if (acq.is_returning_user) returningUsers += 1;
      var priv = s.privacy_flag || {};
      if (priv.consent_status === 'granted') consentGranted += 1;

      var plat = s.platform || 'unknown';
      platformCounts[plat] = (platformCounts[plat] || 0) + 1;

      var net = s.network || {};
      var geoLabel = [net.city, net.country].filter(Boolean).join(', ');
      if (geoLabel) geoCounts[geoLabel] = (geoCounts[geoLabel] || 0) + 1;

      var route = acq.entry_route || '#home';
      routeCounts[route] = (routeCounts[route] || 0) + 1;
    });

    if (Object.keys(geoCounts).length === 0 && analyticsLocations.length > 0) {
      analyticsLocations.forEach(function (loc) {
        if (loc.area_label) {
          geoCounts[loc.area_label] = (geoCounts[loc.area_label] || 0) + 1;
        }
      });
    }

    var uniqueDevices = Object.keys(uniqueDevicesSet).length;
    var returningPct = totalSessions ? Math.round((returningUsers / totalSessions) * 100) : 0;
    var consentPct = totalSessions ? Math.round((consentGranted / totalSessions) * 100) : 0;

    var platformEntries = [
      { label: 'desktop_web', count: platformCounts.desktop_web || 0 },
      { label: 'mobile_web', count: platformCounts.mobile_web || 0 },
      { label: 'mobile_app', count: platformCounts.mobile_app || 0 }
    ];
    Object.keys(platformCounts).forEach(function (k) {
      if (k !== 'desktop_web' && k !== 'mobile_web' && k !== 'mobile_app') {
        platformEntries.push({ label: k, count: platformCounts[k] });
      }
    });

    var geoEntries = countMapToSortedEntries(geoCounts, 6);
    var routeEntries = countMapToSortedEntries(routeCounts, 6);

    var showSqlNotice = Boolean(analyticsError) || (totalSessions === 0 && analyticsLocations.length === 0);
    var sqlNoticeHtml = showSqlNotice ? [
      '<div class="dash-card dash-rls-notice">',
      '  <h3 class="dash-card-title">' + (analyticsError ? 'RLS Access Required' : 'No Analytics Rows Returned') + '</h3>',
      '  <p class="dash-card-sub">' + (analyticsError
        ? 'Supabase returned: <strong>' + escapeHtml(analyticsError) + '</strong>. Ensure your admin profile has SELECT policies on the analytics tables.'
        : 'Either no sessions have been recorded yet, or Row-Level Security (RLS) is blocking SELECT queries for non-service-role clients. Add these admin-only policies in Supabase SQL Editor:') + '</p>',
      '  <div class="dash-sql-wrap">',
      '    <pre class="dash-sql-box" id="dash-analytics-sql">' + escapeHtml(ANALYTICS_SQL_SNIPPET) + '</pre>',
      '    <button type="button" class="dash-btn is-outline" id="dash-copy-sql">Copy SQL</button>',
      '  </div>',
      '  <div class="dash-status" id="dash-copy-sql-status"></div>',
      '</div>'
    ].join('') : '';

    var recentLocHtml = analyticsLocations.length
      ? '<div class="dash-card"><h3 class="dash-card-title">Recent Location Pings</h3><p class="dash-card-sub">Consent-gated location updates (last ' + analyticsLocations.length + ' rows).</p><div class="dash-list">' +
        analyticsLocations.slice(0, 8).map(function (loc) {
          var label = loc.area_label || (typeof loc.latitude === 'number' && typeof loc.longitude === 'number'
            ? loc.latitude.toFixed(3) + ', ' + loc.longitude.toFixed(3)
            : 'Coordinates recorded');
          var when = loc.created_at ? new Date(loc.created_at).toLocaleString() : '';
          var src = loc.source || 'gps';
          var acc = typeof loc.accuracy_meters === 'number' ? ' · ±' + Math.round(loc.accuracy_meters) + 'm' : '';
          return '<div class="dash-list-row"><div><div class="dash-list-title">' + escapeHtml(label) + '</div><div class="dash-list-sub">' + escapeHtml(when) + escapeHtml(acc) + '</div></div><span class="dash-trigger-role">' + escapeHtml(src) + '</span></div>';
        }).join('') +
        '</div></div>'
      : '';

    contentEl.innerHTML = [
      '<div class="dash-analytics-head">',
      '  <div class="dash-list-sub">Admin telemetry &middot; up to 200 recent sessions &amp; 100 locations</div>',
      '  <button type="button" class="dash-btn is-outline" id="dash-analytics-refresh">Refresh</button>',
      '</div>',
      sqlNoticeHtml,
      '<div class="dash-kpi-grid">',
      '  <div class="dash-kpi-card"><div class="dash-kpi-label">Total Sessions</div><div class="dash-kpi-val">' + totalSessions + '</div><div class="dash-kpi-sub">Latest window</div></div>',
      '  <div class="dash-kpi-card"><div class="dash-kpi-label">Returning Users</div><div class="dash-kpi-val">' + returningUsers + '</div><div class="dash-kpi-sub">' + returningPct + '% of sessions</div></div>',
      '  <div class="dash-kpi-card"><div class="dash-kpi-label">Unique Devices</div><div class="dash-kpi-val">' + uniqueDevices + '</div><div class="dash-kpi-sub">Distinct device IDs</div></div>',
      '  <div class="dash-kpi-card"><div class="dash-kpi-label">Location Consent</div><div class="dash-kpi-val">' + consentGranted + '</div><div class="dash-kpi-sub">' + consentPct + '% &middot; ' + analyticsLocations.length + ' pings</div></div>',
      '</div>',
      '<div class="dash-grid-2">',
      '  <div class="dash-card"><h3 class="dash-card-title">Platforms</h3><p class="dash-card-sub">Distribution across web &amp; native APK.</p>' + renderBarChartHtml(platformEntries, 'is-ink', 'No platform data yet.') + '</div>',
      '  <div class="dash-card"><h3 class="dash-card-title">Entry Routes</h3><p class="dash-card-sub">Most common landing hashes.</p>' + renderBarChartHtml(routeEntries, 'is-cobalt', 'No route data yet.') + '</div>',
      '</div>',
      '<div class="dash-card"><h3 class="dash-card-title">Top Countries / Cities</h3><p class="dash-card-sub">Coarse network geolocation &amp; consented area labels.</p>' + renderBarChartHtml(geoEntries, 'is-accent', 'No location data recorded yet.') + '</div>',
      recentLocHtml
    ].join('');

    var refreshBtn = contentEl.querySelector('#dash-analytics-refresh');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', function () { fetchAnalyticsData(true); });
    }
    var copyBtn = contentEl.querySelector('#dash-copy-sql');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var status = contentEl.querySelector('#dash-copy-sql-status');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(ANALYTICS_SQL_SNIPPET).then(function () {
            if (status) status.textContent = 'SQL policy snippet copied to clipboard.';
          }).catch(function () {
            if (status) status.textContent = 'Select and copy the SQL snippet above.';
          });
        } else if (status) {
          status.textContent = 'Select and copy the SQL snippet above.';
        }
      });
    }
  }

  function renderTabContent() {
    var auth = getAuth();
    var user = auth && auth.getUser ? auth.getUser() : null;
    var profile = auth && auth.getProfile ? auth.getProfile() : null;
    var isAdmin = Boolean(auth && auth.isAdmin && auth.isAdmin());
    var titleEl = modalEl.querySelector('#dash-page-title');
    var contentEl = modalEl.querySelector('#dash-content');
    if (activeTab === 'analytics' && !isAdmin) {
      activeTab = 'account';
      renderNav();
    }

    var navItem = NAV_ITEMS.find(function (i) { return i.id === activeTab; });
    titleEl.textContent = navItem ? navItem.label : 'Dashboard';

    if (!user) return;

    if (activeTab === 'analytics') {
      renderAnalyticsTab(contentEl);
      return;
    }

    if (activeTab === 'account') {
      var name = (profile && profile.display_name) || '';
      var membership = (profile && profile.membership_status) || (isAdmin ? 'Archive Owner (Admin)' : 'Reader Member');
      var histHtml = readingHistory.length
        ? readingHistory.map(function (h) {
            return '<div class="dash-list-row"><div><div class="dash-list-title">' + escapeHtml(h.story_title) + '</div><div class="dash-list-sub">' + escapeHtml(h.story_genre || 'Book') + ' · Read ' + new Date(h.read_at).toLocaleDateString() + '</div></div><button type="button" class="dash-btn is-outline" data-goto-books="1">Open</button></div>';
          }).join('')
        : '<div class="dash-empty">No books opened yet. Visit Books to start reading.</div>';

      var savedHtml = savedContents.length
        ? savedContents.map(function (s) {
            return '<div class="dash-list-row"><div><div class="dash-list-title">' + escapeHtml(s.title) + '</div><div class="dash-list-sub">' + escapeHtml(s.item_type.toUpperCase()) + ' · ' + escapeHtml(s.subtitle || '') + '</div></div><button type="button" class="dash-btn is-outline" data-remove-saved="' + escapeHtml(s.item_type + ':' + s.item_id) + '">Remove</button></div>';
          }).join('')
        : '<div class="dash-empty">No saved contents yet. Click "SAVE BOOK" inside any book to bookmark it.</div>';

      contentEl.innerHTML = [
        '<div class="dash-card">',
        '  <h3 class="dash-card-title">Profile Overview</h3>',
        '  <p class="dash-card-sub">Manage your avatar, display name, and membership details.</p>',
        '  <div class="dash-profile-row">',
        '    <div id="dash-account-avatar">' + renderAvatarHtml(profile, user, 'is-xl') + '</div>',
        '    <div>',
        '      <label class="dash-btn is-outline" style="display:inline-flex;align-items:center;cursor:pointer;">',
        '        <span>Upload Profile Photo</span>',
        '        <input type="file" id="dash-avatar-input" accept="image/*" hidden />',
        '      </label>',
        '      <div class="dash-status" id="dash-avatar-status">Stored in Supabase Storage (avatars bucket).</div>',
        '    </div>',
        '  </div>',
        '  <div class="dash-meta-grid">',
        '    <div class="dash-meta-item"><div class="dash-meta-label">Full Name</div><div class="dash-meta-val">' + escapeHtml(name || 'Not set') + '</div></div>',
        '    <div class="dash-meta-item"><div class="dash-meta-label">Login Email</div><div class="dash-meta-val">' + escapeHtml(user.email) + '</div></div>',
        '    <div class="dash-meta-item"><div class="dash-meta-label">Account ID</div><div class="dash-meta-val">' + escapeHtml(user.id) + '</div></div>',
        '    <div class="dash-meta-item"><div class="dash-meta-label">Membership Status</div><div class="dash-meta-val">' + escapeHtml(membership) + ' (' + escapeHtml((profile && profile.role) || 'reader') + ')</div></div>',
        '  </div>',
        '  <form id="dash-name-form" style="margin-top:16px;display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;">',
        '    <div class="dash-field" style="margin:0;flex:1;min-width:200px;"><label>Update Full Name</label><input type="text" name="displayName" value="' + escapeHtml(name) + '" placeholder="Your full name" /></div>',
        '    <button type="submit" class="dash-btn">Save Name</button>',
        '  </form>',
        '  <div class="dash-status" id="dash-name-status"></div>',
        '</div>',
        '<div class="dash-grid-2">',
        '  <div class="dash-card"><h3 class="dash-card-title">Reading History</h3><p class="dash-card-sub">Recently opened volumes.</p><div class="dash-list">' + histHtml + '</div></div>',
        '  <div class="dash-card"><h3 class="dash-card-title">Saved Contents</h3><p class="dash-card-sub">Your bookmarked stories &amp; audio.</p><div class="dash-list">' + savedHtml + '</div></div>',
        '</div>',
        '<div class="dash-card" style="display:flex;align-items:center;justify-content:space-between;gap:12px;">',
        '  <div><div class="dash-list-title">Session</div><div class="dash-list-sub">Sign out of your account on this device.</div></div>',
        '  <button type="button" class="dash-btn is-danger" id="dash-account-logout">Log Out</button>',
        '</div>'
      ].join('');

      contentEl.querySelector('#dash-account-logout').addEventListener('click', handleLogout);

      contentEl.querySelector('#dash-avatar-input').addEventListener('change', handleAvatarUpload);
      contentEl.querySelector('#dash-name-form').addEventListener('submit', handleSaveName);
      contentEl.querySelectorAll('[data-goto-books]').forEach(function (b) {
        b.addEventListener('click', function () {
          closeDashboard();
          window.location.hash = '#books';
        });
      });
      contentEl.querySelectorAll('[data-remove-saved]').forEach(function (b) {
        b.addEventListener('click', async function () {
          var parts = b.getAttribute('data-remove-saved').split(':');
          await toggleSaved({ item_type: parts[0], item_id: parts[1] });
          renderTabContent();
        });
      });
      return;
    }

    if (activeTab === 'settings') {
      var prefs = (profile && profile.preferences) || { email_alerts: true, in_app_alerts: true, theme: 'light' };
      contentEl.innerHTML = [
        '<div class="dash-card">',
        '  <h3 class="dash-card-title">Account Security</h3>',
        '  <p class="dash-card-sub">Update your password or sign out of your active session.</p>',
        '  <form id="dash-pw-form">',
        '    <div class="dash-field"><label>New Password</label><input type="password" name="password" minlength="6" required placeholder="At least 6 characters" /></div>',
        '    <div class="dash-field"><label>Confirm Password</label><input type="password" name="confirm" minlength="6" required placeholder="Repeat new password" /></div>',
        '    <button type="submit" class="dash-btn">Update Password</button>',
        '  </form>',
        '  <div class="dash-status" id="dash-pw-status"></div>',
        '</div>',
        '<div class="dash-card">',
        '  <h3 class="dash-card-title">Notification Preferences</h3>',
        '  <p class="dash-card-sub">Synced with your Supabase profile.</p>',
        '  <div class="dash-toggle-row"><span>Email alerts for new archive stories</span><input type="checkbox" id="pref-email" ' + (prefs.email_alerts ? 'checked' : '') + ' /></div>',
        '  <div class="dash-toggle-row"><span>In-app activity notifications</span><input type="checkbox" id="pref-inapp" ' + (prefs.in_app_alerts ? 'checked' : '') + ' /></div>',
        '  <div style="margin-top:12px;"><button type="button" class="dash-btn" id="dash-save-prefs">Save Preferences</button></div>',
        '  <div class="dash-status" id="dash-prefs-status"></div>',
        '</div>'
      ].join('');
      contentEl.querySelector('#dash-pw-form').addEventListener('submit', handleChangePassword);
      contentEl.querySelector('#dash-save-prefs').addEventListener('click', handleSavePrefs);
      return;
    }

    if (activeTab === 'billing') {
      contentEl.innerHTML = [
        '<div class="dash-card">',
        '  <h3 class="dash-card-title">Billing</h3>',
        '  <p class="dash-card-sub">No billing on this account</p>',
        '</div>'
      ].join('');
      return;
    }

    if (activeTab === 'team') {
      var list = teamMembers.length ? teamMembers : [profile || { id: user.id, email: user.email, display_name: user.email, role: 'reader' }];
      var membersHtml = list.map(function (m) {
        return '<div class="dash-list-row"><div><div class="dash-list-title">' + escapeHtml(m.display_name || m.email) + '</div><div class="dash-list-sub">' + escapeHtml(m.email) + ' · Role: ' + escapeHtml(m.role) + '</div></div><span class="dash-trigger-role">' + escapeHtml(m.role) + '</span></div>';
      }).join('');
      var invitesHtml = teamInvites.length
        ? teamInvites.map(function (inv) {
            return '<div class="dash-list-row"><div><div class="dash-list-title">' + escapeHtml(inv.email) + '</div><div class="dash-list-sub">Role: ' + escapeHtml(inv.role) + ' · ' + escapeHtml(inv.status) + '</div></div>' + (isAdmin ? '<button type="button" class="dash-btn is-outline" data-revoke-inv="' + inv.id + '">Revoke</button>' : '') + '</div>';
          }).join('')
        : '<div class="dash-empty">No pending invitations.</div>';
      contentEl.innerHTML = [
        '<div class="dash-card"><h3 class="dash-card-title">Workspace Members</h3><p class="dash-card-sub">' + (isAdmin ? 'Manage member roles and access.' : 'Read-only directory of your workspace.') + '</p><div class="dash-list">' + membersHtml + '</div></div>',
        '<div class="dash-card"><h3 class="dash-card-title">Pending Invitations</h3><div class="dash-list">' + invitesHtml + '</div></div>'
      ].join('');
      contentEl.querySelectorAll('[data-revoke-inv]').forEach(function (btn) {
        btn.addEventListener('click', async function () {
          var sb = auth.getClient();
          if (sb) await sb.from('team_invitations').delete().eq('id', btn.getAttribute('data-revoke-inv'));
          await syncDashboardData();
          renderTabContent();
        });
      });
      return;
    }

    if (activeTab === 'invite') {
      contentEl.innerHTML = [
        '<div class="dash-card">',
        '  <h3 class="dash-card-title">Add Team Account</h3>',
        '  <p class="dash-card-sub">' + (isAdmin ? 'Invite a member by email and assign their initial role.' : 'Only archive administrators can invite new team accounts.') + '</p>',
        isAdmin ? [
          '<form id="dash-invite-form">',
          '  <div class="dash-field"><label>Member Email</label><input type="email" name="email" required placeholder="colleague@example.com" /></div>',
          '  <div class="dash-field"><label>Role</label><select name="role"><option value="reader">Reader (Read Only)</option><option value="admin">Admin (Full Edit)</option></select></div>',
          '  <button type="submit" class="dash-btn">Send Invitation</button>',
          '</form>',
          '<div class="dash-status" id="dash-invite-status"></div>'
        ].join('') : '<div class="dash-empty">Your account has Reader access.</div>',
        '</div>'
      ].join('');
      var invForm = contentEl.querySelector('#dash-invite-form');
      if (invForm) invForm.addEventListener('submit', handleInviteSubmit);
      return;
    }

    if (activeTab === 'customization') {
      var curTheme = (profile && profile.preferences && profile.preferences.theme) || 'light';
      contentEl.innerHTML = [
        '<div class="dash-card">',
        '  <h3 class="dash-card-title">Theme &amp; Appearance</h3>',
        '  <p class="dash-card-sub">Switch between Light Mode and Dark Mode while preserving Personal Archive Studio tokens.</p>',
        '  <div style="display:flex;gap:10px;">',
        '    <button type="button" class="dash-btn ' + (curTheme === 'light' ? '' : 'is-outline') + '" data-set-theme="light">Light Mode</button>',
        '    <button type="button" class="dash-btn ' + (curTheme === 'dark' ? '' : 'is-outline') + '" data-set-theme="dark">Dark Mode</button>',
        '  </div>',
        '  <div class="dash-status" id="dash-theme-status"></div>',
        '</div>'
      ].join('');
      contentEl.querySelectorAll('[data-set-theme]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          applyThemePreference(btn.getAttribute('data-set-theme'), true);
          renderTabContent();
        });
      });
    }
  }

  function compressImageToDataUrl(file, maxSize) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error('Could not read image file.')); };
      reader.onload = function () {
        var img = new Image();
        img.onerror = function () { reject(new Error('Invalid image file.')); };
        img.onload = function () {
          var size = maxSize || 200;
          var scale = Math.min(size / img.width, size / img.height, 1);
          var w = Math.max(1, Math.round(img.width * scale));
          var h = Math.max(1, Math.round(img.height * scale));
          var canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          var ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function handleAvatarUpload(e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    var statusEl = modalEl.querySelector('#dash-avatar-status');
    var auth = getAuth();
    var sb = auth && auth.getClient ? auth.getClient() : null;
    var user = auth && auth.getUser ? auth.getUser() : null;
    if (!sb || !user) return;

    statusEl.textContent = 'Uploading profile photo...';
    var finalUrl = '';
    var usedFallback = false;

    try {
      var ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
      var path = user.id + '/avatar-' + Date.now() + '.' + ext;
      var up = await sb.storage.from('avatars').upload(path, file, { contentType: file.type || 'image/jpeg', upsert: false });
      if (up.error) throw up.error;
      var pub = sb.storage.from('avatars').getPublicUrl(path);
      finalUrl = pub && pub.data ? pub.data.publicUrl : '';
    } catch (storageErr) {
      // Fallback: compress to compact JPEG data URL if Storage bucket/policy isn't ready yet
      try {
        finalUrl = await compressImageToDataUrl(file, 180);
        usedFallback = true;
      } catch (imgErr) {
        statusEl.textContent = (imgErr && imgErr.message) || (storageErr && storageErr.message) || 'Upload failed.';
        return;
      }
    }

    try {
      var upd = await sb.from('profiles').update({ avatar_url: finalUrl }).eq('id', user.id);
      if (upd.error) throw upd.error;
    } catch (_) {
      try { localStorage.setItem('personal_archive_avatar_' + user.id, finalUrl); } catch (_) {}
    }

    var profile = auth.getProfile();
    if (profile) profile.avatar_url = finalUrl;
    renderTrigger();
    renderTabContent();
    var newStatus = modalEl.querySelector('#dash-avatar-status');
    if (newStatus) {
      newStatus.textContent = usedFallback ? 'Profile photo updated (compressed).' : 'Profile photo uploaded to Supabase Storage.';
    }
  }

  async function handleSaveName(e) {
    e.preventDefault();
    var auth = getAuth();
    var sb = auth.getClient();
    var user = auth.getUser();
    var statusEl = modalEl.querySelector('#dash-name-status');
    var name = String(e.target.displayName.value || '').trim();
    if (!sb || !user || !name) return;
    var res = await sb.from('profiles').update({ display_name: name }).eq('id', user.id);
    if (res.error) {
      statusEl.textContent = res.error.message;
      return;
    }
    var profile = auth.getProfile();
    if (profile) profile.display_name = name;
    renderTrigger();
    statusEl.textContent = 'Display name saved.';
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    var statusEl = modalEl.querySelector('#dash-pw-status');
    var pw = String(e.target.password.value || '');
    var confirm = String(e.target.confirm.value || '');
    if (pw !== confirm) {
      statusEl.textContent = 'Passwords do not match.';
      return;
    }
    var sb = getAuth().getClient();
    var res = await sb.auth.updateUser({ password: pw });
    statusEl.textContent = res.error ? res.error.message : 'Password updated successfully.';
    if (!res.error) e.target.reset();
  }

  async function handleSavePrefs() {
    var auth = getAuth();
    var sb = auth.getClient();
    var user = auth.getUser();
    var profile = auth.getProfile() || {};
    var prefs = Object.assign({}, profile.preferences || {}, {
      email_alerts: modalEl.querySelector('#pref-email').checked,
      in_app_alerts: modalEl.querySelector('#pref-inapp').checked
    });
    var res = await sb.from('profiles').update({ preferences: prefs }).eq('id', user.id);
    if (!res.error) profile.preferences = prefs;
    modalEl.querySelector('#dash-prefs-status').textContent = res.error ? res.error.message : 'Preferences saved.';
  }

  async function handleInviteSubmit(e) {
    e.preventDefault();
    var auth = getAuth();
    var sb = auth.getClient();
    var user = auth.getUser();
    var statusEl = modalEl.querySelector('#dash-invite-status');
    var email = String(e.target.email.value || '').trim();
    var role = e.target.role.value || 'reader';
    var res = await sb.from('team_invitations').insert({
      email: email,
      role: role,
      permissions: role === 'admin' ? 'full_archive' : 'read_only',
      invited_by: user.id
    });
    statusEl.textContent = res.error ? res.error.message : 'Invitation recorded for ' + email + '.';
    if (!res.error) {
      e.target.reset();
      await syncDashboardData();
    }
  }

  async function applyThemePreference(theme, persist) {
    var t = theme === 'dark' ? 'dark' : 'light';
    if (modalEl) modalEl.setAttribute('data-theme', t);
    var homeSection = document.getElementById('section-home');
    if (homeSection && homeSection.getAttribute('data-theme') !== t) {
      var homeBtn = document.getElementById('home-theme-toggle');
      if (homeBtn) homeBtn.click();
    }
    if (persist) {
      var auth = getAuth();
      var sb = auth && auth.getClient ? auth.getClient() : null;
      var user = auth && auth.getUser ? auth.getUser() : null;
      var profile = auth && auth.getProfile ? auth.getProfile() : null;
      if (sb && user) {
        var prefs = Object.assign({}, (profile && profile.preferences) || {}, { theme: t });
        await sb.from('profiles').update({ preferences: prefs }).eq('id', user.id);
        if (profile) profile.preferences = prefs;
      }
    }
  }

  async function recordReadingHistory(post) {
    if (!post || !post.id) return;
    var entry = { story_id: post.id, story_title: post.title || post.id, story_genre: post.genre || '', read_at: new Date().toISOString() };
    readingHistory = [entry].concat(readingHistory.filter(function (h) { return h.story_id !== post.id; })).slice(0, 20);
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(readingHistory)); } catch (_) {}

    var auth = getAuth();
    var sb = auth && auth.getClient ? auth.getClient() : null;
    var user = auth && auth.getUser ? auth.getUser() : null;
    if (sb && user) {
      try {
        await sb.from('reading_history').upsert({
          user_id: user.id,
          story_id: post.id,
          story_title: entry.story_title,
          story_genre: entry.story_genre,
          read_at: entry.read_at
        }, { onConflict: 'user_id,story_id' });
      } catch (_) {}
    }
  }

  function isSaved(itemType, itemId) {
    return savedContents.some(function (s) { return s.item_type === itemType && s.item_id === itemId; });
  }

  async function toggleSaved(item) {
    var auth = getAuth();
    var sb = auth && auth.getClient ? auth.getClient() : null;
    var user = auth && auth.getUser ? auth.getUser() : null;
    var exists = isSaved(item.item_type, item.item_id);

    if (exists) {
      savedContents = savedContents.filter(function (s) { return !(s.item_type === item.item_type && s.item_id === item.item_id); });
      if (sb && user) {
        try { await sb.from('saved_contents').delete().eq('user_id', user.id).eq('item_type', item.item_type).eq('item_id', item.item_id); } catch (_) {}
      }
      return false;
    } else {
      var next = { item_type: item.item_type, item_id: item.item_id, title: item.title || item.item_id, subtitle: item.subtitle || '', saved_at: new Date().toISOString() };
      savedContents.unshift(next);
      if (sb && user) {
        try { await sb.from('saved_contents').insert(Object.assign({ user_id: user.id }, next)); } catch (_) {}
      }
      return true;
    }
  }

  function init() {
    buildDOM();
    renderTrigger();
    window.addEventListener('archive:auth-changed', function () {
      renderTrigger();
      syncDashboardData();
    });
  }

  window.ArchiveDashboard = {
    open: openDashboard,
    close: closeDashboard,
    recordReadingHistory: recordReadingHistory,
    toggleSaved: toggleSaved,
    isSaved: isSaved,
    getHistory: function () { return readingHistory.slice(); },
    getSaved: function () { return savedContents.slice(); },
    sync: syncDashboardData
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
