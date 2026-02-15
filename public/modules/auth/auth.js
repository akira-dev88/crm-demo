// Check if already logged in
async function checkLoggedIn() {
    const user = await checkAuth(false);
    if (user) {
        // Redirect to customers module by default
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

// Switch between login and register tabs
function switchTab(tab) {
    const loginTab = document.getElementById('loginTab');
    const registerTab = document.getElementById('registerTab');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    if (tab === 'login') {
        loginTab.classList.add('active');
        registerTab.classList.remove('active');
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
        // Update URL without reload
        history.pushState({}, '', '/modules/auth/');
    } else {
        registerTab.classList.add('active');
        loginTab.classList.remove('active');
        registerForm.style.display = 'block';
        loginForm.style.display = 'none';
        history.pushState({}, '', '/modules/auth/?tab=register');
    }
}

// Register new user
async function register() {
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    const messageDiv = document.getElementById('registerMessage');
    const registerBtn = document.getElementById('registerBtn');

    // Validation
    if (!name || !email || !password || !confirmPassword) {
        showMessage(messageDiv, 'All fields are required', 'error');
        return;
    }

    if (password !== confirmPassword) {
        showMessage(messageDiv, 'Passwords do not match', 'error');
        return;
    }

    if (password.length < 6) {
        showMessage(messageDiv, 'Password must be at least 6 characters', 'error');
        return;
    }

    registerBtn.disabled = true;
    registerBtn.textContent = 'Registering...';

    try {
        const result = await apiCall('/auth/register', 'POST', {
            name,
            email,
            password: btoa(password)
        }, false);

        if (result.success) {
            showMessage(messageDiv, 'Registration successful! Please login.', 'success');
            
            // Clear form
            document.getElementById('regName').value = '';
            document.getElementById('regEmail').value = '';
            document.getElementById('regPassword').value = '';
            document.getElementById('regConfirmPassword').value = '';

            // Switch to login tab after 2 seconds
            setTimeout(() => {
                switchTab('login');
            }, 2000);
        } else {
            showMessage(messageDiv, result.error || 'Registration failed', 'error');
        }
    } catch (error) {
        showMessage(messageDiv, 'Network error. Please try again.', 'error');
    } finally {
        registerBtn.disabled = false;
        registerBtn.textContent = 'Register';
    }
}

// Login user
async function login() {
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const messageDiv = document.getElementById('loginMessage');
    const loginBtn = document.getElementById('loginBtn');

    if (!email || !password) {
        showMessage(messageDiv, 'Please enter email and password', 'error');
        return;
    }

    loginBtn.disabled = true;
    loginBtn.textContent = 'Logging in...';

    try {
        const result = await apiCall('/auth/login', 'POST', {
            email,
            password: btoa(password)
        }, false);

        if (result.success) {
            sessionStorage.setItem('sessionId', result.sessionId);
            sessionStorage.setItem('user', JSON.stringify(result.user));
            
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
        loginBtn.textContent = 'Login';
    }
}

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