// Per-tab guard: block direct URL access before body renders
if (!sessionStorage.getItem('gatewayToken') && !sessionStorage.getItem('accessToken')) {
    window.location.replace('/login');
}

document.addEventListener('DOMContentLoaded', function () {
    // 1. Display logged-in user's name in top-right dropdown
    const userNameEl = document.getElementById('gatewayUserName');
    const storedName = sessionStorage.getItem('userFullName') || sessionStorage.getItem('portalUserName');
    if (userNameEl && storedName) {
        userNameEl.textContent = storedName;
    }

    // 2. Wire Sign Out button to clear server HttpOnly cookies + sessionStorage
    const logoutBtn = document.getElementById('portalLogoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async function (e) {
            e.preventDefault();
            try {
                await fetch('/api/auth/logout', {
                    method: 'POST',
                    credentials: 'same-origin'
                });
            } finally {
                sessionStorage.clear();
                window.location.href = '/login';
            }
        });
    }
});