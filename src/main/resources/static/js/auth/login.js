// Clear any previous tab tokens immediately when /login loads
sessionStorage.clear();

document.addEventListener('DOMContentLoaded', function () {
    const togglePwdBtn = document.getElementById('togglePwdBtn');
    const pwdInput = document.getElementById('password');
    const togglePwdIcon = document.getElementById('togglePwdIcon');
    const loginForm = document.getElementById('loginForm');

    if (togglePwdBtn && pwdInput && togglePwdIcon) {
        togglePwdBtn.addEventListener('click', function () {
            const isHidden = pwdInput.type === 'password';
            pwdInput.type = isHidden ? 'text' : 'password';
            togglePwdIcon.className = isHidden ? 'ti ti-eye' : 'ti ti-eye-off';
        });
    }

    if (loginForm) {
        loginForm.addEventListener('submit', async function (e) {
            e.preventDefault();

            const errorBox = document.getElementById('loginError');
            const btn = document.getElementById('signInBtn');
            errorBox.style.display = 'none';
            btn.disabled = true;

            try {
                const response = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'same-origin',
                    body: JSON.stringify({
                        usernameOrEmail: document.getElementById('username').value.trim(),
                        password: pwdInput.value,
                        rememberMe: true
                    })
                });

                const result = await response.json();

                if (!response.ok || !result.success) {
                    errorBox.textContent = (result && result.message)
                        ? result.message
                        : 'Invalid username or password';
                    errorBox.style.display = 'block';
                    btn.disabled = false;
                    return;
                }

                sessionStorage.setItem('accessToken', result.data.accessToken);
                sessionStorage.setItem('activePortal', result.data.activePortal);
                sessionStorage.setItem('portalUserName', result.data.user.fullName);
                sessionStorage.setItem('userFullName', result.data.user.fullName);

                window.location.href = (result.data && result.data.dashboardUrl)
                    ? result.data.dashboardUrl
                    : '/superadmin/dashboard';
            } catch (err) {
                console.error('Login failed:', err);
                errorBox.textContent = 'Unable to connect to server. Please try again.';
                errorBox.style.display = 'block';
                btn.disabled = false;
            }
        });
    }
});