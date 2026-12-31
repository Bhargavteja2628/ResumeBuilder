/* Cross-device sync via Supabase REST (anon key + RLS).
   Inactive until supabase-config.js has a URL + anon key: then account
   profile + saved resumes + auto-saved draft sync per signed-in email.
   localStorage stays the source of truth on this device (offline fallback);
   passwords are never synced. No config = no UI, no network, no change. */
(function () {
  'use strict';
  var URL_ = (window.RB_SUPABASE_URL || '').replace(/\/+$/, '');
  var KEY = (window.RB_SUPABASE_ANON_KEY || '').trim();
  var configured = /^https:\/\/.+\.supabase\.co$/.test(URL_) && KEY.length > 20;
  window.RBSync = { configured: configured, push: function () {}, pull: function () {} };
  if (!configured) return;

  function email() {
    try {
      var e = localStorage.getItem('rb-user') || sessionStorage.getItem('rb-session') || '';
      e = e.trim().toLowerCase();
      return e && e !== 'guest' && e.indexOf('@') > 0 ? e : '';
    } catch (err) { return ''; }
  }
  function get(k, fallback) {
    try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; }
    catch (err) { return fallback; }
  }
  function stampKey(e) { return 'rb-sync-updated-' + e; }

  function collectLocal(e) {
    var google = get('rb-google-accounts', {});
    return {
      profile: {
        email: e,
        google: google[e] || null,
        appearance: (function () { try { return localStorage.getItem('rb-appearance') || 'system'; } catch (err) { return 'system'; } })()
      },
      saved: get('rb-saved-' + e, []),
      autosave: get('rb-autosave-' + e, null)
    };
  }
  function applyRemote(e, data) {
    if (!data || typeof data !== 'object') return false;
    var changed = false;
    function set(k, v) {
      var s = JSON.stringify(v);
      try { if (localStorage.getItem(k) !== s) { localStorage.setItem(k, s); changed = true; } } catch (err) {}
    }
    if (Array.isArray(data.saved)) set('rb-saved-' + e, data.saved);
    if (data.autosave) set('rb-autosave-' + e, data.autosave);
    if (data.profile && data.profile.google) {
      var g = get('rb-google-accounts', {}); g[e] = data.profile.google;
      set('rb-google-accounts', g);
    }
    if (data.profile && data.profile.appearance) {
      try {
        if (localStorage.getItem('rb-appearance') !== data.profile.appearance) {
          localStorage.setItem('rb-appearance', data.profile.appearance); changed = true;
        }
      } catch (err) {}
    }
    return changed;
  }

  var chip = null;
  function status(text) {
    if (!chip) {
      chip = document.createElement('div');
      chip.setAttribute('role', 'status');
      chip.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:9999;' +
        'background:#064e3b;color:#ecfdf5;border:1px solid #0f766e;border-radius:999px;' +
        'padding:7px 14px;font:600 12.5px Inter,system-ui,sans-serif;' +
        'box-shadow:0 6px 20px rgba(6,78,59,.35)';
      document.body.appendChild(chip);
    }
    chip.textContent = text;
  }

  function headers(extra) {
    var h = { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' };
    if (extra) for (var k in extra) h[k] = extra[k];
    return h;
  }

  var lastHash = '';
  function push(keepalive) {
    var e = email(); if (!e) return Promise.resolve(false);
    var data = collectLocal(e);
    var hash = JSON.stringify(data);
    if (hash === lastHash && !keepalive) return Promise.resolve(true);
    status('☁ Syncing…');
    return fetch(URL_ + '/rest/v1/resumebuilder_data?on_conflict=email', {
      method: 'POST',
      headers: headers({ Prefer: 'resolution=merge-duplicates,return=minimal' }),
      body: JSON.stringify({ email: e, data: data, updated_at: new Date().toISOString() }),
      keepalive: !!keepalive
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      lastHash = hash;
      try { localStorage.setItem(stampKey(e), String(Date.now())); } catch (err) {}
      status('☁ Synced');
      return true;
    }).catch(function () {
      status('☁ Offline — saved on this device');
      return false;
    });
  }

  function pull() {
    var e = email(); if (!e) return Promise.resolve(false);
    return fetch(URL_ + '/rest/v1/resumebuilder_data?email=eq.' +
      encodeURIComponent(e) + '&select=data,updated_at', { headers: headers() })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (rows) {
        if (!rows || !rows.length) return push(); // first device: seed the row
        var remoteAt = Date.parse(rows[0].updated_at || '') || 0;
        var localAt = 0;
        try { localAt = parseInt(localStorage.getItem(stampKey(e)) || '0', 10) || 0; } catch (err) {}
        if (remoteAt > localAt) {
          var changed = applyRemote(e, rows[0].data);
          try { localStorage.setItem(stampKey(e), String(remoteAt)); } catch (err) {}
          lastHash = JSON.stringify(collectLocal(e));
          status('☁ Synced');
          if (changed && /resume\.html$/.test(location.pathname) &&
              !sessionStorage.getItem('rb-sync-reloaded')) {
            try { sessionStorage.setItem('rb-sync-reloaded', '1'); } catch (err) {}
            location.reload(); // restore form + My resumes from synced data
          } else if (changed && typeof window.renderSaved === 'function') {
            window.renderSaved();
          }
          return true;
        }
        return push();
      })
      .catch(function () { status('☁ Offline — saved on this device'); return false; });
  }

  window.RBSync = { configured: true, push: push, pull: pull };

  function start() {
    if (!email()) return; // signed out: nothing to sync, show nothing
    pull();
    setInterval(function () { push(false); }, 5000); // picks up saves/autosave edits
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') push(true);
    });
    window.addEventListener('beforeunload', function () { push(true); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
