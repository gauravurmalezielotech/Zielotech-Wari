<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<jsp:include page="/WEB-INF/views/fragments/header.jsp"><jsp:param name="pageTitle" value="View All Projects" /></jsp:include>
<jsp:include page="/WEB-INF/views/fragments/topbar.jsp" />
<jsp:include page="/WEB-INF/views/fragments/sidebar-client.jsp"><jsp:param name="activeMenu" value="all-projects" /></jsp:include>

<style>
	/* ==================== VIBRANT HERO BANNER ==================== */
	.ap-hero-banner {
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
	.ap-hero-banner::before {
		content: "";
		position: absolute;
		inset: 0;
		background-image: radial-gradient(rgba(255, 255, 255, 0.09) 1px, transparent 1px);
		background-size: 20px 20px;
		pointer-events: none;
	}
	.ap-hero-inner {
		position: relative;
		z-index: 2;
	}
	.ap-vendor-pill {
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
	.ap-hero-glass-btn {
		background: rgba(255, 255, 255, 0.14);
		color: #ffffff;
		border: 1px solid rgba(255, 255, 255, 0.3);
		border-radius: 10px;
		font-weight: 600;
		font-size: 0.82rem;
		padding: 8px 15px;
		transition: all 0.18s ease;
	}
	.ap-hero-glass-btn:hover {
		background: rgba(255, 255, 255, 0.26);
		color: #ffffff;
		transform: translateY(-1px);
	}
	.ap-hero-add-btn {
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
	.ap-hero-add-btn:hover {
		color: #ffffff;
		filter: brightness(1.06);
		transform: translateY(-1px);
	}
	.ap-outline-btn {
		background: #ffffff;
		color: #1e3a8a;
		border: 1.5px solid #c7d2fe;
		border-radius: 10px;
		font-weight: 600;
		font-size: 0.8rem;
		padding: 6px 13px;
		transition: all 0.18s ease;
	}
	.ap-outline-btn:hover {
		background: #eef2ff;
		color: #1e3a8a;
		border-color: #4338ca;
	}

	/* ==================== COLORFUL KPI CARDS ==================== */
	.ap-kpi-card {
		border-radius: 16px;
		position: relative;
		overflow: hidden;
		border: 1px solid #e2e8f0;
		box-shadow: 0 6px 18px rgba(15, 23, 42, 0.05);
		transition: transform 0.18s ease, box-shadow 0.18s ease;
	}
	.ap-kpi-card::before {
		content: "";
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		height: 4px;
	}
	.ap-kpi-card:hover {
		transform: translateY(-3px);
		box-shadow: 0 14px 28px rgba(15, 23, 42, 0.1);
	}
	.ap-kpi-card.kpi-indigo {
		background: linear-gradient(145deg, #ffffff 0%, #eef2ff 100%);
		border-color: #c7d2fe;
	}
	.ap-kpi-card.kpi-indigo::before { background: linear-gradient(90deg, #3730a3, #6366f1); }

	.ap-kpi-card.kpi-emerald {
		background: linear-gradient(145deg, #ffffff 0%, #ecfdf5 100%);
		border-color: #a7f3d0;
	}
	.ap-kpi-card.kpi-emerald::before { background: linear-gradient(90deg, #047857, #10b981); }

	.ap-kpi-card.kpi-sky {
		background: linear-gradient(145deg, #ffffff 0%, #eff6ff 100%);
		border-color: #bfdbfe;
	}
	.ap-kpi-card.kpi-sky::before { background: linear-gradient(90deg, #1d4ed8, #0ea5e9); }

	.ap-kpi-card.kpi-amber {
		background: linear-gradient(145deg, #ffffff 0%, #fff7ed 100%);
		border-color: #fed7aa;
	}
	.ap-kpi-card.kpi-amber::before { background: linear-gradient(90deg, #ea580c, #f59e0b); }

	.ap-kpi-icon {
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
	.ap-kpi-indigo  { background: linear-gradient(135deg, #3730a3, #6366f1); box-shadow: 0 8px 16px rgba(79, 70, 229, 0.28); }
	.ap-kpi-emerald { background: linear-gradient(135deg, #059669, #10b981); box-shadow: 0 8px 16px rgba(16, 185, 129, 0.28); }
	.ap-kpi-sky     { background: linear-gradient(135deg, #1d4ed8, #0ea5e9); box-shadow: 0 8px 16px rgba(14, 165, 233, 0.28); }
	.ap-kpi-amber   { background: linear-gradient(135deg, #ea580c, #f59e0b); box-shadow: 0 8px 16px rgba(245, 158, 11, 0.28); }

	.ap-kpi-num {
		font-size: 1.65rem;
		font-weight: 800;
		color: #0f172a;
		line-height: 1.1;
	}
	.ap-kpi-pill {
		font-size: 11px;
		font-weight: 700;
		padding: 2px 8px;
		border-radius: 999px;
		background: #ffedd5;
		color: #c2410c;
	}

	/* ==================== MAIN OVERVIEW CARD ==================== */
	.ap-card {
		border: 1px solid #dbe2ea;
		border-radius: 16px;
		overflow: hidden;
		box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
		background: #ffffff;
	}
	.ap-card-banner {
		background: linear-gradient(135deg, #1e1b4b 0%, #3730a3 55%, #4f46e5 100%);
		color: #ffffff;
		padding: 15px 22px;
	}
	.ap-header-icon {
		width: 40px;
		height: 40px;
		border-radius: 11px;
		background: rgba(255, 255, 255, 0.16);
		border: 1px solid rgba(255, 255, 255, 0.28);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 20px;
		color: #ffffff;
		flex-shrink: 0;
	}
	.ap-count-pill {
		background: rgba(255, 255, 255, 0.22);
		color: #ffffff;
		border: 1px solid rgba(255, 255, 255, 0.3);
		font-size: 0.74rem;
		font-weight: 800;
		padding: 3px 10px;
		border-radius: 999px;
	}
	.ap-toolbar {
		background: #f8fafc;
		border-bottom: 1px solid #e2e8f0;
		padding: 12px 20px;
	}
	.ap-toolbar .form-control:focus,
	.ap-toolbar .form-select:focus {
		border-color: #4f46e5;
		box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.14);
	}

	/* Table / Cards View Switcher */
	.ap-view-toggle {
		display: inline-flex;
		background: rgba(255, 255, 255, 0.16);
		border: 1px solid rgba(255, 255, 255, 0.25);
		border-radius: 9px;
		padding: 3px;
	}
	.ap-view-btn {
		border: none;
		background: transparent;
		color: #e0e7ff;
		font-size: 0.78rem;
		font-weight: 700;
		padding: 5px 11px;
		border-radius: 7px;
		display: inline-flex;
		align-items: center;
		gap: 5px;
		transition: all 0.16s ease;
	}
	.ap-view-btn.active {
		background: #ffffff;
		color: #1e3a8a;
		box-shadow: 0 2px 6px rgba(15, 23, 42, 0.18);
	}

	/* Zero-Overflow Table Styling */
	.ap-table thead th {
		background: linear-gradient(180deg, #eef2ff 0%, #e0e7ff 100%);
		color: #1e3a8a;
		font-size: 0.72rem;
		font-weight: 800;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		border-bottom: 1.5px solid #c7d2fe;
		padding: 12px 13px;
		white-space: nowrap;
	}
	.ap-table tbody td {
		padding: 13px 13px;
		vertical-align: middle;
		border-color: #f1f5f9;
		white-space: normal;
	}
	.ap-table tbody tr:nth-child(even) {
		background: #fafbff;
	}
	.ap-table tbody tr:hover {
		background: #eef2ff;
	}
	.ap-prj-badge {
		width: 36px;
		height: 36px;
		border-radius: 10px;
		background: linear-gradient(135deg, #1e3a8a, #6366f1);
		color: #ffffff;
		font-size: 17px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		box-shadow: 0 4px 10px rgba(67, 56, 202, 0.24);
	}
	.ap-sup-avatar {
		width: 32px;
		height: 32px;
		border-radius: 9px;
		background: linear-gradient(135deg, #4338ca, #7c3aed);
		color: #ffffff;
		font-size: 0.72rem;
		font-weight: 800;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		box-shadow: 0 4px 10px rgba(124, 58, 237, 0.22);
	}
	.ap-row-icon-site {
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
		box-shadow: 0 4px 10px rgba(16, 185, 129, 0.22);
	}
	.ap-row-icon-city {
		width: 36px;
		height: 36px;
		border-radius: 10px;
		background: linear-gradient(135deg, #1e3a8a, #4338ca);
		color: #ffffff;
		font-size: 17px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		box-shadow: 0 4px 10px rgba(67, 56, 202, 0.22);
	}
	.ap-code-tag {
		font-size: 11px;
		font-weight: 700;
		color: #4338ca;
		background: #e0e7ff;
		border: 1px solid #a5b4fc;
		border-radius: 5px;
		padding: 1px 6px;
		display: inline-block;
	}

	/* Card Grid View */
	.ap-grid-card {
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
	.ap-grid-card:hover {
		transform: translateY(-2px);
		box-shadow: 0 14px 28px rgba(67, 56, 202, 0.12);
	}
	.ap-grid-meta {
		background: #eef2ff;
		border: 1px solid #c7d2fe;
		border-radius: 10px;
		padding: 10px 12px;
	}

	/* Inline Active / Inactive Toggle Switch */
	.ap-status-toggle {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		cursor: pointer;
		user-select: none;
		margin: 0;
	}
	.ap-status-toggle input {
		position: absolute;
		opacity: 0;
		width: 0;
		height: 0;
	}
	.ap-toggle-slider {
		position: relative;
		width: 40px;
		height: 22px;
		background: #cbd5e1;
		border-radius: 999px;
		transition: background-color 0.2s ease;
		flex-shrink: 0;
	}
	.ap-toggle-slider::after {
		content: "";
		position: absolute;
		top: 3px;
		left: 3px;
		width: 16px;
		height: 16px;
		border-radius: 50%;
		background: #ffffff;
		box-shadow: 0 1px 3px rgba(15, 23, 42, 0.28);
		transition: transform 0.2s ease;
	}
	.ap-status-toggle input:checked + .ap-toggle-slider {
		background: #10b981;
	}
	.ap-status-toggle input:checked + .ap-toggle-slider::after {
		transform: translateX(18px);
	}
	.ap-toggle-label {
		font-size: 11.5px;
		font-weight: 700;
		min-width: 46px;
	}
	.ap-toggle-label.is-active   { color: #059669; }
	.ap-toggle-label.is-inactive { color: #dc2626; }

	/* Compact View Sites & View Cities Buttons */
	.btn-view-sites {
		background: linear-gradient(135deg, #059669 0%, #10b981 100%);
		color: #ffffff;
		border: none;
		border-radius: 8px;
		padding: 6px 10px;
		font-size: 0.76rem;
		font-weight: 700;
		display: inline-flex;
		align-items: center;
		gap: 5px;
		box-shadow: 0 3px 10px rgba(16, 185, 129, 0.26);
		transition: all 0.16s ease;
		white-space: nowrap;
	}
	.btn-view-sites:hover {
		color: #ffffff;
		filter: brightness(1.06);
		transform: translateY(-1px);
	}
	.btn-view-cities {
		background: linear-gradient(135deg, #3730a3 0%, #4f46e5 100%);
		color: #ffffff;
		border: none;
		border-radius: 8px;
		padding: 6px 10px;
		font-size: 0.76rem;
		font-weight: 700;
		display: inline-flex;
		align-items: center;
		gap: 5px;
		box-shadow: 0 3px 10px rgba(79, 70, 229, 0.26);
		transition: all 0.16s ease;
		white-space: nowrap;
	}
	.btn-view-cities:hover {
		color: #ffffff;
		filter: brightness(1.08);
		transform: translateY(-1px);
	}
	.btn-badge-count {
		background: rgba(255, 255, 255, 0.24);
		color: #ffffff;
		font-size: 10px;
		font-weight: 800;
		padding: 1px 6px;
		border-radius: 999px;
		line-height: 1.3;
	}

	/* Table Footer Pagination */
	.ap-table-footer {
		background: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%);
		border-top: 1px solid #e2e8f0;
		padding: 11px 18px;
	}

	/* Executive Modals */
	.ap-modal-content {
		border: none;
		border-radius: 18px;
		overflow: hidden;
		box-shadow: 0 28px 60px rgba(15, 23, 42, 0.28);
	}
	.ap-modal-hero {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4f46e5 100%);
		color: #ffffff;
		padding: 18px 24px;
	}
	.ap-modal-hero.hero-sites {
		background: linear-gradient(135deg, #064e3b 0%, #0f766e 58%, #10b981 100%);
	}
	.ap-modal-close {
		width: 34px;
		height: 34px;
		border-radius: 9px;
		border: 1px solid rgba(255, 255, 255, 0.24);
		background: rgba(255, 255, 255, 0.12);
		color: #ffffff;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}
	.ap-modal-close:hover { background: rgba(255, 255, 255, 0.26); }
	.ap-modal-summary-wrap {
		background: #f8fafc;
		border-bottom: 1px solid #e2e8f0;
		padding: 14px 24px;
	}
	.ap-mini-stat {
		background: #ffffff;
		border: 1px solid #dbe2ea;
		border-radius: 11px;
		padding: 10px 14px;
		display: flex;
		align-items: center;
		gap: 11px;
		height: 100%;
	}
	.ap-mini-stat-icon {
		width: 36px;
		height: 36px;
		border-radius: 9px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 17px;
		color: #ffffff;
		flex-shrink: 0;
	}
	.ap-mini-stat-label {
		font-size: 0.7rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: #64748b;
		display: block;
		line-height: 1.1;
		margin-bottom: 2px;
	}
	.ap-mini-stat-val {
		font-size: 1.05rem;
		font-weight: 800;
		color: #0f172a;
		line-height: 1.1;
	}
	.ap-modal-toolbar {
		background: #ffffff;
		border-bottom: 1px solid #f1f5f9;
		padding: 12px 24px;
	}
	.ap-city-chip {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		font-size: 0.78rem;
		font-weight: 700;
		padding: 4px 10px;
		border-radius: 7px;
		background: #f0f9ff;
		color: #0369a1;
		border: 1px solid #bae6fd;
	}
	.ap-qty-pill {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		font-size: 0.8rem;
		font-weight: 800;
		color: #b45309;
		background: #fffbeb;
		border: 1px solid #fcd34d;
		border-radius: 8px;
		padding: 4px 11px;
	}
	/* Clickable Sites Drill-Down Pill inside View Cities Modal */
	.ap-sites-drill-btn {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-size: 0.79rem;
		font-weight: 800;
		color: #b45309;
		background: #fffbeb;
		border: 1.5px solid #fcd34d;
		border-radius: 8px;
		padding: 5px 11px;
		cursor: pointer;
		transition: all 0.16s ease;
		white-space: nowrap;
	}
	.ap-sites-drill-btn:hover {
		background: linear-gradient(135deg, #059669 0%, #10b981 100%);
		color: #ffffff;
		border-color: #059669;
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(16, 185, 129, 0.28);
	}
	.ap-sites-drill-btn.is-empty {
		color: #64748b;
		background: #f8fafc;
		border-color: #cbd5e1;
	}
	.ap-sites-drill-btn.is-empty:hover {
		background: #334155;
		color: #ffffff;
		border-color: #334155;
		box-shadow: none;
	}
	.ap-map-link {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		font-size: 0.78rem;
		font-weight: 700;
		padding: 5px 11px;
		border-radius: 8px;
		background: #eff6ff;
		color: #1d4ed8;
		border: 1px solid #93c5fd;
		text-decoration: none;
		transition: all 0.16s ease;
	}
	.ap-map-link:hover {
		background: #1d4ed8;
		color: #ffffff;
		border-color: #1d4ed8;
	}

	/* Toast */
	.ap-toast-wrap {
		position: fixed;
		bottom: 24px;
		right: 24px;
		z-index: 1090;
	}
	.ap-toast-pill {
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
		.sidebar, .header, .no-print, .ap-view-toggle { display: none !important; }
		.page-wrapper { margin-left: 0 !important; padding-top: 0 !important; }
	}
</style>

<div class="page-wrapper">
	<div class="content">

		<!-- Executive Gradient Hero Banner -->
		<div class="ap-hero-banner mb-4">
			<div class="ap-hero-inner d-flex align-items-center justify-content-between flex-wrap gap-3">
				<div>
					<div class="d-flex align-items-center gap-2 flex-wrap mb-1">
						<h4 class="text-white fw-bold mb-0">Project Overview</h4>
						<span class="ap-vendor-pill">
							<i class="ti ti-building-store"></i>
							<span id="apVendorLabel">your organization</span>
						</span>
					</div>
					<p class="mb-0 small" style="color: #dbeafe;">
						Manage active projects, toggle live statuses, and inspect project-wise sites &amp; mapped cities
					</p>
				</div>

				<div class="d-flex align-items-center gap-2 flex-wrap no-print">
					<button type="button" class="btn ap-hero-glass-btn d-inline-flex align-items-center gap-1" id="apExportCsvBtn">
						<i class="ti ti-file-spreadsheet fs-15"></i><span>Export CSV</span>
					</button>
					<a href="/client/projects" class="btn ap-hero-add-btn d-inline-flex align-items-center gap-1">
						<i class="ti ti-circle-plus fs-15"></i><span>Add Project</span>
					</a>
				</div>
			</div>
		</div>
		<!-- /Executive Gradient Hero Banner -->

		<!-- Vibrant KPI Summary Row -->
		<div class="row g-3 mb-4">
			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="card ap-kpi-card kpi-indigo flex-fill mb-0">
					<div class="card-body d-flex align-items-center gap-3 py-3">
						<span class="ap-kpi-icon ap-kpi-indigo"><i class="ti ti-folders"></i></span>
						<div>
							<p class="fs-12 fw-semibold text-muted mb-1">Total Projects</p>
							<span class="ap-kpi-num" id="apTotal">0</span>
						</div>
					</div>
				</div>
			</div>

			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="card ap-kpi-card kpi-emerald flex-fill mb-0">
					<div class="card-body d-flex align-items-center gap-3 py-3">
						<span class="ap-kpi-icon ap-kpi-emerald"><i class="ti ti-player-play"></i></span>
						<div>
							<p class="fs-12 fw-semibold text-muted mb-1">Active Projects</p>
							<span class="ap-kpi-num" id="apActive">0</span>
						</div>
					</div>
				</div>
			</div>

			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="card ap-kpi-card kpi-sky flex-fill mb-0">
					<div class="card-body d-flex align-items-center gap-3 py-3">
						<span class="ap-kpi-icon ap-kpi-sky"><i class="ti ti-map-2"></i></span>
						<div>
							<p class="fs-12 fw-semibold text-muted mb-1">Mapped Cities</p>
							<span class="ap-kpi-num" id="apCities">0</span>
						</div>
					</div>
				</div>
			</div>

			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="card ap-kpi-card kpi-amber flex-fill mb-0">
					<div class="card-body d-flex align-items-center gap-3 py-3">
						<span class="ap-kpi-icon ap-kpi-amber"><i class="ti ti-map-pin-2"></i></span>
						<div>
							<p class="fs-12 fw-semibold text-muted mb-1">Registered Sites</p>
							<div class="d-flex align-items-center gap-2">
								<span class="ap-kpi-num" id="apSites">0</span>
								<span class="ap-kpi-pill" id="apUnitsSub">0 qty</span>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
		<!-- /Vibrant KPI Summary Row -->

		<!-- Project Overview Card -->
		<div class="ap-card">
			<div class="ap-card-banner d-flex align-items-center justify-content-between flex-wrap gap-2">
				<div class="d-flex align-items-center gap-3">
					<span class="ap-header-icon"><i class="ti ti-folders"></i></span>
					<div>
						<div class="d-flex align-items-center gap-2">
							<h5 class="text-white fw-bold mb-0" style="font-size: 1rem;">Project Overview</h5>
							<span class="ap-count-pill" id="apFilteredCount">0</span>
						</div>
						<p class="mb-0" style="font-size: 0.74rem; color: #c7d2fe;">Click View Sites or View Cities to inspect and toggle active status</p>
					</div>
				</div>

				<div class="ap-view-toggle no-print" role="group" aria-label="View Mode">
					<button type="button" class="ap-view-btn active" id="apTableViewBtn" title="Table View">
						<i class="ti ti-list"></i><span>Table</span>
					</button>
					<button type="button" class="ap-view-btn" id="apGridViewBtn" title="Card View">
						<i class="ti ti-layout-grid"></i><span>Cards</span>
					</button>
				</div>
			</div>

			<div class="ap-toolbar d-flex align-items-center justify-content-between flex-wrap gap-2 no-print">
				<div class="input-group input-group-sm" style="width: 260px;">
					<span class="input-group-text bg-white border-end-0 text-primary"><i class="ti ti-search"></i></span>
					<input type="text" id="apSearch" class="form-control border-start-0" placeholder="Search project, supervisor, contact...">
				</div>

				<select id="apStatus" class="form-select form-select-sm" style="width: 145px;">
					<option value="ALL">All Status</option>
					<option value="Active">Active</option>
					<option value="Inactive">Inactive</option>
				</select>
			</div>

			<!-- Zero-Overflow 6-Column Table View -->
			<div id="apTableContainer">
				<div class="table-responsive">
					<table class="table ap-table mb-0">
						<thead>
							<tr>
								<th style="width: 46px;">#</th>
								<th>Project Name</th>
								<th>Supervisor &amp; Contact</th>
								<th style="width: 150px;">Created At</th>
								<th style="width: 118px;">Status</th>
								<th style="width: 238px;">Sites &amp; Cities</th>
							</tr>
						</thead>
						<tbody id="apTableBody"></tbody>
					</table>
				</div>
			</div>

			<!-- Card Grid View -->
			<div id="apGridContainer" class="p-4 d-none">
				<div class="row g-3" id="apGridBody"></div>
			</div>

			<!-- Pagination Footer -->
			<div class="ap-table-footer d-flex align-items-center justify-content-between flex-wrap gap-2">
				<small class="text-muted fw-semibold" id="apShowingText">Showing 0 projects</small>
				<div class="d-flex align-items-center gap-2">
					<button type="button" class="btn btn-white border btn-sm px-2 py-1" id="apPrevPageBtn" disabled>
						<i class="ti ti-chevron-left"></i>
					</button>
					<span class="small fw-bold text-dark" id="apPageLabel">Page 1 of 1</span>
					<button type="button" class="btn btn-white border btn-sm px-2 py-1" id="apNextPageBtn" disabled>
						<i class="ti ti-chevron-right"></i>
					</button>
				</div>
			</div>
		</div>
		<!-- /Project Overview Card -->

	</div>

	<!-- ==================== VIEW SITES MODAL ==================== -->
	<div class="modal" id="viewSitesModal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-xl modal-dialog-scrollable">
			<div class="modal-content ap-modal-content">
				<div class="ap-modal-hero hero-sites d-flex align-items-center justify-content-between gap-3">
					<div class="d-flex align-items-center gap-3">
						<span class="ap-header-icon"><i class="ti ti-map-pin-2"></i></span>
						<div>
							<h5 class="text-white fw-bold mb-0" id="vsModalTitle">Project Sites</h5>
							<p class="mb-0" style="font-size: 0.77rem; color: #d1fae5;" id="vsModalSub">Registered field sites, quantities, and status control</p>
						</div>
					</div>
					<button type="button" class="ap-modal-close" data-bs-dismiss="modal" aria-label="Close">
						<i class="ti ti-x"></i>
					</button>
				</div>

				<div class="ap-modal-summary-wrap">
					<div class="row g-2">
						<div class="col-md-4">
							<div class="ap-mini-stat">
								<span class="ap-mini-stat-icon ap-kpi-indigo"><i class="ti ti-building-community"></i></span>
								<div>
									<span class="ap-mini-stat-label">Total Sites</span>
									<span class="ap-mini-stat-val" id="vsTotalSites">0</span>
								</div>
							</div>
						</div>
						<div class="col-md-4">
							<div class="ap-mini-stat">
								<span class="ap-mini-stat-icon ap-kpi-sky"><i class="ti ti-packages"></i></span>
								<div>
									<span class="ap-mini-stat-label">Total Quantity</span>
									<span class="ap-mini-stat-val" id="vsTotalQty">0</span>
								</div>
							</div>
						</div>
						<div class="col-md-4">
							<div class="ap-mini-stat">
								<span class="ap-mini-stat-icon ap-kpi-emerald"><i class="ti ti-circle-check"></i></span>
								<div>
									<span class="ap-mini-stat-label">Active Sites</span>
									<span class="ap-mini-stat-val text-success" id="vsActiveSites">0</span>
								</div>
							</div>
						</div>
					</div>
				</div>

				<div class="ap-modal-toolbar d-flex align-items-center justify-content-between flex-wrap gap-2">
					<div class="input-group input-group-sm" style="width: 240px;">
						<span class="input-group-text bg-white border-end-0 text-primary"><i class="ti ti-search"></i></span>
						<input type="text" id="vsSearchInput" class="form-control border-start-0" placeholder="Search site or city...">
					</div>
					<div class="d-flex align-items-center gap-2 flex-wrap">
						<select id="vsCityFilter" class="form-select form-select-sm" style="width: 170px;">
							<option value="ALL">All Cities</option>
						</select>
						<select id="vsStatusFilter" class="form-select form-select-sm" style="width: 130px;">
							<option value="ALL">All Status</option>
							<option value="Active">Active</option>
							<option value="Inactive">Inactive</option>
						</select>
						<button type="button" class="btn ap-outline-btn btn-sm py-1 px-3 d-inline-flex align-items-center gap-1" id="vsExportBtn">
							<i class="ti ti-download fs-14"></i><span>Export CSV</span>
						</button>
					</div>
				</div>

				<div class="modal-body p-0">
					<div class="table-responsive">
						<table class="table ap-table mb-0">
							<thead>
								<tr>
									<th style="width: 60px;">S.No</th>
									<th>Site Name</th>
									<th>City Name</th>
									<th>Total Qty</th>
									<th>Location Map</th>
									<th style="width: 145px;">Status</th>
								</tr>
							</thead>
							<tbody id="vsTableBody"></tbody>
						</table>
					</div>
				</div>

				<div class="modal-footer bg-light border-top d-flex justify-content-between py-2 px-4">
					<div>
						<button type="button" class="btn btn-view-cities btn-sm d-none" id="vsBackToCitiesBtn">
							<i class="ti ti-arrow-left fs-14"></i><span>Back to Cities</span>
						</button>
					</div>
					<button type="button" class="btn ap-outline-btn btn-sm py-1 px-4" data-bs-dismiss="modal">Close</button>
				</div>
			</div>
		</div>
	</div>
	<!-- /VIEW SITES MODAL -->

	<!-- ==================== VIEW CITIES MODAL ==================== -->
	<div class="modal" id="viewCitiesModal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-xl modal-dialog-scrollable">
			<div class="modal-content ap-modal-content">
				<div class="ap-modal-hero d-flex align-items-center justify-content-between gap-3">
					<div class="d-flex align-items-center gap-3">
						<span class="ap-header-icon"><i class="ti ti-map-2"></i></span>
						<div>
							<h5 class="text-white fw-bold mb-0" id="vcModalTitle">Project Cities</h5>
							<p class="mb-0" style="font-size: 0.77rem; color: #c7d2fe;" id="vcModalSub">Click any city's Sites pill to view its site details</p>
						</div>
					</div>
					<button type="button" class="ap-modal-close" data-bs-dismiss="modal" aria-label="Close">
						<i class="ti ti-x"></i>
					</button>
				</div>

				<div class="ap-modal-summary-wrap">
					<div class="row g-2">
						<div class="col-md-4">
							<div class="ap-mini-stat">
								<span class="ap-mini-stat-icon ap-kpi-indigo"><i class="ti ti-map-pin"></i></span>
								<div>
									<span class="ap-mini-stat-label">Total Cities</span>
									<span class="ap-mini-stat-val" id="vcTotalCities">0</span>
								</div>
							</div>
						</div>
						<div class="col-md-4">
							<div class="ap-mini-stat">
								<span class="ap-mini-stat-icon ap-kpi-emerald"><i class="ti ti-circle-check"></i></span>
								<div>
									<span class="ap-mini-stat-label">Active Cities</span>
									<span class="ap-mini-stat-val text-success" id="vcActiveCities">0</span>
								</div>
							</div>
						</div>
						<div class="col-md-4">
							<div class="ap-mini-stat">
								<span class="ap-mini-stat-icon ap-kpi-sky"><i class="ti ti-building-community"></i></span>
								<div>
									<span class="ap-mini-stat-label">Sites Covered</span>
									<span class="ap-mini-stat-val" id="vcLinkedSites">0</span>
								</div>
							</div>
						</div>
					</div>
				</div>

				<div class="ap-modal-toolbar d-flex align-items-center justify-content-between flex-wrap gap-2">
					<div class="input-group input-group-sm" style="width: 240px;">
						<span class="input-group-text bg-white border-end-0 text-primary"><i class="ti ti-search"></i></span>
						<input type="text" id="vcSearchInput" class="form-control border-start-0" placeholder="Search city, taluka, district...">
					</div>
					<div class="d-flex align-items-center gap-2">
						<select id="vcStatusFilter" class="form-select form-select-sm" style="width: 130px;">
							<option value="ALL">All Status</option>
							<option value="Active">Active</option>
							<option value="Inactive">Inactive</option>
						</select>
						<button type="button" class="btn ap-outline-btn btn-sm py-1 px-3 d-inline-flex align-items-center gap-1" id="vcExportBtn">
							<i class="ti ti-download fs-14"></i><span>Export CSV</span>
						</button>
					</div>
				</div>

				<div class="modal-body p-0">
					<div class="table-responsive">
						<table class="table ap-table mb-0">
							<thead>
								<tr>
									<th style="width: 60px;">S.No</th>
									<th>City Name</th>
									<th>Taluka / District</th>
									<th>State</th>
									<th>Sites</th>
									<th style="width: 145px;">Status</th>
								</tr>
							</thead>
							<tbody id="vcTableBody"></tbody>
						</table>
					</div>
				</div>

				<div class="modal-footer bg-light border-top d-flex justify-content-end py-2 px-4">
					<button type="button" class="btn ap-outline-btn btn-sm py-1 px-4" data-bs-dismiss="modal">Close</button>
				</div>
			</div>
		</div>
	</div>
	<!-- /VIEW CITIES MODAL -->

	<!-- Toast Feedback -->
	<div class="ap-toast-wrap d-none" id="apToastWrap">
		<div class="ap-toast-pill">
			<i class="ti ti-circle-check text-success fs-16"></i>
			<span id="apToastMsg">Updated</span>
		</div>
	</div>

	<script src="/js/client/client-all-projects.js?v=7" defer></script>
<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />
