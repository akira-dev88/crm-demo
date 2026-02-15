// Check authentication on page load
async function init() {
    const user = await checkAuth();
    if (user) {
        document.getElementById('userName').textContent = `Welcome, ${user.name}`;
    }
}

function showMessage() {
    alert('Sales module is coming soon!');
}

// Initialize on page load
init();