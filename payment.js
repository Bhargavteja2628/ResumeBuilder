/* Razorpay Pro checkout (code-ready).
   No Key ID in razorpay-config.js -> button says payment setup is pending,
   nothing is charged, no fake success.
   With a Key ID -> opens Razorpay Checkout for ₹99. NOTE: a client-side
   handler alone does NOT prove payment. Before unlocking Pro for real,
   add a backend that (1) creates a Razorpay Order with the Key Secret,
   (2) verifies razorpay_signature on return, and/or (3) handles the
   payment.captured webhook. See README "Payments". */
(function () {
  'use strict';
  var KEY = (window.RAZORPAY_KEY_ID || '').trim();
  var AMOUNT = window.RB_PRO_PRICE_PAISE || 9900;

  function note(msg) {
    var n = document.getElementById('pro-note');
    if (!n) {
      n = document.createElement('p');
      n.id = 'pro-note';
      n.setAttribute('role', 'status');
      n.style.cssText = 'margin:10px 0 0;font:600 13px Inter,system-ui,sans-serif;color:#0f766e';
      var btn = document.getElementById('pro-btn');
      if (btn && btn.parentNode) btn.parentNode.appendChild(n);
      else document.body.appendChild(n);
    }
    n.textContent = msg;
  }

  function openCheckout() {
    if (!KEY || KEY.indexOf('rzp_') !== 0) {
      note('Payment setup pending — Pro checkout is not live yet. Everything here stays free for now.');
      return;
    }
    function launch() {
      var email = '';
      try { email = localStorage.getItem('rb-user') || sessionStorage.getItem('rb-session') || ''; } catch (e) {}
      var rzp = new window.Razorpay({
        key: KEY,
        amount: AMOUNT,
        currency: 'INR',
        name: 'ResumeBuilder',
        description: 'ResumeBuilder Pro',
        prefill: email ? { email: email } : {},
        theme: { color: '#0f766e' },
        handler: function (resp) {
          // Do not unlock Pro here: server must verify the signature first.
          note('Payment received (id: ' + (resp.razorpay_payment_id || '—') +
               '). Verification pending on server — Pro unlocks after verification.');
        },
        modal: { ondismiss: function () { note('Checkout closed — no payment made.'); } }
      });
      rzp.on('payment.failed', function () { note('Payment failed — no money was taken. Please try again.'); });
      rzp.open();
    }
    if (window.Razorpay) { launch(); return; }
    note('Loading secure checkout…');
    var s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = launch;
    s.onerror = function () { note('Checkout could not load. Check internet and try again.'); };
    document.head.appendChild(s);
  }

  function mount() {
    if (document.getElementById('pro-btn')) return;
    var host = document.querySelector('.top-actions');
    if (!host) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'pro-btn';
    btn.textContent = '✦ Go Pro ₹99';
    btn.style.cssText = 'background:linear-gradient(135deg,#0f766e,#064e3b);color:#fef3c7;' +
      'border:1px solid #b45309;border-radius:999px;padding:9px 18px;cursor:pointer;' +
      'font:800 13.5px Inter,system-ui,sans-serif;letter-spacing:.02em';
    btn.addEventListener('click', openCheckout);
    host.insertBefore(btn, host.firstChild);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
