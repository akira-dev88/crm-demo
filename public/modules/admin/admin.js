// Check authentication on page load
async function init() {
    const user = await checkAuth();
    if (user) {
        document.getElementById('userName').textContent = `Welcome, ${user.name}`;
        
        // Check if user is admin
        if (user.role !== 'admin') {
            alert('You need admin privileges to access this page');
            window.location.href = '/modules/customers/';
        }
    }
}

// Initialize on page load
init();