const API_BASE = 'http://localhost:3000/api';

// API call helper
async function apiCall(endpoint, method = 'GET', data = null, requireAuth = true) {
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json',
        },
    };

    if (requireAuth) {
        const sessionId = sessionStorage.getItem('sessionId');
        if (sessionId) {
            options.headers['x-session-id'] = sessionId;
        }
    }

    if (data) {
        options.body = JSON.stringify(data);
    }

    const response = await fetch(`${API_BASE}${endpoint}`, options);
    return await response.json();
}

// Check authentication
async function checkAuth(redirectToLogin = true) {
    try {
        const result = await apiCall('/auth/session', 'GET', null, true);
        
        if (result.authenticated) {
            return result.user;
        } else if (redirectToLogin) {
            window.location.href = '/modules/auth/';
        }
        return null;
    } catch (error) {
        console.error('Auth check failed:', error);
        if (redirectToLogin) {
            window.location.href = '/modules/auth/';
        }
        return null;
    }
}

// Logout
async function logout() {
    try {
        await apiCall('/auth/logout', 'POST');
    } catch (error) {
        console.error('Logout error:', error);
    }
    
    sessionStorage.removeItem('sessionId');
    sessionStorage.removeItem('user');
    window.location.href = '/modules/auth/';
}

// Show message
function showMessage(element, message, type) {
    element.textContent = message;
    element.className = `message ${type}`;
    element.style.display = 'block';
    
    setTimeout(() => {
        element.style.display = 'none';
        element.className = 'message';
    }, 3000);
}

// Format date
function formatDate(dateString) {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString();
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount || 0);
}

// Debounce function for search inputs
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}