<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<jsp:include page="/WEB-INF/views/fragments/header.jsp"><jsp:param name="pageTitle" value="View All Projects" /></jsp:include>
<jsp:include page="/WEB-INF/views/fragments/topbar.jsp" />
<jsp:include page="/WEB-INF/views/fragments/sidebar-client.jsp"><jsp:param name="activeMenu" value="all-projects" /></jsp:include>

<style>
	/* Corporate Navy-Indigo Theme */
	.ap-brand-text {
		color: #4338ca !important;
	}
	.ap-outline-btn {
		background: #ffffff;
		color: #1e3a8a;
		border: 1.5px solid #c7d2fe;
		border-radius: 10px;
		font-weight: 600;
		font-size: 0.82rem;
		padding: 7px 14px;
		transition: all 0.18s ease;
	}
	.ap-outline-btn:hover {
		background: #eef2ff;
		color: #1e3a8a;
		border-color: #4338ca;
		transform: translateY(-1px);
	}
	.ap-primary-btn {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 55%, #4338ca 100%);
		border: none;
		color: #ffffff;
		border-radius: 10px;
		padding: 8px 16px;
		font-weight: 600;
		font-size: 0.82rem;
		box-shadow: 0 6px 16px rgba(30, 58, 138, 0.22);
		transition: transform 0.16s ease, box-shadow 0.16s ease;
	}
	.ap-primary-btn:hover {
		color: #ffffff;
		transform: translateY(-1px);
		box-shadow: 0 10px 22px rgba(30, 58, 138, 0.3);
	}

	/* KPI Cards */
	.ap-kpi-card {
		border: 1px solid #e2e8f0;
		border-radius: 14px;
		box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
		transition: transform 0.18s ease, box-shadow 0.18s ease;
	}
	.ap-kpi-card:hover {
		transform: translateY(-2px);
		box-shadow: 0 10px 22px rgba(15, 23, 42, 0.07);
	}
	.ap-kpi-icon {
		width: 46px;
		height: 46px;
		border-radius: 12px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 20px;
		flex-shrink: 0;
	}
	.ap-kpi-indigo  { background: #eef2ff; color: #4338ca; }
	.ap-kpi-emerald { background: #ecfdf5; color: #059669; }
	.ap-kpi-sky     { background: #eff6ff; color: #1d4ed8; }
	.ap-kpi-amber   { background: #fff7ed; color: #d97706; }

	/* Main Overview Card */
	.ap-card {
		border: 1px solid #e2e8f0;
		border-radius: 16px;
		overflow: hidden;
		box-shadow: 0 6px 20px rgba(15, 23, 42, 0.05);
		background: #ffffff;
	}
	.ap-header-icon {
		width: 40px;
		height: 40px;
		border-radius: 11px;
		background: rgba(255, 255, 255, 0.14);
		border: 1px solid rgba(255, 255, 255, 0.24);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 20px;
		color: #ffffff;
		flex-shrink: 0;
	}
	.ap-count-pill {
		background: #eef2ff;
		color: #4338ca;
		border: 1px solid #c7d2fe;
		font-size: 0.74rem;
		font-weight: 700;
		padding: 3px 9px;
		border-radius: 999px;
	}

	/* Table / Cards View Switcher */
	.ap-view-toggle {
		display: inline-flex;
		background: #f1f5f9;
		border: 1px solid #e2e8f0;
		border-radius: 9px;
		padding: 2px;
	}
	.ap-view-btn {
		border: none;
		background: transparent;
		color: #64748b;
		font-size: 0.78rem;
		font-weight: 600;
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
		box-shadow: 0 1px 4px rgba(15, 23, 42, 0.1);
	}

	/* Project Overview Table */
	.ap-table thead th {
		background: #f8fafc;
		color: #334155;
		font-size: 0.74rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		border-bottom: 1px solid #e2e8f0;
		padding: 13px 16px;
		white-space: nowrap;
	}
	.ap-table tbody td {
		padding: 14px 16px;
		vertical-align: middle;
		border-color: #f1f5f9;
	}
	.ap-table tbody tr:hover {
		background: #f8fafc;
	}
	.ap-prj-badge {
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
	}
	.ap-code-tag {
		font-size: 11px;
		font-weight: 600;
		color: #4338ca;
		background: #eef2ff;
		border: 1px solid #c7d2fe;
		border-radius: 5px;
		padding: 1px 6px;
		display: inline-block;
	}

	/* Card Grid View */
	.ap-grid-card {
		border: 1px solid #e2e8f0;
		border-top: 3px solid #4338ca;
		border-radius: 14px;
		background: #ffffff;
		padding: 18px;
		height: 100%;
		display: flex;
		flex-direction: column;
		box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
		transition: transform 0.18s ease, box-shadow 0.18s ease;
	}
	.ap-grid-card:hover {
		transform: translateY(-2px);
		box-shadow: 0 12px 26px rgba(15, 23, 42, 0.08);
	}
	.ap-grid-meta {
		background: #f8fafc;
		border: 1px solid #e2e8f0;
		border-radius: 10px;
		padding: 10px 12px;
	}

	/* Inline Active / Inactive Toggle Switch */
	.ap-status-toggle {
		display: inline-flex;
		align-items: center;
		gap: 8px;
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
		width: 42px;
		height: 23px;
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
		width: 17px;
		height: 17px;
		border-radius: 50%;
		background: #ffffff;
		box-shadow: 0 1px 3px rgba(15, 23, 42, 0.28);
		transition: transform 0.2s ease;
	}
	.ap-status-toggle input:checked + .ap-toggle-slider {
		background: #10b981;
	}
	.ap-status-toggle input:checked + .ap-toggle-slider::after {
		transform: translateX(19px);
	}
	.ap-toggle-label {
		font-size: 12px;
		font-weight: 700;
		min-width: 52px;
	}
	.ap-toggle-label.is-active   { color: #059669; }
	.ap-toggle-label.is-inactive { color: #dc2626; }

	/* View Sites & View Cities Action Buttons */
	.btn-view-sites {
		background: linear-gradient(135deg, #0f766e 0%, #10b981 100%);
		color: #ffffff;
		border: none;
		border-radius: 8px;
		padding: 6px 12px;
		font-size: 0.78rem;
		font-weight: 600;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		box-shadow: 0 3px 10px rgba(16, 185, 129, 0.22);
		transition: all 0.16s ease;
		white-space: nowrap;
	}
	.btn-view-sites:hover {
		color: #ffffff;
		background: linear-gradient(135deg, #115e59 0%, #059669 100%);
		transform: translateY(-1px);
	}
	.btn-view-cities {
		background: linear-gradient(135deg, #1e3a8a 0%, #4338ca 100%);
		color: #ffffff;
		border: none;
		border-radius: 8px;
		padding: 6px 12px;
		font-size: 0.78rem;
		font-weight: 600;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		box-shadow: 0 3px 10px rgba(67, 56, 202, 0.24);
		transition: all 0.16s ease;
		white-space: nowrap;
	}
	.btn-view-cities:hover {
		color: #ffffff;
		background: linear-gradient(135deg, #172554 0%, #3730a3 100%);
		transform: translateY(-1px);
	}
	.btn-badge-count {
		background: rgba(255, 255, 255, 0.22);
		color: #ffffff;
		font-size: 10.5px;
		font-weight: 700;
		padding: 1px 6px;
		border-radius: 999px;
		line-height: 1.3;
	}

	/* Table Footer Pagination */
	.ap-table-footer {
		background: #f8fafc;
		border-top: 1px solid #e2e8f0;
		padding: 11px 18px;
	}

	/* Executive Modals (Cohesive Corporate Navy-Indigo Theme) */
	.ap-modal-content {
		border: none;
		border-radius: 18px;
		overflow: hidden;
		box-shadow: 0 28px 60px rgba(15, 23, 42, 0.28);
	}
	.ap-modal-hero {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4338ca 100%);
		color: #ffffff;
		padding: 18px 24px;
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
		transition: background 0.18s ease;
	}
	.ap-modal-close:hover { background: rgba(255, 255, 255, 0.26); }

	/* Modal Mini KPI Strip & Filter Toolbar */
	.ap-modal-summary-wrap {
		background: #f8fafc;
		border-bottom: 1px solid #e2e8f0;
		padding: 14px 24px;
	}
	.ap-mini-stat {
		background: #ffffff;
		border: 1px solid #e2e8f0;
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
		flex-shrink: 0;
	}
	.ap-mini-stat-label {
		font-size: 0.7rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: #64748b;
		display: block;
		line-height: 1.1;
		margin-bottom: 2px;
	}
	.ap-mini-stat-val {
		font-size: 1.05rem;
		font-weight: 700;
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
		font-weight: 600;
		padding: 4px 10px;
		border-radius: 7px;
		background: #f1f5f9;
		color: #334155;
		border: 1px solid #e2e8f0;
	}
	.ap-city-chip i { color: #4338ca; }
	.ap-qty-pill {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		font-size: 0.8rem;
		font-weight: 700;
		color: #1e3a8a;
		background: #eef2ff;
		border: 1px solid #c7d2fe;
		border-radius: 8px;
		padding: 4px 11px;
	}
	.ap-map-link {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		font-size: 0.78rem;
		font-weight: 600;
		padding: 5px 11px;
		border-radius: 8px;
		background: #eff6ff;
		color: #1d4ed8;
		border: 1px solid #bfdbfe;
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
		background: #0f172a;
		color: #ffffff;
		padding: 10px 16px;
		border-radius: 10px;
		font-size: 0.83rem;
		font-weight: 500;
		box-shadow: 0 12px 28px rgba(15, 23, 42, 0.28);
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

		<!-- Page Header -->
		<div class="page-header">
			<div class="page-title">
				<h4 class="fw-bold">Project Overview</h4>
				<h6>Manage active projects and inspect project-wise sites &amp; cities for <span id="apVendorLabel" class="fw-semibold ap-brand-text">your organization</span></h6>
			</div>
			<div class="d-flex align-items-center gap-2 flex-wrap no-print">
				<button type="button" class="btn ap-outline-btn d-inline-flex align-items-center gap-1" id="apExportCsvBtn">
					<i class="ti ti-file-spreadsheet fs-15"></i>
					<span>Export CSV</span>
				</button>
				<a href="/client/projects" class="btn ap-primary-btn d-inline-flex align-items-center gap-1">
					<i class="ti ti-circle-plus fs-15"></i>
					<span>Add Project</span>
				</a>
			</div>
		</div>
		<!-- /Page Header -->

		<!-- KPI Summary Row -->
		<div class="row g-3 mb-4">
			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="card ap-kpi-card flex-fill mb-0">
					<div class="card-body d-flex align-items-center gap-3 py-3">
						<span class="ap-kpi-icon ap-kpi-indigo"><i class="ti ti-folders"></i></span>
						<div>
							<p class="fs-12 fw-medium text-muted mb-0">Total Projects</p>
							<h4 class="fw-bold mb-0 text-dark" id="apTotal">0</h4>
						</div>
					</div>
				</div>
			</div>

			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="card ap-kpi-card flex-fill mb-0">
					<div class="card-body d-flex align-items-center gap-3 py-3">
						<span class="ap-kpi-icon ap-kpi-emerald"><i class="ti ti-player-play"></i></span>
						<div>
							<p class="fs-12 fw-medium text-muted mb-0">Active Projects</p>
							<h4 class="fw-bold mb-0 text-dark" id="apActive">0</h4>
						</div>
					</div>
				</div>
			</div>

			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="card ap-kpi-card flex-fill mb-0">
					<div class="card-body d-flex align-items-center gap-3 py-3">
						<span class="ap-kpi-icon ap-kpi-sky"><i class="ti ti-map-2"></i></span>
						<div>
							<p class="fs-12 fw-medium text-muted mb-0">Mapped Cities</p>
							<h4 class="fw-bold mb-0 text-dark" id="apCities">0</h4>
						</div>
					</div>
				</div>
			</div>

			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="card ap-kpi-card flex-fill mb-0">
					<div class="card-body d-flex align-items-center gap-3 py-3">
						<span class="ap-kpi-icon ap-kpi-amber"><i class="ti ti-map-pin-2"></i></span>
						<div>
							<p class="fs-12 fw-medium text-muted mb-0">Registered Sites</p>
							<div class="d-flex align-items-baseline gap-2">
								<h4 class="fw-bold mb-0 text-dark" id="apSites">0</h4>
								<small class="text-muted fw-medium" id="apUnitsSub">(0 qty)</small>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
		<!-- /KPI Summary Row -->

		<!-- Project Overview Card -->
		<div class="ap-card">
			<div class="p-3 px-4 border-bottom d-flex align-items-center justify-content-between flex-wrap gap-2">
				<div class="d-flex align-items-center gap-2">
					<h5 class="fw-bold mb-0 text-dark" style="font-size: 1rem;">Project Overview</h5>
					<span class="ap-count-pill" id="apFilteredCount">0</span>
				</div>

				<div class="d-flex align-items-center gap-2 flex-wrap no-print">
					<div class="input-group input-group-sm" style="width: 230px;">
						<span class="input-group-text bg-white border-end-0 text-muted"><i class="ti ti-search"></i></span>
						<input type="text" id="apSearch" class="form-control border-start-0" placeholder="Search project, supervisor, contact...">
					</div>

					<select id="apStatus" class="form-select form-select-sm" style="width: 135px;">
						<option value="ALL">All Status</option>
						<option value="Active">Active</option>
						<option value="Inactive">Inactive</option>
					</select>

					<!-- Restored Table / Cards View Switcher -->
					<div class="ap-view-toggle" role="group" aria-label="View Mode">
						<button type="button" class="ap-view-btn active" id="apTableViewBtn" title="Table View">
							<i class="ti ti-list"></i><span>Table</span>
						</button>
						<button type="button" class="ap-view-btn" id="apGridViewBtn" title="Card View">
							<i class="ti ti-layout-grid"></i><span>Cards</span>
						</button>
					</div>
				</div>
			</div>

			<!-- Table View -->
			<div id="apTableContainer">
				<div class="table-responsive">
					<table class="table ap-table mb-0">
						<thead>
							<tr>
								<th style="width: 64px;">S.No</th>
								<th>Project Name</th>
								<th>Supervisor</th>
								<th>Contact</th>
								<th>Created At</th>
								<th>Status</th>
								<th style="width: 270px;">Sites &amp; Cities</th>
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
				<small class="text-muted fw-medium" id="apShowingText">Showing 0 projects</small>
				<div class="d-flex align-items-center gap-2">
					<button type="button" class="btn btn-light border btn-sm px-2 py-1" id="apPrevPageBtn" disabled>
						<i class="ti ti-chevron-left"></i>
					</button>
					<span class="small fw-semibold text-dark" id="apPageLabel">Page 1 of 1</span>
					<button type="button" class="btn btn-light border btn-sm px-2 py-1" id="apNextPageBtn" disabled>
						<i class="ti ti-chevron-right"></i>
					</button>
				</div>
			</div>
		</div>
		<!-- /Project Overview Card -->

	</div>

	<!-- ==================== VIEW SITES MODAL ==================== -->
	<div class="modal fade" id="viewSitesModal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-xl modal-dialog-scrollable">
			<div class="modal-content ap-modal-content">
				<div class="ap-modal-hero d-flex align-items-center justify-content-between gap-3">
					<div class="d-flex align-items-center gap-3">
						<span class="ap-header-icon"><i class="ti ti-map-pin-2"></i></span>
						<div>
							<h5 class="text-white fw-bold mb-0" id="vsModalTitle">Project Sites</h5>
							<p class="mb-0" style="font-size: 0.77rem; color: #cbd5e1;" id="vsModalSub">Registered field sites, quantities, and status control</p>
						</div>
					</div>
					<button type="button" class="ap-modal-close" data-bs-dismiss="modal" aria-label="Close">
						<i class="ti ti-x"></i>
					</button>
				</div>

				<!-- Mini KPI Tiles -->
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

				<!-- Search, Status Filter & CSV -->
				<div class="ap-modal-toolbar d-flex align-items-center justify-content-between flex-wrap gap-2">
					<div class="input-group input-group-sm" style="width: 240px;">
						<span class="input-group-text bg-white border-end-0 text-muted"><i class="ti ti-search"></i></span>
						<input type="text" id="vsSearchInput" class="form-control border-start-0" placeholder="Search site or city...">
					</div>
					<div class="d-flex align-items-center gap-2">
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

				<div class="modal-footer bg-light border-top d-flex justify-content-end py-2 px-4">
					<button type="button" class="btn ap-outline-btn btn-sm py-1 px-4" data-bs-dismiss="modal">Close</button>
				</div>
			</div>
		</div>
	</div>
	<!-- /VIEW SITES MODAL -->

	<!-- ==================== VIEW CITIES MODAL ==================== -->
	<div class="modal fade" id="viewCitiesModal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-xl modal-dialog-scrollable">
			<div class="modal-content ap-modal-content">
				<div class="ap-modal-hero d-flex align-items-center justify-content-between gap-3">
					<div class="d-flex align-items-center gap-3">
						<span class="ap-header-icon"><i class="ti ti-map-2"></i></span>
						<div>
							<h5 class="text-white fw-bold mb-0" id="vcModalTitle">Project Cities</h5>
							<p class="mb-0" style="font-size: 0.77rem; color: #cbd5e1;" id="vcModalSub">Mapped cities, district coverage, and status control</p>
						</div>
					</div>
					<button type="button" class="ap-modal-close" data-bs-dismiss="modal" aria-label="Close">
						<i class="ti ti-x"></i>
					</button>
				</div>

				<!-- Mini KPI Tiles -->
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

				<!-- Search, Status Filter & CSV -->
				<div class="ap-modal-toolbar d-flex align-items-center justify-content-between flex-wrap gap-2">
					<div class="input-group input-group-sm" style="width: 240px;">
						<span class="input-group-text bg-white border-end-0 text-muted"><i class="ti ti-search"></i></span>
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

	<script src="/js/client/client-all-projects.js?v=4" defer></script>
<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />
