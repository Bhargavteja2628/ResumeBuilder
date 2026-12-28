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

    if (!email || !password) { message.innerText = 'Enter email and password.'; return; }
    if (accounts[email]) {
        message.innerText = 'Email already registered. Please login.';
        setTimeout(function () { showLoginForm(email); }, 800);
        return;
    }
    if (password !== confirmPassword) { message.innerText = 'Passwords do not match.'; return; }
    if (!storedOtp) { message.innerText = 'Tap Get OTP first, then enter the OTP.'; return; }
    if (otp !== storedOtp) { message.innerText = 'Invalid OTP.'; return; }

    accounts[email] = password;
    saveAccounts(accounts);
    sessionStorage.removeItem('otp');
    startSession(email);
    message.innerText = 'Registration successful. Opening your resume builder...';
    setTimeout(function () { window.location.href = 'resume.html'; }, 700);
});

// OTP (shown on screen, simulated sending)
document.getElementById('getOtpBtn').addEventListener('click', function () {
    var email = normEmail(document.getElementById('email').value);
    if (!email) {
        document.getElementById('message').innerText = 'Please enter your email first.';
        return;
    }
    var otp = generateOtp();
    sessionStorage.setItem('otp', otp);
    alert('OTP sent to ' + email + ': ' + otp);
    document.getElementById('message').innerText = 'OTP has been sent to your email.';
});

// Login
document.getElementById('loginForm').addEventListener('submit', function (event) {
    event.preventDefault();
    var email = normEmail(document.getElementById('login_email').value);
    var password = document.getElementById('login_password').value;
    var accounts = loadAccounts();
    var loginMessage = document.getElementById('loginMessage');

    if (accounts[email] && accounts[email] === password) {
        loginMessage.innerText = 'Login successful!';
        startSession(email);
        setTimeout(function () { window.location.href = 'resume.html'; }, 500);
    } else if (!accounts[email]) {
        loginMessage.innerText = 'No account found for this email. Please create account first.';
    } else {
        loginMessage.innerText = 'Incorrect password.';
    }
});

// If already signed in on this browser, prefill the login email.
try {
    var lastUser = localStorage.getItem('rb-user');
    if (lastUser) document.getElementById('login_email').value = lastUser;
} catch (e) {}
showRegisterForm();
