(function () {
  'use strict';

  var supabaseClient = null;
  var currentUser = null;
  var currentProfile = null;
  var isRecoveryMode = false;
  var readyCallbacks = [];
  var isReadyResolved = false;
  var lastLoggedSection = null;
  var loginRecordedForUserId = null;

  var gateEl = null;
  var dockEl = null;

  var ICON_USER = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
  var ICON_MAIL = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>';
  var ICON_LOCK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';

  function getConfig() {
    var cfg = window.SUPABASE_CONFIG || {};
    var url = String(cfg.url || '').trim();
    var key = String(cfg.publishableKey || cfg.anonKey || '').trim();
    return { url: url, key: key, configured: Boolean(url && key && window.supabase && window.supabase.createClient) };
  }

  function setBodyAuthState(state) {
    document.body.dataset.auth = state;
  }

  function notifyAuthChange() {
    var adminFlag = isAdmin();
    try {
      if (currentUser && currentProfile) {
        if (adminFlag) localStorage.setItem('personal_archive_admin_device_v1', '1');
        else localStorage.removeItem('personal_archive_admin_device_v1');
      }
    } catch (_) {}
    var isAdminDevice = adminFlag;
    if (!currentUser) {
      try { isAdminDevice = localStorage.getItem('personal_archive_admin_device_v1') === '1'; } catch (_) {}
    }
    document.body.dataset.role = isAdminDevice ? 'admin' : 'reader';
    window.dispatchEvent(new CustomEvent('archive:auth-changed', {
      detail: {
        user: currentUser,
        profile: currentProfile,
        isAdmin: isAdmin()
      }
    }));
  }

  function resolveReady() {
    if (!isReadyResolved && currentUser && !isRecoveryMode) {
      isReadyResolved = true;
      var cbs = readyCallbacks.slice();
      readyCallbacks = [];
      cbs.forEach(function (fn) {
        try { fn({ user: currentUser, profile: currentProfile }); } catch (e) { console.error(e); }
      });
    }
  }

  function isAdmin() {
    return Boolean(currentProfile && currentProfile.role === 'admin');
  }

  function setFormMessage(el, text, kind) {
    if (!el) return;
    el.textContent = text || '';
    el.className = 'auth-message' + (kind ? ' is-' + kind : '');
  }

  function showSignInSubView(viewName) {
    if (!gateEl) return;
    var signInForm = gateEl.querySelector('#auth-signin-form');
    var forgotForm = gateEl.querySelector('#auth-forgot-form');
    var resetForm = gateEl.querySelector('#auth-reset-form');
    signInForm.hidden = viewName !== 'signin';
    forgotForm.hidden = viewName !== 'forgot';
    resetForm.hidden = viewName !== 'reset';
  }

  function buildGateDOM() {
    if (gateEl) return;
    gateEl = document.createElement('div');
    gateEl.className = 'auth-gate';
    gateEl.id = 'auth-gate';
    gateEl.innerHTML = [
      '<div class="auth-switch-container" id="auth-switch-box">',
      '  <div class="auth-forms-container">',
      '    <div class="auth-signin-signup">',
      '      <form class="auth-switch-form is-sign-in" id="auth-signin-form">',
      '        <p class="auth-eyebrow">PERSONAL ARCHIVE STUDIO</p>',
      '        <h2 class="auth-form-title">Sign in</h2>',
      '        <p class="auth-form-desc">Enter the quiet reading room and audio wall.</p>',
      '        <div id="auth-config-warning" class="auth-setup-note" hidden>',
      '          Supabase is not connected yet. Add your <code>url</code> and <code>publishableKey</code> in <code>public/supabase-config.js</code>.',
      '        </div>',
      '        <div class="auth-input-field">',
      '          <span class="auth-input-icon" aria-hidden="true">' + ICON_MAIL + '</span>',
      '          <input type="email" name="email" required autocomplete="email" placeholder="Email" aria-label="Email" />',
      '        </div>',
      '        <div class="auth-input-field">',
      '          <span class="auth-input-icon" aria-hidden="true">' + ICON_LOCK + '</span>',
      '          <input type="password" name="password" required minlength="6" autocomplete="current-password" placeholder="Password" aria-label="Password" />',
      '        </div>',
      '        <div class="auth-form-aux">',
      '          <button type="button" class="auth-link-btn" id="auth-forgot-link">Forgot Password?</button>',
      '        </div>',
      '        <button type="submit" class="auth-btn" id="auth-signin-btn">Sign In</button>',
      '        <p class="auth-message" id="auth-signin-msg" aria-live="polite"></p>',
      '      </form>',
      '      <form class="auth-switch-form is-sign-in" id="auth-forgot-form" hidden>',
      '        <p class="auth-eyebrow">ACCOUNT RECOVERY</p>',
      '        <h2 class="auth-form-title">Reset password</h2>',
      '        <p class="auth-form-desc">Enter your email address and we will send you a password recovery link.</p>',
      '        <div class="auth-input-field">',
      '          <span class="auth-input-icon" aria-hidden="true">' + ICON_MAIL + '</span>',
      '          <input type="email" name="email" required autocomplete="email" placeholder="Email" aria-label="Recovery email" />',
      '        </div>',
      '        <div class="auth-form-aux">',
      '          <button type="button" class="auth-link-btn" id="auth-back-signin-link">&larr; Back to Sign In</button>',
      '        </div>',
      '        <button type="submit" class="auth-btn" id="auth-forgot-btn">Send Reset Link</button>',
      '        <p class="auth-message" id="auth-forgot-msg" aria-live="polite"></p>',
      '      </form>',
      '      <form class="auth-switch-form is-sign-in" id="auth-reset-form" hidden>',
      '        <p class="auth-eyebrow">PASSWORD RECOVERY</p>',
      '        <h2 class="auth-form-title">Set new password</h2>',
      '        <p class="auth-form-desc">Choose a new password for your Personal Archive Studio account.</p>',
      '        <div class="auth-input-field">',
      '          <span class="auth-input-icon" aria-hidden="true">' + ICON_LOCK + '</span>',
      '          <input type="password" name="password" required minlength="6" autocomplete="new-password" placeholder="New password (min 6 chars)" aria-label="New password" />',
      '        </div>',
      '        <div class="auth-input-field">',
      '          <span class="auth-input-icon" aria-hidden="true">' + ICON_LOCK + '</span>',
      '          <input type="password" name="confirmPassword" required minlength="6" autocomplete="new-password" placeholder="Confirm new password" aria-label="Confirm new password" />',
      '        </div>',
      '        <button type="submit" class="auth-btn" id="auth-reset-btn">Update Password</button>',
      '        <p class="auth-message" id="auth-reset-msg" aria-live="polite"></p>',
      '      </form>',
      '      <form class="auth-switch-form is-sign-up" id="auth-signup-form">',
      '        <p class="auth-eyebrow">PERSONAL ARCHIVE STUDIO</p>',
      '        <h2 class="auth-form-title">Create account</h2>',
      '        <p class="auth-form-desc">Join to read every volume and explore the audio wall.</p>',
      '        <div class="auth-input-field">',
      '          <span class="auth-input-icon" aria-hidden="true">' + ICON_USER + '</span>',
      '          <input type="text" name="displayName" autocomplete="name" placeholder="Display name" aria-label="Display name" />',
      '        </div>',
      '        <div class="auth-input-field">',
      '          <span class="auth-input-icon" aria-hidden="true">' + ICON_MAIL + '</span>',
      '          <input type="email" name="email" required autocomplete="email" placeholder="Email" aria-label="Sign up email" />',
      '        </div>',
      '        <div class="auth-input-field">',
      '          <span class="auth-input-icon" aria-hidden="true">' + ICON_LOCK + '</span>',
      '          <input type="password" name="password" required minlength="6" autocomplete="new-password" placeholder="Password (min 6 chars)" aria-label="Sign up password" />',
      '        </div>',
      '        <button type="submit" class="auth-btn" id="auth-signup-btn">Sign Up</button>',
      '        <p class="auth-message" id="auth-signup-msg" aria-live="polite"></p>',
      '      </form>',
      '    </div>',
      '  </div>',
      '  <div class="auth-panels-container">',
      '    <div class="auth-panel left-panel">',
      '      <div class="auth-panel-content">',
      '        <p class="auth-panel-kicker">THOUGHTS &amp; SOUND</p>',
      '        <h3>New here?</h3>',
      '        <p>Create an account in seconds to read the books and listen to the archive.</p>',
      '        <button type="button" class="auth-btn is-transparent" id="auth-to-signup-btn">Sign up</button>',
      '      </div>',
      '    </div>',
      '    <div class="auth-panel right-panel">',
      '      <div class="auth-panel-content">',
      '        <p class="auth-panel-kicker">WELCOME BACK</p>',
      '        <h3>One of us?</h3>',
      '        <p>Sign in with your account to continue your journey through the archive.</p>',
      '        <button type="button" class="auth-btn is-transparent" id="auth-to-signin-btn">Sign in</button>',
      '      </div>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join('\n');
    document.body.appendChild(gateEl);

    dockEl = document.createElement('div');
    dockEl.className = 'auth-dock';
    dockEl.hidden = true;
    dockEl.innerHTML = [
      '<span class="auth-dock-user" id="auth-dock-user"></span>',
      '<span class="auth-dock-role" id="auth-dock-role"></span>',
      '<button type="button" class="auth-dock-btn" id="auth-signout-btn">SIGN OUT</button>'
    ].join('');
    document.body.appendChild(dockEl);

    var boxEl = gateEl.querySelector('#auth-switch-box');
    gateEl.querySelector('#auth-to-signup-btn').addEventListener('click', function () {
      boxEl.classList.add('sign-up-mode');
    });
    gateEl.querySelector('#auth-to-signin-btn').addEventListener('click', function () {
      boxEl.classList.remove('sign-up-mode');
      showSignInSubView('signin');
    });

    gateEl.querySelector('#auth-forgot-link').addEventListener('click', function () {
      var signInEmail = gateEl.querySelector('#auth-signin-form input[name="email"]').value;
      var forgotEmailInput = gateEl.querySelector('#auth-forgot-form input[name="email"]');
      if (signInEmail && !forgotEmailInput.value) forgotEmailInput.value = signInEmail;
      setFormMessage(gateEl.querySelector('#auth-forgot-msg'), '', '');
      showSignInSubView('forgot');
    });

    gateEl.querySelector('#auth-back-signin-link').addEventListener('click', function () {
      showSignInSubView('signin');
    });

    gateEl.querySelector('#auth-signin-form').addEventListener('submit', handleSignInSubmit);
    gateEl.querySelector('#auth-signup-form').addEventListener('submit', handleSignUpSubmit);
    gateEl.querySelector('#auth-forgot-form').addEventListener('submit', handleForgotSubmit);
    gateEl.querySelector('#auth-reset-form').addEventListener('submit', handleResetPasswordSubmit);
    dockEl.querySelector('#auth-signout-btn').addEventListener('click', signOut);
  }

  async function handleSignInSubmit(e) {
    e.preventDefault();
    if (!supabaseClient) return;
    var form = e.target;
    var btn = gateEl.querySelector('#auth-signin-btn');
    var msg = gateEl.querySelector('#auth-signin-msg');
    var email = String(form.email.value || '').trim();
    var password = String(form.password.value || '');
    if (!email || !password) return;

    btn.disabled = true;
    setFormMessage(msg, 'Signing in...', '');
    try {
      var res = await supabaseClient.auth.signInWithPassword({ email: email, password: password });
      if (res.error) throw res.error;
      setFormMessage(msg, '', '');
    } catch (err) {
      setFormMessage(msg, (err && err.message) || 'Sign in failed.', 'error');
    } finally {
      btn.disabled = false;
    }
  }

  async function handleSignUpSubmit(e) {
    e.preventDefault();
    if (!supabaseClient) return;
    var form = e.target;
    var btn = gateEl.querySelector('#auth-signup-btn');
    var msg = gateEl.querySelector('#auth-signup-msg');
    var email = String(form.email.value || '').trim();
    var password = String(form.password.value || '');
    var displayName = String((form.displayName && form.displayName.value) || '').trim();
    if (!email || !password) return;

    btn.disabled = true;
    setFormMessage(msg, 'Creating account...', '');
    try {
      var res = await supabaseClient.auth.signUp({
        email: email,
        password: password,
        options: {
          emailRedirectTo: window.location.origin + '/',
          data: { display_name: displayName || email.split('@')[0] }
        }
      });
      if (res.error) throw res.error;
      if (!res.data.session) {
        setFormMessage(msg, 'Account created! Check your email to confirm, then sign in.', 'success');
      } else {
        setFormMessage(msg, 'Welcome to the archive.', 'success');
      }
    } catch (err) {
      setFormMessage(msg, (err && err.message) || 'Sign up failed.', 'error');
    } finally {
      btn.disabled = false;
    }
  }

  async function handleForgotSubmit(e) {
    e.preventDefault();
    if (!supabaseClient) return;
    var form = e.target;
    var btn = gateEl.querySelector('#auth-forgot-btn');
    var msg = gateEl.querySelector('#auth-forgot-msg');
    var email = String(form.email.value || '').trim();
    if (!email) return;

    btn.disabled = true;
    setFormMessage(msg, 'Sending recovery link...', '');
    try {
      var res = await supabaseClient.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + '/'
      });
      if (res.error) throw res.error;
      setFormMessage(msg, 'Recovery link sent! Check your inbox and open the link to set a new password.', 'success');
    } catch (err) {
      setFormMessage(msg, (err && err.message) || 'Could not send reset link.', 'error');
    } finally {
      btn.disabled = false;
    }
  }

  async function handleResetPasswordSubmit(e) {
    e.preventDefault();
    if (!supabaseClient) return;
    var form = e.target;
    var btn = gateEl.querySelector('#auth-reset-btn');
    var msg = gateEl.querySelector('#auth-reset-msg');
    var password = String(form.password.value || '');
    var confirm = String(form.confirmPassword.value || '');

    if (password.length < 6) {
      setFormMessage(msg, 'Password must be at least 6 characters.', 'error');
      return;
    }
    if (password !== confirm) {
      setFormMessage(msg, 'Passwords do not match.', 'error');
      return;
    }

    btn.disabled = true;
    setFormMessage(msg, 'Updating password...', '');
    try {
      var res = await supabaseClient.auth.updateUser({ password: password });
      if (res.error) throw res.error;
      isRecoveryMode = false;
      setFormMessage(msg, 'Password updated! Entering archive...', 'success');
      var sessionRes = await supabaseClient.auth.getSession();
      setTimeout(function () {
        showSignInSubView('signin');
        applySession(sessionRes && sessionRes.data ? sessionRes.data.session : null);
      }, 700);
    } catch (err) {
      setFormMessage(msg, (err && err.message) || 'Could not update password.', 'error');
    } finally {
      btn.disabled = false;
    }
  }

  async function loadAndSyncProfile(user) {
    if (!supabaseClient || !user) return null;
    try {
      var res = await supabaseClient
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (res.error) throw res.error;

      var profile = res.data;
      if (profile && !profile.avatar_url) {
        try {
          var cachedAv = localStorage.getItem('personal_archive_avatar_' + user.id);
          if (cachedAv) profile.avatar_url = cachedAv;
        } catch (_) {}
      }
      if (profile && loginRecordedForUserId !== user.id) {
        loginRecordedForUserId = user.id;
        var nextCount = (Number(profile.visit_count) || 0) + 1;
        var upd = await supabaseClient
          .from('profiles')
          .update({
            last_login_at: new Date().toISOString(),
            visit_count: nextCount
          })
          .eq('id', user.id)
          .select('*')
          .single();
        if (!upd.error && upd.data) {
          profile = upd.data;
        }
        await supabaseClient.from('visit_logs').insert({
          user_id: user.id,
          email: user.email || '',
          section: window.AppShell ? (window.AppShell.getActiveSection() || 'home') : 'home',
          event_type: 'login',
          user_agent: navigator.userAgent.slice(0, 240)
        });
      }
      return profile;
    } catch (err) {
      console.warn('[auth] Profile sync warning:', err && err.message ? err.message : err);
      return {
        id: user.id,
        email: user.email || '',
        display_name: (user.email || '').split('@')[0],
        role: 'reader'
      };
    }
  }

  function updateDockUI() {
    if (!dockEl) return;
    // Replaced by ArchiveDashboard profile dropdown trigger when dashboard.js is loaded
    if (window.ArchiveDashboard) {
      dockEl.hidden = true;
      return;
    }
    if (!currentUser || isRecoveryMode) {
      dockEl.hidden = true;
      return;
    }
    var userLabel = (currentProfile && currentProfile.display_name) || currentUser.email || 'Member';
    var roleLabel = (currentProfile && currentProfile.role) || 'reader';
    dockEl.querySelector('#auth-dock-user').textContent = userLabel;
    dockEl.querySelector('#auth-dock-role').textContent = roleLabel;
    dockEl.hidden = false;
  }

  async function applySession(session) {
    if (isRecoveryMode) {
      setBodyAuthState('signed-out');
      if (gateEl) {
        gateEl.hidden = false;
        gateEl.querySelector('#auth-switch-box').classList.remove('sign-up-mode');
        showSignInSubView('reset');
      }
      updateDockUI();
      return;
    }

    if (session && session.user) {
      currentUser = session.user;
      currentProfile = await loadAndSyncProfile(currentUser);
      setBodyAuthState('signed-in');
      if (gateEl) gateEl.hidden = true;
      updateDockUI();
      resolveReady();
      notifyAuthChange();
    } else {
      currentUser = null;
      currentProfile = null;
      loginRecordedForUserId = null;
      lastLoggedSection = null;
      setBodyAuthState('signed-out');
      if (gateEl) {
        gateEl.hidden = false;
        showSignInSubView('signin');
      }
      updateDockUI();
      notifyAuthChange();
    }
  }

  async function signOut() {
    if (!supabaseClient) return;
    isRecoveryMode = false;
    await supabaseClient.auth.signOut();
  }

  async function logVisit(section) {
    if (!supabaseClient || !currentUser || isRecoveryMode) return;
    var sec = String(section || 'home');
    if (lastLoggedSection === sec) return;
    lastLoggedSection = sec;
    try {
      await supabaseClient.from('visit_logs').insert({
        user_id: currentUser.id,
        email: currentUser.email || '',
        section: sec,
        event_type: 'visit',
        user_agent: navigator.userAgent.slice(0, 240)
      });
    } catch (_) {
      // Non-blocking telemetry
    }
  }

  async function init() {
    buildGateDOM();
    setBodyAuthState('pending');

    var cfg = getConfig();
    if (!cfg.configured) {
      gateEl.querySelector('#auth-config-warning').hidden = false;
      setBodyAuthState('signed-out');
      return;
    }

    supabaseClient = window.supabase.createClient(cfg.url, cfg.key);

    supabaseClient.auth.onAuthStateChange(function (event, session) {
      if (event === 'PASSWORD_RECOVERY') {
        isRecoveryMode = true;
      }
      applySession(session);
    });

    var res = await supabaseClient.auth.getSession();
    await applySession(res && res.data ? res.data.session : null);
  }

  window.ArchiveAuth = {
    getClient: function () { return supabaseClient; },
    getUser: function () { return currentUser; },
    getProfile: function () { return currentProfile; },
    isAdmin: isAdmin,
    logVisit: logVisit,
    signOut: signOut,
    whenReady: function (cb) {
      if (isReadyResolved && currentUser && !isRecoveryMode) {
        cb({ user: currentUser, profile: currentProfile });
      } else {
        readyCallbacks.push(cb);
      }
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
