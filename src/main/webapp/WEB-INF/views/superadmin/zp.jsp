<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>

<%-- 1. Header --%>
<jsp:include page="/WEB-INF/views/fragments/header.jsp">
	<jsp:param name="pageTitle" value="ZP Management" />
</jsp:include>

<%-- 2. Top Bar --%>
<jsp:include page="/WEB-INF/views/fragments/topbar.jsp" />

<%-- 3. Left Sidebar (highlights 'ZP Management') --%>
<jsp:include page="/WEB-INF/views/fragments/sidebar-superadmin.jsp">
	<jsp:param name="activeMenu" value="zp" />
</jsp:include>

<style>
	/* Compact One-Screen Corporate Modals */
	.zp-modal-dialog {
		max-width: 980px;
	}
	.zp-modal-content {
		border: none;
		border-radius: 16px;
		overflow: visible;
		box-shadow: 0 24px 50px rgba(15, 23, 42, 0.2);
	}
	.zp-modal-header {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4338ca 100%);
		color: #ffffff;
		padding: 14px 22px;
		border-bottom: none;
		border-radius: 16px 16px 0 0;
	}
	.zp-modal-header .modal-title {
		color: #ffffff;
		font-size: 1.05rem;
		font-weight: 700;
		margin: 0;
	}
	.zp-modal-header .modal-sub {
		font-size: 0.76rem;
		color: #cbd5e1;
		margin: 2px 0 0;
	}
	.zp-header-icon {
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
	.zp-close-btn {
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
	.zp-close-btn:hover {
		background: rgba(255, 255, 255, 0.25);
	}
	.zp-modal-body {
		padding: 18px 22px 14px;
		background: #ffffff;
	}
	.zp-modal-body .form-label {
		font-size: 0.78rem;
		font-weight: 600;
		color: #334155;
		margin-bottom: 4px;
	}
	.zp-modal-body .form-control,
	.zp-modal-body .form-select {
		font-size: 0.86rem;
		padding: 7px 11px;
		border-radius: 8px;
		border-color: #cbd5e1;
	}
	.zp-modal-body .invalid-feedback {
		font-size: 0.72rem;
		margin-top: 2px;
	}
	.zp-modal-footer {
		background: #f8fafc;
		border-top: 1px solid #e2e8f0;
		padding: 12px 22px;
		border-radius: 0 0 16px 16px;
	}

	/* Searchable Select Dropdown (Zero External Dependencies) */
	.zp-ss-wrapper {
		position: relative;
		width: 100%;
	}
	.zp-ss-trigger {
		width: 100%;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		background: #ffffff;
		border: 1px solid #cbd5e1;
		border-radius: 8px;
		padding: 7px 11px;
		font-size: 0.86rem;
		color: #0f172a;
		text-align: left;
		cursor: pointer;
		line-height: 1.5;
		transition: border-color 0.15s ease, box-shadow 0.15s ease;
	}
	.zp-ss-trigger:hover:not(:disabled) {
		border-color: #94a3b8;
	}
	.zp-ss-trigger:focus {
		outline: none;
		border-color: #4338ca;
		box-shadow: 0 0 0 0.2rem rgba(67, 56, 202, 0.15);
	}
	.zp-ss-trigger:disabled {
		background: #f1f5f9;
		color: #94a3b8;
		cursor: not-allowed;
	}
	.zp-ss-trigger .zp-ss-text {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.zp-ss-trigger .zp-ss-placeholder {
		color: #64748b;
	}
	.zp-ss-wrapper.is-valid .zp-ss-trigger {
		border-color: #198754;
	}
	.zp-ss-wrapper.is-invalid .zp-ss-trigger {
		border-color: #dc3545;
	}
	.zp-ss-wrapper.is-invalid + .invalid-feedback {
		display: block;
	}
	.zp-ss-menu {
		position: absolute;
		top: calc(100% + 4px);
		left: 0;
		right: 0;
		z-index: 1080;
		background: #ffffff;
		border: 1px solid #cbd5e1;
		border-radius: 10px;
		box-shadow: 0 12px 28px rgba(15, 23, 42, 0.16);
		display: none;
		overflow: hidden;
	}
	.zp-ss-wrapper.open .zp-ss-menu {
		display: block;
	}
	.zp-ss-search-box {
		padding: 7px;
		border-bottom: 1px solid #e2e8f0;
		background: #f8fafc;
	}
	.zp-ss-search-input {
		width: 100%;
		font-size: 0.82rem;
		padding: 5px 9px 5px 28px;
		border: 1px solid #cbd5e1;
		border-radius: 7px;
		background: #ffffff;
		outline: none;
	}
	.zp-ss-search-input:focus {
		border-color: #4338ca;
	}
	.zp-ss-search-wrap {
		position: relative;
	}
	.zp-ss-search-icon {
		position: absolute;
		left: 9px;
		top: 50%;
		transform: translateY(-50%);
		font-size: 13px;
		color: #64748b;
		pointer-events: none;
	}
	.zp-ss-options {
		max-height: 205px;
		overflow-y: auto;
		padding: 4px 0;
		margin: 0;
		list-style: none;
	}
	.zp-ss-option {
		padding: 7px 12px;
		font-size: 0.84rem;
		color: #1e293b;
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.zp-ss-option:hover {
		background: #eef2ff;
		color: #3730a3;
	}
	.zp-ss-option.selected {
		background: #4338ca;
		color: #ffffff;
		font-weight: 600;
	}
	.zp-ss-empty {
		padding: 10px 12px;
		font-size: 0.8rem;
		color: #94a3b8;
		text-align: center;
	}

	/* Right-Side Photo Panel */
	.zp-photo-panel {
		background: #f8fafc;
		border: 1px solid #e2e8f0;
		border-radius: 12px;
		padding: 14px;
		height: 100%;
		display: flex;
		flex-direction: column;
	}
	.photo-preview-grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 8px;
		max-height: 225px;
		overflow-y: auto;
		padding-right: 2px;
	}
	.detail-photo-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(88px, 1fr));
		gap: 10px;
	}
	.photo-item {
		position: relative;
		aspect-ratio: 1 / 1;
		border: 1px solid #cbd5e1;
		border-radius: 9px;
		background: #ffffff;
		overflow: hidden;
	}
	.photo-item img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.photo-remove-btn {
		position: absolute;
		top: 5px;
		right: 5px;
		width: 21px;
		height: 21px;
		border-radius: 50%;
		border: none;
		background: rgba(220, 38, 38, 0.92);
		color: #ffffff;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 13px;
		cursor: pointer;
		padding: 0;
		line-height: 1;
	}
	.photo-remove-btn:hover {
		background: #b91c1c;
	}
	.photo-empty-box {
		flex: 1;
		min-height: 180px;
		border: 1.5px dashed #cbd5e1;
		border-radius: 10px;
		background: #ffffff;
		padding: 16px;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		text-align: center;
		color: #94a3b8;
		font-size: 12px;
	}

	/* Compact Portal Access Preview Bar */
	.portal-access-box {
		background: #f8fafc;
		border: 1px solid #e2e8f0;
		border-left: 3.5px solid #4338ca;
		border-radius: 10px;
		padding: 9px 12px;
	}
	.portal-pill {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		font-size: 11px;
		font-weight: 600;
		padding: 3px 9px;
		border-radius: 6px;
	}
	.portal-pill-superadmin {
		background: #eff6ff;
		color: #1d4ed8;
		border: 1px solid #bfdbfe;
	}
	.portal-pill-client {
		background: #f0fdfa;
		color: #0f766e;
		border: 1px solid #99f6e4;
	}
	.portal-pill-zp {
		background: #eef2ff;
		color: #4338ca;
		border: 1px solid #c7d2fe;
	}
	.zp-type-badge {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		font-size: 11px;
		font-weight: 600;
		padding: 2px 8px;
		border-radius: 6px;
		background: #fef3c7;
		color: #92400e;
		border: 1px solid #fde68a;
	}

	/* Table Thumbnails & Styled Action Buttons */
	.thumb-stack {
		display: inline-flex;
		align-items: center;
	}
	.thumb-stack img {
		width: 30px;
		height: 30px;
		border-radius: 6px;
		object-fit: cover;
		border: 2px solid #ffffff;
		margin-left: -8px;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
	}
	.thumb-stack img:first-child {
		margin-left: 0;
	}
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

	/* Executive ZP Detail Modal Cards */
	.zp-detail-hero {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4338ca 100%);
		color: #ffffff;
		padding: 18px 22px;
		position: relative;
		border-radius: 16px 16px 0 0;
	}
	.zp-detail-avatar {
		width: 56px;
		height: 56px;
		border-radius: 14px;
		background: #ffffff;
		padding: 4px;
		box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
		flex-shrink: 0;
		overflow: hidden;
	}
	.zp-detail-avatar img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		border-radius: 10px;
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
		font-size: 0.88rem;
		font-weight: 700;
		color: #0f172a;
		display: block;
	}
</style>

<!-- Page Wrapper (closed in footer.jsp) -->
<div class="page-wrapper">
	<div class="content">

		<!-- Page Header -->
		<div class="page-header">
			<div class="add-item d-flex">
				<div class="page-title">
					<h4 class="fw-bold">ZP Management</h4>
					<h6>Manage Zilla Parishad details, posts, Maharashtra locations, roles, and portal access</h6>
				</div>
			</div>
			<ul class="table-top-head">
				<li>
	<a href="javascript:void(0);" data-bs-toggle="tooltip" data-bs-placement="top" title="Export PDF" onclick="exportZps('pdf')">
		<img src="/assets/img/icons/pdf.svg" alt="PDF">
	</a>
</li>
<li>
	<a href="javascript:void(0);" data-bs-toggle="tooltip" data-bs-placement="top" title="Export Excel" onclick="exportZps('excel')">
		<img src="/assets/img/icons/excel.svg" alt="Excel">
	</a>
</li>
				<li>
					<a href="javascript:void(0);" data-bs-toggle="tooltip" data-bs-placement="top" title="Refresh" onclick="resetZpFilters()">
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
				<a href="javascript:void(0);" class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#add_zp">
					<i class="ti ti-circle-plus me-1"></i>Add ZP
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
								<i class="ti ti-building-bank fs-16"></i>
							</span>
							<div class="ms-2 overflow-hidden">
								<p class="fs-12 fw-medium mb-1 text-truncate">Total ZP Bodies</p>
								<h4 id="statTotalZp">0</h4>
							</div>
						</div>
						<div id="total-chart"></div>
					</div>
				</div>
			</div>

			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="card flex-fill">
					<div class="card-body d-flex align-items-center justify-content-between">
						<div class="d-flex align-items-center overflow-hidden">
							<span class="avatar avatar-lg bg-success flex-shrink-0">
								<i class="ti ti-building-bank fs-16"></i>
							</span>
							<div class="ms-2 overflow-hidden">
								<p class="fs-12 fw-medium mb-1 text-truncate">Active ZPs</p>
								<h4 id="statActiveZp">0</h4>
							</div>
						</div>
						<div id="active-chart"></div>
					</div>
				</div>
			</div>

			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="card flex-fill">
					<div class="card-body d-flex align-items-center justify-content-between">
						<div class="d-flex align-items-center overflow-hidden">
							<span class="avatar avatar-lg bg-danger flex-shrink-0">
								<i class="ti ti-building-bank fs-16"></i>
							</span>
							<div class="ms-2 overflow-hidden">
								<p class="fs-12 fw-medium mb-1 text-truncate">Inactive ZPs</p>
								<h4 id="statInactiveZp">0</h4>
							</div>
						</div>
						<div id="inactive-chart"></div>
					</div>
				</div>
			</div>

			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="card flex-fill">
					<div class="card-body d-flex align-items-center justify-content-between">
						<div class="d-flex align-items-center overflow-hidden">
							<span class="avatar avatar-lg bg-skyblue flex-shrink-0">
								<i class="ti ti-map-pin-check fs-16"></i>
							</span>
							<div class="ms-2 overflow-hidden">
								<p class="fs-12 fw-medium mb-1 text-truncate">Districts Covered</p>
								<h4 id="statDistrictsCovered">0</h4>
							</div>
						</div>
						<div id="location-chart"></div>
					</div>
				</div>
			</div>
		</div>
		<!-- /KPI Summary Row -->

		<!-- ZP List Card -->
		<div class="card">
			<div class="card-header d-flex align-items-center justify-content-between flex-wrap row-gap-3">
				<div class="search-set">
					<div class="input-group">
						<span class="input-group-text bg-white border-end-0">
							<i class="ti ti-search fs-14 text-muted"></i>
						</span>
						<input type="text" id="zpSearchInput" class="form-control border-start-0" placeholder="Search ZP, post type, pin, taluka, city, district...">
					</div>
				</div>

				<div class="d-flex my-xl-auto right-content align-items-center flex-wrap gap-2">
					<select id="typeFilter" class="form-select form-select-sm" style="width: 175px;">
	<option value="ALL">All Types</option>
</select>

					<select id="roleFilter" class="form-select form-select-sm" style="width: 155px;">
						<option value="ALL">All Roles</option>
						
						<option value="ZP Admin">ZP Admin</option>
						<option value="Department Officer">Department Officer</option>
						<option value="Field Coordinator">Field Coordinator</option>
						<option value="ZP Auditor">ZP Auditor</option>
					</select>

					<select id="districtFilter" class="form-select form-select-sm" style="width: 150px;">
						<option value="ALL">All Districts</option>
					</select>

					<select id="statusFilter" class="form-select form-select-sm" style="width: 125px;">
						<option value="ALL">All Status</option>
						<option value="Active">Active</option>
						<option value="Inactive">Inactive</option>
					</select>

					<select id="sortFilter" class="form-select form-select-sm" style="width: 160px;">
						<option value="RECENT">Sort: Recently Added</option>
						<option value="ASC">Sort: Name (A - Z)</option>
						<option value="DESC">Sort: Name (Z - A)</option>
					</select>
				</div>
			</div>

			<div class="card-body p-0">
				<div class="table-responsive">
					<table class="table table-hover align-middle mb-0" id="zpTable">
						<thead class="thead-light">
							<tr>
								<th class="no-sort" style="width: 42px;">
									<div class="form-check form-check-md">
										<input class="form-check-input" type="checkbox" id="select-all">
									</div>
								</th>
								<th>ZP Name &amp; Pin Code</th>
							<th>Type</th>
								<th>Taluka &amp; City</th>
								<th>District &amp; State</th>
								<th>Role &amp; Portal Access</th>
								<th>Contact No</th>
								<th>Photos</th>
								<th>Status</th>
								<th class="no-sort text-end">Actions</th>
							</tr>
						</thead>
						<tbody id="zpTableBody"></tbody>
					</table>
				</div>
			</div>
		</div>
		
		<!-- Pagination Footer (10 Records Per Page) -->
			<div class="card-footer bg-white border-top d-flex align-items-center justify-content-between flex-wrap gap-2 py-2 px-3" id="zpPaginationBar">
				<div class="small text-muted" id="zpPaginationInfo">Showing 0 entries</div>
				<nav aria-label="ZP list pages">
					<ul class="pagination pagination-sm mb-0" id="zpPaginationControls"></ul>
				</nav>
			</div>
		<!-- /ZP List Card -->

	</div>

	<!-- ==================== MODALS ==================== -->

	<!-- Add ZP Modal (Compact One-Screen Split Layout) -->
	<div class="modal fade" id="add_zp" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered zp-modal-dialog">
			<div class="modal-content zp-modal-content">
				<div class="modal-header zp-modal-header">
					<div class="d-flex align-items-center gap-3">
						<span class="zp-header-icon"><i class="ti ti-building-bank"></i></span>
						<div>
							<h4 class="modal-title">Add Zilla Parishad (ZP)</h4>
							<p class="modal-sub">Enter ZP details, post type, Maharashtra location, role, and optional photos</p>
						</div>
					</div>
					<button type="button" class="zp-close-btn" data-bs-dismiss="modal" aria-label="Close">
						<i class="ti ti-x"></i>
					</button>
				</div>
				<form id="addZpForm" novalidate>
					<div class="modal-body zp-modal-body">
						<div class="row g-3">
							<!-- Left Column: All Form Fields -->
							<div class="col-lg-8">
								<div class="row g-2">
									<!-- Row 1: ZP Name & Pin Code -->
									<div class="col-md-8">
										<label class="form-label" for="addZpName">ZP Name <span class="text-danger">*</span></label>
										<input type="text" id="addZpName" name="zpName" class="form-control" placeholder="e.g. Pune Zilla Parishad" required>
										<div class="invalid-feedback" id="addZpNameError">ZP Name is required.</div>
									</div>

									<div class="col-md-4">
										<label class="form-label" for="addPinCode">ZP Pin Code <span class="text-danger">*</span></label>
										<input type="text" id="addPinCode" name="pinCode" class="form-control" placeholder="Auto or type 6-digit PIN" maxlength="6" inputmode="numeric" required>
										<div class="invalid-feedback" id="addPinCodeError">Enter a valid 6-digit Maharashtra Pin Code.</div>
										<small id="addPinStatus" class="d-block mt-1" style="font-size: 11px;"></small>
									</div>

									<!-- Row 2: State (Fixed: Maharashtra), Searchable District & Searchable Taluka -->
									<div class="col-md-4">
										<label class="form-label" for="addState">State <span class="text-danger">*</span></label>
										<input type="text" id="addState" name="state" class="form-control bg-light fw-medium" value="Maharashtra" readonly required>
										<div class="invalid-feedback" id="addStateError">State must be Maharashtra.</div>
									</div>

									<div class="col-md-4">
										<label class="form-label" for="addDistrict">District <span class="text-danger">*</span></label>
										<select id="addDistrict" name="district" class="form-select" required>
											<option value="">Select Maharashtra District</option>
										</select>
										<div class="invalid-feedback" id="addDistrictError">Select a Maharashtra District.</div>
									</div>

									<div class="col-md-4">
										<label class="form-label" for="addTaluka">Taluka <span class="text-danger">*</span></label>
										<select id="addTaluka" name="taluka" class="form-select" required disabled>
											<option value="">Select District First</option>
										</select>
										<div class="invalid-feedback" id="addTalukaError">Select a Taluka.</div>
									</div>

									<!-- Row 3: City, Type (ZP High Post / Designation), Role -->
									<div class="col-md-4">
										<label class="form-label" for="addCity">City <span class="text-danger">*</span></label>
										<input type="text" id="addCity" name="city" class="form-control" list="addCitySuggestions" placeholder="Auto-filled or type city" required>
										<datalist id="addCitySuggestions"></datalist>
										<div class="invalid-feedback" id="addCityError">City is required.</div>
									</div>

									<div class="col-md-4">
	<label class="form-label" for="addZpType">Type <span class="text-danger">*</span></label>
	<select id="addZpType" name="zpType" class="form-select" required>
		<option value="">Select Type (ZP, PMC, PCMC, Govt...)</option>
	</select>
	<div class="invalid-feedback" id="addZpTypeError">Select a Type.</div>
</div>

									<div class="col-md-4">
										<label class="form-label" for="addZpRole">Role <span class="text-danger">*</span></label>
										<select id="addZpRole" name="role" class="form-select" required>
											<option value="">Select Role</option>
											
											<option value="ZP Admin">ZP Admin</option>
											<option value="Department Officer">Department Officer</option>
											<option value="Field Coordinator">Field Coordinator</option>
											<option value="ZP Auditor">ZP Auditor</option>
										</select>
										<div class="invalid-feedback" id="addZpRoleError">Select a role.</div>
									</div>

									<!-- Row 4: Status & Contact No -->
									<div class="col-md-6">
										<label class="form-label" for="addZpStatus">Status <span class="text-danger">*</span></label>
										<select id="addZpStatus" name="status" class="form-select" required>
											<option value="Active" selected>Active</option>
											<option value="Inactive">Inactive</option>
										</select>
									</div>

									<div class="col-md-6">
										<label class="form-label" for="addContactNo">Contact No <span class="text-muted fw-normal">(Optional)</span></label>
										<input type="tel" id="addContactNo" name="contactNo" class="form-control" placeholder="9876543210" maxlength="15">
										<div class="invalid-feedback" id="addContactNoError">Valid 10-digit mobile required.</div>
									</div>

									<!-- Compact Auto-Assigned Portal Access Strip -->
									<div class="col-12 mt-2">
										<input type="hidden" id="addPortalAccessValue" name="assignedPortals" value="">
										<div class="portal-access-box" id="addPortalAccessPreview">
											<div class="d-flex align-items-center gap-2 text-muted small">
												<i class="ti ti-shield-lock fs-16 text-primary"></i>
												<span>Select a <strong>Role</strong> to auto-assign portal access.</span>
											</div>
										</div>
									</div>
								</div>
							</div>

							<!-- Right Column: Compact Multi-Photo Uploader -->
							<div class="col-lg-4">
								<div class="zp-photo-panel">
									<div class="d-flex align-items-center justify-content-between mb-2">
										<span class="fw-bold small text-dark">
											Photos <span class="badge bg-primary ms-1" id="addPhotoCount">0</span>
										</span>
										<div class="d-flex gap-1">
											<label class="btn btn-xs btn-primary py-1 px-2 mb-0" style="cursor: pointer; font-size: 11px;">
												<i class="ti ti-upload me-1"></i>Add
												<input type="file" id="addPhotosInput" name="photos" accept="image/*" multiple class="d-none" onchange="handleMultiPhotos(this, 'add')">
											</label>
											<button type="button" class="btn btn-xs btn-outline-danger py-1 px-2 d-none" id="addClearPhotosBtn" style="font-size: 11px;" onclick="clearAllPhotos('add')">Clear</button>
										</div>
									</div>
									<div id="addPhotoWarning" class="alert alert-warning py-1 px-2 small d-none mb-2"></div>
									<div id="addPhotoSlots" class="flex-grow-1 d-flex flex-column"></div>
								</div>
							</div>
						</div>
					</div>
					<div class="modal-footer zp-modal-footer">
						<button type="button" class="btn btn-light border px-3 me-2" data-bs-dismiss="modal">Cancel</button>
						<button type="submit" class="btn btn-primary px-4">
							<i class="ti ti-check me-1"></i>Save ZP
						</button>
					</div>
				</form>
			</div>
		</div>
	</div>
	<!-- /Add ZP Modal -->

	<!-- Edit ZP Modal -->
	<div class="modal fade" id="edit_zp" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered zp-modal-dialog">
			<div class="modal-content zp-modal-content">
				<div class="modal-header zp-modal-header">
					<div class="d-flex align-items-center gap-3">
						<span class="zp-header-icon"><i class="ti ti-edit"></i></span>
						<div>
							<h4 class="modal-title">Edit Zilla Parishad (ZP)</h4>
							<p class="modal-sub" id="editModalSubtitle">Update ZP profile, post type, location, role, and photos</p>
						</div>
					</div>
					<button type="button" class="zp-close-btn" data-bs-dismiss="modal" aria-label="Close">
						<i class="ti ti-x"></i>
					</button>
				</div>
				<form id="editZpForm" novalidate>
					<input type="hidden" id="editZpId">
					<div class="modal-body zp-modal-body">
						<div class="row g-3">
							<!-- Left Column: All Form Fields -->
							<div class="col-lg-8">
								<div class="row g-2">
									<div class="col-md-8">
										<label class="form-label" for="editZpName">ZP Name <span class="text-danger">*</span></label>
										<input type="text" id="editZpName" class="form-control" required>
										<div class="invalid-feedback" id="editZpNameError">ZP Name is required.</div>
									</div>

									<div class="col-md-4">
										<label class="form-label" for="editPinCode">ZP Pin Code <span class="text-danger">*</span></label>
										<input type="text" id="editPinCode" class="form-control" maxlength="6" inputmode="numeric" required>
										<div class="invalid-feedback" id="editPinCodeError">Enter a valid 6-digit Maharashtra Pin Code.</div>
										<small id="editPinStatus" class="d-block mt-1" style="font-size: 11px;"></small>
									</div>

									<div class="col-md-4">
										<label class="form-label" for="editState">State <span class="text-danger">*</span></label>
										<input type="text" id="editState" class="form-control bg-light fw-medium" value="Maharashtra" readonly required>
										<div class="invalid-feedback" id="editStateError">State must be Maharashtra.</div>
									</div>

									<div class="col-md-4">
										<label class="form-label" for="editDistrict">District <span class="text-danger">*</span></label>
										<select id="editDistrict" class="form-select" required>
											<option value="">Select Maharashtra District</option>
										</select>
										<div class="invalid-feedback" id="editDistrictError">Select a Maharashtra District.</div>
									</div>

									<div class="col-md-4">
										<label class="form-label" for="editTaluka">Taluka <span class="text-danger">*</span></label>
										<select id="editTaluka" class="form-select" required disabled>
											<option value="">Select District First</option>
										</select>
										<div class="invalid-feedback" id="editTalukaError">Select a Taluka.</div>
									</div>

									<div class="col-md-4">
										<label class="form-label" for="editCity">City <span class="text-danger">*</span></label>
										<input type="text" id="editCity" class="form-control" list="editCitySuggestions" required>
										<datalist id="editCitySuggestions"></datalist>
										<div class="invalid-feedback" id="editCityError">City is required.</div>
									</div>

									<div class="col-md-4">
	<label class="form-label" for="editZpType">Type <span class="text-danger">*</span></label>
	<select id="editZpType" name="zpType" class="form-select" required>
		<option value="">Select Type (ZP, PMC, PCMC, Govt...)</option>
	</select>
	<div class="invalid-feedback" id="editZpTypeError">Select a Type.</div>
</div>

									<div class="col-md-4">
										<label class="form-label" for="editZpRole">Role <span class="text-danger">*</span></label>
										<select id="editZpRole" name="role" class="form-select" required>
											<option value="">Select Role</option>
											
											<option value="ZP Admin">ZP Admin</option>
											<option value="Department Officer">Department Officer</option>
											<option value="Field Coordinator">Field Coordinator</option>
											<option value="ZP Auditor">ZP Auditor</option>
										</select>
										<div class="invalid-feedback" id="editZpRoleError">Select a role.</div>
									</div>

									<div class="col-md-6">
										<label class="form-label" for="editZpStatus">Status <span class="text-danger">*</span></label>
										<select id="editZpStatus" class="form-select" required>
											<option value="Active">Active</option>
											<option value="Inactive">Inactive</option>
										</select>
									</div>

									<div class="col-md-6">
										<label class="form-label" for="editContactNo">Contact No <span class="text-muted fw-normal">(Optional)</span></label>
										<input type="tel" id="editContactNo" class="form-control" placeholder="9876543210" maxlength="15">
										<div class="invalid-feedback" id="editContactNoError">Valid 10-digit mobile required.</div>
									</div>

									<!-- Compact Auto-Assigned Portal Access Strip -->
									<div class="col-12 mt-2">
										<input type="hidden" id="editPortalAccessValue" name="assignedPortals" value="">
										<div class="portal-access-box" id="editPortalAccessPreview"></div>
									</div>
								</div>
							</div>

							<!-- Right Column: Compact Multi-Photo Uploader -->
							<div class="col-lg-4">
								<div class="zp-photo-panel">
									<div class="d-flex align-items-center justify-content-between mb-2">
										<span class="fw-bold small text-dark">
											Photos <span class="badge bg-primary ms-1" id="editPhotoCount">0</span>
										</span>
										<div class="d-flex gap-1">
											<label class="btn btn-xs btn-primary py-1 px-2 mb-0" style="cursor: pointer; font-size: 11px;">
												<i class="ti ti-upload me-1"></i>Add
												<input type="file" id="editPhotosInput" accept="image/*" multiple class="d-none" onchange="handleMultiPhotos(this, 'edit')">
											</label>
											<button type="button" class="btn btn-xs btn-outline-danger py-1 px-2 d-none" id="editClearPhotosBtn" style="font-size: 11px;" onclick="clearAllPhotos('edit')">Clear</button>
										</div>
									</div>
									<div id="editPhotoWarning" class="alert alert-warning py-1 px-2 small d-none mb-2"></div>
									<div id="editPhotoSlots" class="flex-grow-1 d-flex flex-column"></div>
								</div>
							</div>
						</div>
					</div>
					<div class="modal-footer zp-modal-footer">
						<button type="button" class="btn btn-light border px-3 me-2" data-bs-dismiss="modal">Cancel</button>
						<button type="submit" class="btn btn-primary px-4">
							<i class="ti ti-device-floppy me-1"></i>Update ZP
						</button>
					</div>
				</form>
			</div>
		</div>
	</div>
	<!-- /Edit ZP Modal -->

	<!-- ZP Detail Modal (Executive Card Design) -->
	<div class="modal fade" id="zp_detail" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-lg">
			<div class="modal-content zp-modal-content">
				<div id="zpDetailBody"></div>
				<div class="modal-footer zp-modal-footer d-flex justify-content-between">
					<button type="button" class="btn btn-light border px-3" data-bs-dismiss="modal">Close</button>
					<button type="button" id="detailToEditBtn" class="btn btn-primary px-4">
						<i class="ti ti-edit me-1"></i>Edit ZP
					</button>
				</div>
			</div>
		</div>
	</div>
	<!-- /ZP Detail Modal -->

	<!-- Delete ZP Modal -->
	<div class="modal fade" id="delete_modal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-sm">
			<div class="modal-content zp-modal-content">
				<div class="modal-body text-center p-4">
					<span class="avatar avatar-xl bg-danger-transparent rounded-circle text-danger mb-3">
						<i class="ti ti-trash-x fs-36"></i>
					</span>
					<h4 class="mb-1 fw-bold">Confirm Delete</h4>
					<p class="mb-3 small text-muted">Are you sure you want to delete <strong id="deleteZpName">this ZP</strong>?</p>
					<div class="d-flex justify-content-center gap-2">
						<button type="button" class="btn btn-light border" data-bs-dismiss="modal">Cancel</button>
						<button type="button" id="confirmDeleteZpBtn" class="btn btn-danger">Yes, Delete</button>
					</div>
				</div>
			</div>
		</div>
	</div>
	<!-- /Delete ZP Modal -->

	<!-- Page Scripts (single include) -->
	<script src="/js/superadmin/maharashtra-locations.js" defer></script>
	<script src="/js/superadmin/zp-management.js" defer></script>

<%-- 4. Footer --%>
<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />