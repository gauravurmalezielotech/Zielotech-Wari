<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<jsp:include page="/WEB-INF/views/fragments/header.jsp"><jsp:param name="pageTitle" value="View Reports" /></jsp:include>
<jsp:include page="/WEB-INF/views/fragments/topbar.jsp" />
<jsp:include page="/WEB-INF/views/fragments/sidebar-client.jsp"><jsp:param name="activeMenu" value="reports" /></jsp:include>

<style>
	/* ==================== VIBRANT HERO BANNER ==================== */
	.rp-hero-banner {
		background:
			radial-gradient(circle at 86% 18%, rgba(129, 140, 248, 0.45) 0%, transparent 46%),
			radial-gradient(circle at 12% 88%, rgba(14, 165, 233, 0.28) 0%, transparent 44%),
			linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 52%, #4f46e5 100%);
		border-radius: 18px;
		padding: 22px 26px;
		color: #ffffff;
		position: relative;
		overflow: hidden;
		box-shadow: 0 16px 34px rgba(30, 58, 138, 0.2);
		border: 1px solid rgba(255, 255, 255, 0.12);
	}
	.rp-hero-banner::before {
		content: "";
		position: absolute;
		inset: 0;
		background-image: radial-gradient(rgba(255, 255, 255, 0.09) 1px, transparent 1px);
		background-size: 20px 20px;
		pointer-events: none;
	}
	.rp-hero-inner {
		position: relative;
		z-index: 2;
	}
	.rp-vendor-pill {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		background: rgba(255, 255, 255, 0.16);
		backdrop-filter: blur(8px);
		border: 1px solid rgba(255, 255, 255, 0.26);
		color: #ffffff;
		font-size: 0.76rem;
		font-weight: 700;
		padding: 4px 12px;
		border-radius: 999px;
	}
	.rp-hero-glass-btn {
		background: rgba(255, 255, 255, 0.14);
		color: #ffffff;
		border: 1px solid rgba(255, 255, 255, 0.3);
		border-radius: 10px;
		font-weight: 600;
		font-size: 0.82rem;
		padding: 8px 15px;
		transition: all 0.18s ease;
	}
	.rp-hero-glass-btn:hover {
		background: rgba(255, 255, 255, 0.26);
		color: #ffffff;
		transform: translateY(-1px);
	}
	.rp-hero-export-btn {
		background: linear-gradient(135deg, #10b981 0%, #059669 100%);
		border: none;
		color: #ffffff;
		border-radius: 10px;
		padding: 8px 17px;
		font-weight: 700;
		font-size: 0.82rem;
		box-shadow: 0 8px 18px rgba(16, 185, 129, 0.34);
		transition: all 0.18s ease;
	}
	.rp-hero-export-btn:hover {
		color: #ffffff;
		filter: brightness(1.06);
		transform: translateY(-1px);
	}
	.rp-outline-btn {
		background: #ffffff;
		color: #1e3a8a;
		border: 1.5px solid #c7d2fe;
		border-radius: 10px;
		font-weight: 600;
		font-size: 0.82rem;
		padding: 7px 14px;
		transition: all 0.18s ease;
	}
	.rp-outline-btn:hover {
		background: #eef2ff;
		color: #1e3a8a;
		border-color: #4338ca;
	}
	.rp-primary-btn {
		background: linear-gradient(135deg, #1e3a8a 0%, #4f46e5 100%);
		border: none;
		color: #ffffff;
		border-radius: 10px;
		padding: 8px 16px;
		font-weight: 600;
		font-size: 0.82rem;
		box-shadow: 0 6px 16px rgba(67, 56, 202, 0.25);
		transition: all 0.16s ease;
	}
	.rp-primary-btn:hover {
		color: #ffffff;
		transform: translateY(-1px);
	}

	/* ==================== COLORFUL KPI CARDS ==================== */
	.rp-kpi-card {
		border-radius: 16px;
		position: relative;
		overflow: hidden;
		border: 1px solid #e2e8f0;
		box-shadow: 0 6px 18px rgba(15, 23, 42, 0.05);
		transition: transform 0.18s ease, box-shadow 0.18s ease;
	}
	.rp-kpi-card::before {
		content: "";
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		height: 4px;
	}
	.rp-kpi-card:hover {
		transform: translateY(-3px);
		box-shadow: 0 14px 28px rgba(15, 23, 42, 0.1);
	}
	.rp-kpi-card.kpi-indigo {
		background: linear-gradient(145deg, #ffffff 0%, #eef2ff 100%);
		border-color: #c7d2fe;
	}
	.rp-kpi-card.kpi-indigo::before { background: linear-gradient(90deg, #3730a3, #6366f1); }

	.rp-kpi-card.kpi-emerald {
		background: linear-gradient(145deg, #ffffff 0%, #ecfdf5 100%);
		border-color: #a7f3d0;
	}
	.rp-kpi-card.kpi-emerald::before { background: linear-gradient(90deg, #047857, #10b981); }

	.rp-kpi-card.kpi-sky {
		background: linear-gradient(145deg, #ffffff 0%, #eff6ff 100%);
		border-color: #bfdbfe;
	}
	.rp-kpi-card.kpi-sky::before { background: linear-gradient(90deg, #1d4ed8, #0ea5e9); }

	.rp-kpi-card.kpi-amber {
		background: linear-gradient(145deg, #ffffff 0%, #fff7ed 100%);
		border-color: #fed7aa;
	}
	.rp-kpi-card.kpi-amber::before { background: linear-gradient(90deg, #ea580c, #f59e0b); }

	.rp-kpi-icon {
		width: 48px;
		height: 48px;
		border-radius: 13px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 21px;
		color: #ffffff;
		flex-shrink: 0;
	}
	.rp-kpi-indigo  { background: linear-gradient(135deg, #3730a3, #6366f1); box-shadow: 0 8px 16px rgba(79, 70, 229, 0.28); }
	.rp-kpi-emerald { background: linear-gradient(135deg, #059669, #10b981); box-shadow: 0 8px 16px rgba(16, 185, 129, 0.28); }
	.rp-kpi-sky     { background: linear-gradient(135deg, #1d4ed8, #0ea5e9); box-shadow: 0 8px 16px rgba(14, 165, 233, 0.28); }
	.rp-kpi-amber   { background: linear-gradient(135deg, #ea580c, #f59e0b); box-shadow: 0 8px 16px rgba(245, 158, 11, 0.28); }

	.rp-kpi-num {
		font-size: 1.65rem;
		font-weight: 800;
		color: #0f172a;
		line-height: 1.1;
	}
	.rp-kpi-pill {
		font-size: 11px;
		font-weight: 700;
		padding: 2px 8px;
		border-radius: 999px;
	}
	.rp-kpi-pill.pill-green  { background: #d1fae5; color: #047857; }
	.rp-kpi-pill.pill-sky    { background: #dbeafe; color: #1d4ed8; }
	.rp-kpi-pill.pill-amber  { background: #ffedd5; color: #c2410c; }
	.rp-kpi-pill.pill-indigo { background: #e0e7ff; color: #3730a3; }

	/* ==================== COLOR-CODED SEGMENTED TABS ==================== */
	.rp-tabs-bar {
		background: #ffffff;
		border: 1px solid #dbe2ea;
		border-radius: 15px;
		padding: 6px;
		display: inline-flex;
		flex-wrap: wrap;
		gap: 6px;
		box-shadow: 0 6px 16px rgba(15, 23, 42, 0.05);
	}
	.rp-tab-btn {
		border: 1px solid transparent;
		background: #f8fafc;
		color: #334155;
		font-size: 0.82rem;
		font-weight: 700;
		padding: 8px 15px;
		border-radius: 10px;
		display: inline-flex;
		align-items: center;
		gap: 7px;
		transition: all 0.18s ease;
	}
	.rp-tab-btn:hover {
		background: #eef2ff;
		color: #1e3a8a;
		border-color: #c7d2fe;
	}
	.rp-tab-btn[data-tab="work"] i     { color: #2563eb; }
	.rp-tab-btn[data-tab="projects"] i { color: #7c3aed; }
	.rp-tab-btn[data-tab="sites"] i    { color: #059669; }
	.rp-tab-btn[data-tab="admins"] i   { color: #ea580c; }

	.rp-tab-btn.active {
		color: #ffffff;
		border-color: transparent;
	}
	.rp-tab-btn.active i {
		color: #ffffff !important;
	}
	.rp-tab-btn.active[data-tab="work"] {
		background: linear-gradient(135deg, #1d4ed8 0%, #4f46e5 100%);
		box-shadow: 0 6px 16px rgba(37, 99, 235, 0.3);
	}
	.rp-tab-btn.active[data-tab="projects"] {
		background: linear-gradient(135deg, #4338ca 0%, #7c3aed 100%);
		box-shadow: 0 6px 16px rgba(124, 58, 237, 0.3);
	}
	.rp-tab-btn.active[data-tab="sites"] {
		background: linear-gradient(135deg, #0f766e 0%, #10b981 100%);
		box-shadow: 0 6px 16px rgba(16, 185, 129, 0.3);
	}
	.rp-tab-btn.active[data-tab="admins"] {
		background: linear-gradient(135deg, #c2410c 0%, #f59e0b 100%);
		box-shadow: 0 6px 16px rgba(234, 88, 12, 0.3);
	}
	.rp-tab-badge {
		font-size: 10.5px;
		font-weight: 800;
		padding: 1px 8px;
		border-radius: 999px;
		background: #e2e8f0;
		color: #334155;
	}
	.rp-tab-btn.active .rp-tab-badge {
		background: rgba(255, 255, 255, 0.24);
		color: #ffffff;
	}

	/* ==================== MAIN REPORT CARD & DYNAMIC BANNER ==================== */
	.rp-card {
		border: 1px solid #dbe2ea;
		border-radius: 16px;
		overflow: hidden;
		box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
		background: #ffffff;
	}
	.rp-card-banner {
		padding: 15px 22px;
		color: #ffffff;
		transition: background 0.25s ease;
	}
	.rp-card-banner.theme-work     { background: linear-gradient(135deg, #0b1f3a 0%, #1d4ed8 60%, #4f46e5 100%); }
	.rp-card-banner.theme-projects { background: linear-gradient(135deg, #1e1b4b 0%, #4338ca 58%, #7c3aed 100%); }
	.rp-card-banner.theme-sites    { background: linear-gradient(135deg, #064e3b 0%, #0f766e 58%, #10b981 100%); }
	.rp-card-banner.theme-admins   { background: linear-gradient(135deg, #7c2d12 0%, #c2410c 58%, #f59e0b 100%); }

	.rp-card-header-grad {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4f46e5 100%);
		color: #ffffff;
		padding: 15px 22px;
	}
	.rp-header-icon {
		width: 40px;
		height: 40px;
		border-radius: 11px;
		background: rgba(255, 255, 255, 0.18);
		border: 1px solid rgba(255, 255, 255, 0.28);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 20px;
		color: #ffffff;
		flex-shrink: 0;
	}
	.rp-count-pill {
		background: rgba(255, 255, 255, 0.22);
		color: #ffffff;
		border: 1px solid rgba(255, 255, 255, 0.3);
		font-size: 0.74rem;
		font-weight: 800;
		padding: 3px 10px;
		border-radius: 999px;
	}
	.rp-toolbar {
		background: #f8fafc;
		border-bottom: 1px solid #e2e8f0;
		padding: 12px 22px;
	}
	.rp-toolbar .form-control,
	.rp-toolbar .form-select {
		border-color: #cbd5e1;
		border-radius: 8px;
	}
	.rp-toolbar .form-control:focus,
	.rp-toolbar .form-select:focus {
		border-color: #4f46e5;
		box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.14);
	}

	/* Table / Gallery Switcher */
	.rp-view-toggle {
		display: inline-flex;
		background: #e2e8f0;
		border-radius: 9px;
		padding: 3px;
	}
	.rp-view-btn {
		border: none;
		background: transparent;
		color: #475569;
		font-size: 0.77rem;
		font-weight: 700;
		padding: 5px 11px;
		border-radius: 7px;
		display: inline-flex;
		align-items: center;
		gap: 5px;
		transition: all 0.16s ease;
	}
	.rp-view-btn.active {
		background: linear-gradient(135deg, #1e3a8a, #4f46e5);
		color: #ffffff;
		box-shadow: 0 3px 8px rgba(67, 56, 202, 0.28);
	}

	/* ==================== TABLE STYLING ==================== */
	.rp-table thead th {
		background: linear-gradient(180deg, #eef2ff 0%, #e0e7ff 100%);
		color: #1e3a8a;
		font-size: 0.73rem;
		font-weight: 800;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		border-bottom: 1.5px solid #c7d2fe;
		padding: 13px 15px;
		white-space: nowrap;
	}
	.rp-table tbody td {
		padding: 14px 15px;
		vertical-align: middle;
		border-color: #f1f5f9;
		white-space: normal;
	}
	.rp-table tbody tr:nth-child(even) {
		background: #fafbff;
	}
	.rp-table tbody tr:hover {
		background: #eef2ff;
	}

	/* ==================== COLORFUL DATA PILLS & BADGES ==================== */
	.rp-work-id {
		font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
		font-size: 0.8rem;
		font-weight: 800;
		color: #4338ca;
		background: linear-gradient(135deg, #eef2ff, #e0e7ff);
		border: 1px solid #a5b4fc;
		border-radius: 8px;
		padding: 4px 10px;
		display: inline-block;
		white-space: nowrap;
	}
	.rp-photo-btn {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-size: 0.78rem;
		font-weight: 700;
		padding: 5px 12px;
		border-radius: 8px;
		background: linear-gradient(135deg, #059669 0%, #10b981 100%);
		color: #ffffff;
		border: none;
		cursor: pointer;
		box-shadow: 0 4px 10px rgba(16, 185, 129, 0.25);
		transition: all 0.16s ease;
		white-space: nowrap;
	}
	.rp-photo-btn:hover {
		filter: brightness(1.06);
		transform: translateY(-1px);
	}
	.rp-map-link {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		font-size: 0.78rem;
		font-weight: 700;
		padding: 5px 12px;
		border-radius: 8px;
		background: #eff6ff;
		color: #1d4ed8;
		border: 1px solid #93c5fd;
		text-decoration: none;
		transition: all 0.16s ease;
		white-space: nowrap;
	}
	.rp-map-link:hover {
		background: #1d4ed8;
		color: #ffffff;
		border-color: #1d4ed8;
	}
	.rp-map-link i { color: #e11d48; transition: color 0.16s ease; }
	.rp-map-link:hover i { color: #ffffff; }

	.rp-city-chip {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		font-size: 0.77rem;
		font-weight: 700;
		padding: 4px 10px;
		border-radius: 8px;
		background: #f0f9ff;
		color: #0369a1;
		border: 1px solid #bae6fd;
	}
	.rp-qty-pill {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		font-size: 0.78rem;
		font-weight: 800;
		color: #b45309;
		background: #fffbeb;
		border: 1px solid #fcd34d;
		border-radius: 8px;
		padding: 4px 10px;
	}
	.rp-code-tag {
		font-size: 11px;
		font-weight: 700;
		color: #4338ca;
		background: #e0e7ff;
		border: 1px solid #a5b4fc;
		border-radius: 6px;
		padding: 2px 7px;
		display: inline-block;
	}
	.rp-avatar-badge {
		width: 34px;
		height: 34px;
		border-radius: 10px;
		background: linear-gradient(135deg, #4338ca, #7c3aed);
		color: #ffffff;
		font-size: 0.75rem;
		font-weight: 800;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		box-shadow: 0 4px 10px rgba(124, 58, 237, 0.24);
	}
	.rp-avatar-amber {
		background: linear-gradient(135deg, #ea580c, #f59e0b);
		box-shadow: 0 4px 10px rgba(234, 88, 12, 0.24);
	}

	/* Project Report Badges, Coverage Chips & Distinct Service Colors */
	.rp-prj-icon {
		width: 40px;
		height: 40px;
		border-radius: 11px;
		background: linear-gradient(135deg, #1e3a8a, #6366f1);
		color: #ffffff;
		font-size: 18px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		box-shadow: 0 6px 14px rgba(67, 56, 202, 0.28);
	}
	.rp-site-icon {
		width: 36px;
		height: 36px;
		border-radius: 10px;
		background: linear-gradient(135deg, #0f766e, #10b981);
		color: #ffffff;
		font-size: 17px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		box-shadow: 0 5px 12px rgba(16, 185, 129, 0.24);
	}
	.rp-event-pill {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		font-size: 11px;
		font-weight: 700;
		padding: 2px 9px;
		border-radius: 6px;
		background: #eff6ff;
		color: #1d4ed8;
		border: 1px solid #93c5fd;
	}

	/* Distinct Service Tag Color Palettes */
	.rp-svc-pill {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		font-size: 11px;
		font-weight: 700;
		padding: 3px 9px;
		border-radius: 7px;
		white-space: nowrap;
	}
	.svc-sky     { background: #e0f2fe; color: #0369a1; border: 1px solid #7dd3fc; }
	.svc-violet  { background: #f3e8ff; color: #7e22ce; border: 1px solid #d8b4fe; }
	.svc-rose    { background: #ffe4e6; color: #be123c; border: 1px solid #fda4af; }
	.svc-indigo  { background: #e0e7ff; color: #3730a3; border: 1px solid #a5b4fc; }
	.svc-amber   { background: #fef3c7; color: #b45309; border: 1px solid #fcd34d; }
	.svc-emerald { background: #d1fae5; color: #047857; border: 1px solid #6ee7b7; }

	/* Color-Coded Coverage Chips */
	.rp-metric-chip {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		font-size: 11.5px;
		font-weight: 700;
		padding: 3px 9px;
		border-radius: 7px;
		white-space: nowrap;
	}
	.rp-metric-chip.chip-cities { background: #eef2ff; color: #3730a3; border: 1px solid #c7d2fe; }
	.rp-metric-chip.chip-sites  { background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; }
	.rp-metric-chip.chip-qty    { background: #fff7ed; color: #c2410c; border: 1px solid #fed7aa; }

	.rp-report-link {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		font-size: 11.5px;
		font-weight: 700;
		padding: 5px 11px;
		border-radius: 8px;
		background: linear-gradient(135deg, #1e3a8a, #4f46e5);
		color: #ffffff;
		border: none;
		text-decoration: none;
		white-space: nowrap;
		box-shadow: 0 4px 10px rgba(67, 56, 202, 0.25);
		transition: all 0.16s ease;
	}
	.rp-report-link:hover {
		color: #ffffff;
		transform: translateY(-1px);
		box-shadow: 0 6px 14px rgba(67, 56, 202, 0.34);
	}

	/* Colorful Project Report Cards */
	.rp-prj-card {
		border: 1px solid #dbe2ea;
		border-top: 4px solid #4f46e5;
		border-radius: 15px;
		background: linear-gradient(180deg, #ffffff 0%, #fafbff 100%);
		padding: 18px;
		height: 100%;
		display: flex;
		flex-direction: column;
		box-shadow: 0 6px 18px rgba(15, 23, 42, 0.05);
		transition: transform 0.18s ease, box-shadow 0.18s ease;
	}
	.rp-prj-card:hover {
		transform: translateY(-2px);
		box-shadow: 0 14px 28px rgba(67, 56, 202, 0.12);
	}
	.rp-prj-stat-box {
		border-radius: 10px;
		padding: 9px 10px;
		text-align: center;
	}
	.rp-prj-stat-box.stat-cities { background: #eef2ff; border: 1px solid #c7d2fe; color: #3730a3; }
	.rp-prj-stat-box.stat-sites  { background: #e0f2fe; border: 1px solid #bae6fd; color: #0369a1; }
	.rp-prj-stat-box.stat-qty    { background: #fff7ed; border: 1px solid #fed7aa; color: #c2410c; }
	.rp-prj-stat-box strong {
		display: block;
		font-size: 1.05rem;
		line-height: 1.15;
	}
	.rp-prj-stat-box small {
		font-size: 0.67rem;
		font-weight: 700;
		text-transform: uppercase;
		opacity: 0.85;
	}

	/* Photo Grid View Cards (Daily Work Reports) */
	.rp-gallery-card {
		border: 1px solid #dbe2ea;
		border-radius: 14px;
		overflow: hidden;
		background: #ffffff;
		height: 100%;
		display: flex;
		flex-direction: column;
		box-shadow: 0 6px 16px rgba(15, 23, 42, 0.05);
		transition: transform 0.18s ease, box-shadow 0.18s ease;
	}
	.rp-gallery-card:hover {
		transform: translateY(-3px);
		box-shadow: 0 14px 26px rgba(30, 58, 138, 0.12);
	}
	.rp-gallery-thumb {
		position: relative;
		height: 165px;
		background: #0f172a;
		overflow: hidden;
		cursor: pointer;
	}
	.rp-gallery-thumb img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 0.25s ease;
	}
	.rp-gallery-card:hover .rp-gallery-thumb img {
		transform: scale(1.04);
	}
	.rp-gallery-id-float {
		position: absolute;
		top: 10px;
		left: 10px;
		background: linear-gradient(135deg, #1e3a8a, #4f46e5);
		color: #ffffff;
		font-size: 0.72rem;
		font-weight: 700;
		padding: 3px 10px;
		border-radius: 999px;
		box-shadow: 0 4px 10px rgba(15, 23, 42, 0.3);
	}
	.rp-gallery-time-float {
		position: absolute;
		bottom: 8px;
		right: 10px;
		background: rgba(15, 23, 42, 0.84);
		color: #e2e8f0;
		font-size: 0.69rem;
		font-weight: 600;
		padding: 2px 8px;
		border-radius: 6px;
	}

	/* Table Footer Pagination */
	.rp-table-footer {
		background: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%);
		border-top: 1px solid #e2e8f0;
		padding: 11px 20px;
	}

	/* Photo Preview Lightbox Modal */
	.rp-modal-content {
		border: none;
		border-radius: 18px;
		overflow: hidden;
		box-shadow: 0 28px 60px rgba(15, 23, 42, 0.28);
	}
	.rp-modal-close {
		width: 34px;
		height: 34px;
		border-radius: 9px;
		border: 1px solid rgba(255, 255, 255, 0.24);
		background: rgba(255, 255, 255, 0.14);
		color: #ffffff;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}
	.rp-modal-close:hover { background: rgba(255, 255, 255, 0.26); }
	.rp-photo-stage {
		background: #0f172a;
		border-radius: 12px;
		overflow: hidden;
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 300px;
		max-height: 410px;
	}
	.rp-photo-stage img {
		width: 100%;
		max-height: 410px;
		object-fit: contain;
	}
	.rp-detail-tile {
		background: #f8fafc;
		border: 1px solid #dbe2ea;
		border-left: 3px solid #4f46e5;
		border-radius: 10px;
		padding: 9px 12px;
		height: 100%;
	}
	.rp-detail-label {
		font-size: 0.67rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: #64748b;
		display: block;
		margin-bottom: 2px;
	}
	.rp-detail-val {
		font-size: 0.84rem;
		font-weight: 700;
		color: #0f172a;
		display: block;
		word-break: break-word;
	}

	/* Toast */
	.rp-toast-wrap {
		position: fixed;
		bottom: 24px;
		right: 24px;
		z-index: 1090;
	}
	.rp-toast-pill {
		background: linear-gradient(135deg, #0b1f3a, #1e3a8a);
		color: #ffffff;
		padding: 10px 16px;
		border-radius: 10px;
		font-size: 0.83rem;
		font-weight: 600;
		box-shadow: 0 12px 28px rgba(15, 23, 42, 0.3);
		display: inline-flex;
		align-items: center;
		gap: 8px;
	}

	@media print {
		* { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
		.sidebar, .header, .no-print, .rp-tabs-bar, .rp-view-toggle, .rp-table-footer, .rp-toolbar { display: none !important; }
		.page-wrapper { margin-left: 0 !important; padding-top: 0 !important; }
		.rp-card, .rp-kpi-card { box-shadow: none !important; border: 1px solid #cbd5e1 !important; }
	}
</style>

<div class="page-wrapper">
	<div class="content">

		<!-- Executive Gradient Hero Banner -->
		<div class="rp-hero-banner mb-4">
			<div class="rp-hero-inner d-flex align-items-center justify-content-between flex-wrap gap-3">
				<div>
					<div class="d-flex align-items-center gap-2 flex-wrap mb-1">
						<h4 class="text-white fw-bold mb-0">Reports &amp; Analytics Center</h4>
						<span class="rp-vendor-pill">
							<i class="ti ti-building-store"></i>
							<span id="rpVendorLabel">your organization</span>
						</span>
					</div>
					<p class="mb-0 small" style="color: #dbeafe;">
						Daily geo-tagged field submissions, project coverage summaries, site allocations, and admin logs
					</p>
				</div>

				<div class="d-flex align-items-center gap-2 flex-wrap no-print">
					<button type="button" class="btn rp-hero-glass-btn d-inline-flex align-items-center gap-1" onclick="window.print()">
						<i class="ti ti-printer fs-15"></i><span>Print</span>
					</button>
					<button type="button" class="btn rp-hero-export-btn d-inline-flex align-items-center gap-1" id="repExportCsvBtn">
						<i class="ti ti-file-spreadsheet fs-15"></i><span>Export CSV</span>
					</button>
				</div>
			</div>
		</div>
		<!-- /Executive Gradient Hero Banner -->

		<!-- Vibrant KPI Summary Row -->
		<div class="row g-3 mb-4">
			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="card rp-kpi-card kpi-indigo flex-fill mb-0">
					<div class="card-body d-flex align-items-center gap-3 py-3">
						<span class="rp-kpi-icon rp-kpi-indigo"><i class="ti ti-clipboard-check"></i></span>
						<div>
							<p class="fs-12 fw-semibold text-muted mb-1">Daily Work Reports</p>
							<div class="d-flex align-items-center gap-2">
								<span class="rp-kpi-num" id="kpiTotalReports">0</span>
								<span class="rp-kpi-pill pill-green" id="kpiTodayReports">0 today</span>
							</div>
						</div>
					</div>
				</div>
			</div>

			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="card rp-kpi-card kpi-emerald flex-fill mb-0">
					<div class="card-body d-flex align-items-center gap-3 py-3">
						<span class="rp-kpi-icon rp-kpi-emerald"><i class="ti ti-camera-check"></i></span>
						<div>
							<p class="fs-12 fw-semibold text-muted mb-1">Geo-Tagged Photos</p>
							<div class="d-flex align-items-center gap-2">
								<span class="rp-kpi-num" id="kpiTotalPhotos">0</span>
								<span class="rp-kpi-pill pill-green">Verified</span>
							</div>
						</div>
					</div>
				</div>
			</div>

			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="card rp-kpi-card kpi-sky flex-fill mb-0">
					<div class="card-body d-flex align-items-center gap-3 py-3">
						<span class="rp-kpi-icon rp-kpi-sky"><i class="ti ti-map-pin-2"></i></span>
						<div>
							<p class="fs-12 fw-semibold text-muted mb-1">Sites &amp; Units</p>
							<div class="d-flex align-items-center gap-2">
								<span class="rp-kpi-num" id="kpiTotalSites">0</span>
								<span class="rp-kpi-pill pill-sky" id="kpiTotalUnits">0 qty</span>
							</div>
						</div>
					</div>
				</div>
			</div>

			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="card rp-kpi-card kpi-amber flex-fill mb-0">
					<div class="card-body d-flex align-items-center gap-3 py-3">
						<span class="rp-kpi-icon rp-kpi-amber"><i class="ti ti-folders"></i></span>
						<div>
							<p class="fs-12 fw-semibold text-muted mb-1">Projects &amp; Admins</p>
							<div class="d-flex align-items-center gap-2">
								<span class="rp-kpi-num" id="kpiTotalProjects">0</span>
								<span class="rp-kpi-pill pill-amber" id="kpiTotalAdmins">0 admins</span>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
		<!-- /Vibrant KPI Summary Row -->

		<!-- Color-Coded Segmented Report Switcher -->
		<div class="mb-3 no-print">
			<div class="rp-tabs-bar" role="tablist">
				<button class="rp-tab-btn active" data-tab="work" type="button">
					<i class="ti ti-file-report fs-16"></i>
					<span>Daily Work Reports</span>
					<span class="rp-tab-badge" id="tabBadgeWork">0</span>
				</button>
				<button class="rp-tab-btn" data-tab="projects" type="button">
					<i class="ti ti-briefcase fs-16"></i>
					<span>Project Report</span>
					<span class="rp-tab-badge" id="tabBadgeProjects">0</span>
				</button>
				<button class="rp-tab-btn" data-tab="sites" type="button">
					<i class="ti ti-map-pin fs-16"></i>
					<span>Site Report</span>
					<span class="rp-tab-badge" id="tabBadgeSites">0</span>
				</button>
				<button class="rp-tab-btn" data-tab="admins" type="button">
					<i class="ti ti-user-shield fs-16"></i>
					<span>Admin Username Report</span>
					<span class="rp-tab-badge" id="tabBadgeAdmins">0</span>
				</button>
			</div>
		</div>
		<!-- /Color-Coded Segmented Report Switcher -->

		<!-- Main Report Card -->
		<div class="rp-card">
			<!-- Dynamic Colored Report Banner Header -->
			<div class="rp-card-banner theme-work d-flex align-items-center justify-content-between flex-wrap gap-2" id="repCardBanner">
				<div class="d-flex align-items-center gap-3">
					<span class="rp-header-icon" id="repHeaderIcon"><i class="ti ti-file-report"></i></span>
					<div>
						<div class="d-flex align-items-center gap-2">
							<h5 class="text-white fw-bold mb-0" style="font-size: 1.02rem;" id="repTitle">Daily Work Reports</h5>
							<span class="rp-count-pill" id="repFilteredCount">0</span>
						</div>
						<p class="mb-0" style="font-size: 0.75rem; color: rgba(255, 255, 255, 0.84);" id="repSubtitle">
							Field photo submissions, timestamps, and live GPS map links
						</p>
					</div>
				</div>

				<!-- Table / Gallery or Cards Switcher -->
				<div class="rp-view-toggle no-print" id="repViewToggle" role="group" aria-label="View Mode">
					<button type="button" class="rp-view-btn active" id="repTableViewBtn" title="Table View">
						<i class="ti ti-list"></i><span>Table</span>
					</button>
					<button type="button" class="rp-view-btn" id="repGridViewBtn" title="Photo Gallery View">
						<i class="ti ti-photo"></i><span>Gallery</span>
					</button>
				</div>
			</div>

			<!-- Filter Toolbar -->
			<div class="rp-toolbar d-flex align-items-center justify-content-between flex-wrap gap-2 no-print">
				<div class="input-group input-group-sm" style="width: 260px;">
					<span class="input-group-text bg-white border-end-0 text-primary"><i class="ti ti-search"></i></span>
					<input type="text" id="repSearchInput" class="form-control border-start-0" placeholder="Search Work ID, site, city...">
				</div>

				<div class="d-flex align-items-center gap-2 flex-wrap">
					<select id="repProjectFilter" class="form-select form-select-sm" style="width: 205px;">
						<option value="ALL">All Projects</option>
					</select>

					<select id="repCityFilter" class="form-select form-select-sm" style="width: 160px;">
						<option value="ALL">All Cities</option>
					</select>

					<input type="date" id="repDateFilter" class="form-control form-control-sm" style="width: 148px;" title="Filter by Date">

					<button type="button" class="btn btn-white border btn-sm text-danger d-none align-items-center gap-1" id="repClearFilterBtn" title="Reset Filters">
						<i class="ti ti-x"></i><span>Reset</span>
					</button>
				</div>
			</div>

			<!-- Table View -->
			<div id="repTableWrap">
				<div class="table-responsive">
					<table class="table rp-table mb-0">
						<thead id="repTableHead"></thead>
						<tbody id="repTableBody"></tbody>
					</table>
				</div>
			</div>

			<!-- Photo Gallery / Project Cards View -->
			<div id="repGalleryWrap" class="p-4 d-none">
				<div class="row g-3" id="repGalleryBody"></div>
			</div>

			<!-- Pagination Footer -->
			<div class="rp-table-footer d-flex align-items-center justify-content-between flex-wrap gap-2">
				<small class="text-muted fw-semibold" id="repShowingText">Showing 0 records</small>
				<div class="d-flex align-items-center gap-2">
					<button type="button" class="btn btn-white border btn-sm px-2 py-1" id="repPrevPageBtn" disabled>
						<i class="ti ti-chevron-left"></i>
					</button>
					<span class="small fw-bold text-dark" id="repPageLabel">Page 1 of 1</span>
					<button type="button" class="btn btn-white border btn-sm px-2 py-1" id="repNextPageBtn" disabled>
						<i class="ti ti-chevron-right"></i>
					</button>
				</div>
			</div>
		</div>
		<!-- /Main Report Card -->

	</div>

	<!-- ==================== PHOTO PREVIEW LIGHTBOX MODAL ==================== -->
	<div class="modal fade" id="workPhotoModal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
			<div class="modal-content rp-modal-content">
				<div class="rp-card-header-grad d-flex align-items-center justify-content-between gap-3">
					<div class="d-flex align-items-center gap-3">
						<span class="rp-header-icon"><i class="ti ti-camera"></i></span>
						<div>
							<h5 class="text-white fw-bold mb-0" id="wpModalTitle">Work Report Photo</h5>
							<p class="mb-0" style="font-size: 0.75rem; color: #cbd5e1;" id="wpModalSub">Geo-tagged field verification image</p>
						</div>
					</div>
					<div class="d-flex align-items-center gap-2">
						<span class="badge bg-success px-3 py-2 rounded-pill" id="wpModalWorkId">#12000</span>
						<button type="button" class="rp-modal-close" data-bs-dismiss="modal" aria-label="Close">
							<i class="ti ti-x"></i>
						</button>
					</div>
				</div>

				<div class="modal-body p-4">
					<div class="rp-photo-stage mb-3">
						<img id="wpModalImage" src="" alt="Work report photo">
					</div>

					<div class="row g-2">
						<div class="col-md-6">
							<div class="rp-detail-tile">
								<span class="rp-detail-label">Project</span>
								<span class="rp-detail-val" id="wpModalProject">-</span>
							</div>
						</div>
						<div class="col-md-6">
							<div class="rp-detail-tile">
								<span class="rp-detail-label">City / Area</span>
								<span class="rp-detail-val" id="wpModalCity">-</span>
							</div>
						</div>
						<div class="col-md-6">
							<div class="rp-detail-tile">
								<span class="rp-detail-label">Site Name</span>
								<span class="rp-detail-val" id="wpModalSite">-</span>
							</div>
						</div>
						<div class="col-md-6">
							<div class="rp-detail-tile">
								<span class="rp-detail-label">Coordinates</span>
								<span class="rp-detail-val" id="wpModalCoords">-</span>
							</div>
						</div>
						<div class="col-md-6">
							<div class="rp-detail-tile">
								<span class="rp-detail-label">Captured Date &amp; Time</span>
								<span class="rp-detail-val" id="wpModalCaptured">-</span>
							</div>
						</div>
						<div class="col-md-6">
							<div class="rp-detail-tile">
								<span class="rp-detail-label">Submitted At</span>
								<span class="rp-detail-val" id="wpModalSubmitted">-</span>
							</div>
						</div>
					</div>
				</div>

				<div class="modal-footer bg-light border-top d-flex justify-content-between flex-wrap gap-2 py-2 px-4">
					<div class="d-flex align-items-center gap-2">
						<button type="button" class="btn btn-light border btn-sm px-3" id="wpPrevPhotoBtn">
							<i class="ti ti-chevron-left me-1"></i>Prev
						</button>
						<button type="button" class="btn btn-light border btn-sm px-3" id="wpNextPhotoBtn">
							Next<i class="ti ti-chevron-right ms-1"></i>
						</button>
					</div>
					<div class="d-flex align-items-center gap-2">
						<a href="#" target="_blank" rel="noopener noreferrer" class="btn rp-outline-btn btn-sm py-1 px-3" id="wpOpenMapBtn">
							<i class="ti ti-map-pin me-1"></i>Open Map
						</a>
						<a href="#" download="work-report-photo.svg" class="btn rp-primary-btn btn-sm py-1 px-3" id="wpDownloadPhotoBtn">
							<i class="ti ti-download me-1"></i>Download
						</a>
					</div>
				</div>
			</div>
		</div>
	</div>
	<!-- /PHOTO PREVIEW LIGHTBOX MODAL -->

	<!-- Toast Feedback -->
	<div class="rp-toast-wrap d-none" id="rpToastWrap">
		<div class="rp-toast-pill">
			<i class="ti ti-circle-check text-success fs-16"></i>
			<span id="rpToastMsg">Exported CSV</span>
		</div>
	</div>

		<script src="/js/client/client-reports.js?v=5" defer></script>

<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />
