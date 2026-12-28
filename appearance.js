// Appearance: Light / System / Dark, saved in localStorage. Sign out clears session.
(function () {
  var KEY = 'rb-appearance';
  var media = window.matchMedia('(prefers-color-scheme: dark)');
  function pref() {
    try {
      var p = localStorage.getItem(KEY);
      return (p === 'light' || p === 'dark' || p === 'system') ? p : 'system';
    } catch (e) { return 'system'; }
  }
  function apply() {
    var p = pref();
    var dark = p === 'dark' || (p === 'system' && media.matches);
    document.documentElement.dataset.appearance = p;
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
    document.querySelectorAll('[data-appearance-choice]').forEach(function (b) {
      var on = b.getAttribute('data-appearance-choice') === p;
      b.classList.toggle('selected', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  window.setAppearance = function (p) {
    try { localStorage.setItem(KEY, p); } catch (e) {}
    apply();
  };
  window.signOut = function () {
    try { sessionStorage.clear(); } catch (e) {}
    try {
      Object.keys(localStorage).forEach(function (k) {
        if (k !== KEY && k !== 'rb-accounts' && /user|session|auth|login|email|otp/i.test(k)) localStorage.removeItem(k);
      });
    } catch (e) {}
    window.location.href = 'index.html';
  };
  document.querySelectorAll('[data-appearance-choice]').forEach(function (b) {
    b.addEventListener('click', function () { window.setAppearance(b.getAttribute('data-appearance-choice')); });
  });
  if (media.addEventListener) media.addEventListener('change', apply);
  window.addEventListener('focus', apply);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) apply(); });
  apply();
})();
