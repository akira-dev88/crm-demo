// Check authentication on page load
async function init() {
    const user = await checkAuth();
    if (user) {
        document.getElementById('userName').textContent = `Welcome, ${user.name}`;
    }
}

// Initialize on page load
init();