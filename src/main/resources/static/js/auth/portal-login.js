// Per-tab guard: block direct URL access before body renders
if (!sessionStorage.getItem('gatewayToken') && !sessionStorage.getItem('accessToken')) {
    window.location.replace('/login');
}

document.addEventListener('DOMContentLoaded', function () {
    const togglePwd = document.getElementById('togglePwd');
    const pwdInput = document.getElementById('password');
    const form = document.getElementById('portalLoginForm');

    if (togglePwd && pwdInput) {
        togglePwd.addEventListener('click', function () {
            pwdInput.type = pwdInput.type === 'password' ? 'text' : 'password';
        });
    }

    if (form) {
        const portalCode = form.dataset.portal;

        form.addEventListener('submit', async function (e) {
            e.preventDefault();

            const errorBox = document.getElementById('portalLoginError');
            const submitBtn = document.getElementById('portalSignInBtn');
            errorBox.style.display = 'none';
            submitBtn.disabled = true;

            const authToken = sessionStorage.getItem('gatewayToken') || sessionStorage.getItem('accessToken');

            try {
                const response = await fetch('/api/auth/portal-login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(authToken ? { 'Authorization': 'Bearer ' + authToken } : {})
                    },
                    credentials: 'same-origin',
                    body: JSON.stringify({
                        usernameOrEmail: document.getElementById('usernameOrEmail').value.trim(),
                        password: pwdInput.value,
                        portal: portalCode
                    })
                });

                const result = await response.json();

                if (!response.ok || !result.success) {
                    errorBox.textContent = (result && result.message)
                        ? result.message
                        : 'Portal login failed';
                    errorBox.style.display = 'block';
                    submitBtn.disabled = false;
                    return;
                }

                sessionStorage.setItem('accessToken', result.data.accessToken);
                sessionStorage.setItem('activePortal', result.data.activePortal);
                sessionStorage.setItem('portalUserName', result.data.user.fullName);

                window.location.href = result.data.dashboardUrl;
            } catch (err) {
                console.error('Portal login error:', err);
                errorBox.textContent = 'Unable to connect to server. Please try again.';
                errorBox.style.display = 'block';
                submitBtn.disabled = false;
            }
        });
    }
});