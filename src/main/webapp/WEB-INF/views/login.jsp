<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sign In | Zielotech</title>

    <!-- Favicon -->
    <link rel="shortcut icon" type="image/x-icon" href="/assets/img/favicon-icon.png">

    <!-- Bootstrap CSS -->
    <link rel="stylesheet" href="/assets/css/bootstrap.min.css">

    <!-- Tabler Icons CSS -->
    <link rel="stylesheet" href="/assets/plugins/tabler-icons/tabler-icons.min.css">

    <!-- Inter Font -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">

    <style>
        :root {
            --brand-navy: #09172e;
            --brand-blue: #1d4ed8;
            --brand-cyan: #0ea5e9;
            --text-dark: #0f172a;
            --text-muted: #64748b;
            --border-color: #e2e8f0;
        }

        * {
            box-sizing: border-box;
        }

        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            margin: 0;
            min-height: 100vh;
            background-color: #ffffff;
            color: var(--text-dark);
        }

        .login-layout {
            display: flex;
            min-height: 100vh;
        }

        /* Left Form Section */
        .login-form-pane {
            flex: 1;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            padding: 32px 48px;
            background: #ffffff;
        }

        .brand-logo img {
            max-height: 44px;
            width: auto;
            object-fit: contain;
        }

        .login-box {
            width: 100%;
            max-width: 400px;
            margin: 0 auto;
        }

        .login-box h1 {
            font-size: 1.9rem;
            font-weight: 800;
            letter-spacing: -0.025em;
            color: var(--brand-navy);
            margin: 0 0 6px;
        }

        .login-subtitle {
            font-size: 0.92rem;
            color: var(--text-muted);
            margin: 0 0 30px;
        }

        .field-label {
            display: block;
            font-size: 0.82rem;
            font-weight: 600;
            color: #334155;
            margin-bottom: 7px;
        }

        .input-wrapper {
            display: flex;
            align-items: center;
            background-color: #f8fafc;
            border: 1.5px solid var(--border-color);
            border-radius: 12px;
            padding: 0 14px;
            transition: all 0.2s ease;
        }

        .input-wrapper:focus-within {
            background-color: #ffffff;
            border-color: var(--brand-blue);
            box-shadow: 0 0 0 4px rgba(29, 78, 216, 0.12);
        }

        .input-wrapper i.field-icon {
            font-size: 1.15rem;
            color: #94a3b8;
            transition: color 0.2s ease;
        }

        .input-wrapper:focus-within i.field-icon {
            color: var(--brand-blue);
        }

        .input-wrapper input {
            flex: 1;
            border: none;
            background: transparent;
            outline: none;
            padding: 12px 10px;
            font-size: 0.93rem;
            color: var(--text-dark);
        }

        .input-wrapper input::placeholder {
            color: #94a3b8;
        }

        .toggle-pwd-btn {
            border: none;
            background: transparent;
            color: #64748b;
            padding: 4px;
            cursor: pointer;
            font-size: 1.15rem;
            display: inline-flex;
            align-items: center;
            transition: color 0.2s ease;
        }

        .toggle-pwd-btn:hover {
            color: var(--text-dark);
        }

        .form-meta-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin: 18px 0 26px;
            font-size: 0.85rem;
        }

        .form-check-input:checked {
            background-color: var(--brand-blue);
            border-color: var(--brand-blue);
        }

        .forgot-link {
            color: var(--brand-blue);
            font-weight: 600;
            text-decoration: none;
        }

        .forgot-link:hover {
            text-decoration: underline;
        }

        .btn-signin {
            width: 100%;
            border: none;
            border-radius: 12px;
            padding: 13px 20px;
            background: linear-gradient(135deg, #1d4ed8 0%, #0ea5e9 100%);
            color: #ffffff;
            font-size: 0.95rem;
            font-weight: 600;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            cursor: pointer;
            box-shadow: 0 10px 22px -6px rgba(29, 78, 216, 0.45);
            transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease;
        }

        .btn-signin:hover {
            transform: translateY(-2px);
            box-shadow: 0 14px 26px -6px rgba(29, 78, 216, 0.55);
            opacity: 0.97;
        }

        .btn-signin i {
            transition: transform 0.2s ease;
        }

        .btn-signin:hover i {
            transform: translateX(4px);
        }

        .login-footer {
            font-size: 0.78rem;
            color: #94a3b8;
            text-align: center;
        }

        /* Right Corporate Showcase Section */
        .login-visual-pane {
            flex: 1.05;
            position: relative;
            overflow: hidden;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 48px;
            background: linear-gradient(135deg, #071326 0%, #0f2954 52%, #1d4ed8 100%);
            color: #ffffff;
        }

        /* Subtle Tech Grid Overlay */
        .login-visual-pane::before {
            content: "";
            position: absolute;
            inset: 0;
            background-image:
                linear-gradient(rgba(255, 255, 255, 0.045) 1px, transparent 1px),
                linear-gradient(90deg, rgba(255, 255, 255, 0.045) 1px, transparent 1px);
            background-size: 38px 38px;
            pointer-events: none;
        }

        /* Ambient Glowing Orbs */
        .glow-orb {
            position: absolute;
            border-radius: 50%;
            filter: blur(70px);
            pointer-events: none;
        }

        .orb-top {
            width: 340px;
            height: 340px;
            top: -90px;
            right: -70px;
            background: rgba(56, 189, 248, 0.32);
        }

        .orb-bottom {
            width: 300px;
            height: 300px;
            bottom: -90px;
            left: -60px;
            background: rgba(99, 102, 241, 0.28);
        }

        /* Frosted Glass Showcase Card */
        .visual-card {
            position: relative;
            z-index: 2;
            width: 100%;
            max-width: 440px;
            background: rgba(255, 255, 255, 0.08);
            border: 1px solid rgba(255, 255, 255, 0.16);
            backdrop-filter: blur(18px);
            border-radius: 24px;
            padding: 36px 34px;
            box-shadow: 0 24px 50px rgba(4, 12, 28, 0.35);
        }

        .visual-illustration {
            background: rgba(255, 255, 255, 0.95);
            border-radius: 16px;
            padding: 20px;
            margin-bottom: 26px;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .visual-illustration img {
            max-height: 210px;
            width: auto;
            max-width: 100%;
            object-fit: contain;
        }

        .visual-card h2 {
            font-size: 1.55rem;
            font-weight: 700;
            letter-spacing: -0.02em;
            margin: 0 0 8px;
            color: #ffffff;
        }

        .visual-card p {
            font-size: 0.9rem;
            color: #cbd5e1;
            margin: 0 0 22px;
            line-height: 1.5;
        }

        .portal-chips {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
        }

        .portal-chip {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 6px 12px;
            border-radius: 999px;
            background: rgba(255, 255, 255, 0.12);
            border: 1px solid rgba(255, 255, 255, 0.18);
            font-size: 0.76rem;
            font-weight: 600;
            color: #e0f2fe;
        }

        /* Responsive Mobile / Tablet */
        @media (max-width: 991.98px) {
            .login-visual-pane {
                display: none;
            }
            .login-form-pane {
                padding: 24px;
                background: linear-gradient(160deg, #eff6ff 0%, #ffffff 55%, #f1f5f9 100%);
            }
            .login-box {
                background: #ffffff;
                padding: 32px 26px;
                border-radius: 18px;
                box-shadow: 0 14px 34px rgba(15, 23, 42, 0.08);
            }
        }
    </style>
</head>
<body>

    <div class="login-layout">

        <!-- Left Side: Login Form -->
        <div class="login-form-pane">
            <div class="brand-logo">
                <a href="/login">
                    <img src="/assets/img/logo-zielotech.png" alt="Zielotech">
                </a>
            </div>

            <div class="login-box">
                <h1>Welcome Back</h1>
                <p class="login-subtitle">Sign in to Zielotech Portal Management</p>

                <form action="/portals" method="post">
                    <div class="mb-3">
                        <label class="field-label" for="username">Username or Email Address</label>
                        <div class="input-wrapper">
                            <i class="ti ti-mail field-icon"></i>
                            <input type="text" id="username" name="username" placeholder="name@zielotech.com" required>
                        </div>
                    </div>

                    <div class="mb-2">
                        <label class="field-label" for="password">Password</label>
                        <div class="input-wrapper">
                            <i class="ti ti-lock field-icon"></i>
                            <input type="password" id="password" name="password" placeholder="Enter your password" required>
                            <button type="button" class="toggle-pwd-btn" id="togglePwdBtn" aria-label="Toggle password visibility">
                                <i class="ti ti-eye-off" id="togglePwdIcon"></i>
                            </button>
                        </div>
                    </div>
<br>
                   
                    <button type="submit" class="btn-signin">
                        <span>Sign In</span>
                        <i class="ti ti-arrow-right"></i>
                    </button>
                </form>
            </div>

            <div class="login-footer">
                &copy; 2026 Zielotech Software Pvt. Ltd.
            </div>
        </div>

        <!-- Right Side: Corporate Visual Panel -->
        <div class="login-visual-pane">
           
                    <img src="/assets/img/authentication/authentication-01.svg" alt="Zielotech Enterprise Platform">
                
        </div>

    </div>

    <!-- Bootstrap JS -->
    <script src="/assets/js/bootstrap.bundle.min.js"></script>
    <script>
        document.getElementById('togglePwdBtn').addEventListener('click', function () {
            const pwdInput = document.getElementById('password');
            const icon = document.getElementById('togglePwdIcon');
            const isHidden = pwdInput.type === 'password';
            pwdInput.type = isHidden ? 'text' : 'password';
            icon.className = isHidden ? 'ti ti-eye' : 'ti ti-eye-off';
        });
    </script>
</body>
</html>
