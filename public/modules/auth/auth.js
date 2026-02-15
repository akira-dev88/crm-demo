// Check if already logged in
async function checkLoggedIn() {
    const user = await checkAuth(false);
    if (user) {
        window.location.href = '/modules/customers/';
    }
}

// Run check on page load
checkLoggedIn();

// Get URL parameters
const urlParams = new URLSearchParams(window.location.search);
const tab = urlParams.get('tab');
if (tab === 'register') {
    switchTab('register');
}

// Password visibility toggle
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
    input.setAttribute('type', type);
    
    // Toggle icon
    const button = input.parentElement.querySelector('.password-toggle svg');
    if (type === 'text') {
        button.innerHTML = `
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
            <line x1="1" y1="1" x2="23" y2="23"></line>
        `;
    } else {
        button.innerHTML = `
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
            <circle cx="12" cy="12" r="3"></circle>
        `;
    }
}

// Password strength checker
document.getElementById('regPassword')?.addEventListener('input', function(e) {
    const password = e.target.value;
    const strengthBars = document.querySelectorAll('.strength-bar');
    const strengthText = document.querySelector('.strength-text');
    
    // Check password strength
    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.match(/[a-z]+/)) strength++;
    if (password.match(/[A-Z]+/)) strength++;
    if (password.match(/[0-9]+/)) strength++;
    if (password.match(/[$@#&!]+/)) strength++;
    
    // Update bars
    strengthBars.forEach((bar, index) => {
        bar.classList.remove('active', 'medium', 'weak');
        if (index < strength) {
            if (strength <= 2) {
                bar.classList.add('weak');
            } else if (strength <= 4) {
                bar.classList.add('medium');
            } else {
                bar.classList.add('active');
            }
        }
    });
    
    // Update text
    const strengthLevels = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong'];
    strengthText.textContent = password ? strengthLevels[strength - 1] || 'Very weak' : 'Enter a password';
});

// Switch between login and register tabs
function switchTab(tab) {
    const loginToggle = document.getElementById('loginToggle');
    const registerToggle = document.getElementById('registerToggle');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    if (tab === 'login') {
        loginToggle.classList.add('active');
        registerToggle.classList.remove('active');
        loginForm.classList.add('active');
        registerForm.classList.remove('active');
        history.pushState({}, '', '/modules/auth/');
    } else {
        registerToggle.classList.add('active');
        loginToggle.classList.remove('active');
        registerForm.classList.add('active');
        loginForm.classList.remove('active');
        history.pushState({}, '', '/modules/auth/?tab=register');
    }
}

// Register new user
async function register() {
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    const termsAgree = document.getElementById('termsAgree').checked;
    const messageDiv = document.getElementById('registerMessage');
    const registerBtn = document.getElementById('registerBtn');
    const spinner = document.getElementById('registerSpinner');

    // Validation
    if (!name || !email || !password || !confirmPassword) {
        showMessage(messageDiv, 'All fields are required', 'error');
        return;
    }

    if (!termsAgree) {
        showMessage(messageDiv, 'You must agree to the Terms of Service', 'error');
        return;
    }

    if (password !== confirmPassword) {
        showMessage(messageDiv, 'Passwords do not match', 'error');
        return;
    }

    if (password.length < 8) {
        showMessage(messageDiv, 'Password must be at least 8 characters', 'error');
        return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showMessage(messageDiv, 'Please enter a valid email address', 'error');
        return;
    }

    registerBtn.disabled = true;
    registerBtn.classList.add('loading');

    try {
        const result = await apiCall('/auth/register', 'POST', {
            name,
            email,
            password: btoa(password)
        }, false);

        if (result.success) {
            showMessage(messageDiv, 'Registration successful! Redirecting to login...', 'success');
            
            // Clear form
            document.getElementById('regName').value = '';
            document.getElementById('regEmail').value = '';
            document.getElementById('regPassword').value = '';
            document.getElementById('regConfirmPassword').value = '';
            document.getElementById('termsAgree').checked = false;

            // Switch to login tab after 2 seconds
            setTimeout(() => {
                switchTab('login');
                showMessage(document.getElementById('loginMessage'), 'Your account has been created. Please login.', 'success');
            }, 2000);
        } else {
            showMessage(messageDiv, result.error || 'Registration failed', 'error');
        }
    } catch (error) {
        showMessage(messageDiv, 'Network error. Please try again.', 'error');
    } finally {
        registerBtn.disabled = false;
        registerBtn.classList.remove('loading');
    }
}

// Login user
async function login() {
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const rememberMe = document.getElementById('rememberMe')?.checked || false;
    const messageDiv = document.getElementById('loginMessage');
    const loginBtn = document.getElementById('loginBtn');
    const spinner = document.getElementById('loginSpinner');

    if (!email || !password) {
        showMessage(messageDiv, 'Please enter email and password', 'error');
        return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showMessage(messageDiv, 'Please enter a valid email address', 'error');
        return;
    }

    loginBtn.disabled = true;
    loginBtn.classList.add('loading');

    try {
        const result = await apiCall('/auth/login', 'POST', {
            email,
            password: btoa(password)
        }, false);

        if (result.success) {
            sessionStorage.setItem('sessionId', result.sessionId);
            sessionStorage.setItem('user', JSON.stringify(result.user));
            
            if (rememberMe) {
                // In a real app, you might set a longer expiration
                localStorage.setItem('rememberedEmail', email);
            }
            
            showMessage(messageDiv, 'Login successful! Redirecting...', 'success');
            
            // Redirect to customers module
            setTimeout(() => {
                window.location.href = '/modules/customers/';
            }, 1000);
        } else {
            showMessage(messageDiv, result.error || 'Invalid email or password', 'error');
        }
    } catch (error) {
        showMessage(messageDiv, 'Network error. Please try again.', 'error');
    } finally {
        loginBtn.disabled = false;
        loginBtn.classList.remove('loading');
    }
}

// Load remembered email
function loadRememberedEmail() {
    const rememberedEmail = localStorage.getItem('rememberedEmail');
    if (rememberedEmail) {
        document.getElementById('loginEmail').value = rememberedEmail;
        document.getElementById('rememberMe').checked = true;
    }
}

// Initialize form with remembered email
loadRememberedEmail();

// Handle Enter key
document.getElementById('loginPassword').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        login();
    }
});

document.getElementById('regConfirmPassword').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        register();
    }
});

// Add floating label effect
document.querySelectorAll('.input-wrapper input').forEach(input => {
    input.addEventListener('focus', () => {
        input.parentElement.classList.add('focused');
    });
    
    input.addEventListener('blur', () => {
        if (!input.value) {
            input.parentElement.classList.remove('focused');
        }
    });
    
    // Check initial value
    if (input.value) {
        input.parentElement.classList.add('focused');
    }
});

// Smooth transitions
document.querySelectorAll('.toggle-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.auth-form').forEach(form => {
            form.style.animation = 'none';
            form.offsetHeight; // Trigger reflow
            form.style.animation = null;
        });
    });
});