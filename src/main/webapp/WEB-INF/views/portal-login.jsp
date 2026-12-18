<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${portalName} - Sign In</title>

    <!-- Leading slash ensures assets load on /superadmin/login, /client/login, /zp/login -->
    <link rel="stylesheet" href="/assets/css/bootstrap.min.css">

    <!-- Inter Font -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">

    <style>
        * {
            box-sizing: border-box;
        }

        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            margin: 0;
            min-height: 100vh;
            background: #ffffff;
            color: #0f172a;
        }

        /* Portal Color Themes (matches portals.jsp) */
        .theme-superadmin {
            --grad: linear-gradient(135deg, #1e3a8a 0%, #2563eb 55%, #0ea5e9 100%);
            --accent: #1d4ed8;
            --soft-bg: #eff6ff;
            --ring: rgba(37, 99, 235, 0.16);
        }

        .theme-client {
            --grad: linear-gradient(135deg, #065f46 0%, #0d9488 55%, #2dd4bf 100%);
            --accent: #0f766e;
            --soft-bg: #f0fdfa;
            --ring: rgba(13, 148, 136, 0.16);
        }

        .theme-zp {
            --grad: linear-gradient(135deg, #312e81 0%, #4338ca 55%, #6366f1 100%);
            --accent: #4338ca;
            --soft-bg: #eef2ff;
            --ring: rgba(67, 56, 202, 0.16);
        }

        /* Split Screen Wrapper */
        .split-wrapper {
            display: flex;
            min-height: 100vh;
        }

        /* Left Form Pane */
        .login-pane {
            flex: 1;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            padding: 28px 44px;
            background: #ffffff;
        }

        .back-link {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            font-size: 0.86rem;
            font-weight: 600;
            color: #64748b;
            text-decoration: none;
            transition: color 0.2s ease;
        }

        .back-link:hover {
            color: var(--accent);
        }

        .form-container {
            width: 100%;
            max-width: 390px;
            margin: 0 auto;
        }

        .portal-pill {
            display: inline-flex;
            align-items: center;
            gap: 7px;
            padding: 6px 12px;
            border-radius: 999px;
            background: var(--soft-bg);
            color: var(--accent);
            font-size: 0.74rem;
            font-weight: 700;
            letter-spacing: 0.05em;
            text-transform: uppercase;
            margin-bottom: 16px;
        }

        .pill-dot {
            width: 7px;
            height: 7px;
            border-radius: 50%;
            background: var(--accent);
        }

        .login-heading {
            font-size: 1.85rem;
            font-weight: 800;
            color: #0f172a;
            letter-spacing: -0.02em;
            margin: 0 0 6px;
        }

        .login-sub {
            font-size: 0.9rem;
            color: #64748b;
            margin: 0 0 28px;
        }

        .field-label {
            font-size: 0.82rem;
            font-weight: 600;
            color: #334155;
            margin-bottom: 6px;
            display: block;
        }

        .input-shell {
            display: flex;
            align-items: center;
            border: 1.5px solid #e2e8f0;
            border-radius: 10px;
            padding: 0 12px;
            background: #f8fafc;
            transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
        }

        .input-shell:focus-within {
            background: #ffffff;
            border-color: var(--accent);
            box-shadow: 0 0 0 4px var(--ring);
        }

        .input-shell input {
            border: none;
            background: transparent;
            outline: none;
            width: 100%;
            padding: 11px 8px;
            font-size: 0.92rem;
            color: #0f172a;
        }

        .toggle-btn {
            border: none;
            background: transparent;
            color: #64748b;
            cursor: pointer;
            padding: 4px;
            display: flex;
            align-items: center;
        }

        .toggle-btn:hover {
            color: #0f172a;
        }

        .btn-signin {
            width: 100%;
            border: none;
            border-radius: 10px;
            padding: 12px 18px;
            background: var(--grad);
            color: #ffffff;
            font-size: 0.95rem;
            font-weight: 600;
            cursor: pointer;
            box-shadow: 0 8px 20px -6px rgba(15, 23, 42, 0.28);
            transition: transform 0.2s ease, opacity 0.2s ease;
        }

        .btn-signin:hover {
            opacity: 0.95;
            transform: translateY(-1px);
        }

        /* Right Visual Showcase Pane */
        .visual-pane {
            flex: 1;
            background: var(--grad);
            position: relative;
            overflow: hidden;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 48px;
            color: #ffffff;
        }

        .visual-pane::before,
        .visual-pane::after {
            content: "";
            position: absolute;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.10);
        }

        .visual-pane::before {
            width: 420px;
            height: 420px;
            top: -120px;
            right: -100px;
        }

        .visual-pane::after {
            width: 320px;
            height: 320px;
            bottom: -100px;
            left: -80px;
        }

        .visual-card {
            position: relative;
            z-index: 2;
            max-width: 400px;
            text-align: center;
            background: rgba(255, 255, 255, 0.12);
            border: 1px solid rgba(255, 255, 255, 0.22);
            backdrop-filter: blur(14px);
            border-radius: 24px;
            padding: 44px 36px;
        }

        .visual-icon-circle {
            width: 78px;
            height: 78px;
            border-radius: 22px;
            background: #ffffff;
            margin: 0 auto 22px;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 14px 30px rgba(15, 23, 42, 0.18);
        }

        .visual-card h2 {
            font-size: 1.75rem;
            font-weight: 800;
            margin: 0 0 10px;
            color: #ffffff;
        }

        .visual-card p {
            font-size: 0.95rem;
            color: rgba(255, 255, 255, 0.85);
            margin: 0;
        }

        .pane-footer {
            font-size: 0.78rem;
            color: #94a3b8;
            text-align: center;
        }

        @media (max-width: 991.98px) {
            .visual-pane { display: none; }
            .login-pane { padding: 24px 20px; }
        }
    </style>
</head>
<body class="${themeClass}">

    <div class="split-wrapper">

        <!-- Left Side: Login Form -->
        <div class="login-pane">
            <div class="d-flex align-items-center justify-content-between">
                <a href="/portals" class="back-link">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
                    <span>All Portals</span>
                </a>
                <span class="fw-bold" style="color: var(--accent); font-size: 1.05rem;">EMS</span>
            </div>

            <div class="form-container">
                <div class="portal-pill">
                    <span class="pill-dot"></span>
                    <span>${portalCode}</span>
                </div>

                <h1 class="login-heading">Sign In</h1>
                <p class="login-sub">Access the ${portalName}</p>

                <!-- Submits directly to the respective portal dashboard -->
                <form action="/superadmin/dashboard" method="post">
                    <div class="mb-3">
                        <label class="field-label" for="email">Email Address</label>
                        <div class="input-shell">
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                            <input type="email" id="email" name="email" placeholder="name@company.com" required>
                        </div>
                    </div>

                    <div class="mb-3">
                        <label class="field-label" for="password">Password</label>
                        <div class="input-shell">
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                            <input type="password" id="password" name="password" placeholder="Enter your password" required>
                            <button type="button" class="toggle-btn" id="togglePwd" aria-label="Show password">
                                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                            </button>
                        </div>
                    </div>

                    <div class="d-flex justify-content-between align-items-center mb-4">
                        <div class="form-check">
                            <input class="form-check-input" type="checkbox" id="rememberMe">
                            <label class="form-check-label small text-muted" for="rememberMe">Remember me</label>
                        </div>
                        <a href="javascript:void(0);" class="small fw-semibold text-decoration-none" style="color: var(--accent);">Forgot password?</a>
                    </div>

                    <button type="submit" class="btn-signin">Sign In to ${portalName}</button>
                </form>
            </div>

            <div class="pane-footer">&copy; 2026 Enterprise Management System</div>
        </div>

        <!-- Right Side: Portal Visual Panel -->
        <div class="visual-pane">
            <div class="visual-card">
                <div class="visual-icon-circle">
                    <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                        <polyline points="9 12 11 14 15 10"/>
                    </svg>
                </div>
                <h2>${portalName}</h2>
                <p>${portalTagline}</p>
            </div>
        </div>

    </div>

    <script src="/assets/js/bootstrap.bundle.min.js"></script>
    <script>
        document.getElementById('togglePwd').addEventListener('click', function () {
            const pwd = document.getElementById('password');
            pwd.type = pwd.type === 'password' ? 'text' : 'password';
        });
    </script>
</body>
</html>
