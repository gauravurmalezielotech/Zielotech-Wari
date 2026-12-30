<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>

<%-- 1. Header --%>
<jsp:include page="/WEB-INF/views/fragments/header.jsp">
	<jsp:param name="pageTitle" value="Project Management" />
</jsp:include>

<%-- 2. Top Bar --%>
<jsp:include page="/WEB-INF/views/fragments/topbar.jsp" />

<%-- 3. Left Sidebar --%>
<jsp:include page="/WEB-INF/views/fragments/sidebar-superadmin.jsp">
	<jsp:param name="activeMenu" value="projects" />
</jsp:include>

<style>
	/* Corporate One-Screen Modals (Matches Events, Users, Vendors & ZP Theme) */
	.prj-modal-dialog {
		max-width: 820px;
	}
	.prj-modal-content {
		border: none;
		border-radius: 16px;
		overflow: hidden;
		box-shadow: 0 24px 50px rgba(15, 23, 42, 0.2);
	}
	.prj-modal-header {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4338ca 100%);
		color: #ffffff;
		padding: 14px 22px;
		border-bottom: none;
	}
	.prj-modal-header .modal-title {
		color: #ffffff;
		font-size: 1.05rem;
		font-weight: 700;
		margin: 0;
	}
	.prj-modal-header .modal-sub {
		font-size: 0.76rem;
		color: #cbd5e1;
		margin: 2px 0 0;
	}
	.prj-header-icon {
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
	.prj-close-btn {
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
	.prj-close-btn:hover {
		background: rgba(255, 255, 255, 0.25);
	}
	.prj-modal-body {
		padding: 16px 22px 14px;
		background: #ffffff;
	}
	.prj-modal-body .form-label {
		font-size: 0.78rem;
		font-weight: 600;
		color: #334155;
		margin-bottom: 4px;
	}
	.prj-modal-body .form-control,
	.prj-modal-body .form-select {
		font-size: 0.85rem;
		padding: 7px 11px;
		border-radius: 8px;
		border-color: #cbd5e1;
	}
	.prj-modal-body .invalid-feedback {
		font-size: 0.72rem;
		margin-top: 2px;
	}
	.prj-modal-footer {
		background: #f8fafc;
		border-top: 1px solid #e2e8f0;
		padding: 12px 22px;
	}

	/* Payment Breakdown Panel */
	.payment-panel {
		background: #f8fafc;
		border: 1px solid #e2e8f0;
		border-radius: 10px;
		padding: 12px 14px;
	}
	.payment-sub-card {
		background: #ffffff;
		border: 1px solid #dbe2ea;
		border-radius: 9px;
		padding: 10px 12px;
		height: 100%;
	}
	.payment-sub-card.setup-card {
		border-left: 3px solid #4338ca;
	}
	.payment-sub-card.monthly-card {
		border-left: 3px solid #0d9488;
	}
	.due-balance-input {
		background-color: #fff7ed !important;
		border-color: #fdba74 !important;
		color: #c2410c !important;
		font-weight: 700;
	}
	.due-balance-input.settled {
		background-color: #f0fdf4 !important;
		border-color: #86efac !important;
		color: #15803d !important;
	}
	.vtype-pill {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		font-size: 10.5px;
		font-weight: 600;
		padding: 2px 7px;
		border-radius: 5px;
	}
	.vtype-event {
		background: #eef2ff;
		color: #4338ca;
		border: 1px solid #c7d2fe;
	}
	.vtype-recurring {
		background: #ecfeff;
		color: #0e7490;
		border: 1px solid #a5f3fc;
	}
	.pay-badge-onetime {
		background: #eff6ff;
		color: #1d4ed8;
		border: 1px solid #bfdbfe;
	}
	.pay-badge-monthly {
		background: #f0fdfa;
		color: #0f766e;
		border: 1px solid #99f6e4;
	}

	/* Wari Services Multi-Select Cards */
	.services-picker-box {
		background: #f8fafc;
		border: 1px solid #cbd5e1;
		border-radius: 10px;
		padding: 10px;
		transition: border-color 0.2s ease;
	}
	.services-picker-box.is-invalid {
		border-color: #dc3545;
		background: #fff5f5;
	}
	.services-picker-box.is-valid {
		border-color: #198754;
	}
	.services-grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 8px;
	}
	@media (max-width: 576px) {
		.services-grid {
			grid-template-columns: repeat(2, 1fr);
		}
	}
	.service-option {
		position: relative;
		margin: 0;
		cursor: pointer;
	}
	.service-option input[type="checkbox"] {
		position: absolute;
		opacity: 0;
		pointer-events: none;
	}
	.service-option-card {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 7px 10px;
		border-radius: 8px;
		border: 1px solid #dbe2ea;
		background: #ffffff;
		font-size: 0.77rem;
		font-weight: 600;
		color: #334155;
		transition: all 0.16s ease;
		user-select: none;
	}
	.service-option-card i.svc-icon {
		width: 24px;
		height: 24px;
		border-radius: 6px;
		background: #eef2ff;
		color: #4338ca;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 14px;
		flex-shrink: 0;
	}
	.service-option-card .svc-check {
		margin-left: auto;
		font-size: 14px;
		color: #cbd5e1;
	}
	.service-option input[type="checkbox"]:checked + .service-option-card {
		border-color: #4338ca;
		background: #eef2ff;
		color: #1e3a8a;
		box-shadow: 0 2px 6px rgba(67, 56, 202, 0.12);
	}
	.service-option input[type="checkbox"]:checked + .service-option-card i.svc-icon {
		background: #4338ca;
		color: #ffffff;
	}
	.service-option input[type="checkbox"]:checked + .service-option-card .svc-check {
		color: #4338ca;
	}

	/* Service Pills in Table & View Modal */
	.service-pill {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		font-size: 11px;
		font-weight: 600;
		padding: 3px 8px;
		border-radius: 6px;
		background: #f0fdfa;
		color: #0f766e;
		border: 1px solid #99f6e4;
		white-space: nowrap;
	}
	.service-pill-more {
		background: #f1f5f9;
		color: #475569;
		border: 1px solid #cbd5e1;
	}

	/* Table Icon Badge, Event Tag & Action Buttons */
	.prj-icon-badge {
		width: 38px;
		height: 38px;
		border-radius: 10px;
		background: linear-gradient(135deg, #1e3a8a, #4338ca);
		color: #ffffff;
		font-size: 18px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}
	.prj-code-tag {
		font-size: 11px;
		font-weight: 600;
		color: #4338ca;
		background: #eef2ff;
		border: 1px solid #c7d2fe;
		border-radius: 5px;
		padding: 1px 6px;
		display: inline-block;
	}
	.event-link-pill {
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

	/* Executive Project Detail Modal */
	.prj-detail-hero {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4338ca 100%);
		color: #ffffff;
		padding: 18px 22px;
	}
	.prj-detail-avatar {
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
</style>

<!-- Page Wrapper (closed in footer.jsp) -->
<div class="page-wrapper">
	<div class="content">

		<!-- Page Header -->
		<div class="page-header">
			<div class="add-item d-flex">
				<div class="page-title">
					<h4 class="fw-bold">Project Management</h4>
					<h6>Create and manage event-linked projects with vendor type, schedule, payment terms, and Wari services</h6>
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
					<a href="javascript:void(0);" data-bs-toggle="tooltip" data-bs-placement="top" title="Refresh" onclick="resetProjectFilters()">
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
				<a href="javascript:void(0);" class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#add-project">
					<i class="ti ti-circle-plus me-1"></i>Add Project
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
								<i class="ti ti-briefcase fs-16"></i>
							</span>
							<div class="ms-2 overflow-hidden">
								<p class="fs-12 fw-medium mb-1 text-truncate">Total Projects</p>
								<h4 id="statTotalProjects">0</h4>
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
								<i class="ti ti-player-play fs-16"></i>
							</span>
							<div class="ms-2 overflow-hidden">
								<p class="fs-12 fw-medium mb-1 text-truncate">Active Projects</p>
								<h4 id="statActiveProjects">0</h4>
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
								<i class="ti ti-clock-hour-4 fs-16"></i>
							</span>
							<div class="ms-2 overflow-hidden">
								<p class="fs-12 fw-medium mb-1 text-truncate">Planned / On Hold</p>
								<h4 id="statPlannedProjects">0</h4>
							</div>
						</div>
					</div>
				</div>
			</div>

			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="card flex-fill">
					<div class="card-body d-flex align-items-center justify-content-between">
						<div class="d-flex align-items-center overflow-hidden">
							<span class="avatar avatar-lg bg-secondary flex-shrink-0">
								<i class="ti ti-circle-check fs-16"></i>
							</span>
							<div class="ms-2 overflow-hidden">
								<p class="fs-12 fw-medium mb-1 text-truncate">Completed</p>
								<h4 id="statCompletedProjects">0</h4>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
		<!-- /KPI Summary Row -->

		<!-- Projects List Card -->
		<div class="card">
			<div class="card-header d-flex align-items-center justify-content-between flex-wrap row-gap-3">
				<div class="search-set">
					<div class="input-group">
						<span class="input-group-text bg-white border-end-0">
							<i class="ti ti-search fs-14 text-muted"></i>
						</span>
						<input type="text" id="projectSearchInput" class="form-control border-start-0" placeholder="Search project, event, vendor, service...">
					</div>
				</div>

				<div class="d-flex table-dropdown my-xl-auto right-content align-items-center flex-wrap gap-2">
					<select id="eventFilter" class="form-select form-select-sm" style="width: 165px;">
						<option value="ALL">All Events</option>
					</select>

					<select id="vendorTypeFilter" class="form-select form-select-sm" style="width: 145px;">
						<option value="ALL">All Vendor Types</option>
						<option value="Event">Event</option>
						<option value="Recurring">Recurring</option>
					</select>

					<select id="paymentTypeFilter" class="form-select form-select-sm" style="width: 145px;">
						<option value="ALL">All Payments</option>
						<option value="One Time">One Time</option>
						<option value="Monthly">Monthly</option>
					</select>

					<select id="serviceFilter" class="form-select form-select-sm" style="width: 165px;">
						<option value="ALL">All Services</option>
						<option value="Foot Care Services">Foot Care Services</option>
						<option value="Toilets Services">Toilets Services</option>
						<option value="German Hanger Services">German Hanger Services</option>
						<option value="Hospitality Services">Hospitality Services</option>
						<option value="Medical Services">Medical Services</option>
						<option value="Security Services">Security Services</option>
					</select>

					<select id="stateFilter" class="form-select form-select-sm" style="width: 135px;">
						<option value="ALL">All States</option>
					</select>

					<select id="statusFilter" class="form-select form-select-sm" style="width: 125px;">
						<option value="ALL">All Status</option>
						<option value="Active">Active</option>
						<option value="Planned">Planned</option>
						<option value="On Hold">On Hold</option>
						<option value="Completed">Completed</option>
						<option value="Cancelled">Cancelled</option>
					</select>

					<select id="sortFilter" class="form-select form-select-sm" style="width: 155px;">
						<option value="RECENT">Sort: Recently Added</option>
						<option value="START_ASC">Sort: Start Date</option>
						<option value="ASC">Sort: Name (A - Z)</option>
						<option value="DESC">Sort: Name (Z - A)</option>
					</select>
				</div>
			</div>

			<div class="card-body p-0">
				<div class="table-responsive">
					<table class="table table-hover align-middle mb-0" id="projectsTable">
						<thead class="thead-light">
							<tr>
								<th class="no-sort" style="width: 42px;">
									<div class="form-check form-check-md">
										<input class="form-check-input" type="checkbox" id="select-all">
									</div>
								</th>
								<th>Project Name &amp; Code</th>
								<th>Linked Event</th>
								<th>Vendor &amp; Type</th>
								<th>Location</th>
								<th>Schedule</th>
								<th>Payment Details</th>
								<th>Services Provided</th>
								<th>Status</th>
								<th class="no-sort text-end">Actions</th>
							</tr>
						</thead>
						<tbody id="projectsTableBody"></tbody>
					</table>
				</div>
			</div>
		</div>
		<!-- /Projects List Card -->

	</div>

	<!-- ==================== MODALS ==================== -->

	<!-- Add Project Modal -->
	<div class="modal fade" id="add-project" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered prj-modal-dialog">
			<div class="modal-content prj-modal-content">
				<div class="modal-header prj-modal-header">
					<div class="d-flex align-items-center gap-3">
						<span class="prj-header-icon"><i class="ti ti-briefcase-2"></i></span>
						<div>
							<h4 class="modal-title">Add New Project</h4>
							<p class="modal-sub">Configure event linkage, vendor type, schedule, payment terms, and Wari services</p>
						</div>
					</div>
					<button type="button" class="prj-close-btn" data-bs-dismiss="modal" aria-label="Close">
						<i class="ti ti-x"></i>
					</button>
				</div>
				<form id="addProjectForm" novalidate>
					<div class="modal-body prj-modal-body">
						<div class="row g-2">
							<!-- Project Name & Code -->
							<div class="col-md-8">
								<label class="form-label" for="addProjectName">Project Name <span class="text-danger">*</span></label>
								<input type="text" id="addProjectName" class="form-control" placeholder="e.g. Bhima Koregaon Sanitation Zone A" required>
								<div class="invalid-feedback" id="addProjectNameError">Project Name is required.</div>
							</div>

							<div class="col-md-4">
								<label class="form-label" for="addProjectCode">Project Code <span class="text-danger">*</span></label>
								<input type="text" id="addProjectCode" class="form-control text-uppercase" placeholder="PRJ-2027-001" required>
								<div class="invalid-feedback" id="addProjectCodeError">Project Code is required.</div>
							</div>

							<!-- Linked Event, Vendor Company & Vendor Type -->
							<div class="col-md-4">
								<label class="form-label" for="addLinkedEvent">Linked Event <span class="text-danger">*</span></label>
								<select id="addLinkedEvent" class="form-select" required>
									<option value="">Select Event</option>
								</select>
								<div class="invalid-feedback" id="addLinkedEventError">Please select an event.</div>
							</div>

							<div class="col-md-5">
								<label class="form-label" for="addClientOrg">Vendor Organization Name <span class="text-danger">*</span></label>
								<select id="addClientOrg" class="form-select" required>
									<option value="">Select Company</option>
								</select>
								<div class="invalid-feedback" id="addClientOrgError">Please select a company.</div>
							</div>

							<div class="col-md-3">
								<label class="form-label" for="addVendorType">Vendor Type <span class="text-danger">*</span></label>
								<select id="addVendorType" class="form-select" required>
									<option value="">Select Type</option>
									<option value="Event">Event</option>
									<option value="Recurring">Recurring</option>
								</select>
								<div class="invalid-feedback" id="addVendorTypeError">Select vendor type.</div>
							</div>

							<!-- Location Hierarchy -->
							<div class="col-md-4">
								<label class="form-label" for="addProjectState">State <span class="text-danger">*</span></label>
								<select id="addProjectState" class="form-select" required>
									<option value="">Select State</option>
								</select>
								<div class="invalid-feedback" id="addProjectStateError">Please select a state.</div>
							</div>

							<div class="col-md-4">
								<label class="form-label" for="addProjectDistrict">District <span class="text-danger">*</span></label>
								<select id="addProjectDistrict" class="form-select" disabled required>
									<option value="">Select State first</option>
								</select>
								<div class="invalid-feedback" id="addProjectDistrictError">Please select a district.</div>
							</div>

							<div class="col-md-4">
								<label class="form-label" for="addProjectTaluka">Taluka <span class="text-danger">*</span></label>
								<select id="addProjectTaluka" class="form-select" disabled required>
									<option value="">Select District first</option>
								</select>
								<div class="invalid-feedback" id="addProjectTalukaError">Please select a taluka.</div>
							</div>

							<!-- Schedule & Status -->
							<div class="col-md-4">
								<label class="form-label" for="addStartDate">Start Date <span class="text-danger">*</span></label>
								<input type="date" id="addStartDate" class="form-control" required>
								<div class="invalid-feedback" id="addStartDateError">Start Date is required.</div>
							</div>

							<div class="col-md-4">
								<label class="form-label" for="addEndDate">End Date <span class="text-danger">*</span></label>
								<input type="date" id="addEndDate" class="form-control" required>
								<div class="invalid-feedback" id="addEndDateError">End Date cannot be before Start Date.</div>
							</div>

							<div class="col-md-4">
								<label class="form-label" for="addProjectStatus">Status <span class="text-danger">*</span></label>
								<select id="addProjectStatus" class="form-select" required>
									<option value="Planned" selected>Planned</option>
									<option value="Active">Active</option>
									<option value="On Hold">On Hold</option>
									<option value="Completed">Completed</option>
									<option value="Cancelled">Cancelled</option>
								</select>
							</div>

							<!-- Payment Configuration -->
							<div class="col-12">
								<div class="payment-panel">
									<div class="row g-2 align-items-start">
										<div class="col-md-4">
											<label class="form-label" for="addPaymentType">Payment Type <span class="text-danger">*</span></label>
											<select id="addPaymentType" class="form-select" required>
												<option value="">Select Payment Type</option>
												<option value="One Time">One Time</option>
												<option value="Monthly">Monthly</option>
											</select>
											<div class="invalid-feedback" id="addPaymentTypeError">Please select a payment type.</div>
										</div>

										<!-- One Time Fields: Total Amount, Paid Amount, Due Balance -->
										<div class="col-md-8 d-none" id="addOneTimeFields">
											<div class="row g-2">
												<div class="col-md-4">
													<label class="form-label" for="addTotalAmount">Total Amount (&#8377;) <span class="text-danger">*</span></label>
													<input type="number" id="addTotalAmount" class="form-control" min="0" step="0.01" placeholder="e.g. 150000">
													<div class="invalid-feedback" id="addTotalAmountError">Enter a valid total amount.</div>
												</div>
												<div class="col-md-4">
													<label class="form-label" for="addPaidAmount">Paid Amount (&#8377;) <span class="text-muted fw-normal">(Opt)</span></label>
													<input type="number" id="addPaidAmount" class="form-control" min="0" step="0.01" placeholder="0">
													<div class="invalid-feedback" id="addPaidAmountError">Cannot exceed Total Amount.</div>
												</div>
												<div class="col-md-4">
													<label class="form-label" for="addDueBalance">Due Balance (&#8377;)</label>
													<input type="text" id="addDueBalance" class="form-control due-balance-input" value="&#8377;0" readonly>
												</div>
											</div>
										</div>

										<!-- Monthly Fields: Setup Cost Amount & Monthly Amount -->
										<div class="col-md-8 d-none" id="addMonthlyFields">
											<div class="row g-2">
												<div class="col-md-6">
													<div class="payment-sub-card setup-card">
														<div class="d-flex align-items-center justify-content-between mb-1">
															<label class="form-label mb-0" for="addSetupCost">Setup Cost Amount (&#8377;) <span class="text-danger">*</span></label>
															<span class="badge bg-primary-transparent text-primary" style="font-size: 10px;">One-Time</span>
														</div>
														<input type="number" id="addSetupCost" class="form-control" min="0" step="0.01" placeholder="e.g. 25000">
														<div class="invalid-feedback" id="addSetupCostError">Enter a valid setup cost (0 or more).</div>
													</div>
												</div>
												<div class="col-md-6">
													<div class="payment-sub-card monthly-card">
														<div class="d-flex align-items-center justify-content-between mb-1">
															<label class="form-label mb-0" for="addMonthlyAmount">Monthly Amount (&#8377;) <span class="text-danger">*</span></label>
															<span class="badge bg-success-transparent text-success" style="font-size: 10px;">Per Month</span>
														</div>
														<input type="number" id="addMonthlyAmount" class="form-control" min="0" step="0.01" placeholder="e.g. 40000">
														<div class="invalid-feedback" id="addMonthlyAmountError">Enter a valid monthly amount.</div>
													</div>
												</div>
											</div>
										</div>
									</div>
								</div>
							</div>

							<!-- Wari Services Provided -->
							<div class="col-12">
								<div class="d-flex align-items-center justify-content-between mb-1">
									<label class="form-label mb-0">Services Provided <span class="text-danger">*</span></label>
									<button type="button" class="btn btn-link btn-sm p-0 text-decoration-none" style="font-size: 0.74rem;" onclick="toggleAllServices('add')">Select / Clear All</button>
								</div>
								<div class="services-picker-box" id="addServicesBox">
									<div class="services-grid">
										<label class="service-option">
											<input type="checkbox" name="addServices" value="Foot Care Services">
											<span class="service-option-card">
												<i class="ti ti-walk svc-icon"></i>
												<span>Foot Care Services</span>
												<i class="ti ti-circle-check svc-check"></i>
											</span>
										</label>
										<label class="service-option">
											<input type="checkbox" name="addServices" value="Toilets Services">
											<span class="service-option-card">
												<i class="ti ti-droplet svc-icon"></i>
												<span>Toilets Services</span>
												<i class="ti ti-circle-check svc-check"></i>
											</span>
										</label>
										<label class="service-option">
											<input type="checkbox" name="addServices" value="German Hanger Services">
											<span class="service-option-card">
												<i class="ti ti-tent svc-icon"></i>
												<span>German Hanger Services</span>
												<i class="ti ti-circle-check svc-check"></i>
											</span>
										</label>
										<label class="service-option">
											<input type="checkbox" name="addServices" value="Hospitality Services">
											<span class="service-option-card">
												<i class="ti ti-coffee svc-icon"></i>
												<span>Hospitality Services</span>
												<i class="ti ti-circle-check svc-check"></i>
											</span>
										</label>
										<label class="service-option">
											<input type="checkbox" name="addServices" value="Medical Services">
											<span class="service-option-card">
												<i class="ti ti-first-aid-kit svc-icon"></i>
												<span>Medical Services</span>
												<i class="ti ti-circle-check svc-check"></i>
											</span>
										</label>
										<label class="service-option">
											<input type="checkbox" name="addServices" value="Security Services">
											<span class="service-option-card">
												<i class="ti ti-shield-check svc-icon"></i>
												<span>Security Services</span>
												<i class="ti ti-circle-check svc-check"></i>
											</span>
										</label>
									</div>
								</div>
								<div class="invalid-feedback d-block d-none" id="addServicesError">Please select at least one service.</div>
							</div>
						</div>
					</div>
					<div class="modal-footer prj-modal-footer">
						<button type="button" class="btn btn-light border px-3 me-2" data-bs-dismiss="modal">Cancel</button>
						<button type="submit" class="btn btn-primary px-4">
							<i class="ti ti-check me-1"></i>Save Project
						</button>
					</div>
				</form>
			</div>
		</div>
	</div>
	<!-- /Add Project Modal -->

	<!-- Edit Project Modal -->
	<div class="modal fade" id="edit-project" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered prj-modal-dialog">
			<div class="modal-content prj-modal-content">
				<div class="modal-header prj-modal-header">
					<div class="d-flex align-items-center gap-3">
						<span class="prj-header-icon"><i class="ti ti-edit"></i></span>
						<div>
							<h4 class="modal-title">Edit Project</h4>
							<p class="modal-sub" id="editProjectSubtitle">Update project details, schedule, payment terms, and services</p>
						</div>
					</div>
					<button type="button" class="prj-close-btn" data-bs-dismiss="modal" aria-label="Close">
						<i class="ti ti-x"></i>
					</button>
				</div>
				<form id="editProjectForm" novalidate>
					<input type="hidden" id="editProjectId">
					<div class="modal-body prj-modal-body">
						<div class="row g-2">
							<!-- Project Name & Code -->
							<div class="col-md-8">
								<label class="form-label" for="editProjectName">Project Name <span class="text-danger">*</span></label>
								<input type="text" id="editProjectName" class="form-control" required>
								<div class="invalid-feedback" id="editProjectNameError">Project Name is required.</div>
							</div>

							<div class="col-md-4">
								<label class="form-label" for="editProjectCode">Project Code <span class="text-danger">*</span></label>
								<input type="text" id="editProjectCode" class="form-control text-uppercase" required>
								<div class="invalid-feedback" id="editProjectCodeError">Project Code is required.</div>
							</div>

							<!-- Linked Event, Vendor Company & Vendor Type -->
							<div class="col-md-4">
								<label class="form-label" for="editLinkedEvent">Linked Event <span class="text-danger">*</span></label>
								<select id="editLinkedEvent" class="form-select" required>
									<option value="">Select Event</option>
								</select>
								<div class="invalid-feedback" id="editLinkedEventError">Please select an event.</div>
							</div>

							<div class="col-md-5">
								<label class="form-label" for="editClientOrg">Vendor Organization Name <span class="text-danger">*</span></label>
								<select id="editClientOrg" class="form-select" required>
									<option value="">Select Company</option>
								</select>
								<div class="invalid-feedback" id="editClientOrgError">Please select a company.</div>
							</div>

							<div class="col-md-3">
								<label class="form-label" for="editVendorType">Vendor Type <span class="text-danger">*</span></label>
								<select id="editVendorType" class="form-select" required>
									<option value="">Select Type</option>
									<option value="Event">Event</option>
									<option value="Recurring">Recurring</option>
								</select>
								<div class="invalid-feedback" id="editVendorTypeError">Select vendor type.</div>
							</div>

							<!-- Location Hierarchy -->
							<div class="col-md-4">
								<label class="form-label" for="editProjectState">State <span class="text-danger">*</span></label>
								<select id="editProjectState" class="form-select" required>
									<option value="">Select State</option>
								</select>
								<div class="invalid-feedback" id="editProjectStateError">Please select a state.</div>
							</div>

							<div class="col-md-4">
								<label class="form-label" for="editProjectDistrict">District <span class="text-danger">*</span></label>
								<select id="editProjectDistrict" class="form-select" disabled required>
									<option value="">Select State first</option>
								</select>
								<div class="invalid-feedback" id="editProjectDistrictError">Please select a district.</div>
							</div>

							<div class="col-md-4">
								<label class="form-label" for="editProjectTaluka">Taluka <span class="text-danger">*</span></label>
								<select id="editProjectTaluka" class="form-select" disabled required>
									<option value="">Select District first</option>
								</select>
								<div class="invalid-feedback" id="editProjectTalukaError">Please select a taluka.</div>
							</div>

							<!-- Schedule & Status -->
							<div class="col-md-4">
								<label class="form-label" for="editStartDate">Start Date <span class="text-danger">*</span></label>
								<input type="date" id="editStartDate" class="form-control" required>
								<div class="invalid-feedback" id="editStartDateError">Start Date is required.</div>
							</div>

							<div class="col-md-4">
								<label class="form-label" for="editEndDate">End Date <span class="text-danger">*</span></label>
								<input type="date" id="editEndDate" class="form-control" required>
								<div class="invalid-feedback" id="editEndDateError">End Date cannot be before Start Date.</div>
							</div>

							<div class="col-md-4">
								<label class="form-label" for="editProjectStatus">Status <span class="text-danger">*</span></label>
								<select id="editProjectStatus" class="form-select" required>
									<option value="Planned">Planned</option>
									<option value="Active">Active</option>
									<option value="On Hold">On Hold</option>
									<option value="Completed">Completed</option>
									<option value="Cancelled">Cancelled</option>
								</select>
							</div>

							<!-- Payment Configuration -->
							<div class="col-12">
								<div class="payment-panel">
									<div class="row g-2 align-items-start">
										<div class="col-md-4">
											<label class="form-label" for="editPaymentType">Payment Type <span class="text-danger">*</span></label>
											<select id="editPaymentType" class="form-select" required>
												<option value="">Select Payment Type</option>
												<option value="One Time">One Time</option>
												<option value="Monthly">Monthly</option>
											</select>
											<div class="invalid-feedback" id="editPaymentTypeError">Please select a payment type.</div>
										</div>

										<!-- One Time Fields -->
										<div class="col-md-8 d-none" id="editOneTimeFields">
											<div class="row g-2">
												<div class="col-md-4">
													<label class="form-label" for="editTotalAmount">Total Amount (&#8377;) <span class="text-danger">*</span></label>
													<input type="number" id="editTotalAmount" class="form-control" min="0" step="0.01" placeholder="e.g. 150000">
													<div class="invalid-feedback" id="editTotalAmountError">Enter a valid total amount.</div>
												</div>
												<div class="col-md-4">
													<label class="form-label" for="editPaidAmount">Paid Amount (&#8377;) <span class="text-muted fw-normal">(Opt)</span></label>
													<input type="number" id="editPaidAmount" class="form-control" min="0" step="0.01" placeholder="0">
													<div class="invalid-feedback" id="editPaidAmountError">Cannot exceed Total Amount.</div>
												</div>
												<div class="col-md-4">
													<label class="form-label" for="editDueBalance">Due Balance (&#8377;)</label>
													<input type="text" id="editDueBalance" class="form-control due-balance-input" value="&#8377;0" readonly>
												</div>
											</div>
										</div>

										<!-- Monthly Fields -->
										<div class="col-md-8 d-none" id="editMonthlyFields">
											<div class="row g-2">
												<div class="col-md-6">
													<div class="payment-sub-card setup-card">
														<div class="d-flex align-items-center justify-content-between mb-1">
															<label class="form-label mb-0" for="editSetupCost">Setup Cost Amount (&#8377;) <span class="text-danger">*</span></label>
															<span class="badge bg-primary-transparent text-primary" style="font-size: 10px;">One-Time</span>
														</div>
														<input type="number" id="editSetupCost" class="form-control" min="0" step="0.01" placeholder="e.g. 25000">
														<div class="invalid-feedback" id="editSetupCostError">Enter a valid setup cost (0 or more).</div>
													</div>
												</div>
												<div class="col-md-6">
													<div class="payment-sub-card monthly-card">
														<div class="d-flex align-items-center justify-content-between mb-1">
															<label class="form-label mb-0" for="editMonthlyAmount">Monthly Amount (&#8377;) <span class="text-danger">*</span></label>
															<span class="badge bg-success-transparent text-success" style="font-size: 10px;">Per Month</span>
														</div>
														<input type="number" id="editMonthlyAmount" class="form-control" min="0" step="0.01" placeholder="e.g. 40000">
														<div class="invalid-feedback" id="editMonthlyAmountError">Enter a valid monthly amount.</div>
													</div>
												</div>
											</div>
										</div>
									</div>
								</div>
							</div>

							<!-- Wari Services Provided -->
							<div class="col-12">
								<div class="d-flex align-items-center justify-content-between mb-1">
									<label class="form-label mb-0">Services Provided <span class="text-danger">*</span></label>
									<button type="button" class="btn btn-link btn-sm p-0 text-decoration-none" style="font-size: 0.74rem;" onclick="toggleAllServices('edit')">Select / Clear All</button>
								</div>
								<div class="services-picker-box" id="editServicesBox">
									<div class="services-grid">
										<label class="service-option">
											<input type="checkbox" name="editServices" value="Foot Care Services">
											<span class="service-option-card">
												<i class="ti ti-walk svc-icon"></i>
												<span>Foot Care Services</span>
												<i class="ti ti-circle-check svc-check"></i>
											</span>
										</label>
										<label class="service-option">
											<input type="checkbox" name="editServices" value="Toilets Services">
											<span class="service-option-card">
												<i class="ti ti-droplet svc-icon"></i>
												<span>Toilets Services</span>
												<i class="ti ti-circle-check svc-check"></i>
											</span>
										</label>
										<label class="service-option">
											<input type="checkbox" name="editServices" value="German Hanger Services">
											<span class="service-option-card">
												<i class="ti ti-tent svc-icon"></i>
												<span>German Hanger Services</span>
												<i class="ti ti-circle-check svc-check"></i>
											</span>
										</label>
										<label class="service-option">
											<input type="checkbox" name="editServices" value="Hospitality Services">
											<span class="service-option-card">
												<i class="ti ti-coffee svc-icon"></i>
												<span>Hospitality Services</span>
												<i class="ti ti-circle-check svc-check"></i>
											</span>
										</label>
										<label class="service-option">
											<input type="checkbox" name="editServices" value="Medical Services">
											<span class="service-option-card">
												<i class="ti ti-first-aid-kit svc-icon"></i>
												<span>Medical Services</span>
												<i class="ti ti-circle-check svc-check"></i>
											</span>
										</label>
										<label class="service-option">
											<input type="checkbox" name="editServices" value="Security Services">
											<span class="service-option-card">
												<i class="ti ti-shield-check svc-icon"></i>
												<span>Security Services</span>
												<i class="ti ti-circle-check svc-check"></i>
											</span>
										</label>
									</div>
								</div>
								<div class="invalid-feedback d-block d-none" id="editServicesError">Please select at least one service.</div>
							</div>
						</div>
					</div>
					<div class="modal-footer prj-modal-footer">
						<button type="button" class="btn btn-light border px-3 me-2" data-bs-dismiss="modal">Cancel</button>
						<button type="submit" class="btn btn-primary px-4">
							<i class="ti ti-device-floppy me-1"></i>Update Project
						</button>
					</div>
				</form>
			</div>
		</div>
	</div>
	<!-- /Edit Project Modal -->

	<!-- View Project Modal -->
	<div class="modal fade" id="view-project" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered prj-modal-dialog">
			<div class="modal-content prj-modal-content">
				<div id="viewProjectBody"></div>
				<div class="modal-footer prj-modal-footer d-flex justify-content-between">
					<button type="button" class="btn btn-light border px-3" data-bs-dismiss="modal">Close</button>
					<button type="button" id="detailToEditProjectBtn" class="btn btn-primary px-4">
						<i class="ti ti-edit me-1"></i>Edit Project
					</button>
				</div>
			</div>
		</div>
	</div>
	<!-- /View Project Modal -->

	<!-- Delete Project Modal -->
	<div class="modal fade" id="delete-modal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-sm">
			<div class="modal-content prj-modal-content">
				<div class="modal-body text-center p-4">
					<span class="avatar avatar-xl bg-danger-transparent rounded-circle text-danger mb-3">
						<i class="ti ti-trash-x fs-36"></i>
					</span>
					<h4 class="mb-1 fw-bold">Confirm Delete</h4>
					<p class="mb-3 small text-muted">Are you sure you want to delete <strong id="deleteProjectName">this project</strong>?</p>
					<div class="d-flex justify-content-center gap-2">
						<button type="button" class="btn btn-light border" data-bs-dismiss="modal">Cancel</button>
						<button type="button" id="confirmDeleteProjectBtn" class="btn btn-danger">Yes, Delete</button>
					</div>
				</div>
			</div>
		</div>
	</div>
	<!-- /Delete Project Modal -->

	<script src="/js/superadmin/project-management.js" defer></script>

<%-- 4. Footer --%>
<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />
