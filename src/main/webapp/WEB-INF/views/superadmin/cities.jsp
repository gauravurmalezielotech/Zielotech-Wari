<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>

<%-- 1. Header --%>
<jsp:include page="/WEB-INF/views/fragments/header.jsp">
	<jsp:param name="pageTitle" value="City Management" />
</jsp:include>

<%-- 2. Top Bar --%>
<jsp:include page="/WEB-INF/views/fragments/topbar.jsp" />

<%-- 3. Left Sidebar --%>
<jsp:include page="/WEB-INF/views/fragments/sidebar-superadmin.jsp">
	<jsp:param name="activeMenu" value="cities" />
</jsp:include>

<style>
	/* Corporate One-Screen Modals (Matches Projects, Events, Users, Vendors & ZP Theme) */
	.cty-modal-dialog {
		max-width: 680px;
	}
	.cty-modal-content {
		border: none;
		border-radius: 16px;
		overflow: hidden;
		box-shadow: 0 24px 50px rgba(15, 23, 42, 0.2);
	}
	.cty-modal-header {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4338ca 100%);
		color: #ffffff;
		padding: 14px 22px;
		border-bottom: none;
	}
	.cty-modal-header .modal-title {
		color: #ffffff;
		font-size: 1.05rem;
		font-weight: 700;
		margin: 0;
	}
	.cty-modal-header .modal-sub {
		font-size: 0.76rem;
		color: #cbd5e1;
		margin: 2px 0 0;
	}
	.cty-header-icon {
		width: 38px;
		height: 38px;
		border-radius: 10px;
		background: rgba(255, 255, 255, 0.14);
		border: 1px solid rgba(255, 255, 255, 0.22);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 19px;
		color: #ffffff;
		flex-shrink: 0;
	}
	.cty-close-btn {
		width: 32px;
		height: 32px;
		border-radius: 8px;
		border: 1px solid rgba(255, 255, 255, 0.22);
		background: rgba(255, 255, 255, 0.12);
		color: #ffffff;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		transition: background 0.2s ease;
	}
	.cty-close-btn:hover {
		background: rgba(255, 255, 255, 0.25);
	}
	.cty-modal-body {
		padding: 18px 22px 16px;
		background: #ffffff;
	}
	.cty-modal-body .form-label {
		font-size: 0.78rem;
		font-weight: 600;
		color: #334155;
		margin-bottom: 4px;
	}
	.cty-modal-body .form-control,
	.cty-modal-body .form-select {
		font-size: 0.86rem;
		padding: 8px 11px;
		border-radius: 8px;
		border-color: #cbd5e1;
	}
	.cty-modal-body .readonly-auto-field {
		background-color: #f1f5f9;
		color: #1e293b;
		font-weight: 600;
		border-color: #dbeafe;
		cursor: not-allowed;
	}
	.cty-modal-body .invalid-feedback {
		font-size: 0.72rem;
		margin-top: 2px;
	}
	.cty-modal-footer {
		background: #f8fafc;
		border-top: 1px solid #e2e8f0;
		padding: 12px 22px;
	}

	/* Table Icon Badge & Project Pill */
	.cty-icon-badge {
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
	.project-link-pill {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		font-size: 11px;
		font-weight: 600;
		padding: 4px 10px;
		border-radius: 6px;
		background: #eff6ff;
		color: #1d4ed8;
		border: 1px solid #bfdbfe;
	}

	/* Inline Active / Inactive Toggle Switch */
	.cty-status-toggle {
		position: relative;
		display: inline-flex;
		align-items: center;
		gap: 8px;
		cursor: pointer;
		user-select: none;
		margin: 0;
	}
	.cty-status-toggle input[type="checkbox"] {
		position: absolute;
		opacity: 0;
		width: 0;
		height: 0;
		pointer-events: none;
	}
	.cty-toggle-slider {
		position: relative;
		width: 42px;
		height: 23px;
		background: #cbd5e1;
		border-radius: 999px;
		transition: background-color 0.2s ease;
		flex-shrink: 0;
		display: inline-block;
	}
	.cty-toggle-slider::after {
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
	.cty-status-toggle input[type="checkbox"]:checked + .cty-toggle-slider {
		background: #10b981;
	}
	.cty-status-toggle input[type="checkbox"]:checked + .cty-toggle-slider::after {
		transform: translateX(19px);
	}
	.cty-status-toggle input[type="checkbox"]:focus-visible + .cty-toggle-slider {
		box-shadow: 0 0 0 3px rgba(67, 56, 202, 0.22);
	}
	.cty-toggle-label {
		font-size: 12px;
		font-weight: 700;
		min-width: 52px;
	}
	.cty-toggle-label.is-active {
		color: #059669;
	}
	.cty-toggle-label.is-inactive {
		color: #dc2626;
	}

	/* Action Buttons */
	.action-btn {
		width: 32px;
		height: 32px;
		border-radius: 8px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 15px;
		transition: all 0.18s ease;
		text-decoration: none;
	}
	.action-btn-view {
		background: #eef2ff;
		color: #4338ca;
		border: 1px solid #c7d2fe;
	}
	.action-btn-view:hover {
		background: #4338ca;
		color: #ffffff;
	}
	.action-btn-edit {
		background: #eff6ff;
		color: #1d4ed8;
		border: 1px solid #bfdbfe;
	}
	.action-btn-edit:hover {
		background: #1d4ed8;
		color: #ffffff;
	}
	.action-btn-delete {
		background: #fef2f2;
		color: #dc2626;
		border: 1px solid #fecaca;
	}
	.action-btn-delete:hover {
		background: #dc2626;
		color: #ffffff;
	}

	/* Executive City Detail Modal */
	.cty-detail-hero {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4338ca 100%);
		color: #ffffff;
		padding: 18px 22px;
	}
	.cty-detail-avatar {
		width: 52px;
		height: 52px;
		border-radius: 14px;
		background: rgba(255, 255, 255, 0.16);
		border: 1.5px solid rgba(255, 255, 255, 0.3);
		color: #ffffff;
		font-size: 24px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}
	.detail-info-tile {
		background: #f8fafc;
		border: 1px solid #e2e8f0;
		border-radius: 10px;
		padding: 10px 12px;
		display: flex;
		align-items: center;
		gap: 10px;
		height: 100%;
	}
	.detail-tile-icon {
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
	.detail-tile-label {
		font-size: 0.7rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: #64748b;
		display: block;
		line-height: 1.1;
		margin-bottom: 2px;
	}
	.detail-tile-val {
		font-size: 0.86rem;
		font-weight: 700;
		color: #0f172a;
		display: block;
		word-break: break-word;
	}

	/* Toast Feedback */
	.cty-toast-wrap {
		position: fixed;
		bottom: 24px;
		right: 24px;
		z-index: 1090;
	}
	.cty-toast-pill {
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

<!-- Page Wrapper (closed in footer.jsp) -->
<div class="page-wrapper">
	<div class="content">

		<!-- Page Header -->
		<div class="page-header">
			<div class="add-item d-flex">
				<div class="page-title">
					<h4 class="fw-bold">City Management</h4>
					<h6>Add cities mapped to projects with automatic State, District, and Taluka binding</h6>
				</div>
			</div>
			<ul class="table-top-head">
				<li>
					<a href="javascript:void(0);" data-bs-toggle="tooltip" data-bs-placement="top" title="Export PDF" onclick="alert('PDF export will connect to backend API')">
						<img src="/assets/img/icons/pdf.svg" alt="PDF">
					</a>
				</li>
				<li>
					<a href="javascript:void(0);" data-bs-toggle="tooltip" data-bs-placement="top" title="Export Excel" onclick="alert('Excel export will connect to backend API')">
						<img src="/assets/img/icons/excel.svg" alt="Excel">
					</a>
				</li>
				<li>
					<a href="javascript:void(0);" data-bs-toggle="tooltip" data-bs-placement="top" title="Refresh" onclick="resetCityFilters()">
						<i class="ti ti-refresh"></i>
					</a>
				</li>
				<li>
					<a href="javascript:void(0);" data-bs-toggle="tooltip" data-bs-placement="top" title="Collapse" id="collapse-header">
						<i class="ti ti-chevron-up"></i>
					</a>
				</li>
			</ul>
			<div class="page-btn">
				<a href="javascript:void(0);" class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#add-city">
					<i class="ti ti-circle-plus me-1"></i>Add City
				</a>
			</div>
		</div>
		<!-- /Page Header -->

		<!-- KPI Summary Row -->
		<div class="row">
			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="card flex-fill">
					<div class="card-body d-flex align-items-center justify-content-between">
						<div class="d-flex align-items-center overflow-hidden">
							<span class="avatar avatar-lg bg-primary flex-shrink-0">
								<i class="ti ti-map-pin fs-16"></i>
							</span>
							<div class="ms-2 overflow-hidden">
								<p class="fs-12 fw-medium mb-1 text-truncate">Total Cities</p>
								<h4 id="statTotalCities">0</h4>
							</div>
						</div>
					</div>
				</div>
			</div>

			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="card flex-fill">
					<div class="card-body d-flex align-items-center justify-content-between">
						<div class="d-flex align-items-center overflow-hidden">
							<span class="avatar avatar-lg bg-success flex-shrink-0">
								<i class="ti ti-circle-check fs-16"></i>
							</span>
							<div class="ms-2 overflow-hidden">
								<p class="fs-12 fw-medium mb-1 text-truncate">Active Cities</p>
								<h4 id="statActiveCities">0</h4>
							</div>
						</div>
					</div>
				</div>
			</div>

			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="card flex-fill">
					<div class="card-body d-flex align-items-center justify-content-between">
						<div class="d-flex align-items-center overflow-hidden">
							<span class="avatar avatar-lg bg-danger flex-shrink-0">
								<i class="ti ti-circle-x fs-16"></i>
							</span>
							<div class="ms-2 overflow-hidden">
								<p class="fs-12 fw-medium mb-1 text-truncate">Inactive Cities</p>
								<h4 id="statInactiveCities">0</h4>
							</div>
						</div>
					</div>
				</div>
			</div>

			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="card flex-fill">
					<div class="card-body d-flex align-items-center justify-content-between">
						<div class="d-flex align-items-center overflow-hidden">
							<span class="avatar avatar-lg bg-skyblue flex-shrink-0">
								<i class="ti ti-briefcase fs-16"></i>
							</span>
							<div class="ms-2 overflow-hidden">
								<p class="fs-12 fw-medium mb-1 text-truncate">Projects Covered</p>
								<h4 id="statProjectsCovered">0</h4>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
		<!-- /KPI Summary Row -->

		<!-- Cities List Card -->
		<div class="card">
			<div class="card-header d-flex align-items-center justify-content-between flex-wrap row-gap-3">
				<div class="search-set">
					<div class="input-group">
						<span class="input-group-text bg-white border-end-0">
							<i class="ti ti-search fs-14 text-muted"></i>
						</span>
						<input type="text" id="citySearchInput" class="form-control border-start-0" placeholder="Search city, project, state, district, taluka...">
					</div>
				</div>

				<div class="d-flex table-dropdown my-xl-auto right-content align-items-center flex-wrap gap-2">
					<select id="projectFilter" class="form-select form-select-sm" style="width: 210px;">
						<option value="ALL">All Projects</option>
					</select>

					<select id="stateFilter" class="form-select form-select-sm" style="width: 150px;">
						<option value="ALL">All States</option>
					</select>

					<select id="statusFilter" class="form-select form-select-sm" style="width: 135px;">
						<option value="ALL">All Status</option>
						<option value="Active">Active</option>
						<option value="Inactive">Inactive</option>
					</select>

					<select id="sortFilter" class="form-select form-select-sm" style="width: 165px;">
						<option value="RECENT">Sort: Recently Added</option>
						<option value="ASC">Sort: City (A - Z)</option>
						<option value="DESC">Sort: City (Z - A)</option>
					</select>
				</div>
			</div>

			<div class="card-body p-0">
				<div class="table-responsive">
					<table class="table table-hover align-middle mb-0" id="citiesTable">
						<thead class="thead-light">
							<tr>
								<th class="no-sort" style="width: 42px;">
									<div class="form-check form-check-md">
										<input class="form-check-input" type="checkbox" id="select-all">
									</div>
								</th>
								<th>City Name</th>
								<th>Linked Project</th>
								<th>State / District / Taluka</th>
								<th style="width: 150px;">Status</th>
								<th class="no-sort text-end">Actions</th>
							</tr>
						</thead>
						<tbody id="citiesTableBody"></tbody>
					</table>
				</div>
			</div>
		</div>
		<!-- /Cities List Card -->

	</div>

	<!-- ==================== MODALS ==================== -->

	<!-- Add City Modal -->
	<div class="modal fade" id="add-city" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered cty-modal-dialog">
			<div class="modal-content cty-modal-content">
				<div class="modal-header cty-modal-header">
					<div class="d-flex align-items-center gap-3">
						<span class="cty-header-icon"><i class="ti ti-map-pin-plus"></i></span>
						<div>
							<h4 class="modal-title">Add New City</h4>
							<p class="modal-sub">Select a project to auto-fill State, District &amp; Taluka, then enter City</p>
						</div>
					</div>
					<button type="button" class="cty-close-btn" data-bs-dismiss="modal" aria-label="Close">
						<i class="ti ti-x"></i>
					</button>
				</div>
				<form id="addCityForm" novalidate>
					<div class="modal-body cty-modal-body">
						<div class="row g-3">
							<div class="col-12">
								<label class="form-label" for="addCityProject">Select Project <span class="text-danger">*</span></label>
								<select id="addCityProject" class="form-select" required>
									<option value="">Select Project</option>
								</select>
								<div class="invalid-feedback" id="addCityProjectError">Please select a project.</div>
							</div>

							<div class="col-md-4">
								<label class="form-label" for="addCityState">State <span class="text-muted fw-normal">(Auto)</span></label>
								<input type="text" id="addCityState" class="form-control readonly-auto-field" placeholder="Auto-filled" readonly>
							</div>

							<div class="col-md-4">
								<label class="form-label" for="addCityDistrict">District <span class="text-muted fw-normal">(Auto)</span></label>
								<input type="text" id="addCityDistrict" class="form-control readonly-auto-field" placeholder="Auto-filled" readonly>
							</div>

							<div class="col-md-4">
								<label class="form-label" for="addCityTaluka">Taluka <span class="text-muted fw-normal">(Auto)</span></label>
								<input type="text" id="addCityTaluka" class="form-control readonly-auto-field" placeholder="Auto-filled" readonly>
							</div>

							<div class="col-md-8">
								<label class="form-label" for="addCityName">City / Town Name <span class="text-danger">*</span></label>
								<input type="text" id="addCityName" class="form-control" placeholder="e.g. Koregaon Bhima / Alandi / Wagholi" required>
								<div class="invalid-feedback" id="addCityNameError">City Name is required.</div>
							</div>

							<div class="col-md-4">
								<label class="form-label" for="addCityStatus">Status <span class="text-danger">*</span></label>
								<select id="addCityStatus" class="form-select" required>
									<option value="Active" selected>Active</option>
									<option value="Inactive">Inactive</option>
								</select>
							</div>
						</div>
					</div>
					<div class="modal-footer cty-modal-footer">
						<button type="button" class="btn btn-light border px-3 me-2" data-bs-dismiss="modal">Cancel</button>
						<button type="submit" class="btn btn-primary px-4">
							<i class="ti ti-check me-1"></i>Save City
						</button>
					</div>
				</form>
			</div>
		</div>
	</div>
	<!-- /Add City Modal -->

	<!-- Edit City Modal -->
	<div class="modal fade" id="edit-city" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered cty-modal-dialog">
			<div class="modal-content cty-modal-content">
				<div class="modal-header cty-modal-header">
					<div class="d-flex align-items-center gap-3">
						<span class="cty-header-icon"><i class="ti ti-edit"></i></span>
						<div>
							<h4 class="modal-title">Edit City</h4>
							<p class="modal-sub" id="editCitySubtitle">Update linked project, city name, or status</p>
						</div>
					</div>
					<button type="button" class="cty-close-btn" data-bs-dismiss="modal" aria-label="Close">
						<i class="ti ti-x"></i>
					</button>
				</div>
				<form id="editCityForm" novalidate>
					<input type="hidden" id="editCityId">
					<div class="modal-body cty-modal-body">
						<div class="row g-3">
							<div class="col-12">
								<label class="form-label" for="editCityProject">Select Project <span class="text-danger">*</span></label>
								<select id="editCityProject" class="form-select" required>
									<option value="">Select Project</option>
								</select>
								<div class="invalid-feedback" id="editCityProjectError">Please select a project.</div>
							</div>

							<div class="col-md-4">
								<label class="form-label" for="editCityState">State <span class="text-muted fw-normal">(Auto)</span></label>
								<input type="text" id="editCityState" class="form-control readonly-auto-field" placeholder="Auto-filled" readonly>
							</div>

							<div class="col-md-4">
								<label class="form-label" for="editCityDistrict">District <span class="text-muted fw-normal">(Auto)</span></label>
								<input type="text" id="editCityDistrict" class="form-control readonly-auto-field" placeholder="Auto-filled" readonly>
							</div>

							<div class="col-md-4">
								<label class="form-label" for="editCityTaluka">Taluka <span class="text-muted fw-normal">(Auto)</span></label>
								<input type="text" id="editCityTaluka" class="form-control readonly-auto-field" placeholder="Auto-filled" readonly>
							</div>

							<div class="col-md-8">
								<label class="form-label" for="editCityName">City / Town Name <span class="text-danger">*</span></label>
								<input type="text" id="editCityName" class="form-control" required>
								<div class="invalid-feedback" id="editCityNameError">City Name is required.</div>
							</div>

							<div class="col-md-4">
								<label class="form-label" for="editCityStatus">Status <span class="text-danger">*</span></label>
								<select id="editCityStatus" class="form-select" required>
									<option value="Active">Active</option>
									<option value="Inactive">Inactive</option>
								</select>
							</div>
						</div>
					</div>
					<div class="modal-footer cty-modal-footer">
						<button type="button" class="btn btn-light border px-3 me-2" data-bs-dismiss="modal">Cancel</button>
						<button type="submit" class="btn btn-primary px-4">
							<i class="ti ti-device-floppy me-1"></i>Update City
						</button>
					</div>
				</form>
			</div>
		</div>
	</div>
	<!-- /Edit City Modal -->

	<!-- View City Modal -->
	<div class="modal fade" id="view-city" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered cty-modal-dialog">
			<div class="modal-content cty-modal-content">
				<div id="viewCityBody"></div>
				<div class="modal-footer cty-modal-footer d-flex justify-content-between">
					<button type="button" class="btn btn-light border px-3" data-bs-dismiss="modal">Close</button>
					<button type="button" id="detailToEditCityBtn" class="btn btn-primary px-4">
						<i class="ti ti-edit me-1"></i>Edit City
					</button>
				</div>
			</div>
		</div>
	</div>
	<!-- /View City Modal -->

	<!-- Delete City Modal -->
	<div class="modal fade" id="delete-modal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-sm">
			<div class="modal-content cty-modal-content">
				<div class="modal-body text-center p-4">
					<span class="avatar avatar-xl bg-danger-transparent rounded-circle text-danger mb-3">
						<i class="ti ti-trash-x fs-36"></i>
					</span>
					<h4 class="mb-1 fw-bold">Confirm Delete</h4>
					<p class="mb-3 small text-muted">Are you sure you want to delete <strong id="deleteCityName">this city</strong>?</p>
					<div class="d-flex justify-content-center gap-2">
						<button type="button" class="btn btn-light border" data-bs-dismiss="modal">Cancel</button>
						<button type="button" id="confirmDeleteCityBtn" class="btn btn-danger">Yes, Delete</button>
					</div>
				</div>
			</div>
		</div>
	</div>
	<!-- /Delete City Modal -->

	<!-- Toast Feedback -->
	<div class="cty-toast-wrap d-none" id="ctyToastWrap">
		<div class="cty-toast-pill">
			<i class="ti ti-circle-check text-success fs-16"></i>
			<span id="ctyToastMsg">Updated</span>
		</div>
	</div>

	<script src="/js/superadmin/city-management.js?v=4" defer></script>

<%-- 4. Footer --%>
<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />
