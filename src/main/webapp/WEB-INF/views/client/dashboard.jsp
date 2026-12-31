<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>

<%-- 1. Header --%>
<jsp:include page="/WEB-INF/views/fragments/header.jsp">
	<jsp:param name="pageTitle" value="Vendor Dashboard" />
</jsp:include>

<%-- 2. Top Bar --%>
<jsp:include page="/WEB-INF/views/fragments/topbar.jsp" />

<%-- 3. Left Sidebar --%>
<jsp:include page="/WEB-INF/views/fragments/sidebar-client.jsp">
	<jsp:param name="activeMenu" value="dashboard" />
</jsp:include>

<!-- Leaflet 1.9.4 Map CSS -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css" />

<style>
	/* Active Vendor Strip */
	.vendor-info-bar {
		background: #ffffff;
		border: 1px solid #e2e8f0;
		border-radius: 14px;
		padding: 14px 18px;
		margin-bottom: 18px;
		box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
	}
	.vendor-info-bar .vendor-thumb {
		width: 46px;
		height: 46px;
		border-radius: 10px;
		border: 1px solid #e2e8f0;
		padding: 3px;
		object-fit: cover;
		background: #ffffff;
	}
	.cd-quick-btn-primary {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4338ca 100%);
		color: #ffffff;
		border: none;
		border-radius: 9px;
		font-size: 0.8rem;
		font-weight: 600;
		padding: 7px 13px;
		transition: all 0.16s ease;
	}
	.cd-quick-btn-primary:hover {
		color: #ffffff;
		filter: brightness(1.06);
		transform: translateY(-1px);
	}
	.cd-quick-btn-outline {
		background: #ffffff;
		color: #1e3a8a;
		border: 1.5px solid #c7d2fe;
		border-radius: 9px;
		font-size: 0.8rem;
		font-weight: 600;
		padding: 6px 13px;
		transition: all 0.16s ease;
	}
	.cd-quick-btn-outline:hover {
		background: #eef2ff;
		color: #1e3a8a;
		border-color: #4338ca;
	}

	/* Shared Panels */
	.cd-panel {
		border: 1px solid #e2e8f0;
		border-radius: 16px;
		overflow: hidden;
		background: #ffffff;
		box-shadow: 0 6px 20px rgba(15, 23, 42, 0.045);
	}
	.cd-panel.cd-map-panel {
		overflow: visible;
	}
	.cd-map-panel .cd-panel-header {
		border-radius: 16px 16px 0 0;
	}
	.cd-map-panel .cd-map-footer {
		border-radius: 0 0 16px 16px;
	}
	.cd-panel-header {
		background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
		border-bottom: 1px solid #e2e8f0;
		padding: 14px 20px;
	}
	.cd-panel-title {
		font-size: 0.96rem;
		font-weight: 700;
		color: #0f172a;
		margin: 0;
	}
	.cd-panel-sub {
		font-size: 0.74rem;
		color: #64748b;
		margin: 2px 0 0;
	}
	.cd-pill-soft {
		font-size: 11px;
		font-weight: 700;
		padding: 3px 9px;
		border-radius: 999px;
	}
	.cd-pill-green  { background: #ecfdf5; color: #059669; border: 1px solid #a7f3d0; }
	.cd-pill-indigo { background: #eef2ff; color: #4338ca; border: 1px solid #c7d2fe; }

	/* ==================== ACTIVE SITE MAP & CASCADING FILTERS ==================== */
	.cd-map-legend-bar {
		background: #f8fafc;
		border-bottom: 1px solid #e2e8f0;
		padding: 10px 18px;
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 8px;
	}
	.cd-project-chip {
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
	.cd-project-chip:hover,
	.cd-project-chip.is-selected {
		border-color: #4338ca;
		background: #eef2ff;
		color: #1e3a8a;
		box-shadow: 0 2px 8px rgba(67, 56, 202, 0.14);
	}
	.cd-pin-dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		display: inline-block;
		flex-shrink: 0;
	}

	.cd-map-filter-bar {
		background: #ffffff;
		border-bottom: 1px solid #e2e8f0;
		padding: 10px 18px;
		position: relative;
		z-index: 1050;
	}
	.cd-ms-btn {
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
		min-width: 185px;
		max-width: 235px;
		transition: all 0.15s ease;
	}
	.cd-ms-btn:hover,
	.cd-ms-btn.has-selection {
		border-color: #4338ca;
		background: #eef2ff;
		color: #1e3a8a;
	}
	.cd-ms-btn-text {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.cd-ms-menu {
		width: 265px;
		border-radius: 12px;
		border: 1px solid #dbe2ea;
		box-shadow: 0 16px 34px rgba(15, 23, 42, 0.18);
		padding: 10px;
		z-index: 1100;
	}
	.cd-ms-options {
		max-height: 200px;
		overflow-y: auto;
		margin-top: 6px;
		padding-right: 2px;
	}
	.cd-ms-option {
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
	}
	.cd-ms-option:hover { background: #f1f5f9; }
	.cd-ms-option input[type="checkbox"] {
		accent-color: #4338ca;
		width: 15px;
		height: 15px;
		cursor: pointer;
		flex-shrink: 0;
	}
	.cd-filter-tag {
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
	.cd-filter-tag.tag-site {
		background: #ecfdf5;
		color: #047857;
		border-color: #a7f3d0;
	}
	.cd-filter-tag-remove {
		border: none;
		background: transparent;
		color: inherit;
		padding: 0;
		line-height: 1;
		cursor: pointer;
		font-size: 13px;
	}

	#clientActiveSitesMap {
		width: 100%;
		height: 440px;
		z-index: 1;
		background: #e2e8f0;
	}
	.cd-map-footer {
		background: #f8fafc;
		border-top: 1px solid #e2e8f0;
		padding: 9px 18px;
		font-size: 0.75rem;
		color: #64748b;
	}

	/* Custom Animated Map Pin + Permanent Site Name Label */
	.cd-custom-pin-wrap { background: transparent; border: none; }
	.cd-map-pin {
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
	.cd-map-pin i {
		transform: rotate(45deg);
		color: #ffffff;
		font-size: 16px;
		line-height: 1;
	}
	.cd-map-pin-pulse {
		position: absolute;
		width: 38px;
		height: 38px;
		border-radius: 50%;
		top: -4px;
		left: -4px;
		opacity: 0.32;
		animation: cdPinPulse 2.1s infinite ease-out;
		pointer-events: none;
	}
	@keyframes cdPinPulse {
		0%   { transform: scale(0.85); opacity: 0.45; }
		70%  { transform: scale(1.65); opacity: 0; }
		100% { transform: scale(1.65); opacity: 0; }
	}
	.leaflet-popup-content-wrapper {
		border-radius: 14px !important;
		padding: 0 !important;
		overflow: hidden;
		box-shadow: 0 16px 34px rgba(15, 23, 42, 0.22) !important;
	}
	.leaflet-popup-content { margin: 0 !important; min-width: 240px; }
	.cd-popup-head { padding: 10px 14px; color: #ffffff; }
	.cd-popup-body { padding: 11px 14px 12px; font-size: 0.78rem; color: #334155; }

	.cd-site-map-label {
		background: rgba(255, 255, 255, 0.96) !important;
		border: 1.5px solid #cbd5e1 !important;
		border-radius: 8px !important;
		padding: 3px 9px !important;
		box-shadow: 0 4px 12px rgba(15, 23, 42, 0.18) !important;
	}
	.leaflet-tooltip-bottom.cd-site-map-label::before {
		border-bottom-color: #cbd5e1 !important;
	}
	.cd-map-label-inner {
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
	.cd-map-label-text { overflow: hidden; text-overflow: ellipsis; }

	/* ==================== CLIENT FEEDBACK & RATINGS PANEL ==================== */
	.cd-rating-hero {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 60%, #4338ca 100%);
		border-radius: 13px;
		padding: 16px 18px;
		color: #ffffff;
	}
	.cd-rating-big {
		font-size: 2.1rem;
		font-weight: 800;
		line-height: 1;
		color: #ffffff;
	}
	.cd-hero-chip {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		background: rgba(255, 255, 255, 0.14);
		border: 1px solid rgba(255, 255, 255, 0.24);
		color: #f1f5f9;
		font-size: 11.5px;
		font-weight: 600;
		padding: 4px 10px;
		border-radius: 999px;
	}
	.cd-stars-gold {
		color: #fbbf24;
		letter-spacing: 1px;
		font-size: 0.95rem;
	}
	.cd-star-row {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 0.74rem;
		margin-bottom: 5px;
	}
	.cd-star-row:last-child { margin-bottom: 0; }
	.cd-star-track {
		flex: 1;
		height: 6px;
		background: #e2e8f0;
		border-radius: 999px;
		overflow: hidden;
	}
	.cd-star-fill {
		height: 100%;
		border-radius: 999px;
		background: linear-gradient(90deg, #f59e0b, #fbbf24);
	}
	.cd-site-rating-card {
		border: 1px solid #e2e8f0;
		border-radius: 12px;
		padding: 10px 13px;
		background: #ffffff;
		cursor: pointer;
		transition: all 0.16s ease;
	}
	.cd-site-rating-card:hover {
		border-color: #6366f1;
		background: #f8fafc;
		transform: translateY(-1px);
		box-shadow: 0 6px 14px rgba(15, 23, 42, 0.06);
	}
	.cd-rating-badge {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		background: #fffbeb;
		color: #b45309;
		border: 1px solid #fde68a;
		font-size: 0.76rem;
		font-weight: 800;
		padding: 3px 9px;
		border-radius: 999px;
	}
	.cd-review-card {
		background: #ffffff;
		border: 1px solid #e2e8f0;
		border-radius: 11px;
		padding: 12px 14px;
	}

	/* Feedback Modal */
	.cd-modal-content {
		border: none;
		border-radius: 18px;
		overflow: hidden;
		box-shadow: 0 28px 60px rgba(15, 23, 42, 0.28);
	}
	.cd-modal-hero {
		background: linear-gradient(135deg, #07152a 0%, #1e3a8a 58%, #4338ca 100%);
		color: #ffffff;
		padding: 18px 24px;
	}
	.cd-modal-close {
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
	.cd-modal-close:hover { background: rgba(255, 255, 255, 0.26); }
</style>

<!-- Pass Spring Session context to JS -->
<script>
	window.SERVER_VENDOR_CONTEXT = {
		vendorId: "${sessionScope.activeVendorId != null ? sessionScope.activeVendorId : ''}",
		companyName: "${sessionScope.activeVendorCompany != null ? sessionScope.activeVendorCompany : ''}",
		vendorName: "${sessionScope.loggedInUsername != null ? sessionScope.loggedInUsername : ''}"
	};
</script>

<!-- Page Wrapper (closed in footer.jsp) -->
<div class="page-wrapper">
	<div class="content">

		<!-- Active Vendor Strip (Client-Only Actions) -->
		<div class="vendor-info-bar d-flex align-items-center justify-content-between flex-wrap gap-3">
			<div class="d-flex align-items-center gap-3">
				<img id="vendorLogoImg" src="/assets/img/company/company-01.svg" alt="Vendor Logo" class="vendor-thumb"
					onerror="this.src='/assets/img/company/company-01.svg'">
				<div>
					<div class="d-flex align-items-center gap-2 flex-wrap">
						<h5 class="fw-bold mb-0" id="vendorCompanyTitle">Vendor Portal</h5>
						<span class="badge bg-success" id="vendorStatusBadge">Active</span>
					</div>
					<div class="fs-12 text-muted mt-1 d-flex flex-wrap gap-3">
						<span><i class="ti ti-user me-1"></i><span id="vendorPersonName">-</span></span>
						<span><i class="ti ti-mail me-1"></i><span id="vendorEmailText">-</span></span>
						<span><i class="ti ti-phone me-1"></i><span id="vendorContactText">-</span></span>
						<span><i class="ti ti-map-pin me-1"></i><span id="vendorAddressText">-</span></span>
					</div>
				</div>
			</div>
			<div class="d-flex align-items-center gap-2 flex-wrap">
			<!-- 	<a href="/client/upload-photos" class="btn cd-quick-btn-outline d-inline-flex align-items-center gap-1">
					<i class="ti ti-camera-up fs-15"></i><span>Upload Photos</span>
				</a> -->
				<a href="/client/reports" class="btn cd-quick-btn-primary d-inline-flex align-items-center gap-1">
					<i class="ti ti-file-report fs-15"></i><span>View Reports</span>
				</a>
			</div>
		</div>
		<!-- /Active Vendor Strip -->

		<!-- Row 1: Colored Operational Count Cards -->
		<div class="row mb-3">
			<div class="col-xl-3 col-sm-6 col-12 d-flex">
				<div class="dash-count bg-primary">
					<div class="dash-counts">
						<h4 class="mb-1" id="kpiTotalProjects">0</h4>
						<p class="text-white mb-0">Assigned Projects</p>
					</div>
					<div class="dash-imgs">
						<i data-feather="briefcase"></i>
					</div>
				</div>
			</div>

			<div class="col-xl-3 col-sm-6 col-12 d-flex">
				<div class="dash-count das1 bg-cyan-900">
					<div class="dash-counts">
						<h4 class="mb-1" id="kpiActiveProjects">0</h4>
						<p class="text-white mb-0">Active / Planned</p>
					</div>
					<div class="dash-imgs">
						<i data-feather="activity"></i>
					</div>
				</div>
			</div>

			<div class="col-xl-3 col-sm-6 col-12 d-flex">
				<div class="dash-count das2 bg-dark">
					<div class="dash-counts">
						<h4 class="mb-1" id="kpiActiveSitesCount">0</h4>
						<p class="text-white mb-0">Active Sites on Map</p>
					</div>
					<div class="dash-imgs">
						<i data-feather="map-pin"></i>
					</div>
				</div>
			</div>

			<div class="col-xl-3 col-sm-6 col-12 d-flex">
				<div class="dash-count das3 bg-success">
					<div class="dash-counts">
						<h4 class="mb-1"><span id="kpiClientRating">0.0</span> <span class="fs-14 fw-normal">/ 5</span></h4>
						<p class="text-white mb-0" id="kpiClientReviewsSub">Feedback Rating (0)</p>
					</div>
					<div class="dash-imgs">
						<i data-feather="star"></i>
					</div>
				</div>
			</div>
		</div>
		<!-- /Row 1 -->

		<!-- Row 2: Active Site Locations Map (8-col) + Client Feedback & Ratings (4-col) -->
		<div class="row g-3">
			<!-- Active Sites Interactive Map -->
			<div class="col-xl-8 col-lg-12 d-flex">
				<div class="cd-panel cd-map-panel flex-fill d-flex flex-column">
					<div class="cd-panel-header d-flex align-items-center justify-content-between flex-wrap gap-2">
						<div>
							<h5 class="cd-panel-title">
								<i class="ti ti-map-pin-filled text-primary me-1"></i>Active Site Locations Map
							</h5>
							<p class="cd-panel-sub">Live active field sites for your projects — click any pin or site name for Google Maps &amp; details</p>
						</div>
						<div class="d-flex align-items-center gap-2">
							<span class="cd-pill-soft cd-pill-green" id="cdMapActiveCountPill">0 Active Pins</span>
							<button type="button" class="btn btn-light border btn-sm d-inline-flex align-items-center gap-1" id="cdFitMapBtn" title="Fit all active pins">
								<i class="ti ti-focus-2 fs-14"></i><span>Reset View</span>
							</button>
						</div>
					</div>

					<!-- Project Chips Quick Filter -->
					<div class="cd-map-legend-bar" id="cdMapProjectChips"></div>

					<!-- Cascading City Name & Site Name Multi-Select Filter Bar -->
					<div class="cd-map-filter-bar">
						<div class="d-flex align-items-center flex-wrap gap-2">
							<span class="cd-pill-soft cd-pill-indigo d-inline-flex align-items-center gap-1" id="cdMapScopePill">
								<i class="ti ti-filter"></i><span>All Projects</span>
							</span>

							<!-- City Multi-Select -->
							<div class="dropdown">
								<button type="button" class="cd-ms-btn" id="cdMapCityBtn" data-bs-toggle="dropdown" data-bs-auto-close="outside" aria-expanded="false">
									<span class="d-inline-flex align-items-center gap-1 overflow-hidden">
										<i class="ti ti-map-2 text-primary flex-shrink-0"></i>
										<span class="cd-ms-btn-text" id="cdMapCityBtnLabel">All Cities</span>
									</span>
									<i class="ti ti-chevron-down fs-13 text-muted flex-shrink-0"></i>
								</button>
								<div class="dropdown-menu cd-ms-menu">
									<div class="d-flex align-items-center justify-content-between mb-2">
										<span class="fw-bold text-dark" style="font-size: 0.74rem;">Select City Name(s)</span>
										<div class="d-flex gap-2">
											<button type="button" class="btn btn-link p-0 text-decoration-none" style="font-size: 0.72rem;" id="cdCitySelectAllBtn">All</button>
											<button type="button" class="btn btn-link p-0 text-danger text-decoration-none" style="font-size: 0.72rem;" id="cdCityClearBtn">Clear</button>
										</div>
									</div>
									<div class="input-group input-group-sm">
										<span class="input-group-text bg-white border-end-0 text-muted"><i class="ti ti-search fs-12"></i></span>
										<input type="text" id="cdMapCitySearch" class="form-control border-start-0" placeholder="Search city...">
									</div>
									<div class="cd-ms-options" id="cdMapCityList"></div>
								</div>
							</div>

							<!-- Site Multi-Select -->
							<div class="dropdown">
								<button type="button" class="cd-ms-btn" id="cdMapSiteBtn" data-bs-toggle="dropdown" data-bs-auto-close="outside" aria-expanded="false">
									<span class="d-inline-flex align-items-center gap-1 overflow-hidden">
										<i class="ti ti-map-pin text-success flex-shrink-0"></i>
										<span class="cd-ms-btn-text" id="cdMapSiteBtnLabel">All Sites</span>
									</span>
									<i class="ti ti-chevron-down fs-13 text-muted flex-shrink-0"></i>
								</button>
								<div class="dropdown-menu cd-ms-menu">
									<div class="d-flex align-items-center justify-content-between mb-2">
										<span class="fw-bold text-dark" style="font-size: 0.74rem;">Select Site Name(s)</span>
										<div class="d-flex gap-2">
											<button type="button" class="btn btn-link p-0 text-decoration-none" style="font-size: 0.72rem;" id="cdSiteSelectAllBtn">All</button>
											<button type="button" class="btn btn-link p-0 text-danger text-decoration-none" style="font-size: 0.72rem;" id="cdSiteClearBtn">Clear</button>
										</div>
									</div>
									<div class="input-group input-group-sm">
										<span class="input-group-text bg-white border-end-0 text-muted"><i class="ti ti-search fs-12"></i></span>
										<input type="text" id="cdMapSiteSearch" class="form-control border-start-0" placeholder="Search site...">
									</div>
									<div class="cd-ms-options" id="cdMapSiteList"></div>
								</div>
							</div>

							<button type="button" class="btn btn-sm btn-light border text-danger d-none align-items-center gap-1" id="cdMapClearFiltersBtn" style="font-size: 0.75rem; border-radius: 8px;">
								<i class="ti ti-x fs-13"></i><span>Clear Filter</span>
							</button>
						</div>

						<!-- Selected Filter Tags -->
						<div class="d-none flex-wrap align-items-center gap-1 mt-2" id="cdMapActiveTags"></div>
					</div>

					<!-- Leaflet Map Container -->
					<div id="clientActiveSitesMap"></div>

					<div class="cd-map-footer d-flex align-items-center justify-content-between flex-wrap gap-2">
						<span id="cdMapFooterInfo">Showing active site locations for your projects</span>
						<span><i class="ti ti-info-circle me-1 text-primary"></i>Click a pin to open site location directly in Google Maps</span>
					</div>
				</div>
			</div>

			<!-- Client Feedback & Ratings Panel -->
			<div class="col-xl-4 col-lg-12 d-flex">
				<div class="cd-panel flex-fill d-flex flex-column">
					<div class="cd-panel-header d-flex align-items-center justify-content-between">
						<div>
							<h5 class="cd-panel-title">
								<i class="ti ti-star-filled text-warning me-1"></i>Feedback &amp; Ratings
							</h5>
							<p class="cd-panel-sub" id="cdFeedbackVendorSub">Ratings received for this organization</p>
						</div>
						<button type="button" class="btn btn-light border btn-sm py-1 px-2" style="font-size: 0.74rem;" id="cdViewAllReviewsBtn">
							All Reviews
						</button>
					</div>

					<div class="p-3 d-flex flex-column gap-3 flex-fill">
						<!-- Navy-Indigo Overall Rating Score Card -->
						<div class="cd-rating-hero d-flex align-items-center justify-content-between gap-3">
							<div>
								<div class="cd-rating-big" id="cdOverallRatingScore">0.0</div>
								<div class="cd-stars-gold mt-1" id="cdOverallStars"></div>
								<div class="small mt-1" style="color: #cbd5e1;" id="cdOverallReviewCount">0 feedback ratings</div>
							</div>
							<div class="text-end">
								<span class="cd-hero-chip"><i class="ti ti-thumb-up"></i><span id="cdPositivePct">0%</span> Positive</span>
								<div class="small mt-2" style="color: #a5b4fc; font-size: 0.72rem;">Based on field &amp; QR site ratings</div>
							</div>
						</div>

						<!-- 5-Star to 1-Star Distribution Bars -->
						<div class="px-1" id="cdStarBreakdownList"></div>

						<!-- Site-Wise Feedback Ratings List -->
						<div class="border-top pt-2">
							<div class="d-flex align-items-center justify-content-between mb-2">
								<span class="small fw-bold text-dark">Ratings by Site</span>
								<small class="text-muted" style="font-size: 0.7rem;">Click site for remarks</small>
							</div>
							<div class="d-flex flex-column gap-2" id="cdSiteRatingsList"></div>
						</div>
					</div>
				</div>
			</div>
		</div>
		<!-- /Row 2 -->

	</div>

	<!-- Client Feedback Details Modal -->
	<div class="modal fade" id="clientFeedbackModal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
			<div class="modal-content cd-modal-content">
				<div class="cd-modal-hero d-flex align-items-center justify-content-between gap-3">
					<div>
						<h5 class="text-white fw-bold mb-0" id="cfModalTitle">Feedback &amp; Ratings</h5>
						<p class="mb-0" style="font-size: 0.76rem; color: #cbd5e1;" id="cfModalSub">Field &amp; QR site feedback remarks</p>
					</div>
					<button type="button" class="cd-modal-close" data-bs-dismiss="modal" aria-label="Close">
						<i class="ti ti-x"></i>
					</button>
				</div>

				<div class="modal-body p-4" style="background: #f8fafc;">
					<div class="row g-3 mb-3 align-items-center">
						<div class="col-md-4">
							<div class="bg-white border rounded-3 p-3 text-center">
								<div class="fw-bold text-dark" style="font-size: 2.2rem; line-height: 1;" id="cfModalScore">0.0</div>
								<div class="cd-stars-gold my-1" id="cfModalStars"></div>
								<small class="text-muted" id="cfModalCount">0 ratings</small>
							</div>
						</div>
						<div class="col-md-8">
							<div class="bg-white border rounded-3 p-3" id="cfModalBreakdown"></div>
						</div>
					</div>

					<h6 class="fw-bold text-dark small text-uppercase mb-2">Site Feedback Remarks</h6>
					<div class="d-flex flex-column gap-2" id="cfModalReviewsList"></div>
				</div>

				<div class="modal-footer bg-white border-top py-2 px-4">
					<button type="button" class="btn btn-light border btn-sm px-3" data-bs-dismiss="modal">Close</button>
				</div>
			</div>
		</div>
	</div>
	<!-- /Client Feedback Details Modal -->

	<!-- Leaflet 1.9.4 JS & Dashboard Script -->
	<script src="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js" defer></script>
	<script src="/js/client/client-dashboard.js?v=3" defer></script>

<%-- 4. Footer --%>
<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />
