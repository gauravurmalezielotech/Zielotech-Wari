<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>

<%-- 1. Header (<head>, CSS, opens .main-wrapper) --%>
<jsp:include page="/WEB-INF/views/fragments/header.jsp">
	<jsp:param name="pageTitle" value="SuperAdmin Dashboard" />
</jsp:include>

<%-- 2. Top Bar --%>
<jsp:include page="/WEB-INF/views/fragments/topbar.jsp" />

<%-- 3. Left Sidebar --%>
<jsp:include page="/WEB-INF/views/fragments/sidebar-superadmin.jsp">
	<jsp:param name="activeMenu" value="dashboard" />
</jsp:include>

<!-- Leaflet 1.9.4 Map CSS -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css" />

<style>
	/* ==================== EXECUTIVE HERO BANNER ==================== */
	.sa-hero-banner {
		background:
			radial-gradient(circle at 88% 18%, rgba(99, 102, 241, 0.42) 0%, transparent 46%),
			radial-gradient(circle at 12% 90%, rgba(14, 165, 233, 0.22) 0%, transparent 42%),
			linear-gradient(135deg, #07152a 0%, #152c6b 52%, #3730a3 100%);
		border-radius: 18px;
		padding: 24px 28px;
		color: #ffffff;
		position: relative;
		overflow: hidden;
		box-shadow: 0 18px 38px rgba(15, 23, 42, 0.18);
		border: 1px solid rgba(255, 255, 255, 0.1);
	}
	.sa-hero-banner::before {
		content: "";
		position: absolute;
		inset: 0;
		background-image: radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px);
		background-size: 20px 20px;
		pointer-events: none;
	}
	.sa-hero-inner {
		position: relative;
		z-index: 2;
	}
	.sa-live-dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: #34d399;
		box-shadow: 0 0 0 4px rgba(52, 211, 153, 0.24);
		display: inline-block;
	}
	.sa-hero-chip {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		background: rgba(255, 255, 255, 0.12);
		backdrop-filter: blur(8px);
		border: 1px solid rgba(255, 255, 255, 0.2);
		color: #f1f5f9;
		font-size: 11.5px;
		font-weight: 600;
		padding: 5px 11px;
		border-radius: 999px;
	}
	.sa-hero-btn-primary {
		background: #ffffff;
		color: #1e3a8a;
		border: none;
		border-radius: 10px;
		font-size: 0.82rem;
		font-weight: 700;
		padding: 9px 16px;
		box-shadow: 0 8px 18px rgba(7, 21, 42, 0.24);
		transition: all 0.18s ease;
	}
	.sa-hero-btn-primary:hover {
		background: #eef2ff;
		color: #1e3a8a;
		transform: translateY(-2px);
	}
	.sa-hero-btn-glass {
		background: rgba(255, 255, 255, 0.13);
		backdrop-filter: blur(8px);
		color: #ffffff;
		border: 1px solid rgba(255, 255, 255, 0.28);
		border-radius: 10px;
		font-size: 0.82rem;
		font-weight: 600;
		padding: 9px 15px;
		transition: all 0.18s ease;
	}
	.sa-hero-btn-glass:hover {
		background: rgba(255, 255, 255, 0.24);
		color: #ffffff;
		transform: translateY(-2px);
	}
	.sa-hero-btn-zp {
		background: linear-gradient(135deg, #0d9488 0%, #10b981 100%);
		color: #ffffff;
		border: none;
		border-radius: 10px;
		font-size: 0.82rem;
		font-weight: 700;
		padding: 9px 15px;
		box-shadow: 0 8px 18px rgba(16, 185, 129, 0.28);
		transition: all 0.18s ease;
	}
	.sa-hero-btn-zp:hover {
		color: #ffffff;
		filter: brightness(1.06);
		transform: translateY(-2px);
	}
	.sa-btn-count {
		background: rgba(30, 58, 138, 0.14);
		color: #1e3a8a;
		font-size: 10.5px;
		font-weight: 800;
		padding: 1px 7px;
		border-radius: 999px;
	}

	/* ==================== OPERATIONAL KPI CARDS ==================== */
	.sa-kpi-card {
		border: 1px solid #e2e8f0;
		border-radius: 16px;
		background: #ffffff;
		padding: 18px 20px;
		position: relative;
		overflow: hidden;
		box-shadow: 0 6px 18px rgba(15, 23, 42, 0.045);
		transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
		text-decoration: none;
		color: inherit;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}
	.sa-kpi-card::before {
		content: "";
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		height: 3.5px;
	}
	.sa-kpi-card.kpi-indigo::before  { background: linear-gradient(90deg, #1e3a8a, #6366f1); }
	.sa-kpi-card.kpi-emerald::before { background: linear-gradient(90deg, #047857, #10b981); }
	.sa-kpi-card.kpi-sky::before     { background: linear-gradient(90deg, #1d4ed8, #38bdf8); }
	.sa-kpi-card.kpi-amber::before   { background: linear-gradient(90deg, #d97706, #f59e0b); }
	.sa-kpi-card:hover {
		transform: translateY(-3px);
		box-shadow: 0 16px 30px rgba(15, 23, 42, 0.09);
		border-color: #c7d2fe;
		color: inherit;
	}
	.sa-kpi-icon-grad {
		width: 48px;
		height: 48px;
		border-radius: 13px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 21px;
		color: #ffffff;
		flex-shrink: 0;
		box-shadow: 0 8px 16px rgba(15, 23, 42, 0.14);
	}
	.grad-indigo  { background: linear-gradient(135deg, #1e3a8a, #4f46e5); }
	.grad-emerald { background: linear-gradient(135deg, #059669, #10b981); }
	.grad-sky     { background: linear-gradient(135deg, #1d4ed8, #0ea5e9); }
	.grad-amber   { background: linear-gradient(135deg, #d97706, #f59e0b); }
	.sa-kpi-val {
		font-size: 1.7rem;
		font-weight: 800;
		color: #0f172a;
		letter-spacing: -0.02em;
		line-height: 1.1;
	}
	.sa-mini-bar-track {
		height: 5px;
		background: #f1f5f9;
		border-radius: 999px;
		overflow: hidden;
		margin-top: 12px;
	}
	.sa-mini-bar-fill {
		height: 100%;
		border-radius: 999px;
		transition: width 0.4s ease;
	}
	.sa-pill-soft {
		font-size: 11px;
		font-weight: 700;
		padding: 3px 9px;
		border-radius: 999px;
	}
	.sa-pill-green  { background: #ecfdf5; color: #059669; border: 1px solid #a7f3d0; }
	.sa-pill-indigo { background: #eef2ff; color: #4338ca; border: 1px solid #c7d2fe; }
	.sa-pill-sky    { background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; }
	.sa-pill-amber  { background: #fffbeb; color: #b45309; border: 1px solid #fde68a; }

	/* ==================== PANELS ==================== */
	.sa-panel {
		border: 1px solid #e2e8f0;
		border-radius: 16px;
		overflow: hidden;
		background: #ffffff;
		box-shadow: 0 6px 20px rgba(15, 23, 42, 0.045);
	}
	.sa-panel.sa-map-panel {
		overflow: visible;
	}
	.sa-map-panel .sa-panel-header {
		border-radius: 16px 16px 0 0;
	}
	.sa-map-panel .sa-map-footer {
		border-radius: 0 0 16px 16px;
	}
	.sa-panel-header {
		background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
		border-bottom: 1px solid #e2e8f0;
		padding: 14px 20px;
	}
	.sa-panel-title {
		font-size: 0.96rem;
		font-weight: 700;
		color: #0f172a;
		margin: 0;
	}
	.sa-panel-sub {
		font-size: 0.74rem;
		color: #64748b;
		margin: 1px 0 0;
	}

	/* ==================== ACTIVE SITE MAP & CASCADING FILTERS ==================== */
	.sa-map-legend-bar {
		background: #f8fafc;
		border-bottom: 1px solid #e2e8f0;
		padding: 10px 18px;
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 8px;
	}
	.sa-vendor-pin-chip {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		background: #ffffff;
		border: 1px solid #dbe2ea;
		border-radius: 999px;
		padding: 4px 11px;
		font-size: 0.75rem;
		font-weight: 600;
		color: #1e293b;
		cursor: pointer;
		transition: all 0.16s ease;
	}
	.sa-vendor-pin-chip:hover,
	.sa-vendor-pin-chip.is-selected {
		border-color: #4338ca;
		background: #eef2ff;
		color: #1e3a8a;
		box-shadow: 0 2px 8px rgba(67, 56, 202, 0.14);
	}
	.sa-vendor-dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		display: inline-block;
		flex-shrink: 0;
	}

	/* City & Site Multi-Select Filter Bar */
	.sa-map-filter-bar {
		background: #ffffff;
		border-bottom: 1px solid #e2e8f0;
		padding: 10px 18px;
		position: relative;
		z-index: 1050;
		transition: background-color 0.25s ease;
	}
	.sa-map-filter-bar.is-vendor-focused {
		background: #f5f7ff;
	}
	.sa-ms-btn {
		background: #ffffff;
		border: 1px solid #cbd5e1;
		border-radius: 9px;
		padding: 6px 11px;
		font-size: 0.78rem;
		font-weight: 600;
		color: #1e293b;
		display: inline-flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		min-width: 195px;
		max-width: 240px;
		transition: all 0.15s ease;
	}
	.sa-ms-btn:hover,
	.sa-ms-btn.has-selection {
		border-color: #4338ca;
		background: #eef2ff;
		color: #1e3a8a;
	}
	.sa-ms-btn-text {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.sa-ms-menu {
		width: 270px;
		border-radius: 12px;
		border: 1px solid #dbe2ea;
		box-shadow: 0 16px 34px rgba(15, 23, 42, 0.18);
		padding: 10px;
		z-index: 1100;
	}
	.sa-ms-options {
		max-height: 210px;
		overflow-y: auto;
		margin-top: 6px;
		padding-right: 2px;
	}
	.sa-ms-option {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		padding: 6px 8px;
		border-radius: 8px;
		cursor: pointer;
		font-size: 0.78rem;
		color: #1e293b;
		margin-bottom: 2px;
		transition: background 0.12s ease;
	}
	.sa-ms-option:hover {
		background: #f1f5f9;
	}
	.sa-ms-option input[type="checkbox"] {
		accent-color: #4338ca;
		width: 15px;
		height: 15px;
		cursor: pointer;
		flex-shrink: 0;
	}
	.sa-ms-subtext {
		display: block;
		font-size: 0.69rem;
		color: #64748b;
		line-height: 1.15;
	}
	.sa-filter-tag {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		background: #eef2ff;
		color: #3730a3;
		border: 1px solid #c7d2fe;
		border-radius: 999px;
		padding: 2px 9px;
		font-size: 0.71rem;
		font-weight: 600;
	}
	.sa-filter-tag.tag-site {
		background: #ecfdf5;
		color: #047857;
		border-color: #a7f3d0;
	}
	.sa-filter-tag-remove {
		border: none;
		background: transparent;
		color: inherit;
		padding: 0;
		line-height: 1;
		cursor: pointer;
		font-size: 13px;
		opacity: 0.75;
	}
	.sa-filter-tag-remove:hover {
		opacity: 1;
	}

	#saActiveSitesMap {
		width: 100%;
		height: 430px;
		z-index: 1;
		background: #e2e8f0;
	}
	.sa-map-footer {
		background: #f8fafc;
		border-top: 1px solid #e2e8f0;
		padding: 9px 18px;
		font-size: 0.75rem;
		color: #64748b;
	}

	/* Custom Animated Map Pin Icon */
	.sa-custom-pin-wrap {
		background: transparent;
		border: none;
	}
	.sa-map-pin {
		position: relative;
		width: 34px;
		height: 34px;
		border-radius: 50% 50% 50% 0;
		transform: rotate(-45deg);
		display: flex;
		align-items: center;
		justify-content: center;
		border: 2.5px solid #ffffff;
		box-shadow: 0 6px 14px rgba(15, 23, 42, 0.35);
	}
	.sa-map-pin i {
		transform: rotate(45deg);
		color: #ffffff;
		font-size: 16px;
		line-height: 1;
	}
	.sa-map-pin-pulse {
		position: absolute;
		width: 38px;
		height: 38px;
		border-radius: 50%;
		top: -4px;
		left: -4px;
		opacity: 0.32;
		animation: saPinPulse 2.1s infinite ease-out;
		pointer-events: none;
	}
	@keyframes saPinPulse {
		0%   { transform: scale(0.85); opacity: 0.45; }
		70%  { transform: scale(1.65); opacity: 0; }
		100% { transform: scale(1.65); opacity: 0; }
	}

	/* Leaflet Popup Card Styling */
	.leaflet-popup-content-wrapper {
		border-radius: 14px !important;
		padding: 0 !important;
		overflow: hidden;
		box-shadow: 0 16px 34px rgba(15, 23, 42, 0.22) !important;
	}
	.leaflet-popup-content {
		margin: 0 !important;
		min-width: 245px;
	}
	.sa-popup-head {
		padding: 10px 14px;
		color: #ffffff;
	}
	.sa-popup-body {
		padding: 11px 14px 12px;
		font-size: 0.78rem;
		color: #334155;
	}

	/* Permanent Site Name Label under Map Pin */
	.sa-site-map-label {
		background: rgba(255, 255, 255, 0.96) !important;
		border: 1.5px solid #cbd5e1 !important;
		border-radius: 8px !important;
		padding: 3px 9px !important;
		box-shadow: 0 4px 12px rgba(15, 23, 42, 0.18) !important;
	}
	.leaflet-tooltip-bottom.sa-site-map-label::before {
		border-bottom-color: #cbd5e1 !important;
	}
	.sa-map-label-inner {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		font-size: 11.5px;
		font-weight: 700;
		color: #0f172a;
		max-width: 175px;
		white-space: nowrap;
		vertical-align: middle;
	}
	.sa-map-label-text {
		overflow: hidden;
		text-overflow: ellipsis;
	}

	/* ==================== FEEDBACK & RATING PANEL ==================== */
	.sa-rating-hero {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 60%, #4338ca 100%);
		border-radius: 13px;
		padding: 16px 18px;
		color: #ffffff;
	}
	.sa-rating-big {
		font-size: 2.1rem;
		font-weight: 800;
		line-height: 1;
		color: #ffffff;
	}
	.sa-stars-gold {
		color: #fbbf24;
		letter-spacing: 1px;
		font-size: 0.95rem;
	}
	.sa-star-row {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 0.74rem;
		margin-bottom: 5px;
	}
	.sa-star-row:last-child { margin-bottom: 0; }
	.sa-star-track {
		flex: 1;
		height: 6px;
		background: #e2e8f0;
		border-radius: 999px;
		overflow: hidden;
	}
	.sa-star-fill {
		height: 100%;
		border-radius: 999px;
		background: linear-gradient(90deg, #f59e0b, #fbbf24);
	}
	.sa-vendor-rating-card {
		border: 1px solid #e2e8f0;
		border-radius: 12px;
		padding: 11px 13px;
		background: #ffffff;
		cursor: pointer;
		transition: all 0.16s ease;
	}
	.sa-vendor-rating-card:hover {
		border-color: #6366f1;
		background: #f8fafc;
		transform: translateY(-1px);
		box-shadow: 0 6px 14px rgba(15, 23, 42, 0.06);
	}
	.sa-rating-badge {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		background: #fffbeb;
		color: #b45309;
		border: 1px solid #fde68a;
		font-size: 0.78rem;
		font-weight: 800;
		padding: 3px 9px;
		border-radius: 999px;
	}

	/* ==================== OPERATIONAL LISTS ==================== */
	.sa-list-item {
		padding: 13px 18px;
		border-bottom: 1px solid #f1f5f9;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		transition: background 0.15s ease;
	}
	.sa-list-item:last-child { border-bottom: none; }
	.sa-list-item:hover { background: #f8fafc; }
	.sa-list-avatar {
		width: 40px;
		height: 40px;
		border-radius: 11px;
		background: linear-gradient(135deg, #1e3a8a, #4338ca);
		color: #ffffff;
		font-size: 0.78rem;
		font-weight: 700;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		overflow: hidden;
		box-shadow: 0 4px 10px rgba(30, 58, 138, 0.16);
	}
	.sa-list-avatar img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		background: #ffffff;
		padding: 3px;
	}
	.sa-code-tag {
		font-size: 10.5px;
		font-weight: 600;
		color: #4338ca;
		background: #eef2ff;
		border: 1px solid #c7d2fe;
		border-radius: 5px;
		padding: 1px 6px;
		display: inline-block;
	}
	.sa-view-all-btn {
		font-size: 0.76rem;
		font-weight: 600;
		color: #4338ca;
		background: #eef2ff;
		border: 1px solid #c7d2fe;
		border-radius: 8px;
		padding: 4px 10px;
		text-decoration: none;
		transition: all 0.15s ease;
		display: inline-flex;
		align-items: center;
		gap: 4px;
	}
	.sa-view-all-btn:hover {
		background: #4338ca;
		color: #ffffff;
	}
	.sa-login-pill-btn {
		font-size: 0.74rem;
		font-weight: 600;
		color: #ffffff;
		background: linear-gradient(135deg, #1e3a8a, #4338ca);
		border: none;
		border-radius: 8px;
		padding: 5px 11px;
		text-decoration: none;
		display: inline-flex;
		align-items: center;
		gap: 5px;
		box-shadow: 0 4px 10px rgba(67, 56, 202, 0.22);
		transition: all 0.16s ease;
		white-space: nowrap;
	}
	.sa-login-pill-btn:hover {
		color: #ffffff;
		transform: translateY(-1px);
	}

	/* ==================== MODALS ==================== */
	.sa-modal-content {
		border: none;
		border-radius: 18px;
		overflow: hidden;
		box-shadow: 0 28px 60px rgba(15, 23, 42, 0.28);
	}
	.sa-modal-hero {
		background: linear-gradient(135deg, #07152a 0%, #1e3a8a 58%, #4338ca 100%);
		color: #ffffff;
		padding: 18px 24px;
	}
	.sa-fin-icon-soft {
		width: 44px;
		height: 44px;
		border-radius: 12px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 20px;
		flex-shrink: 0;
	}
	.sa-icon-glass {
		background: rgba(255, 255, 255, 0.16);
		color: #ffffff;
		border: 1px solid rgba(255, 255, 255, 0.24);
	}
	.sa-modal-close {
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
	.sa-modal-close:hover { background: rgba(255, 255, 255, 0.26); }
	.sa-vendor-modal-card {
		border: 1px solid #e2e8f0;
		border-radius: 13px;
		padding: 14px 16px;
		background: #ffffff;
		transition: all 0.18s ease;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 14px;
	}
	.sa-vendor-modal-card:hover {
		border-color: #6366f1;
		background: #f8fafc;
		box-shadow: 0 8px 20px rgba(15, 23, 42, 0.06);
	}
	.sa-review-card {
		background: #ffffff;
		border: 1px solid #e2e8f0;
		border-radius: 11px;
		padding: 12px 14px;
	}
</style>

<!-- Page Wrapper (closed in footer.jsp) -->
<div class="page-wrapper">
	<div class="content">

		<!-- Top Bar: Title & Enterprise Vendor Filter -->
		<div class="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-3">
			<div>
				<h4 class="fw-bold text-dark mb-0">SuperAdmin Command Center</h4>
				<p class="text-muted small mb-0">Live active site locations on map &amp; vendor feedback ratings</p>
			</div>

			<div class="d-flex align-items-center gap-2 flex-wrap">
				<div class="input-group input-group-sm" style="width: 245px;">
					<span class="input-group-text bg-white border-end-0 text-primary"><i class="ti ti-building-store"></i></span>
					<select id="saVendorScopeFilter" class="form-select border-start-0 fw-medium">
						<option value="ALL">All Vendors (Enterprise)</option>
					</select>
				</div>
				<button type="button" class="btn btn-white border btn-sm d-inline-flex align-items-center gap-1 fw-medium" id="saRefreshBtn" title="Refresh Dashboard">
					<i class="ti ti-refresh fs-15 text-primary"></i><span>Refresh</span>
				</button>
			</div>
		</div>
		<!-- /Top Bar -->

		<!-- Executive Welcome Hero Banner -->
		<div class="sa-hero-banner mb-4">
			<div class="sa-hero-inner d-flex align-items-center justify-content-between flex-wrap gap-3">
				<div>
					<div class="d-flex align-items-center gap-2 flex-wrap mb-1">
						<span class="sa-live-dot"></span>
						<h4 class="text-white fw-bold mb-0">Welcome Back, Super Admin</h4>
						<span class="sa-hero-chip" id="saScopeBadge"><i class="ti ti-world"></i>All Organizations</span>
					</div>
					<p class="mb-3 small" style="color: #cbd5e1;" id="saHeroSummaryText">
						Loading live active sites and vendor ratings...
					</p>
					<div class="d-flex flex-wrap gap-2">
						<span class="sa-hero-chip"><i class="ti ti-calendar-event"></i><span id="heroEventsCount">0</span> Events</span>
						<span class="sa-hero-chip"><i class="ti ti-map-2"></i><span id="heroCitiesCount">0</span> Mapped Cities</span>
						<span class="sa-hero-chip"><i class="ti ti-user-shield"></i><span id="heroAdminsCount">0</span> Portal Admins</span>
					</div>
				</div>

				<!-- Right-Side Portal Quick Actions -->
				<div class="d-flex align-items-center flex-wrap gap-2">
					<a href="/superadmin/projects" class="btn sa-hero-btn-glass d-inline-flex align-items-center gap-1">
						<i class="ti ti-briefcase fs-15"></i><span>Projects</span>
					</a>

					<!-- Vendors Button -> Opens Vendor Portal Login Directory Modal -->
					<button type="button" class="btn sa-hero-btn-primary d-inline-flex align-items-center gap-2" id="openVendorLoginModalBtn">
						<i class="ti ti-building-store fs-15"></i>
						<span>Vendors</span>
						<span class="sa-btn-count" id="heroVendorBtnCount">0</span>
					</button>

					<!-- ZP Login Button -> Redirects directly to ZP Login Page -->
					<a href="/zp/login" class="btn sa-hero-btn-zp d-inline-flex align-items-center gap-1">
						<i class="ti ti-building-bank fs-15"></i><span>ZP Login</span>
						<i class="ti ti-arrow-right fs-14"></i>
					</a>
				</div>
			</div>
		</div>
		<!-- /Executive Welcome Hero Banner -->

		<!-- Row 1: Operational KPI Cards -->
		<div class="row g-3 mb-4">
			<div class="col-xl-3 col-sm-6 d-flex">
				<a href="/superadmin/vendors" class="sa-kpi-card kpi-indigo flex-fill">
					<div class="d-flex align-items-center justify-content-between mb-3">
						<span class="sa-kpi-icon-grad grad-indigo"><i class="ti ti-building-store"></i></span>
						<span class="sa-pill-soft sa-pill-green" id="kpiActiveVendorsPill">0 Active</span>
					</div>
					<div>
						<div class="sa-kpi-val" id="kpiTotalVendors">0</div>
						<p class="text-muted small fw-medium mb-0 mt-1">Total Vendors</p>
					</div>
					<div class="sa-mini-bar-track">
						<div class="sa-mini-bar-fill grad-indigo" id="kpiVendorsBar" style="width: 0%;"></div>
					</div>
				</a>
			</div>

			<div class="col-xl-3 col-sm-6 d-flex">
				<a href="/superadmin/projects" class="sa-kpi-card kpi-emerald flex-fill">
					<div class="d-flex align-items-center justify-content-between mb-3">
						<span class="sa-kpi-icon-grad grad-emerald"><i class="ti ti-briefcase"></i></span>
						<span class="sa-pill-soft sa-pill-indigo" id="kpiActiveProjectsPill">0 Active</span>
					</div>
					<div>
						<div class="sa-kpi-val" id="kpiTotalProjects">0</div>
						<p class="text-muted small fw-medium mb-0 mt-1">Total Projects</p>
					</div>
					<div class="sa-mini-bar-track">
						<div class="sa-mini-bar-fill grad-emerald" id="kpiProjectsBar" style="width: 0%;"></div>
					</div>
				</a>
			</div>

			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="sa-kpi-card kpi-sky flex-fill">
					<div class="d-flex align-items-center justify-content-between mb-3">
						<span class="sa-kpi-icon-grad grad-sky"><i class="ti ti-map-pin-2"></i></span>
						<span class="sa-pill-soft sa-pill-sky" id="kpiTotalQtyPill">0 Units</span>
					</div>
					<div>
						<div class="sa-kpi-val" id="kpiActiveSites">0</div>
						<p class="text-muted small fw-medium mb-0 mt-1">Active Sites on Map</p>
					</div>
					<div class="sa-mini-bar-track">
						<div class="sa-mini-bar-fill grad-sky" id="kpiSitesBar" style="width: 0%;"></div>
					</div>
				</div>
			</div>

			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="sa-kpi-card kpi-amber flex-fill">
					<div class="d-flex align-items-center justify-content-between mb-3">
						<span class="sa-kpi-icon-grad grad-amber"><i class="ti ti-star-filled"></i></span>
						<span class="sa-pill-soft sa-pill-amber" id="kpiTotalReviewsPill">0 Reviews</span>
					</div>
					<div>
						<div class="sa-kpi-val"><span id="kpiAvgRating">0.0</span><span class="fs-14 fw-semibold text-muted"> / 5</span></div>
						<p class="text-muted small fw-medium mb-0 mt-1">Avg Vendor Feedback Rating</p>
					</div>
					<div class="sa-mini-bar-track">
						<div class="sa-mini-bar-fill grad-amber" id="kpiRatingBar" style="width: 0%;"></div>
					</div>
				</div>
			</div>
		</div>
		<!-- /Row 1 -->

		<!-- Row 2: Active Site Locations Map (8-col) + Vendor Feedback & Ratings (4-col) -->
		<div class="row g-3 mb-4">
			<!-- Active Sites Interactive Map -->
			<div class="col-xl-8 col-lg-12 d-flex">
				<div class="sa-panel sa-map-panel flex-fill d-flex flex-column">
					<div class="sa-panel-header d-flex align-items-center justify-content-between flex-wrap gap-2">
						<div>
							<h5 class="sa-panel-title">
								<i class="ti ti-map-pin-filled text-primary me-1"></i>Active Site Locations Map
							</h5>
							<p class="sa-panel-sub">Select a vendor, city, or specific sites to filter active pins live on the map</p>
						</div>
						<div class="d-flex align-items-center gap-2">
							<span class="sa-pill-soft sa-pill-green" id="saMapActiveCountPill">0 Active Pins</span>
							<button type="button" class="btn btn-light border btn-sm d-inline-flex align-items-center gap-1" id="saFitMapBtn" title="Fit visible pins">
								<i class="ti ti-focus-2 fs-14"></i><span>Reset View</span>
							</button>
						</div>
					</div>

					<!-- Vendor Pin Color Legend & Quick Vendor Filter -->
					<div class="sa-map-legend-bar" id="saMapVendorLegend"></div>

					<!-- Cascading City Name & Site Name Multi-Select Filter Bar -->
					<div class="sa-map-filter-bar" id="saMapFilterBar">
						<div class="d-flex align-items-center flex-wrap gap-2">
							<span class="sa-pill-soft sa-pill-indigo d-inline-flex align-items-center gap-1" id="saMapFilterScopePill">
								<i class="ti ti-filter"></i><span>All Vendors</span>
							</span>

							<!-- City Name Multi-Select Dropdown -->
							<div class="dropdown">
								<button type="button" class="sa-ms-btn" id="saMapCityDropdownBtn" data-bs-toggle="dropdown" data-bs-auto-close="outside" aria-expanded="false">
									<span class="d-inline-flex align-items-center gap-1 overflow-hidden">
										<i class="ti ti-map-2 text-primary flex-shrink-0"></i>
										<span class="sa-ms-btn-text" id="saMapCityBtnLabel">All Cities</span>
									</span>
									<i class="ti ti-chevron-down fs-13 text-muted flex-shrink-0"></i>
								</button>
								<div class="dropdown-menu sa-ms-menu" id="saMapCityMenu">
									<div class="d-flex align-items-center justify-content-between mb-2">
										<span class="fw-bold text-dark" style="font-size: 0.74rem;">Select City Name(s)</span>
										<div class="d-flex gap-2">
											<button type="button" class="btn btn-link p-0 text-decoration-none" style="font-size: 0.72rem;" id="saMapCitySelectAllBtn">All</button>
											<button type="button" class="btn btn-link p-0 text-danger text-decoration-none" style="font-size: 0.72rem;" id="saMapCityClearBtn">Clear</button>
										</div>
									</div>
									<div class="input-group input-group-sm">
										<span class="input-group-text bg-white border-end-0 text-muted"><i class="ti ti-search fs-12"></i></span>
										<input type="text" id="saMapCitySearch" class="form-control border-start-0" placeholder="Search city...">
									</div>
									<div class="sa-ms-options" id="saMapCityList"></div>
								</div>
							</div>

							<!-- Site Name Multi-Select Dropdown -->
							<div class="dropdown">
								<button type="button" class="sa-ms-btn" id="saMapSiteDropdownBtn" data-bs-toggle="dropdown" data-bs-auto-close="outside" aria-expanded="false">
									<span class="d-inline-flex align-items-center gap-1 overflow-hidden">
										<i class="ti ti-map-pin text-success flex-shrink-0"></i>
										<span class="sa-ms-btn-text" id="saMapSiteBtnLabel">All Sites</span>
									</span>
									<i class="ti ti-chevron-down fs-13 text-muted flex-shrink-0"></i>
								</button>
								<div class="dropdown-menu sa-ms-menu" id="saMapSiteMenu">
									<div class="d-flex align-items-center justify-content-between mb-2">
										<span class="fw-bold text-dark" style="font-size: 0.74rem;">Select Site Name(s)</span>
										<div class="d-flex gap-2">
											<button type="button" class="btn btn-link p-0 text-decoration-none" style="font-size: 0.72rem;" id="saMapSiteSelectAllBtn">All</button>
											<button type="button" class="btn btn-link p-0 text-danger text-decoration-none" style="font-size: 0.72rem;" id="saMapSiteClearBtn">Clear</button>
										</div>
									</div>
									<div class="input-group input-group-sm">
										<span class="input-group-text bg-white border-end-0 text-muted"><i class="ti ti-search fs-12"></i></span>
										<input type="text" id="saMapSiteSearch" class="form-control border-start-0" placeholder="Search site...">
									</div>
									<div class="sa-ms-options" id="saMapSiteList"></div>
								</div>
							</div>

							<!-- Clear City / Site Selections -->
							<button type="button" class="btn btn-sm btn-light border text-danger d-none align-items-center gap-1" id="saMapClearFiltersBtn" style="font-size: 0.75rem; border-radius: 8px;">
								<i class="ti ti-x fs-13"></i><span>Clear Filter</span>
							</button>
						</div>

						<!-- Selected City / Site Pills -->
						<div class="d-none flex-wrap align-items-center gap-1 mt-2" id="saMapActiveFilterTags"></div>
					</div>
					<!-- /Cascading Filter Bar -->

					<!-- Leaflet Map Container -->
					<div id="saActiveSitesMap"></div>

					<div class="sa-map-footer d-flex align-items-center justify-content-between flex-wrap gap-2">
						<span id="saMapFooterInfo">Showing active site locations across all vendors</span>
						<span><i class="ti ti-info-circle me-1 text-primary"></i>Pick only City for all its sites, or check specific Cities / Sites</span>
					</div>
				</div>
			</div>

			<!-- Vendor Feedback & Rating Panel -->
			<div class="col-xl-4 col-lg-12 d-flex">
				<div class="sa-panel flex-fill d-flex flex-column">
					<div class="sa-panel-header d-flex align-items-center justify-content-between">
						<div>
							<h5 class="sa-panel-title">
								<i class="ti ti-star-filled text-warning me-1"></i>Vendor Feedback &amp; Ratings
							</h5>
							<p class="sa-panel-sub" id="saFeedbackScopeLabel">Ratings received across all vendors</p>
						</div>
					</div>

					<div class="p-3 d-flex flex-column gap-3 flex-fill">
						<!-- Overall Rating Score Box -->
						<div class="sa-rating-hero d-flex align-items-center justify-content-between gap-3">
							<div>
								<div class="sa-rating-big" id="saOverallRatingScore">0.0</div>
								<div class="sa-stars-gold mt-1" id="saOverallStars"></div>
								<div class="small mt-1" style="color: #cbd5e1;" id="saOverallReviewCount">0 feedback ratings</div>
							</div>
							<div class="text-end">
								<span class="sa-hero-chip"><i class="ti ti-thumb-up"></i><span id="saPositivePct">0%</span> Positive</span>
								<div class="small mt-2" style="color: #a5b4fc; font-size: 0.72rem;">Based on field &amp; site ratings</div>
							</div>
						</div>

						<!-- 5-Star Distribution Bars -->
						<div class="px-1" id="saStarBreakdownList"></div>

						<!-- Particular Vendor Ratings List -->
						<div class="border-top pt-2">
							<div class="d-flex align-items-center justify-content-between mb-2">
								<span class="small fw-bold text-dark">Ratings by Vendor</span>
								<small class="text-muted" style="font-size: 0.7rem;">Click vendor for reviews</small>
							</div>
							<div class="d-flex flex-column gap-2" id="saVendorRatingsList"></div>
						</div>
					</div>
				</div>
			</div>
		</div>
		<!-- /Row 2 -->

		<!-- Row 3: Operational Directory Lists -->
		<div class="row g-3">
			<!-- Projects Overview -->
			<div class="col-xxl-4 col-xl-6 d-flex">
				<div class="sa-panel flex-fill">
					<div class="sa-panel-header d-flex align-items-center justify-content-between">
						<div>
							<h5 class="sa-panel-title">Projects Overview</h5>
							<p class="sa-panel-sub">Active projects &amp; site counts</p>
						</div>
						<a href="/superadmin/projects" class="sa-view-all-btn">View All</a>
					</div>
					<div id="saRecentProjectsList"></div>
				</div>
			</div>

			<!-- Registered Vendors (Redirects to Client Login Page) -->
			<div class="col-xxl-4 col-xl-6 d-flex">
				<div class="sa-panel flex-fill">
					<div class="sa-panel-header d-flex align-items-center justify-content-between">
						<div>
							<h5 class="sa-panel-title">Registered Vendors</h5>
							<p class="sa-panel-sub">Click any vendor to open their Client Login</p>
						</div>
						<button type="button" class="sa-view-all-btn border-0" id="saViewAllVendorsModalBtn">All Logins</button>
					</div>
					<div id="saVendorsList"></div>
				</div>
			</div>

			<!-- City & Site Deployment Coverage -->
			<div class="col-xxl-4 col-xl-12 d-flex">
				<div class="sa-panel flex-fill">
					<div class="sa-panel-header d-flex align-items-center justify-content-between">
						<div>
							<h5 class="sa-panel-title">City &amp; Site Coverage</h5>
							<p class="sa-panel-sub">Mapped cities, active sites &amp; total qty</p>
						</div>
						<a href="/superadmin/cities" class="sa-view-all-btn">View All</a>
					</div>
					<div id="saCitiesCoverageList"></div>
				</div>
			</div>
		</div>
		<!-- /Row 3 -->

	</div>

	<!-- ==================== VENDOR PORTAL LOGIN DIRECTORY MODAL ==================== -->
	<div class="modal fade" id="vendorLoginDirectoryModal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
			<div class="modal-content sa-modal-content">
				<div class="sa-modal-hero d-flex align-items-center justify-content-between gap-3">
					<div class="d-flex align-items-center gap-3">
						<span class="sa-fin-icon-soft sa-icon-glass"><i class="ti ti-building-store"></i></span>
						<div>
							<h5 class="text-white fw-bold mb-0">Vendor Portal Login Directory</h5>
							<p class="mb-0" style="font-size: 0.76rem; color: #cbd5e1;">Select a vendor organization to redirect directly to its dedicated Client Login page</p>
						</div>
					</div>
					<button type="button" class="sa-modal-close" data-bs-dismiss="modal" aria-label="Close">
						<i class="ti ti-x"></i>
					</button>
				</div>

				<div class="p-3 px-4 bg-light border-bottom d-flex align-items-center justify-content-between flex-wrap gap-2">
					<div class="input-group input-group-sm" style="max-width: 300px;">
						<span class="input-group-text bg-white border-end-0 text-muted"><i class="ti ti-search"></i></span>
						<input type="text" id="saVendorModalSearch" class="form-control border-start-0" placeholder="Search vendor company or contact...">
					</div>
					<span class="sa-pill-soft sa-pill-indigo" id="saVendorModalCount">0 Vendors</span>
				</div>

				<div class="modal-body p-3 px-4" style="background: #f8fafc;">
					<div class="d-flex flex-column gap-2" id="saVendorModalList"></div>
				</div>

				<div class="modal-footer bg-white border-top d-flex justify-content-between py-2 px-4">
					<a href="/superadmin/vendors" class="sa-view-all-btn">
						<i class="ti ti-settings"></i><span>Manage Vendors</span>
					</a>
					<button type="button" class="btn btn-light border btn-sm px-3" data-bs-dismiss="modal">Close</button>
				</div>
			</div>
		</div>
	</div>
	<!-- /VENDOR PORTAL LOGIN DIRECTORY MODAL -->

	<!-- ==================== VENDOR FEEDBACK DETAILS MODAL ==================== -->
	<div class="modal fade" id="vendorFeedbackModal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
			<div class="modal-content sa-modal-content">
				<div class="sa-modal-hero d-flex align-items-center justify-content-between gap-3">
					<div class="d-flex align-items-center gap-3">
						<span class="sa-fin-icon-soft sa-icon-glass"><i class="ti ti-star-filled text-warning"></i></span>
						<div>
							<h5 class="text-white fw-bold mb-0" id="vfModalTitle">Vendor Feedback &amp; Ratings</h5>
							<p class="mb-0" style="font-size: 0.76rem; color: #cbd5e1;" id="vfModalSub">Site-wise feedback breakdown</p>
						</div>
					</div>
					<button type="button" class="sa-modal-close" data-bs-dismiss="modal" aria-label="Close">
						<i class="ti ti-x"></i>
					</button>
				</div>

				<div class="modal-body p-4" style="background: #f8fafc;">
					<div class="row g-3 mb-3 align-items-center">
						<div class="col-md-4">
							<div class="bg-white border rounded-3 p-3 text-center">
								<div class="fw-bold text-dark" style="font-size: 2.2rem; line-height: 1;" id="vfModalScore">0.0</div>
								<div class="sa-stars-gold my-1" id="vfModalStars"></div>
								<small class="text-muted" id="vfModalCount">0 ratings</small>
							</div>
						</div>
						<div class="col-md-8">
							<div class="bg-white border rounded-3 p-3" id="vfModalBreakdown"></div>
						</div>
					</div>

					<h6 class="fw-bold text-dark small text-uppercase mb-2">Recent Site Feedback</h6>
					<div class="d-flex flex-column gap-2" id="vfModalReviewsList"></div>
				</div>

				<div class="modal-footer bg-white border-top d-flex justify-content-between py-2 px-4">
					<button type="button" class="sa-login-pill-btn py-2 px-3" id="vfModalVendorLoginBtn">
						<i class="ti ti-login"></i><span>Open Vendor Login</span>
					</button>
					<button type="button" class="btn btn-light border btn-sm px-3" data-bs-dismiss="modal">Close</button>
				</div>
			</div>
		</div>
	</div>
	<!-- /VENDOR FEEDBACK DETAILS MODAL -->

	<!-- Leaflet 1.9.4 JS & Dashboard Script -->
	<script src="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js" defer></script>
	<script src="/js/superadmin/dashboard.js?v=5" defer></script>

<%-- 4. Footer (renders footer bar, closes .page-wrapper & .main-wrapper, loads JS) --%>
<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />
