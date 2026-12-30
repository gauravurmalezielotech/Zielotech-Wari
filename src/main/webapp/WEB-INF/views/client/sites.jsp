<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<jsp:include page="/WEB-INF/views/fragments/header.jsp"><jsp:param name="pageTitle" value="Add Site Details" /></jsp:include>
<jsp:include page="/WEB-INF/views/fragments/topbar.jsp" />
<jsp:include page="/WEB-INF/views/fragments/sidebar-client.jsp"><jsp:param name="activeMenu" value="sites" /></jsp:include>

<style>
	/* Corporate Navy-Indigo Theme (Matches Admin, Project & City Pages) */
	.cs-brand-text {
		color: #4338ca !important;
	}
	.cs-nav-btn {
		background: #ffffff;
		color: #1e3a8a;
		border: 1.5px solid #c7d2fe;
		border-radius: 10px;
		font-weight: 600;
		font-size: 0.82rem;
		padding: 8px 14px;
		transition: all 0.18s ease;
	}
	.cs-nav-btn:hover {
		background: #eef2ff;
		color: #1e3a8a;
		border-color: #4338ca;
		transform: translateY(-1px);
	}

	/* KPI Cards */
	.cs-kpi-card {
		border: 1px solid #e2e8f0;
		border-radius: 14px;
		box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
		transition: transform 0.18s ease, box-shadow 0.18s ease;
	}
	.cs-kpi-card:hover {
		transform: translateY(-2px);
		box-shadow: 0 10px 22px rgba(15, 23, 42, 0.07);
	}
	.cs-kpi-icon {
		width: 46px;
		height: 46px;
		border-radius: 12px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 20px;
		flex-shrink: 0;
	}
	.cs-kpi-indigo  { background: #eef2ff; color: #4338ca; }
	.cs-kpi-emerald { background: #ecfdf5; color: #059669; }
	.cs-kpi-sky     { background: #eff6ff; color: #1d4ed8; }

	/* Main Cards */
	.cs-card {
		border: 1px solid #e2e8f0;
		border-radius: 16px;
		overflow: hidden;
		box-shadow: 0 6px 20px rgba(15, 23, 42, 0.05);
		background: #ffffff;
	}
	.cs-card-header-grad {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4338ca 100%);
		color: #ffffff;
		padding: 15px 22px;
	}
	.cs-header-icon {
		width: 38px;
		height: 38px;
		border-radius: 10px;
		background: rgba(255, 255, 255, 0.15);
		border: 1px solid rgba(255, 255, 255, 0.25);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 19px;
		color: #ffffff;
		flex-shrink: 0;
	}
	.cs-card .form-label {
		font-size: 0.78rem;
		font-weight: 600;
		color: #334155;
		margin-bottom: 5px;
	}
	.cs-card .form-control,
	.cs-card .form-select {
		font-size: 0.86rem;
		padding: 8px 12px;
		border-radius: 9px;
		border-color: #cbd5e1;
	}
	.cs-card .form-control:focus,
	.cs-card .form-select:focus {
		border-color: #4338ca;
		box-shadow: 0 0 0 3px rgba(67, 56, 202, 0.12);
	}
	.cs-input-group .input-group-text {
		background: #f8fafc;
		border-color: #cbd5e1;
		color: #64748b;
		border-radius: 9px 0 0 9px;
	}
	.cs-input-group .form-control {
		border-radius: 0 9px 9px 0;
	}

	/* Location Map Toolbar */
	.cs-map-panel {
		background: #f8fafc;
		border: 1px solid #dbeafe;
		border-radius: 12px;
		padding: 12px 14px;
	}
	.cs-map-action-btn {
		font-size: 0.76rem;
		font-weight: 600;
		padding: 5px 11px;
		border-radius: 8px;
		display: inline-flex;
		align-items: center;
		gap: 5px;
		transition: all 0.16s ease;
	}
	.cs-btn-gps {
		background: #eef2ff;
		color: #3730a3;
		border: 1px solid #c7d2fe;
	}
	.cs-btn-gps:hover {
		background: #4338ca;
		color: #ffffff;
		border-color: #4338ca;
	}
	.cs-btn-auto-addr {
		background: #f0fdfa;
		color: #0f766e;
		border: 1px solid #99f6e4;
	}
	.cs-btn-auto-addr:hover {
		background: #0d9488;
		color: #ffffff;
		border-color: #0d9488;
	}
	.cs-btn-preview {
		background: #ffffff;
		color: #1d4ed8;
		border: 1px solid #bfdbfe;
	}
	.cs-btn-preview:hover {
		background: #1d4ed8;
		color: #ffffff;
		border-color: #1d4ed8;
	}
	.cs-map-mode-badge {
		font-size: 10.5px;
		font-weight: 700;
		padding: 2px 8px;
		border-radius: 999px;
		background: #e2e8f0;
		color: #475569;
	}
	.cs-map-mode-badge.mode-auto {
		background: #dcfce7;
		color: #15803d;
	}
	.cs-map-mode-badge.mode-manual {
		background: #eef2ff;
		color: #4338ca;
	}

	/* Buttons */
	.cs-submit-btn {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 55%, #4338ca 100%);
		border: none;
		color: #ffffff;
		border-radius: 10px;
		padding: 9px 20px;
		font-weight: 600;
		font-size: 0.86rem;
		box-shadow: 0 6px 16px rgba(30, 58, 138, 0.24);
		transition: transform 0.16s ease, box-shadow 0.16s ease;
	}
	.cs-submit-btn:hover {
		color: #ffffff;
		transform: translateY(-1px);
		box-shadow: 0 10px 22px rgba(30, 58, 138, 0.3);
	}

	/* Table Styling */
	.cs-table thead th {
		background: #f8fafc;
		color: #475569;
		font-size: 0.73rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		border-bottom: 1px solid #e2e8f0;
		padding: 12px 15px;
	}
	.cs-table tbody td {
		padding: 13px 15px;
		vertical-align: middle;
		border-color: #f1f5f9;
	}
	.cs-table tbody tr:hover {
		background: #f8fafc;
	}
	.cs-site-badge {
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
	.cs-qty-pill {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		font-size: 0.8rem;
		font-weight: 700;
		color: #1e3a8a;
		background: #eef2ff;
		border: 1px solid #c7d2fe;
		border-radius: 8px;
		padding: 4px 10px;
	}
	.cs-map-link-pill {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		font-size: 11.5px;
		font-weight: 600;
		padding: 4px 10px;
		border-radius: 7px;
		background: #eff6ff;
		color: #1d4ed8;
		border: 1px solid #bfdbfe;
		text-decoration: none;
		transition: all 0.16s ease;
	}
	.cs-map-link-pill:hover {
		background: #1d4ed8;
		color: #ffffff;
	}
	.cs-count-pill {
		background: #eef2ff;
		color: #4338ca;
		border: 1px solid #c7d2fe;
		font-size: 0.74rem;
		font-weight: 700;
		padding: 3px 9px;
		border-radius: 999px;
	}

	/* Inline Active / Inactive Toggle Switch */
	.cs-status-toggle {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		cursor: pointer;
		user-select: none;
		margin: 0;
	}
	.cs-status-toggle input {
		position: absolute;
		opacity: 0;
		width: 0;
		height: 0;
	}
	.cs-toggle-slider {
		position: relative;
		width: 40px;
		height: 22px;
		background: #cbd5e1;
		border-radius: 999px;
		transition: background-color 0.2s ease;
		flex-shrink: 0;
	}
	.cs-toggle-slider::after {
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
	.cs-status-toggle input:checked + .cs-toggle-slider {
		background: #10b981;
	}
	.cs-status-toggle input:checked + .cs-toggle-slider::after {
		transform: translateX(18px);
	}
	.cs-toggle-label {
		font-size: 11.5px;
		font-weight: 700;
		min-width: 50px;
	}
	.cs-toggle-label.is-active   { color: #059669; }
	.cs-toggle-label.is-inactive { color: #dc2626; }

	/* Action Buttons */
	.action-btn {
		width: 32px;
		height: 32px;
		border-radius: 8px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 15px;
		transition: all 0.16s ease;
		text-decoration: none;
	}
	.action-btn-view {
		background: #eef2ff;
		color: #4338ca;
		border: 1px solid #c7d2fe;
	}
	.action-btn-view:hover { background: #4338ca; color: #ffffff; }
	.action-btn-edit {
		background: #eff6ff;
		color: #1d4ed8;
		border: 1px solid #bfdbfe;
	}
	.action-btn-edit:hover { background: #1d4ed8; color: #ffffff; }
	.action-btn-delete {
		background: #fef2f2;
		color: #dc2626;
		border: 1px solid #fecaca;
	}
	.action-btn-delete:hover { background: #dc2626; color: #ffffff; }

	/* Executive Modals */
	.cs-modal-content {
		border: none;
		border-radius: 16px;
		overflow: hidden;
		box-shadow: 0 24px 50px rgba(15, 23, 42, 0.22);
	}
	.cs-modal-close {
		width: 32px;
		height: 32px;
		border-radius: 8px;
		border: 1px solid rgba(255, 255, 255, 0.24);
		background: rgba(255, 255, 255, 0.12);
		color: #ffffff;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}
	.cs-modal-close:hover { background: rgba(255, 255, 255, 0.25); }
	.cs-detail-tile {
		background: #f8fafc;
		border: 1px solid #e2e8f0;
		border-radius: 10px;
		padding: 10px 12px;
		display: flex;
		align-items: center;
		gap: 10px;
		height: 100%;
	}
	.cs-detail-icon {
		width: 34px;
		height: 34px;
		border-radius: 8px;
		background: #eef2ff;
		color: #4338ca;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 16px;
		flex-shrink: 0;
	}
	.cs-detail-label {
		font-size: 0.68rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: #64748b;
		display: block;
		line-height: 1.1;
		margin-bottom: 2px;
	}
	.cs-detail-val {
		font-size: 0.85rem;
		font-weight: 700;
		color: #0f172a;
		display: block;
		word-break: break-word;
	}

	/* Toast Notification */
	.cs-toast-wrap {
		position: fixed;
		bottom: 24px;
		right: 24px;
		z-index: 1090;
	}
	.cs-toast-pill {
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
</style>

<div class="page-wrapper">
	<div class="content">

		<!-- Page Header -->
		<div class="page-header">
			<div class="page-title">
				<h4 class="fw-bold">Add Site Details</h4>
				<h6>Register field sites, total quantities, and location map links for <span id="csVendorLabel" class="fw-semibold cs-brand-text">your organization</span></h6>
			</div>
			<div class="page-btn d-flex gap-2">
				<a href="/client/cities" class="btn cs-nav-btn d-inline-flex align-items-center gap-1">
					<i class="ti ti-map-pin fs-15"></i>
					<span>Add City</span>
				</a>
				<a href="/client/all-projects" class="btn cs-nav-btn d-inline-flex align-items-center gap-1">
					<i class="ti ti-folders fs-15"></i>
					<span>View All Projects</span>
				</a>
			</div>
		</div>
		<!-- /Page Header -->

		<!-- KPI Summary Row -->
		<div class="row g-3 mb-4">
			<div class="col-md-4 d-flex">
				<div class="card cs-kpi-card flex-fill mb-0">
					<div class="card-body d-flex align-items-center gap-3 py-3">
						<span class="cs-kpi-icon cs-kpi-indigo"><i class="ti ti-map-pin-2"></i></span>
						<div>
							<p class="fs-12 fw-medium text-muted mb-0">Total Registered Sites</p>
							<h4 class="fw-bold mb-0 text-dark" id="kpiTotalSites">0</h4>
						</div>
					</div>
				</div>
			</div>

			<div class="col-md-4 d-flex">
				<div class="card cs-kpi-card flex-fill mb-0">
					<div class="card-body d-flex align-items-center gap-3 py-3">
						<span class="cs-kpi-icon cs-kpi-sky"><i class="ti ti-packages"></i></span>
						<div>
							<p class="fs-12 fw-medium text-muted mb-0">Total Quantity (Units)</p>
							<h4 class="fw-bold mb-0 text-dark" id="kpiTotalQty">0</h4>
						</div>
					</div>
				</div>
			</div>

			<div class="col-md-4 d-flex">
				<div class="card cs-kpi-card flex-fill mb-0">
					<div class="card-body d-flex align-items-center gap-3 py-3">
						<span class="cs-kpi-icon cs-kpi-emerald"><i class="ti ti-circle-check"></i></span>
						<div>
							<p class="fs-12 fw-medium text-muted mb-0">Active Sites</p>
							<h4 class="fw-bold mb-0 text-dark" id="kpiActiveSites">0</h4>
						</div>
					</div>
				</div>
			</div>
		</div>
		<!-- /KPI Summary Row -->

		<!-- Add / Edit Site Form Card -->
		<div class="cs-card mb-4">
			<div class="cs-card-header-grad d-flex align-items-center gap-3">
				<span class="cs-header-icon"><i class="ti ti-map-pin-plus"></i></span>
				<div>
					<h5 class="text-white fw-bold mb-0" style="font-size: 1rem;" id="csFormTitle">Register New Site</h5>
					<p class="mb-0" style="font-size: 0.75rem; color: #cbd5e1;">Select Project &amp; City, enter Site Name &amp; Total Qty, and auto-detect or paste Location Map URL</p>
				</div>
			</div>

			<div class="p-4">
				<div id="csNoCityNotice" class="alert alert-info d-none py-2 px-3 small mb-3">
					<i class="ti ti-info-circle me-1"></i>No cities found for this project yet. <a href="/client/cities" class="fw-semibold text-decoration-underline">Add a city first</a>.
				</div>

				<form id="csSiteForm" novalidate>
					<input type="hidden" id="csEditId">
					<input type="hidden" id="csMapSource" value="Manual">
					<input type="hidden" id="csLat" value="">
					<input type="hidden" id="csLng" value="">

					<div class="row g-3">
						<!-- Row 1: Project Name & City Name Dropdowns -->
						<div class="col-md-6">
							<label class="form-label" for="csProject">Project Name <span class="text-danger">*</span></label>
							<select id="csProject" class="form-select" required>
								<option value="">Select Project</option>
							</select>
							<div class="invalid-feedback" id="csProjectErr">Please select a project.</div>
						</div>

						<div class="col-md-6">
							<label class="form-label" for="csCity">City Name <span class="text-danger">*</span></label>
							<select id="csCity" class="form-select" disabled required>
								<option value="">Select Project first</option>
							</select>
							<div class="invalid-feedback" id="csCityErr">Please select a city.</div>
						</div>

						<!-- Row 2: Site Name & Total Qty -->
						<div class="col-md-8">
							<label class="form-label" for="csSiteName">Site Name <span class="text-danger">*</span></label>
							<div class="input-group cs-input-group">
								<span class="input-group-text"><i class="ti ti-building-community"></i></span>
								<input type="text" id="csSiteName" class="form-control" placeholder="e.g. Parking Zone B - Gate 2" required>
							</div>
							<div class="invalid-feedback d-block d-none" id="csSiteNameErr">Site Name is required (min 2 characters).</div>
						</div>

						<div class="col-md-4">
							<label class="form-label" for="csTotalQty">Total Qty <span class="text-danger">*</span></label>
							<div class="input-group cs-input-group">
								<span class="input-group-text"><i class="ti ti-box"></i></span>
								<input type="number" id="csTotalQty" class="form-control" min="1" step="1" placeholder="e.g. 20" required>
							</div>
							<div class="invalid-feedback d-block d-none" id="csTotalQtyErr">Enter a valid quantity (1 or more).</div>
						</div>

						<!-- Row 3: Location Map (Auto GPS, Auto from Site+City, or Manual URL) -->
						<div class="col-12">
							<div class="cs-map-panel">
								<div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2">
									<div class="d-flex align-items-center gap-2">
										<label class="form-label mb-0" for="csMapUrl">Location Map URL <span class="text-danger">*</span></label>
										<span class="cs-map-mode-badge" id="csMapModeBadge">Auto / Manual</span>
									</div>
									<div class="d-flex align-items-center gap-2 flex-wrap">
										<button type="button" class="btn cs-map-action-btn cs-btn-gps" id="csAutoGpsBtn">
											<i class="ti ti-current-location fs-14"></i>
											<span>Auto GPS Location</span>
										</button>
										<button type="button" class="btn cs-map-action-btn cs-btn-auto-addr" id="csAutoSiteMapBtn">
											<i class="ti ti-map-search fs-14"></i>
											<span>Auto from Site &amp; City</span>
										</button>
										<a href="javascript:void(0);" target="_blank" rel="noopener noreferrer" class="btn cs-map-action-btn cs-btn-preview d-none" id="csPreviewMapBtn">
											<i class="ti ti-external-link fs-14"></i>
											<span>Preview Map</span>
										</a>
									</div>
								</div>

								<div class="input-group cs-input-group">
									<span class="input-group-text"><i class="ti ti-map-2"></i></span>
									<input type="url" id="csMapUrl" class="form-control" placeholder="Paste Google Maps link manually or click Auto GPS / Auto from Site &amp; City" required>
								</div>
								<div class="d-flex justify-content-between align-items-center flex-wrap gap-1 mt-1">
									<small class="text-muted" style="font-size: 0.72rem;" id="csMapHelperText">Accepts any Google Maps URL (https://maps.google.com/... or https://maps.app.goo.gl/...)</small>
									<small class="text-danger d-none" style="font-size: 0.74rem;" id="csMapUrlErr">Enter a valid map URL starting with https:// or click Auto.</small>
								</div>
							</div>
						</div>

						<!-- Submit / Cancel -->
						<div class="col-12 d-flex align-items-center gap-2 pt-1">
							<button type="submit" class="btn cs-submit-btn d-inline-flex align-items-center gap-1" id="csSubmitBtn">
								<i class="ti ti-plus fs-16"></i>
								<span>Add Site</span>
							</button>
							<button type="button" class="btn btn-light border px-3 d-none" id="csCancelBtn">Cancel Edit</button>
							<button type="button" class="btn btn-light border px-3" id="csResetBtn">Reset</button>
						</div>
					</div>
				</form>
			</div>
		</div>
		<!-- /Add / Edit Site Form Card -->

		<!-- Registered Sites Table Card -->
		<div class="cs-card">
			<div class="p-3 px-4 border-bottom d-flex align-items-center justify-content-between flex-wrap gap-2">
				<div class="d-flex align-items-center gap-2">
					<h5 class="fw-bold mb-0 text-dark" style="font-size: 0.98rem;">Registered Sites</h5>
					<span class="cs-count-pill" id="csCount">0</span>
				</div>
				<div class="d-flex align-items-center gap-2 flex-wrap">
					<div class="input-group input-group-sm" style="width: 210px;">
						<span class="input-group-text bg-white border-end-0 text-muted"><i class="ti ti-search"></i></span>
						<input type="text" id="csSearchInput" class="form-control border-start-0" placeholder="Search site, city, project...">
					</div>
					<select id="csFilterProject" class="form-select form-select-sm" style="width: 190px;">
						<option value="ALL">All Projects</option>
					</select>
					<select id="csFilterStatus" class="form-select form-select-sm" style="width: 130px;">
						<option value="ALL">All Status</option>
						<option value="Active">Active</option>
						<option value="Inactive">Inactive</option>
					</select>
				</div>
			</div>

			<div class="table-responsive">
				<table class="table cs-table mb-0">
					<thead>
						<tr>
							<th style="width: 48px;">#</th>
							<th>Site Name</th>
							<th>Project &amp; City</th>
							<th>Total Qty</th>
							<th>Location Map</th>
							<th>Status</th>
							<th class="text-end" style="width: 132px;">Actions</th>
						</tr>
					</thead>
					<tbody id="csTableBody"></tbody>
				</table>
			</div>
		</div>
		<!-- /Registered Sites Table Card -->

	</div>

	<!-- View Site Modal -->
	<div class="modal fade" id="viewClientSiteModal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-lg">
			<div class="modal-content cs-modal-content">
				<div id="viewClientSiteBody"></div>
				<div class="modal-footer bg-light border-top d-flex justify-content-between py-2 px-4">
					<button type="button" class="btn btn-light border btn-sm px-3" data-bs-dismiss="modal">Close</button>
					<button type="button" class="btn cs-submit-btn btn-sm py-1 px-3" id="viewToEditSiteBtn">
						<i class="ti ti-edit me-1"></i>Edit Site
					</button>
				</div>
			</div>
		</div>
	</div>

	<!-- Delete Confirm Modal -->
	<div class="modal fade" id="deleteClientSiteModal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-sm">
			<div class="modal-content cs-modal-content">
				<div class="modal-body text-center p-4">
					<span class="avatar avatar-xl bg-danger-transparent rounded-circle text-danger mb-3 d-inline-flex align-items-center justify-content-center">
						<i class="ti ti-trash-x fs-36"></i>
					</span>
					<h5 class="fw-bold mb-1">Delete Site</h5>
					<p class="small text-muted mb-3">Are you sure you want to delete <strong id="deleteSiteLabel">this site</strong>?</p>
					<div class="d-flex justify-content-center gap-2">
						<button type="button" class="btn btn-light border btn-sm px-3" data-bs-dismiss="modal">Cancel</button>
						<button type="button" class="btn btn-danger btn-sm px-3" id="confirmDeleteSiteBtn">Yes, Delete</button>
					</div>
				</div>
			</div>
		</div>
	</div>

	<!-- Toast Feedback -->
	<div class="cs-toast-wrap d-none" id="csToastWrap">
		<div class="cs-toast-pill">
			<i class="ti ti-circle-check text-success fs-16"></i>
			<span id="csToastMsg">Saved</span>
		</div>
	</div>

<script src="/js/client/client-sites.js?v=2" defer></script>
<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />
