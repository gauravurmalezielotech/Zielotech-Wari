<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>

<%-- 1. Header --%>
<jsp:include page="/WEB-INF/views/fragments/header.jsp">
	<jsp:param name="pageTitle" value="Event Management" />
</jsp:include>

<%-- 2. Top Bar --%>
<jsp:include page="/WEB-INF/views/fragments/topbar.jsp" />

<%-- 3. Left Sidebar --%>
<jsp:include page="/WEB-INF/views/fragments/sidebar-superadmin.jsp">
	<jsp:param name="activeMenu" value="events" />
</jsp:include>

<style>
	/* Corporate One-Screen Modals (Matches Users, Vendors & ZP Theme) */
	.evt-modal-dialog {
		max-width: 720px;
	}
	.evt-modal-content {
		border: none;
		border-radius: 16px;
		overflow: hidden;
		box-shadow: 0 24px 50px rgba(15, 23, 42, 0.2);
	}
	.evt-modal-header {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4338ca 100%);
		color: #ffffff;
		padding: 14px 22px;
		border-bottom: none;
	}
	.evt-modal-header .modal-title {
		color: #ffffff;
		font-size: 1.05rem;
		font-weight: 700;
		margin: 0;
	}
	.evt-modal-header .modal-sub {
		font-size: 0.76rem;
		color: #cbd5e1;
		margin: 2px 0 0;
	}
	.evt-header-icon {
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
	.evt-close-btn {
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
	.evt-close-btn:hover {
		background: rgba(255, 255, 255, 0.25);
	}
	.evt-modal-body {
		padding: 18px 22px 14px;
		background: #ffffff;
	}
	.evt-modal-body .form-label {
		font-size: 0.78rem;
		font-weight: 600;
		color: #334155;
		margin-bottom: 4px;
	}
	.evt-modal-body .form-control,
	.evt-modal-body .form-select {
		font-size: 0.86rem;
		padding: 8px 11px;
		border-radius: 8px;
		border-color: #cbd5e1;
	}
	.evt-modal-body input[type="tel"] {
		padding-left: 11px !important;
	}
	.evt-modal-body .invalid-feedback {
		font-size: 0.72rem;
		margin-top: 2px;
	}
	.evt-modal-footer {
		background: #f8fafc;
		border-top: 1px solid #e2e8f0;
		padding: 12px 22px;
	}

	/* Table Icon Badge & Action Buttons */
	.evt-icon-badge {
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
	.evt-code-tag {
		font-size: 11px;
		font-weight: 600;
		color: #4338ca;
		background: #eef2ff;
		border: 1px solid #c7d2fe;
		border-radius: 5px;
		padding: 1px 6px;
		display: inline-block;
	}
	/*
	.category-pill {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		font-size: 11px;
		font-weight: 600;
		padding: 4px 10px;
		border-radius: 6px;
	}
	.cat-public {
		background: #eff6ff;
		color: #1d4ed8;
		border: 1px solid #bfdbfe;
	}
	.cat-govt {
		background: #f0fdfa;
		color: #0f766e;
		border: 1px solid #99f6e4;
	}
	.cat-csr {
		background: #eef2ff;
		color: #4338ca;
		border: 1px solid #c7d2fe;
	}
	.cat-drive {
		background: #fff7ed;
		color: #c2410c;
		border: 1px solid #fed7aa;
	}
	*/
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

	/* Executive Event Detail Modal */
	.evt-detail-hero {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4338ca 100%);
		color: #ffffff;
		padding: 18px 22px;
	}
	.evt-detail-avatar {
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
	.evt-desc-box {
		background: #f8fafc;
		border: 1px solid #e2e8f0;
		border-left: 3px solid #4338ca;
		border-radius: 10px;
		padding: 10px 14px;
	}
</style>

<!-- Page Wrapper (closed in footer.jsp) -->
<div class="page-wrapper">
	<div class="content">

		<!-- Page Header -->
		<div class="page-header">
			<div class="add-item d-flex">
				<div class="page-title">
					<h4 class="fw-bold">Event Management</h4>
					<h6>Create and manage master events linked to projects and cities</h6>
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
					<a href="javascript:void(0);" data-bs-toggle="tooltip" data-bs-placement="top" title="Refresh" onclick="resetEventFilters()">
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
				<a href="javascript:void(0);" class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#add-event">
					<i class="ti ti-circle-plus me-1"></i>Add Event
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
								<i class="ti ti-calendar-event fs-16"></i>
							</span>
							<div class="ms-2 overflow-hidden">
								<p class="fs-12 fw-medium mb-1 text-truncate">Total Events</p>
								<h4 id="statTotalEvents">0</h4>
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
								<p class="fs-12 fw-medium mb-1 text-truncate">Active / Ongoing</p>
								<h4 id="statActiveEvents">0</h4>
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
								<i class="ti ti-calendar-clock fs-16"></i>
							</span>
							<div class="ms-2 overflow-hidden">
								<p class="fs-12 fw-medium mb-1 text-truncate">Upcoming Events</p>
								<h4 id="statUpcomingEvents">0</h4>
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
								<h4 id="statCompletedEvents">0</h4>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
		<!-- /KPI Summary Row -->

		<!-- Events List Card -->
		<div class="card">
			<div class="card-header d-flex align-items-center justify-content-between flex-wrap row-gap-3">
				<div class="search-set">
					<div class="input-group">
						<span class="input-group-text bg-white border-end-0">
							<i class="ti ti-search fs-14 text-muted"></i>
						</span>
						<input type="text" id="eventSearchInput" class="form-control border-start-0" placeholder="Search event, code, region...">
					</div>
				</div>

				<div class="d-flex table-dropdown my-xl-auto right-content align-items-center flex-wrap gap-2">
					<%-- Category Filter (Commented)
					<select id="categoryFilter" class="form-select form-select-sm" style="width: 170px;">
						<option value="ALL">All Categories</option>
						<option value="Public / Yatra">Public / Yatra</option>
						<option value="Government / ZP">Government / ZP</option>
						<option value="Corporate / CSR">Corporate / CSR</option>
						<option value="Operations / Drive">Operations / Drive</option>
					</select>
					--%>

					<select id="statusFilter" class="form-select form-select-sm" style="width: 145px;">
						<option value="ALL">All Status</option>
						<option value="Active">Active</option>
						<option value="Upcoming">Upcoming</option>
						<option value="Completed">Completed</option>
						<option value="Cancelled">Cancelled</option>
					</select>

					<select id="sortFilter" class="form-select form-select-sm" style="width: 170px;">
						<option value="RECENT">Sort: Recently Added</option>
						<option value="START_ASC">Sort: Start Date</option>
						<option value="ASC">Sort: Name (A - Z)</option>
						<option value="DESC">Sort: Name (Z - A)</option>
					</select>
				</div>
			</div>

			<div class="card-body p-0">
				<div class="table-responsive">
					<table class="table table-hover align-middle mb-0" id="eventsTable">
						<thead class="thead-light">
							<tr>
								<th class="no-sort" style="width: 42px;">
									<div class="form-check form-check-md">
										<input class="form-check-input" type="checkbox" id="select-all">
									</div>
								</th>
								<th>Event Name &amp; Code</th>
								<%-- <th>Category</th> --%>
								<th>Schedule</th>
								<th>Region / District</th>
								<th>Coordinator</th>
								<th>Status</th>
								<th class="no-sort text-end">Actions</th>
							</tr>
						</thead>
						<tbody id="eventsTableBody"></tbody>
					</table>
				</div>
			</div>
		</div>
		<!-- /Events List Card -->

	</div>

	<!-- ==================== MODALS ==================== -->

	<!-- Add Event Modal -->
	<div class="modal fade" id="add-event" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered evt-modal-dialog">
			<div class="modal-content evt-modal-content">
				<div class="modal-header evt-modal-header">
					<div class="d-flex align-items-center gap-3">
						<span class="evt-header-icon"><i class="ti ti-calendar-plus"></i></span>
						<div>
							<h4 class="modal-title">Add New Event</h4>
							<p class="modal-sub">Register a master event to organize projects and cities</p>
						</div>
					</div>
					<button type="button" class="evt-close-btn" data-bs-dismiss="modal" aria-label="Close">
						<i class="ti ti-x"></i>
					</button>
				</div>
				<form id="addEventForm" novalidate>
					<div class="modal-body evt-modal-body">
						<div class="row g-3">
							<div class="col-md-8">
								<label class="form-label" for="addEventName">Event Name <span class="text-danger">*</span></label>
								<input type="text" id="addEventName" class="form-control" placeholder="e.g. Annual Sanitation Drive 2027" required>
								<div class="invalid-feedback" id="addEventNameError">Event Name is required.</div>
							</div>

							<div class="col-md-4">
								<label class="form-label" for="addEventCode">Event Code <span class="text-danger">*</span></label>
								<input type="text" id="addEventCode" class="form-control text-uppercase" placeholder="EVT-2027-001" required>
								<div class="invalid-feedback" id="addEventCodeError">Event Code is required.</div>
							</div>

							<%-- Category Field (Commented)
							<div class="col-md-6">
								<label class="form-label" for="addEventCategory">Category <span class="text-danger">*</span></label>
								<select id="addEventCategory" class="form-select" required>
									<option value="">Select Category</option>
									<option value="Public / Yatra">Public / Yatra</option>
									<option value="Government / ZP">Government / ZP</option>
									<option value="Corporate / CSR">Corporate / CSR</option>
									<option value="Operations / Drive">Operations / Drive</option>
								</select>
								<div class="invalid-feedback" id="addEventCategoryError">Please select a category.</div>
							</div>
							--%>

							<div class="col-12">
								<label class="form-label" for="addEventRegion">Region / District <span class="text-danger">*</span></label>
								<input type="text" id="addEventRegion" class="form-control" placeholder="e.g. Pune District, Maharashtra" required>
								<div class="invalid-feedback" id="addEventRegionError">Region / District is required.</div>
							</div>

							<!-- <div class="col-md-4">
								<label class="form-label" for="addStartDate">Start Date <span class="text-danger">*</span></label>
								<input type="date" id="addStartDate" class="form-control" required>
								<div class="invalid-feedback" id="addStartDateError">Start Date is required.</div>
							</div>

							<div class="col-md-4">
								<label class="form-label" for="addEndDate">End Date <span class="text-danger">*</span></label>
								<input type="date" id="addEndDate" class="form-control" required>
								<div class="invalid-feedback" id="addEndDateError">End Date must be on or after Start Date.</div>
							</div> -->

							<div class="col-md-4">
								<label class="form-label" for="addEventStatus">Status <span class="text-danger">*</span></label>
								<select id="addEventStatus" class="form-select" required>
									<option value="Upcoming" selected>Upcoming</option>
									<option value="Active">Active</option>
									<option value="Completed">Completed</option>
									<option value="Cancelled">Cancelled</option>
								</select>
							</div>

							<div class="col-md-6">
								<label class="form-label" for="addCoordinator">Event Coordinator <span class="text-muted fw-normal">(Optional)</span></label>
								<input type="text" id="addCoordinator" class="form-control" placeholder="e.g. Rajesh Kulkarni">
							</div>

							<div class="col-md-6">
								<label class="form-label" for="addContactNo">Coordinator Contact No <span class="text-muted fw-normal">(Optional)</span></label>
								<input type="tel" id="addContactNo" class="form-control" placeholder="9876543210 or +91 9876543210" maxlength="15">
								<div class="invalid-feedback" id="addContactNoError">Enter a valid 10-digit mobile number.</div>
							</div>

							<div class="col-12">
								<label class="form-label" for="addDescription">Description / Notes <span class="text-muted fw-normal">(Optional)</span></label>
								<textarea id="addDescription" class="form-control" rows="2" placeholder="Brief summary of event scope, expected coverage, or instructions..."></textarea>
							</div>
						</div>
					</div>
					<div class="modal-footer evt-modal-footer">
						<button type="button" class="btn btn-light border px-3 me-2" data-bs-dismiss="modal">Cancel</button>
						<button type="submit" class="btn btn-primary px-4">
							<i class="ti ti-check me-1"></i>Save Event
						</button>
					</div>
				</form>
			</div>
		</div>
	</div>
	<!-- /Add Event Modal -->

	<!-- Edit Event Modal -->
	<div class="modal fade" id="edit-event" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered evt-modal-dialog">
			<div class="modal-content evt-modal-content">
				<div class="modal-header evt-modal-header">
					<div class="d-flex align-items-center gap-3">
						<span class="evt-header-icon"><i class="ti ti-calendar-cog"></i></span>
						<div>
							<h4 class="modal-title">Edit Event</h4>
							<p class="modal-sub" id="editEventSubtitle">Update event details, schedule, and status</p>
						</div>
					</div>
					<button type="button" class="evt-close-btn" data-bs-dismiss="modal" aria-label="Close">
						<i class="ti ti-x"></i>
					</button>
				</div>
				<form id="editEventForm" novalidate>
					<input type="hidden" id="editEventId">
					<div class="modal-body evt-modal-body">
						<div class="row g-3">
							<div class="col-md-8">
								<label class="form-label" for="editEventName">Event Name <span class="text-danger">*</span></label>
								<input type="text" id="editEventName" class="form-control" required>
								<div class="invalid-feedback" id="editEventNameError">Event Name is required.</div>
							</div>

							<div class="col-md-4">
								<label class="form-label" for="editEventCode">Event Code <span class="text-danger">*</span></label>
								<input type="text" id="editEventCode" class="form-control text-uppercase" required>
								<div class="invalid-feedback" id="editEventCodeError">Event Code is required.</div>
							</div>

							<%-- Category Field (Commented)
							<div class="col-md-6">
								<label class="form-label" for="editEventCategory">Category <span class="text-danger">*</span></label>
								<select id="editEventCategory" class="form-select" required>
									<option value="">Select Category</option>
									<option value="Public / Yatra">Public / Yatra</option>
									<option value="Government / ZP">Government / ZP</option>
									<option value="Corporate / CSR">Corporate / CSR</option>
									<option value="Operations / Drive">Operations / Drive</option>
								</select>
								<div class="invalid-feedback" id="editEventCategoryError">Please select a category.</div>
							</div>
							--%>

							<div class="col-12">
								<label class="form-label" for="editEventRegion">Region / District <span class="text-danger">*</span></label>
								<input type="text" id="editEventRegion" class="form-control" required>
								<div class="invalid-feedback" id="editEventRegionError">Region / District is required.</div>
							</div>

							<!-- <div class="col-md-4">
								<label class="form-label" for="editStartDate">Start Date <span class="text-danger">*</span></label>
								<input type="date" id="editStartDate" class="form-control" required>
								<div class="invalid-feedback" id="editStartDateError">Start Date is required.</div>
							</div>

							<div class="col-md-4">
								<label class="form-label" for="editEndDate">End Date <span class="text-danger">*</span></label>
								<input type="date" id="editEndDate" class="form-control" required>
								<div class="invalid-feedback" id="editEndDateError">End Date must be on or after Start Date.</div>
							</div> -->

							<div class="col-md-4">
								<label class="form-label" for="editEventStatus">Status <span class="text-danger">*</span></label>
								<select id="editEventStatus" class="form-select" required>
									<option value="Upcoming">Upcoming</option>
									<option value="Active">Active</option>
									<option value="Completed">Completed</option>
									<option value="Cancelled">Cancelled</option>
								</select>
							</div>

							<div class="col-md-6">
								<label class="form-label" for="editCoordinator">Event Coordinator <span class="text-muted fw-normal">(Optional)</span></label>
								<input type="text" id="editCoordinator" class="form-control">
							</div>

							<div class="col-md-6">
								<label class="form-label" for="editContactNo">Coordinator Contact No <span class="text-muted fw-normal">(Optional)</span></label>
								<input type="tel" id="editContactNo" class="form-control" maxlength="15">
								<div class="invalid-feedback" id="editContactNoError">Enter a valid 10-digit mobile number.</div>
							</div>

							<div class="col-12">
								<label class="form-label" for="editDescription">Description / Notes <span class="text-muted fw-normal">(Optional)</span></label>
								<textarea id="editDescription" class="form-control" rows="2"></textarea>
							</div>
						</div>
					</div>
					<div class="modal-footer evt-modal-footer">
						<button type="button" class="btn btn-light border px-3 me-2" data-bs-dismiss="modal">Cancel</button>
						<button type="submit" class="btn btn-primary px-4">
							<i class="ti ti-device-floppy me-1"></i>Update Event
						</button>
					</div>
				</form>
			</div>
		</div>
	</div>
	<!-- /Edit Event Modal -->

	<!-- View Event Modal -->
	<div class="modal fade" id="view-event" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered evt-modal-dialog">
			<div class="modal-content evt-modal-content">
				<div id="viewEventBody"></div>
				<div class="modal-footer evt-modal-footer d-flex justify-content-between">
					<button type="button" class="btn btn-light border px-3" data-bs-dismiss="modal">Close</button>
					<button type="button" id="detailToEditEventBtn" class="btn btn-primary px-4">
						<i class="ti ti-edit me-1"></i>Edit Event
					</button>
				</div>
			</div>
		</div>
	</div>
	<!-- /View Event Modal -->

	<!-- Delete Event Modal -->
	<div class="modal fade" id="delete-modal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-sm">
			<div class="modal-content evt-modal-content">
				<div class="modal-body text-center p-4">
					<span class="avatar avatar-xl bg-danger-transparent rounded-circle text-danger mb-3">
						<i class="ti ti-trash-x fs-36"></i>
					</span>
					<h4 class="mb-1 fw-bold">Confirm Delete</h4>
					<p class="mb-3 small text-muted">Are you sure you want to delete <strong id="deleteEventName">this event</strong>?</p>
					<div class="d-flex justify-content-center gap-2">
						<button type="button" class="btn btn-light border" data-bs-dismiss="modal">Cancel</button>
						<button type="button" id="confirmDeleteEventBtn" class="btn btn-danger">Yes, Delete</button>
					</div>
				</div>
			</div>
		</div>
	</div>
	<!-- /Delete Event Modal -->

	<script src="/js/superadmin/event-management.js" defer></script>

<%-- 4. Footer --%>
<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />
