<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>

<%-- 1. Header --%>
<jsp:include page="/WEB-INF/views/fragments/header.jsp">
	<jsp:param name="pageTitle" value="Vendor Management" />
</jsp:include>

<%-- 2. Top Bar --%>
<jsp:include page="/WEB-INF/views/fragments/topbar.jsp" />

<%-- 3. Left Sidebar --%>
<jsp:include page="/WEB-INF/views/fragments/sidebar-superadmin.jsp">
	<jsp:param name="activeMenu" value="vendors" />
</jsp:include>

<style>
	/* Compact One-Screen Corporate Modals (Matches ZP Theme) */
	.vendor-modal-dialog {
		max-width: 990px;
	}
	.vendor-modal-content {
		border: none;
		border-radius: 16px;
		overflow: hidden;
		box-shadow: 0 24px 50px rgba(15, 23, 42, 0.2);
	}
	.vendor-modal-header {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4338ca 100%);
		color: #ffffff;
		padding: 14px 22px;
		border-bottom: none;
	}
	.vendor-modal-header .modal-title {
		color: #ffffff;
		font-size: 1.05rem;
		font-weight: 700;
		margin: 0;
	}
	.vendor-modal-header .modal-sub {
		font-size: 0.76rem;
		color: #cbd5e1;
		margin: 2px 0 0;
	}
	.vendor-header-icon {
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
	.vendor-close-btn {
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
	.vendor-close-btn:hover {
		background: rgba(255, 255, 255, 0.25);
	}
	.vendor-modal-body {
		padding: 18px 22px 14px;
		background: #ffffff;
	}
	.vendor-modal-body .form-label {
		font-size: 0.78rem;
		font-weight: 600;
		color: #334155;
		margin-bottom: 4px;
	}
	.vendor-modal-body .form-control,
	.vendor-modal-body .form-select {
		font-size: 0.86rem;
		padding: 7px 11px;
		border-radius: 8px;
		border-color: #cbd5e1;
	}
	.vendor-modal-body .invalid-feedback {
		font-size: 0.72rem;
		margin-top: 2px;
	}
	.vendor-modal-footer {
		background: #f8fafc;
		border-top: 1px solid #e2e8f0;
		padding: 12px 22px;
	}

	/* Right-Side Media Upload Panel */
	.vendor-photo-panel {
		background: #f8fafc;
		border: 1px solid #e2e8f0;
		border-radius: 12px;
		padding: 12px;
		height: 100%;
		display: flex;
		flex-direction: column;
	}
	.media-upload-box {
		background: #ffffff;
		border: 1px solid #e2e8f0;
		border-radius: 10px;
		padding: 10px;
	}
	.logo-preview-slot {
		position: relative;
		width: 84px;
		height: 84px;
		border-radius: 10px;
		border: 1.5px dashed #cbd5e1;
		background: #f8fafc;
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
		flex-shrink: 0;
	}
	.logo-preview-slot img {
		width: 100%;
		height: 100%;
		object-fit: contain;
		padding: 4px;
		background: #ffffff;
	}
	.banner-preview-slot {
		position: relative;
		width: 100%;
		height: 76px;
		border-radius: 9px;
		border: 1.5px dashed #cbd5e1;
		background: #f8fafc;
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
	}
	.banner-preview-slot img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.photo-preview-grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 8px;
		max-height: 135px;
		overflow-y: auto;
		padding-right: 2px;
	}
	.detail-photo-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(88px, 1fr));
		gap: 10px;
	}
	.detail-banner-strip {
		width: 100%;
		max-height: 150px;
		border-radius: 10px;
		overflow: hidden;
		border: 1px solid #e2e8f0;
		margin-bottom: 12px;
	}
	.detail-banner-strip img {
		width: 100%;
		height: 145px;
		object-fit: cover;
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
		min-height: 92px;
		border: 1.5px dashed #cbd5e1;
		border-radius: 10px;
		background: #f8fafc;
		padding: 10px;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		text-align: center;
		color: #94a3b8;
		font-size: 12px;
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

	/* Executive Vendor Detail Modal Cards */
	.vendor-detail-hero {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4338ca 100%);
		color: #ffffff;
		padding: 18px 22px;
		position: relative;
	}
	.vendor-detail-avatar {
		width: 56px;
		height: 56px;
		border-radius: 14px;
		background: #ffffff;
		padding: 4px;
		box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
		flex-shrink: 0;
		overflow: hidden;
	}
	.vendor-detail-avatar img {
		width: 100%;
		height: 100%;
		object-fit: contain;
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
		word-break: break-word;
	}

	/* Vendor Dashboard Login Button */
	.btn-vendor-login {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		padding: 5px 12px;
		font-size: 12px;
		font-weight: 600;
		border-radius: 8px;
		background: linear-gradient(135deg, #1e3a8a 0%, #4338ca 100%);
		color: #ffffff;
		border: none;
		cursor: pointer;
		transition: all 0.18s ease;
		white-space: nowrap;
	}
	.btn-vendor-login:hover {
		background: linear-gradient(135deg, #0b1f3a 0%, #3730a3 100%);
		color: #ffffff;
		transform: translateY(-1px);
		box-shadow: 0 4px 10px rgba(67, 56, 202, 0.25);
	}
	.btn-vendor-login.disabled,
	.btn-vendor-login:disabled {
		background: #f1f5f9;
		color: #94a3b8;
		border: 1px solid #e2e8f0;
		cursor: not-allowed;
		transform: none;
		box-shadow: none;
	}
</style>

<!-- Page Wrapper (closed in footer.jsp) -->
<div class="page-wrapper">
	<div class="content">

		<!-- Page Header -->
		<div class="page-header">
			<div class="add-item d-flex">
				<div class="page-title">
					<h4 class="fw-bold">Vendor Management</h4>
					<h6>Manage vendor companies, GST details, contacts, photos, and status</h6>
				</div>
			</div>
			<ul class="table-top-head">
				<li>
					<a href="javascript:void(0);" data-bs-toggle="tooltip" data-bs-placement="top" title="Export PDF" onclick="exportVendors('pdf')">
						<img src="/assets/img/icons/pdf.svg" alt="PDF">
					</a>
				</li>
				<li>
					<a href="javascript:void(0);" data-bs-toggle="tooltip" data-bs-placement="top" title="Export Excel" onclick="exportVendors('excel')">
						<img src="/assets/img/icons/excel.svg" alt="Excel">
					</a>
				</li>
				<li>
					<a href="javascript:void(0);" data-bs-toggle="tooltip" data-bs-placement="top" title="Refresh" onclick="resetVendorFilters()">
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
				<a href="javascript:void(0);" class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#add_vendor">
					<i class="ti ti-circle-plus me-1"></i>Add Company
				</a>
			</div>
		</div>
		<!-- /Page Header -->

		<!-- KPI Summary Row -->
		<div class="row">
			<div class="col-xl-4 col-sm-6 d-flex">
				<div class="card flex-fill">
					<div class="card-body d-flex align-items-center justify-content-between">
						<div class="d-flex align-items-center overflow-hidden">
							<span class="avatar avatar-lg bg-primary flex-shrink-0">
								<i class="ti ti-building-store fs-16"></i>
							</span>
							<div class="ms-2 overflow-hidden">
								<p class="fs-12 fw-medium mb-1 text-truncate">Total Vendors</p>
								<h4 id="statTotalVendors">0</h4>
							</div>
						</div>
						<div id="total-chart"></div>
					</div>
				</div>
			</div>

			<div class="col-xl-4 col-sm-6 d-flex">
				<div class="card flex-fill">
					<div class="card-body d-flex align-items-center justify-content-between">
						<div class="d-flex align-items-center overflow-hidden">
							<span class="avatar avatar-lg bg-success flex-shrink-0">
								<i class="ti ti-building-store fs-16"></i>
							</span>
							<div class="ms-2 overflow-hidden">
								<p class="fs-12 fw-medium mb-1 text-truncate">Active Vendors</p>
								<h4 id="statActiveVendors">0</h4>
							</div>
						</div>
						<div id="active-chart"></div>
					</div>
				</div>
			</div>

			<div class="col-xl-4 col-sm-6 d-flex">
				<div class="card flex-fill">
					<div class="card-body d-flex align-items-center justify-content-between">
						<div class="d-flex align-items-center overflow-hidden">
							<span class="avatar avatar-lg bg-danger flex-shrink-0">
								<i class="ti ti-building-store fs-16"></i>
							</span>
							<div class="ms-2 overflow-hidden">
								<p class="fs-12 fw-medium mb-1 text-truncate">Inactive Vendors</p>
								<h4 id="statInactiveVendors">0</h4>
							</div>
						</div>
						<div id="inactive-chart"></div>
					</div>
				</div>
			</div>
		</div>
		<!-- /KPI Summary Row -->

		<!-- Vendor List Card -->
		<div class="card">
			<div class="card-header d-flex align-items-center justify-content-between flex-wrap row-gap-3">
				<div class="search-set">
					<div class="input-group">
						<span class="input-group-text bg-white border-end-0">
							<i class="ti ti-search fs-14 text-muted"></i>
						</span>
						<input type="text" id="vendorSearchInput" class="form-control border-start-0" placeholder="Search company, vendor, GST, contact, email...">
					</div>
				</div>

				<div class="d-flex my-xl-auto right-content align-items-center flex-wrap gap-2">
					<select id="statusFilter" class="form-select form-select-sm" style="width: 140px;">
						<option value="ALL">All Status</option>
						<option value="Active">Active</option>
						<option value="Inactive">Inactive</option>
					</select>

					<select id="sortFilter" class="form-select form-select-sm" style="width: 170px;">
						<option value="RECENT">Sort: Recently Added</option>
						<option value="ASC">Sort: Name (A - Z)</option>
						<option value="DESC">Sort: Name (Z - A)</option>
					</select>
				</div>
			</div>

			<div class="card-body p-0">
				<div class="table-responsive">
					<table class="table table-hover align-middle mb-0" id="vendorsTable">
						<thead class="thead-light">
							<tr>
								<th class="no-sort" style="width: 42px;">
									<div class="form-check form-check-md">
										<input class="form-check-input" type="checkbox" id="select-all">
									</div>
								</th>
								<th>Company Name</th>
								<th>Customer Name</th>
								<th>Contact No</th>
								<th>Email ID</th>
								<th>Photos</th>
								<th>Status</th>
								<th>Vendor Portal</th>
								<th class="no-sort text-end">Actions</th>
							</tr>
						</thead>
						<tbody id="vendorsTableBody"></tbody>
					</table>
				</div>
			</div>

			<!-- Pagination Footer (10 Records Per Page) -->
			<div class="card-footer bg-white border-top d-flex align-items-center justify-content-between flex-wrap gap-2 py-2 px-3" id="vendorPaginationBar">
				<div class="small text-muted" id="vendorPaginationInfo">Showing 0 entries</div>
				<nav aria-label="Vendor list pages">
					<ul class="pagination pagination-sm mb-0" id="vendorPaginationControls"></ul>
				</nav>
			</div>
		</div>
		<!-- /Vendor List Card -->

	</div>

	<!-- ==================== MODALS ==================== -->

	<!-- Add Company Modal (Compact One-Screen Split Layout) -->
	<div class="modal fade" id="add_vendor" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered vendor-modal-dialog">
			<div class="modal-content vendor-modal-content">
				<div class="modal-header vendor-modal-header">
					<div class="d-flex align-items-center gap-3">
						<span class="vendor-header-icon"><i class="ti ti-building-store"></i></span>
						<div>
							<h4 class="modal-title">Add Vendor Company</h4>
							<p class="modal-sub">Enter company details, GST info, logo, banner, and optional photos</p>
						</div>
					</div>
					<button type="button" class="vendor-close-btn" data-bs-dismiss="modal" aria-label="Close">
						<i class="ti ti-x"></i>
					</button>
				</div>
				<form id="addVendorForm" novalidate>
					<div class="modal-body vendor-modal-body">
						<div class="row g-3">
							<!-- Left Column: Company & GST Details -->
							<div class="col-lg-7">
								<div class="row g-2">
									<div class="col-md-6">
										<label class="form-label" for="addCompanyName">Company Name <span class="text-danger">*</span></label>
										<input type="text" id="addCompanyName" name="companyName" class="form-control" placeholder="e.g. Apex Supplies Pvt Ltd" required>
										<div class="invalid-feedback" id="addCompanyNameError">Company Name is required.</div>
									</div>

									<div class="col-md-6">
										<label class="form-label" for="addClientName">Customer Name <span class="text-danger">*</span></label>
										<input type="text" id="addClientName" name="clientName" class="form-control" placeholder="Vendor person name" required>
										<div class="invalid-feedback" id="addClientNameError">Customer Name is required.</div>
									</div>

									<div class="col-md-6">
										<label class="form-label" for="addContactNo">Contact No <span class="text-danger">*</span></label>
										<input type="tel" id="addContactNo" name="contactNo" class="form-control" placeholder="9876543210 or +91 9876543210" maxlength="15" required>
										<div class="invalid-feedback" id="addContactNoError">Enter a valid 10-digit mobile number.</div>
									</div>

									<div class="col-md-6">
										<label class="form-label" for="addEmailId">Email ID <span class="text-danger">*</span></label>
										<input type="email" id="addEmailId" name="emailId" class="form-control" placeholder="vendor@company.com" required>
										<div class="invalid-feedback" id="addEmailIdError">Enter a valid email address.</div>
									</div>

									<div class="col-md-6">
										<label class="form-label" for="addGstNo">GST No <span class="text-muted fw-normal">(Optional)</span></label>
										<input type="text" id="addGstNo" name="gstNo" class="form-control text-uppercase" placeholder="e.g. 27AABCU9603R1ZM" maxlength="15">
										<div class="invalid-feedback" id="addGstNoError">Enter a valid 15-character GST No (e.g. 27AABCU9603R1ZM).</div>
									</div>

									<div class="col-md-6">
										<label class="form-label" for="addVendorStatus">Status <span class="text-danger">*</span></label>
										<select id="addVendorStatus" name="status" class="form-select" required>
											<option value="Active" selected>Active</option>
											<option value="Inactive">Inactive</option>
										</select>
									</div>

									<div class="col-12">
										<label class="form-label" for="addWebsiteUrl">Website URL <span class="text-muted fw-normal">(Optional)</span></label>
										<input type="text" id="addWebsiteUrl" name="websiteUrl" class="form-control" placeholder="https://www.example.com">
									</div>

									<div class="col-12">
										<label class="form-label" for="addAddress">Address <span class="text-muted fw-normal">(Optional)</span></label>
										<textarea id="addAddress" name="address" class="form-control" rows="3" placeholder="Enter office or warehouse address"></textarea>
									</div>
								</div>
							</div>

							<!-- Right Column: Logo, Banner & Additional Photos -->
							<div class="col-lg-5">
								<div class="vendor-photo-panel gap-2">
									<div id="addPhotoWarning" class="alert alert-warning py-1 px-2 small d-none mb-0"></div>

									<!-- Box 1: Logo Image (Auto-adjusted to 300x300 standard size) -->
									<div class="media-upload-box">
										<div class="d-flex align-items-center justify-content-between mb-1">
											<span class="fw-bold small text-dark">Logo Image <span class="text-muted fw-normal">(Optional)</span></span>
											<div class="d-flex gap-1">
												<label class="btn btn-xs btn-primary py-1 px-2 mb-0" style="cursor: pointer; font-size: 11px;">
													<i class="ti ti-upload me-1"></i>Upload
													<input type="file" id="addLogoInput" name="logo" accept="image/*" class="d-none" onchange="handleSingleImage(this, 'add', 'logo')">
												</label>
												<button type="button" class="btn btn-xs btn-outline-danger py-1 px-2 d-none" id="addClearLogoBtn" style="font-size: 11px;" onclick="clearSingleImage('add', 'logo')">Remove</button>
											</div>
										</div>
										<div class="d-flex align-items-center gap-2">
											<div class="logo-preview-slot" id="addLogoPreviewBox"></div>
											<div class="small text-muted" style="font-size: 11px; line-height: 1.35;">
												Standard logo size (<strong>300&times;300 px</strong>). Oversized images auto-adjust proportionally.
											</div>
										</div>
									</div>

									<!-- Box 2: Banner Image (Optional) -->
									<div class="media-upload-box">
										<div class="d-flex align-items-center justify-content-between mb-1">
											<span class="fw-bold small text-dark">Banner Image <span class="text-muted fw-normal">(Optional)</span></span>
											<div class="d-flex gap-1">
												<label class="btn btn-xs btn-primary py-1 px-2 mb-0" style="cursor: pointer; font-size: 11px;">
													<i class="ti ti-upload me-1"></i>Upload
													<input type="file" id="addBannerInput" name="banner" accept="image/*" class="d-none" onchange="handleSingleImage(this, 'add', 'banner')">
												</label>
												<button type="button" class="btn btn-xs btn-outline-danger py-1 px-2 d-none" id="addClearBannerBtn" style="font-size: 11px;" onclick="clearSingleImage('add', 'banner')">Remove</button>
											</div>
										</div>
										<div class="banner-preview-slot" id="addBannerPreviewBox"></div>
									</div>

									<!-- Box 3: Additional Photos (Same Unlimited Multi-Photo Logic) -->
									<div class="media-upload-box flex-grow-1 d-flex flex-column">
										<div class="d-flex align-items-center justify-content-between mb-1">
											<span class="fw-bold small text-dark">
												More Photos <span class="badge bg-primary ms-1" id="addPhotoCount">0</span>
											</span>
											<div class="d-flex gap-1">
												<label class="btn btn-xs btn-primary py-1 px-2 mb-0" style="cursor: pointer; font-size: 11px;">
													<i class="ti ti-upload me-1"></i>Add
													<input type="file" id="addPhotosInput" name="photos" accept="image/*" multiple class="d-none" onchange="handleMultiPhotos(this, 'add')">
												</label>
												<button type="button" class="btn btn-xs btn-outline-danger py-1 px-2 d-none" id="addClearPhotosBtn" style="font-size: 11px;" onclick="clearAllPhotos('add')">Clear</button>
											</div>
										</div>
										<div id="addPhotoSlots" class="flex-grow-1 d-flex flex-column"></div>
									</div>
								</div>
							</div>
						</div>
					</div>
					<div class="modal-footer vendor-modal-footer">
						<button type="button" class="btn btn-light border px-3 me-2" data-bs-dismiss="modal">Cancel</button>
						<button type="submit" class="btn btn-primary px-4">
							<i class="ti ti-check me-1"></i>Save Company
						</button>
					</div>
				</form>
			</div>
		</div>
	</div>
	<!-- /Add Company Modal -->

	<!-- Edit Company Modal (Matching Compact One-Screen Split Layout) -->
	<div class="modal fade" id="edit_vendor" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered vendor-modal-dialog">
			<div class="modal-content vendor-modal-content">
				<div class="modal-header vendor-modal-header">
					<div class="d-flex align-items-center gap-3">
						<span class="vendor-header-icon"><i class="ti ti-edit"></i></span>
						<div>
							<h4 class="modal-title">Edit Vendor Company</h4>
							<p class="modal-sub" id="editModalSubtitle">Update company details, GST info, logo, banner, and photos</p>
						</div>
					</div>
					<button type="button" class="vendor-close-btn" data-bs-dismiss="modal" aria-label="Close">
						<i class="ti ti-x"></i>
					</button>
				</div>
				<form id="editVendorForm" novalidate>
					<input type="hidden" id="editVendorId">
					<div class="modal-body vendor-modal-body">
						<div class="row g-3">
							<!-- Left Column: Company & GST Details -->
							<div class="col-lg-7">
								<div class="row g-2">
									<div class="col-md-6">
										<label class="form-label" for="editCompanyName">Company Name <span class="text-danger">*</span></label>
										<input type="text" id="editCompanyName" class="form-control" required>
										<div class="invalid-feedback" id="editCompanyNameError">Company Name is required.</div>
									</div>

									<div class="col-md-6">
										<label class="form-label" for="editClientName">Customer Name <span class="text-danger">*</span></label>
										<input type="text" id="editClientName" class="form-control" required>
										<div class="invalid-feedback" id="editClientNameError">Customer Name is required.</div>
									</div>

									<div class="col-md-6">
										<label class="form-label" for="editContactNo">Contact No <span class="text-danger">*</span></label>
										<input type="tel" id="editContactNo" class="form-control" maxlength="15" required>
										<div class="invalid-feedback" id="editContactNoError">Enter a valid 10-digit mobile number.</div>
									</div>

									<div class="col-md-6">
										<label class="form-label" for="editEmailId">Email ID <span class="text-danger">*</span></label>
										<input type="email" id="editEmailId" class="form-control" required>
										<div class="invalid-feedback" id="editEmailIdError">Enter a valid email address.</div>
									</div>

									<div class="col-md-6">
										<label class="form-label" for="editGstNo">GST No <span class="text-muted fw-normal">(Optional)</span></label>
										<input type="text" id="editGstNo" class="form-control text-uppercase" placeholder="e.g. 27AABCU9603R1ZM" maxlength="15">
										<div class="invalid-feedback" id="editGstNoError">Enter a valid 15-character GST No (e.g. 27AABCU9603R1ZM).</div>
									</div>

									<div class="col-md-6">
										<label class="form-label" for="editVendorStatus">Status <span class="text-danger">*</span></label>
										<select id="editVendorStatus" class="form-select" required>
											<option value="Active">Active</option>
											<option value="Inactive">Inactive</option>
										</select>
									</div>

									<div class="col-12">
										<label class="form-label" for="editWebsiteUrl">Website URL <span class="text-muted fw-normal">(Optional)</span></label>
										<input type="text" id="editWebsiteUrl" class="form-control" placeholder="https://www.example.com">
									</div>

									<div class="col-12">
										<label class="form-label" for="editAddress">Address <span class="text-muted fw-normal">(Optional)</span></label>
										<textarea id="editAddress" class="form-control" rows="3"></textarea>
									</div>
								</div>
							</div>

							<!-- Right Column: Logo, Banner & Additional Photos -->
							<div class="col-lg-5">
								<div class="vendor-photo-panel gap-2">
									<div id="editPhotoWarning" class="alert alert-warning py-1 px-2 small d-none mb-0"></div>

									<!-- Box 1: Logo Image -->
									<div class="media-upload-box">
										<div class="d-flex align-items-center justify-content-between mb-1">
											<span class="fw-bold small text-dark">Logo Image <span class="text-muted fw-normal">(Optional)</span></span>
											<div class="d-flex gap-1">
												<label class="btn btn-xs btn-primary py-1 px-2 mb-0" style="cursor: pointer; font-size: 11px;">
													<i class="ti ti-upload me-1"></i>Upload
													<input type="file" id="editLogoInput" accept="image/*" class="d-none" onchange="handleSingleImage(this, 'edit', 'logo')">
												</label>
												<button type="button" class="btn btn-xs btn-outline-danger py-1 px-2 d-none" id="editClearLogoBtn" style="font-size: 11px;" onclick="clearSingleImage('edit', 'logo')">Remove</button>
											</div>
										</div>
										<div class="d-flex align-items-center gap-2">
											<div class="logo-preview-slot" id="editLogoPreviewBox"></div>
											<div class="small text-muted" style="font-size: 11px; line-height: 1.35;">
												Standard logo size (<strong>300&times;300 px</strong>). Oversized images auto-adjust proportionally.
											</div>
										</div>
									</div>

									<!-- Box 2: Banner Image -->
									<div class="media-upload-box">
										<div class="d-flex align-items-center justify-content-between mb-1">
											<span class="fw-bold small text-dark">Banner Image <span class="text-muted fw-normal">(Optional)</span></span>
											<div class="d-flex gap-1">
												<label class="btn btn-xs btn-primary py-1 px-2 mb-0" style="cursor: pointer; font-size: 11px;">
													<i class="ti ti-upload me-1"></i>Upload
													<input type="file" id="editBannerInput" accept="image/*" class="d-none" onchange="handleSingleImage(this, 'edit', 'banner')">
												</label>
												<button type="button" class="btn btn-xs btn-outline-danger py-1 px-2 d-none" id="editClearBannerBtn" style="font-size: 11px;" onclick="clearSingleImage('edit', 'banner')">Remove</button>
											</div>
										</div>
										<div class="banner-preview-slot" id="editBannerPreviewBox"></div>
									</div>

									<!-- Box 3: Additional Photos -->
									<div class="media-upload-box flex-grow-1 d-flex flex-column">
										<div class="d-flex align-items-center justify-content-between mb-1">
											<span class="fw-bold small text-dark">
												More Photos <span class="badge bg-primary ms-1" id="editPhotoCount">0</span>
											</span>
											<div class="d-flex gap-1">
												<label class="btn btn-xs btn-primary py-1 px-2 mb-0" style="cursor: pointer; font-size: 11px;">
													<i class="ti ti-upload me-1"></i>Add
													<input type="file" id="editPhotosInput" accept="image/*" multiple class="d-none" onchange="handleMultiPhotos(this, 'edit')">
												</label>
												<button type="button" class="btn btn-xs btn-outline-danger py-1 px-2 d-none" id="editClearPhotosBtn" style="font-size: 11px;" onclick="clearAllPhotos('edit')">Clear</button>
											</div>
										</div>
										<div id="editPhotoSlots" class="flex-grow-1 d-flex flex-column"></div>
									</div>
								</div>
							</div>
						</div>
					</div>
					<div class="modal-footer vendor-modal-footer">
						<button type="button" class="btn btn-light border px-3 me-2" data-bs-dismiss="modal">Cancel</button>
						<button type="submit" class="btn btn-primary px-4">
							<i class="ti ti-device-floppy me-1"></i>Update Company
						</button>
					</div>
				</form>
			</div>
		</div>
	</div>
	<!-- /Edit Company Modal -->

	<!-- Vendor Detail Modal (Executive Card Design) -->
	<div class="modal fade" id="vendor_detail" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-lg">
			<div class="modal-content vendor-modal-content">
				<div id="vendorDetailBody"></div>
				<div class="modal-footer vendor-modal-footer d-flex justify-content-between">
					<button type="button" class="btn btn-light border px-3" data-bs-dismiss="modal">Close</button>
					<button type="button" id="detailToEditBtn" class="btn btn-primary px-4">
						<i class="ti ti-edit me-1"></i>Edit Company
					</button>
				</div>
			</div>
		</div>
	</div>
	<!-- /Vendor Detail Modal -->

	<!-- Delete Vendor Modal -->
	<div class="modal fade" id="delete_modal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-sm">
			<div class="modal-content vendor-modal-content">
				<div class="modal-body text-center p-4">
					<span class="avatar avatar-xl bg-danger-transparent rounded-circle text-danger mb-3">
						<i class="ti ti-trash-x fs-36"></i>
					</span>
					<h4 class="mb-1 fw-bold">Confirm Delete</h4>
					<p class="mb-3 small text-muted">Are you sure you want to delete <strong id="deleteVendorName">this company</strong>?</p>
					<div class="d-flex justify-content-center gap-2">
						<button type="button" class="btn btn-light border" data-bs-dismiss="modal">Cancel</button>
						<button type="button" id="confirmDeleteVendorBtn" class="btn btn-danger">Yes, Delete</button>
					</div>
				</div>
			</div>
		</div>
	</div>
	<!-- /Delete Vendor Modal -->

	<!-- Page Script -->
	<script src="/js/superadmin/vendor-management.js" defer></script>

<%-- 4. Footer --%>
<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />