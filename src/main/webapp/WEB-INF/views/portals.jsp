<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Select Your Portal - EMS</title>

    <!-- Bootstrap CSS -->
    <link rel="stylesheet" href="assets/css/bootstrap.min.css">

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
            min-height: 100vh;
            margin: 0;
            display: flex;
            flex-direction: column;
            color: #0f172a;
            background-color: #eef3fb;
            background-image:
                radial-gradient(at 0% 0%, rgba(37, 99, 235, 0.14) 0px, transparent 48%),
                radial-gradient(at 100% 0%, rgba(14, 165, 233, 0.14) 0px, transparent 48%),
                radial-gradient(at 50% 100%, rgba(99, 102, 241, 0.10) 0px, transparent 55%);
        }

        /* Sleek Glass Navbar */
        .ems-navbar {
            background: rgba(255, 255, 255, 0.85);
            backdrop-filter: blur(12px);
            border-bottom: 1px solid rgba(226, 232, 240, 0.85);
            padding: 12px 40px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            position: sticky;
            top: 0;
            z-index: 1030;
        }

        .ems-brand {
            display: inline-flex;
            align-items: center;
            gap: 10px;
            text-decoration: none;
        }

        .ems-brand-name {
            font-size: 1.25rem;
            font-weight: 800;
            color: #1648a8;
            letter-spacing: 0.02em;
        }

        .user-pill {
            display: inline-flex;
            align-items: center;
            gap: 9px;
            padding: 5px 14px 5px 6px;
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-radius: 999px;
            color: #0f172a;
            text-decoration: none;
            font-size: 0.86rem;
            font-weight: 600;
            box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04);
            transition: all 0.2s ease;
        }

        .user-pill:hover {
            border-color: #93c5fd;
            color: #1d4ed8;
        }

        .user-pill::after {
            display: none !important;
        }

        .user-avatar {
            width: 30px;
            height: 30px;
            border-radius: 50%;
            background: linear-gradient(135deg, #2563eb, #0f172a);
            color: #ffffff;
            font-size: 0.75rem;
            font-weight: 700;
            display: inline-flex;
            align-items: center;
            justify-content: center;
        }

        /* Centered Stage */
        .portal-stage {
            flex: 1;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 32px 24px 48px;
        }

        .portal-container {
            width: 100%;
            max-width: 1040px;
        }

        .stage-header {
            text-align: center;
            margin-bottom: 38px;
        }

        .stage-header h1 {
            font-size: 2.15rem;
            font-weight: 800;
            color: #0b1f3a;
            letter-spacing: -0.025em;
            margin: 0 0 8px;
        }

        .stage-header p {
            font-size: 0.96rem;
            color: #64748b;
            margin: 0;
        }

        /* Visual Minimal Cards */
        .portal-card {
            background: #ffffff;
            border-radius: 20px;
            overflow: hidden;
            border: 1px solid rgba(255, 255, 255, 0.9);
            box-shadow: 0 14px 34px -10px rgba(15, 23, 42, 0.10), 0 4px 12px -4px rgba(15, 23, 42, 0.04);
            transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease;
            height: 100%;
            display: flex;
            flex-direction: column;
            text-align: center;
            text-decoration: none;
            color: inherit;
        }

        .portal-card:hover {
            transform: translateY(-9px);
            box-shadow: 0 26px 48px -12px rgba(15, 23, 42, 0.18);
            color: inherit;
        }

        /* Decorative Gradient Header Banner inside each Card */
        .card-banner {
            height: 126px;
            position: relative;
            overflow: hidden;
            background: var(--card-grad);
        }

        .card-banner::before,
        .card-banner::after {
            content: "";
            position: absolute;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.13);
        }

        .card-banner::before {
            width: 150px;
            height: 150px;
            top: -55px;
            right: -35px;
        }

        .card-banner::after {
            width: 110px;
            height: 110px;
            bottom: -45px;
            left: -25px;
        }

        .card-superadmin {
            --card-grad: linear-gradient(135deg, #1e3a8a 0%, #2563eb 58%, #0ea5e9 100%);
            --soft-bg: #eff6ff;
            --accent: #1d4ed8;
        }

        .card-client {
            --card-grad: linear-gradient(135deg, #065f46 0%, #0d9488 58%, #2dd4bf 100%);
            --soft-bg: #f0fdfa;
            --accent: #0f766e;
        }

        .card-zp {
            --card-grad: linear-gradient(135deg, #312e81 0%, #4338ca 58%, #6366f1 100%);
            --soft-bg: #eef2ff;
            --accent: #4338ca;
        }

        /* Floating Center Icon */
        .floating-icon {
            width: 74px;
            height: 74px;
            margin: -37px auto 18px;
            border-radius: 20px;
            background: #ffffff;
            position: relative;
            z-index: 2;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 10px 24px rgba(15, 23, 42, 0.12);
            transition: transform 0.28s ease;
        }

        .portal-card:hover .floating-icon {
            transform: scale(1.07);
        }

        .card-content {
            padding: 0 28px 30px;
            display: flex;
            flex-direction: column;
            flex: 1;
            justify-content: space-between;
        }

        .portal-title {
            font-size: 1.38rem;
            font-weight: 700;
            color: #0f172a;
            margin: 0 0 6px;
        }

        .portal-tagline {
            font-size: 0.88rem;
            color: #64748b;
            margin: 0 0 26px;
        }

        .btn-enter {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            width: 100%;
            padding: 12px 18px;
            border-radius: 12px;
            background: var(--soft-bg);
            color: var(--accent);
            font-size: 0.92rem;
            font-weight: 600;
            transition: all 0.25s ease;
        }

        .portal-card:hover .btn-enter {
            background: var(--card-grad);
            color: #ffffff;
            box-shadow: 0 8px 18px rgba(15, 23, 42, 0.16);
        }

        .btn-enter svg {
            transition: transform 0.25s ease;
        }

        .portal-card:hover .btn-enter svg {
            transform: translateX(4px);
        }

        /* Minimal Footer */
        .ems-footer {
            text-align: center;
            padding: 14px 20px;
            font-size: 0.78rem;
            color: #64748b;
        }

        @media (max-width: 767.98px) {
            .ems-navbar { padding: 12px 18px; }
            .stage-header h1 { font-size: 1.65rem; }
            .card-banner { height: 100px; }
        }
    </style>
</head>
<body>

    <!-- Top Navigation -->
    <header class="ems-navbar">
        <a href="/portals" class="ems-brand">
            <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
                <rect width="36" height="36" rx="10" fill="url(#emsGrad)"/>
                <circle cx="18" cy="18" r="3.6" fill="#ffffff"/>
                <circle cx="18" cy="9" r="2.1" fill="#bae6fd"/>
                <circle cx="18" cy="27" r="2.1" fill="#bae6fd"/>
                <circle cx="9" cy="18" r="2.1" fill="#bae6fd"/>
                <circle cx="27" cy="18" r="2.1" fill="#bae6fd"/>
                <path d="M18 11.2V14.4M18 21.6V24.8M11.2 18H14.4M21.6 18H24.8" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>
                <defs>
                    <linearGradient id="emsGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                        <stop stop-color="#1d4ed8"/>
                        <stop offset="1" stop-color="#0ea5e9"/>
                    </linearGradient>
                </defs>
            </svg>
            <span class="ems-brand-name">EMS</span>
        </a>

        <div class="dropdown">
            <a href="javascript:void(0);" class="user-pill dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
                <span class="user-avatar">AU</span>
                <span class="d-none d-sm-inline">Welcome, User</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
            </a>
            <ul class="dropdown-menu dropdown-menu-end shadow border-0 mt-2 py-2" style="min-width: 180px; border-radius: 12px;">
                <li><a class="dropdown-item py-2 small" href="/profile">My Profile</a></li>
                <li><hr class="dropdown-divider my-1"></li>
                <li><a class="dropdown-item py-2 small text-danger" href="/login">Sign Out</a></li>
            </ul>
        </div>
    </header>

    <!-- Main Centered Portal Cards -->
    <main class="portal-stage">
        <div class="portal-container">
            <div class="stage-header">
                <h1>Select Your Portal</h1>
                <p>Choose your workspace to continue</p>
            </div>

            <div class="row g-4 align-items-stretch">

                <!-- 1. Superadmin -->
                <div class="col-12 col-md-4">
                    <a href="/superadmin/login" class="portal-card card-superadmin">
                        <div class="card-banner"></div>
                        <div class="floating-icon">
                            <svg width="36" height="36" viewBox="0 0 64 64" fill="none">
                                <circle cx="28" cy="20" r="10" fill="#2563eb"/>
                                <path d="M12 48C12 39.16 19.16 32 28 32C32.4 32 36.38 33.77 39.28 36.64C36.6 38.7 34.8 41.9 34.8 45.6C34.8 47.2 35.15 48.7 35.78 50H12V48Z" fill="#2563eb"/>
                                <circle cx="46" cy="45" r="11" fill="#0ea5e9"/>
                                <circle cx="46" cy="45" r="3.2" fill="#ffffff"/>
                            </svg>
                        </div>
                        <div class="card-content">
                            <div>
                                <h3 class="portal-title">Superadmin</h3>
                                <p class="portal-tagline">System &amp; Role Administration</p>
                            </div>
                            <span class="btn-enter">
                                <span>Open Portal</span>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                            </span>
                        </div>
                    </a>
                </div>

                <!-- 2. Client -->
                <div class="col-12 col-md-4">
                    <a href="/client/login" class="portal-card card-client">
                        <div class="card-banner"></div>
                        <div class="floating-icon">
                            <svg width="36" height="36" viewBox="0 0 64 64" fill="none">
                                <circle cx="32" cy="32" r="24" fill="#0d9488"/>
                                <circle cx="32" cy="24" r="8" fill="#ffffff"/>
                                <path d="M18.5 46.5C21 40.2 26 36 32 36C38 36 43 40.2 45.5 46.5C41.9 50.1 37.2 52.3 32 52.3C26.8 52.3 22.1 50.1 18.5 46.5Z" fill="#ffffff"/>
                            </svg>
                        </div>
                        <div class="card-content">
                            <div>
                                <h3 class="portal-title">Client</h3>
                                <p class="portal-tagline">Services &amp; Applications</p>
                            </div>
                            <span class="btn-enter">
                                <span>Open Portal</span>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                            </span>
                        </div>
                    </a>
                </div>

                <!-- 3. ZP -->
                <div class="col-12 col-md-4">
                    <a href="/zp/login" class="portal-card card-zp">
                        <div class="card-banner"></div>
                        <div class="floating-icon">
                            <svg width="36" height="36" viewBox="0 0 64 64" fill="none">
                                <rect x="14" y="10" width="24" height="44" rx="2.5" fill="#4338ca"/>
                                <rect x="38" y="22" width="14" height="32" rx="2" fill="#6366f1"/>
                                <rect x="19" y="17" width="5" height="5" rx="1" fill="#ffffff"/>
                                <rect x="28" y="17" width="5" height="5" rx="1" fill="#ffffff"/>
                                <rect x="19" y="26" width="5" height="5" rx="1" fill="#ffffff"/>
                                <rect x="28" y="26" width="5" height="5" rx="1" fill="#ffffff"/>
                                <rect x="23" y="42" width="6" height="12" rx="1" fill="#e0e7ff"/>
                                <rect x="42" y="29" width="6" height="5" rx="1" fill="#ffffff"/>
                                <rect x="42" y="38" width="6" height="5" rx="1" fill="#ffffff"/>
                            </svg>
                        </div>
                        <div class="card-content">
                            <div>
                                <h3 class="portal-title">ZP</h3>
                                <p class="portal-tagline">Departments &amp; Records</p>
                            </div>
                            <span class="btn-enter">
                                <span>Open Portal</span>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                            </span>
                        </div>
                    </a>
                </div>

            </div>
        </div>
    </main>

    <!-- Minimal Footer -->
    <footer class="ems-footer">
        &copy; 2026 Enterprise Management System
    </footer>

    <!-- Bootstrap Core JS -->
    <script src="assets/js/bootstrap.bundle.min.js"></script>
</body>
</html>
