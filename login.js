// Accounts are saved in this browser (localStorage) so login works after
// refresh, sign out, and coming back later. Key name avoids the sign-out
// cleanup pattern in appearance.js, which must never delete accounts.
var ACCOUNTS_KEY = 'rb-accounts';

function loadAccounts() {
    try {
        var raw = localStorage.getItem(ACCOUNTS_KEY);
        var data = raw ? JSON.parse(raw) : {};
        return (data && typeof data === 'object') ? data : {};
    } catch (e) { return {}; }
}
function saveAccounts(accounts) {
    try { localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts)); } catch (e) {}
}

function showMessage(el, text, type) {
    if (!el) return;
    el.innerText = text;
    el.className = 'show msg-' + (type || 'info');
    el.setAttribute('role', type === 'error' ? 'alert' : 'status');
}
function normEmail(v) { return (v || '').trim().toLowerCase(); }
function generateOtp() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}
function showLoginForm(prefillEmail) {
    document.getElementById('registerForm').style.display = 'none';
    document.getElementById('loginForm').style.display = 'block';
    if (prefillEmail) document.getElementById('login_email').value = prefillEmail;
}
function showRegisterForm() {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('registerForm').style.display = 'block';
}
function startSession(email) {
    try { sessionStorage.setItem('rb-session', email); localStorage.setItem('rb-user', email); } catch (e) {}
}

document.getElementById('showLogin').addEventListener('click', function (event) {
    event.preventDefault();
    showLoginForm(normEmail(document.getElementById('email').value));
});
document.getElementById('showRegister').addEventListener('click', function (event) {
    event.preventDefault();
    showRegisterForm();
});

// Register
document.getElementById('registerForm').addEventListener('submit', function (event) {
    event.preventDefault();
    var email = normEmail(document.getElementById('email').value);
    var password = document.getElementById('password').value;
    var confirmPassword = document.getElementById('confirm_password').value;
    var otp = document.getElementById('otp').value.trim();
    var storedOtp = sessionStorage.getItem('otp');
    var accounts = loadAccounts();
    var message = document.getElementById('message');

    if (!email || !password) { showMessage(message, 'Enter email and password.', 'error'); return; }
    if (accounts[email]) {
        showMessage(message, 'Email already registered. Please login.', 'info');
        setTimeout(function () { showLoginForm(email); }, 800);
        return;
    }
    if (password !== confirmPassword) { showMessage(message, 'Passwords do not match.', 'error'); return; }
    if (!storedOtp) { showMessage(message, 'Tap Get OTP first, then enter the OTP.', 'error'); return; }
    if (otp !== storedOtp) { showMessage(message, 'Invalid OTP.', 'error'); return; }

    accounts[email] = password;
    saveAccounts(accounts);
    sessionStorage.removeItem('otp');
    var otpBox = document.getElementById('otpBox');
    if (otpBox) otpBox.hidden = true;
    showLoginForm(email);
    showMessage(document.getElementById('loginMessage'), 'Registration successful. Please login to continue.', 'success');
    document.getElementById('login_password').focus();
});

// OTP (shown on screen, simulated sending)
document.getElementById('getOtpBtn').addEventListener('click', function () {
    var email = normEmail(document.getElementById('email').value);
    if (!email) {
        showMessage(document.getElementById('message'), 'Please enter your email first.', 'error');
        return;
    }
    var otp = generateOtp();
    sessionStorage.setItem('otp', otp);
    var otpBox = document.getElementById('otpBox');
    document.getElementById('otpCode').innerText = otp;
    otpBox.hidden = false;
    var copyBtn = document.getElementById('copyOtpBtn');
    if (copyBtn) copyBtn.textContent = 'Copy';
    showMessage(document.getElementById('message'), 'OTP ready. Enter the OTP shown in the highlighted box.', 'success');
    document.getElementById('otp').focus();
});

// Login
document.getElementById('loginForm').addEventListener('submit', function (event) {
    event.preventDefault();
    var email = normEmail(document.getElementById('login_email').value);
    var password = document.getElementById('login_password').value;
    var accounts = loadAccounts();
    var loginMessage = document.getElementById('loginMessage');

    if (accounts[email] && accounts[email] === password) {
        showMessage(loginMessage, 'Login successful!', 'success');
        startSession(email);
        setTimeout(function () { window.location.href = 'resume.html'; }, 500);
    } else if (!accounts[email]) {
        showMessage(loginMessage, 'No account found for this email. Please create account first.', 'error');
    } else {
        showMessage(loginMessage, 'Incorrect password.', 'error');
    }
});

// If already signed in on this browser, prefill the login email.
try {
    var lastUser = localStorage.getItem('rb-user');
    if (lastUser) document.getElementById('login_email').value = lastUser;
} catch (e) {}
showRegisterForm();

// Copy OTP button
document.getElementById('copyOtpBtn').addEventListener('click', function () {
    var code = document.getElementById('otpCode').innerText.trim();
    var btn = this;
    function done() { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = 'Copy'; }, 2000); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(done).catch(function () { fallbackCopy(code); done(); });
    } else { fallbackCopy(code); done(); }
});
function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
}
