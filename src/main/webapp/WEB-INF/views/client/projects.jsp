<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<jsp:include page="/WEB-INF/views/fragments/header.jsp"><jsp:param name="pageTitle" value="Add Project" /></jsp:include>
<jsp:include page="/WEB-INF/views/fragments/topbar.jsp" />
<jsp:include page="/WEB-INF/views/fragments/sidebar-client.jsp"><jsp:param name="activeMenu" value="projects" /></jsp:include>

<style>
	/* Corporate Navy-Indigo Theme (Matches Client Admin Management) */
	.cp-brand-text {
		color: #4338ca !important;
	}
	.cp-nav-btn {
		background: #ffffff;
		color: #1e3a8a;
		border: 1.5px solid #c7d2fe;
		border-radius: 10px;
		font-weight: 600;
		font-size: 0.82rem;
		padding: 8px 14px;
		transition: all 0.18s ease;
	}
	.cp-nav-btn:hover {
		background: #eef2ff;
		color: #1e3a8a;
		border-color: #4338ca;
		transform: translateY(-1px);
	}

	/* KPI Cards */
	.cp-kpi-card {
		border: 1px solid #e2e8f0;
		border-radius: 14px;
		box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
		transition: transform 0.18s ease, box-shadow 0.18s ease;
	}
	.cp-kpi-card:hover {
		transform: translateY(-2px);
		box-shadow: 0 10px 22px rgba(15, 23, 42, 0.07);
	}
	.cp-kpi-icon {
		width: 46px;
		height: 46px;
		border-radius: 12px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 20px;
		flex-shrink: 0;
	}
	.cp-kpi-indigo  { background: #eef2ff; color: #4338ca; }
	.cp-kpi-emerald { background: #ecfdf5; color: #059669; }
	.cp-kpi-amber   { background: #fff7ed; color: #d97706; }

	/* Main Cards */
	.cp-card {
		border: 1px solid #e2e8f0;
		border-radius: 16px;
		overflow: hidden;
		box-shadow: 0 6px 20px rgba(15, 23, 42, 0.05);
		background: #ffffff;
	}
	.cp-card-header-grad {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4338ca 100%);
		color: #ffffff;
		padding: 15px 22px;
	}
	.cp-header-icon {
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
	.cp-card .form-label {
		font-size: 0.78rem;
		font-weight: 600;
		color: #334155;
		margin-bottom: 5px;
	}
	.cp-card .form-control,
	.cp-card .form-select {
		font-size: 0.86rem;
		padding: 8px 12px;
		border-radius: 9px;
		border-color: #cbd5e1;
	}
	.cp-card .form-control:focus,
	.cp-card .form-select:focus {
		border-color: #4338ca;
		box-shadow: 0 0 0 3px rgba(67, 56, 202, 0.12);
	}
	.cp-readonly-field {
		background-color: #f1f5f9 !important;
		border-color: #dbeafe !important;
		color: #1e293b !important;
		font-weight: 600;
		cursor: not-allowed;
	}
	.cp-auto-tag {
		font-size: 0.68rem;
		font-weight: 600;
		color: #6366f1;
		background: #eef2ff;
		padding: 1px 6px;
		border-radius: 4px;
		margin-left: 4px;
	}

	/* Auto-filled Services Display Box */
	.cp-services-display {
		min-height: 44px;
		background: #f8fafc;
		border: 1px solid #dbeafe;
		border-radius: 10px;
		padding: 8px 12px;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
	}
	.cp-service-pill {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		font-size: 11.5px;
		font-weight: 600;
		padding: 4px 9px;
		border-radius: 6px;
		background: #f0fdfa;
		color: #0f766e;
		border: 1px solid #99f6e4;
		white-space: nowrap;
	}
	.cp-service-pill-more {
		background: #f1f5f9;
		color: #475569;
		border: 1px solid #cbd5e1;
	}

	/* Supervisor Input Group */
	.cp-input-group .input-group-text {
		background: #f8fafc;
		border-color: #cbd5e1;
		color: #64748b;
		border-radius: 9px 0 0 9px;
	}
	.cp-input-group .form-control {
		border-radius: 0 9px 9px 0;
	}

	/* Buttons */
	.cp-submit-btn {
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
	.cp-submit-btn:hover {
		color: #ffffff;
		transform: translateY(-1px);
		box-shadow: 0 10px 22px rgba(30, 58, 138, 0.3);
	}

	/* Table Styling */
	.cp-table thead th {
		background: #f8fafc;
		color: #475569;
		font-size: 0.73rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		border-bottom: 1px solid #e2e8f0;
		padding: 12px 15px;
	}
	.cp-table tbody td {
		padding: 13px 15px;
		vertical-align: middle;
		border-color: #f1f5f9;
	}
	.cp-table tbody tr:hover {
		background: #f8fafc;
	}
	.cp-prj-badge {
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
	.cp-code-tag {
		font-size: 11px;
		font-weight: 600;
		color: #4338ca;
		background: #eef2ff;
		border: 1px solid #c7d2fe;
		border-radius: 5px;
		padding: 1px 6px;
		display: inline-block;
	}
	.cp-event-pill {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		font-size: 11px;
		font-weight: 600;
		padding: 4px 9px;
		border-radius: 6px;
		background: #eff6ff;
		color: #1d4ed8;
		border: 1px solid #bfdbfe;
	}
	.cp-count-pill {
		background: #eef2ff;
		color: #4338ca;
		border: 1px solid #c7d2fe;
		font-size: 0.74rem;
		font-weight: 700;
		padding: 3px 9px;
		border-radius: 999px;
	}

	/* Inline Active / Inactive Toggle Switch */
	.cp-status-toggle {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		cursor: pointer;
		user-select: none;
		margin: 0;
	}
	.cp-status-toggle input {
		position: absolute;
		opacity: 0;
		width: 0;
		height: 0;
	}
	.cp-toggle-slider {
		position: relative;
		width: 40px;
		height: 22px;
		background: #cbd5e1;
		border-radius: 999px;
		transition: background-color 0.2s ease;
		flex-shrink: 0;
	}
	.cp-toggle-slider::after {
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
	.cp-status-toggle input:checked + .cp-toggle-slider {
		background: #10b981;
	}
	.cp-status-toggle input:checked + .cp-toggle-slider::after {
		transform: translateX(18px);
	}
	.cp-status-toggle input:focus-visible + .cp-toggle-slider {
		box-shadow: 0 0 0 3px rgba(67, 56, 202, 0.22);
	}
	.cp-toggle-label {
		font-size: 11.5px;
		font-weight: 700;
		min-width: 50px;
	}
	.cp-toggle-label.is-active {
		color: #059669;
	}
	.cp-toggle-label.is-inactive {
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
	.cp-modal-content {
		border: none;
		border-radius: 16px;
		overflow: hidden;
		box-shadow: 0 24px 50px rgba(15, 23, 42, 0.22);
	}
	.cp-modal-close {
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
	.cp-modal-close:hover { background: rgba(255, 255, 255, 0.25); }
	.cp-detail-tile {
		background: #f8fafc;
		border: 1px solid #e2e8f0;
		border-radius: 10px;
		padding: 10px 12px;
		display: flex;
		align-items: center;
		gap: 10px;
		height: 100%;
	}
	.cp-detail-icon {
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
	.cp-detail-label {
		font-size: 0.68rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: #64748b;
		display: block;
		line-height: 1.1;
		margin-bottom: 2px;
	}
	.cp-detail-val {
		font-size: 0.85rem;
		font-weight: 700;
		color: #0f172a;
		display: block;
		word-break: break-word;
	}

	/* Toast Notification */
	.cp-toast-wrap {
		position: fixed;
		bottom: 24px;
		right: 24px;
		z-index: 1090;
	}
	.cp-toast-pill {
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
				<h4 class="fw-bold">Add Project</h4>
				<h6>Select Superadmin-assigned projects and assign supervisor details for <span id="cpVendorLabel" class="fw-semibold cp-brand-text">your organization</span></h6>
			</div>
			<div class="page-btn">
				<a href="/client/cities" class="btn cp-nav-btn d-inline-flex align-items-center gap-1">
					<i class="ti ti-map-pin fs-15"></i>
					<span>Next: Add City</span>
				</a>
			</div>
		</div>
		<!-- /Page Header -->

		<!-- KPI Summary Row -->
		<div class="row g-3 mb-4">
			<div class="col-md-4 d-flex">
				<div class="card cp-kpi-card flex-fill mb-0">
					<div class="card-body d-flex align-items-center gap-3 py-3">
						<span class="cp-kpi-icon cp-kpi-indigo"><i class="ti ti-briefcase"></i></span>
						<div>
							<p class="fs-12 fw-medium text-muted mb-0">Assigned by Superadmin</p>
							<h4 class="fw-bold mb-0 text-dark" id="kpiAssignedProjects">0</h4>
						</div>
					</div>
				</div>
			</div>

			<div class="col-md-4 d-flex">
				<div class="card cp-kpi-card flex-fill mb-0">
					<div class="card-body d-flex align-items-center gap-3 py-3">
						<span class="cp-kpi-icon cp-kpi-emerald"><i class="ti ti-user-check"></i></span>
						<div>
							<p class="fs-12 fw-medium text-muted mb-0">Supervisor Assigned</p>
							<h4 class="fw-bold mb-0 text-dark" id="kpiConfiguredProjects">0</h4>
						</div>
					</div>
				</div>
			</div>

			<div class="col-md-4 d-flex">
				<div class="card cp-kpi-card flex-fill mb-0">
					<div class="card-body d-flex align-items-center gap-3 py-3">
						<span class="cp-kpi-icon cp-kpi-amber"><i class="ti ti-clock-hour-4"></i></span>
						<div>
							<p class="fs-12 fw-medium text-muted mb-0">Pending Setup</p>
							<h4 class="fw-bold mb-0 text-dark" id="kpiPendingSetup">0</h4>
						</div>
					</div>
				</div>
			</div>
		</div>
		<!-- /KPI Summary Row -->

		<!-- Add / Configure Project Form Card -->
		<div class="cp-card mb-4">
			<div class="cp-card-header-grad d-flex align-items-center justify-content-between flex-wrap gap-2">
				<div class="d-flex align-items-center gap-3">
					<span class="cp-header-icon"><i class="ti ti-briefcase-2"></i></span>
					<div>
						<h5 class="text-white fw-bold mb-0" style="font-size: 1rem;" id="cpFormTitle">Assign Project &amp; Supervisor Details</h5>
						<p class="mb-0" style="font-size: 0.75rem; color: #cbd5e1;">Choose a project assigned by Superadmin to auto-load code, event, location &amp; services</p>
					</div>
				</div>
			</div>

			<div class="p-4">
				<div id="cpNoAssignedNotice" class="alert alert-warning d-none py-2 px-3 small mb-3">
					<i class="ti ti-alert-triangle me-1"></i>No projects have been assigned by Superadmin to this vendor yet. Assign a project under <strong>Superadmin &rarr; Project Management</strong> first.
				</div>

				<form id="cpProjectForm" novalidate>
					<input type="hidden" id="cpEditMode" value="0">
					<div class="row g-3">
						<!-- Row 1: Project Name (Dropdown), Project Code (Auto), Event Name (Auto) -->
						<div class="col-md-5">
							<label class="form-label" for="cpProjectSelect">Project Name <span class="text-danger">*</span></label>
							<select id="cpProjectSelect" class="form-select" required>
								<option value="">Select Assigned Project</option>
							</select>
							<div class="invalid-feedback" id="cpProjectSelectErr">Please select a project assigned by Superadmin.</div>
						</div>

						<div class="col-md-3">
							<label class="form-label" for="cpProjectCode">Project Code <span class="cp-auto-tag">Auto</span></label>
							<input type="text" id="cpProjectCode" class="form-control cp-readonly-field text-uppercase" placeholder="Auto-filled" readonly>
						</div>

						<div class="col-md-4">
							<label class="form-label" for="cpEventName">Event Name <span class="cp-auto-tag">Auto</span></label>
							<input type="text" id="cpEventName" class="form-control cp-readonly-field" placeholder="Auto-filled" readonly>
						</div>

						<!-- Row 2: State, District, Taluka (Auto) -->
						<div class="col-md-4">
							<label class="form-label" for="cpState">State <span class="cp-auto-tag">Auto</span></label>
							<input type="text" id="cpState" class="form-control cp-readonly-field" placeholder="Auto-filled" readonly>
						</div>

						<div class="col-md-4">
							<label class="form-label" for="cpDistrict">District <span class="cp-auto-tag">Auto</span></label>
							<input type="text" id="cpDistrict" class="form-control cp-readonly-field" placeholder="Auto-filled" readonly>
						</div>

						<div class="col-md-4">
							<label class="form-label" for="cpTaluka">Taluka <span class="cp-auto-tag">Auto</span></label>
							<input type="text" id="cpTaluka" class="form-control cp-readonly-field" placeholder="Auto-filled" readonly>
						</div>

						<!-- Row 3: Services Provided (Auto) -->
						<div class="col-12">
							<label class="form-label">Services Provided <span class="cp-auto-tag">Auto</span></label>
							<div id="cpServicesDisplay" class="cp-services-display">
								<span class="text-muted small">Select a project above to view assigned Wari services</span>
							</div>
						</div>

						<!-- Row 4: Supervisor Name & Contact No (Vendor Input) -->
						<div class="col-md-6">
							<label class="form-label" for="cpSupervisorName">Supervisor Name <span class="text-danger">*</span></label>
							<div class="input-group cp-input-group">
								<span class="input-group-text"><i class="ti ti-user-star"></i></span>
								<input type="text" id="cpSupervisorName" class="form-control" placeholder="e.g. Sachin Bhuse" required>
							</div>
							<div class="invalid-feedback d-block d-none" id="cpSupervisorNameErr">Supervisor Name is required (min 2 characters).</div>
						</div>

						<div class="col-md-6">
							<label class="form-label" for="cpSupervisorContact">Contact No <span class="text-danger">*</span></label>
							<div class="input-group cp-input-group">
								<span class="input-group-text"><i class="ti ti-phone"></i></span>
								<input type="tel" id="cpSupervisorContact" class="form-control" maxlength="15" placeholder="9876543210 or +91 9876543210" required>
							</div>
							<div class="invalid-feedback d-block d-none" id="cpSupervisorContactErr">Enter a valid 10-digit mobile number.</div>
						</div>

						<!-- Actions -->
						<div class="col-12 d-flex align-items-center gap-2 pt-1">
							<button type="submit" class="btn cp-submit-btn d-inline-flex align-items-center gap-1" id="cpSubmitBtn">
								<i class="ti ti-check fs-16"></i>
								<span>Save Project</span>
							</button>
							<button type="button" class="btn btn-light border px-3 d-none" id="cpCancelEditBtn">Cancel</button>
						</div>
					</div>
				</form>
			</div>
		</div>
		<!-- /Add / Configure Project Form Card -->

		<!-- Configured Projects Table Card -->
		<div class="cp-card">
			<div class="p-3 px-4 border-bottom d-flex align-items-center justify-content-between flex-wrap gap-2">
				<div class="d-flex align-items-center gap-2">
					<h5 class="fw-bold mb-0 text-dark" style="font-size: 0.98rem;">Configured Projects</h5>
					<span class="cp-count-pill" id="cpConfiguredCount">0</span>
				</div>
				<div class="d-flex align-items-center gap-2 flex-wrap">
					<div class="input-group input-group-sm" style="width: 220px;">
						<span class="input-group-text bg-white border-end-0 text-muted"><i class="ti ti-search"></i></span>
						<input type="text" id="cpSearchInput" class="form-control border-start-0" placeholder="Search project, supervisor, city...">
					</div>
					<select id="cpStatusFilter" class="form-select form-select-sm" style="width: 135px;">
						<option value="ALL">All Status</option>
						<option value="Active">Active</option>
						<option value="Inactive">Inactive</option>
					</select>
				</div>
			</div>

			<div class="table-responsive">
				<table class="table cp-table mb-0">
					<thead>
						<tr>
							<th>Project Name &amp; Code</th>
							<th>Event Name</th>
							<th>State / District / Taluka</th>
							<th>Services Provided</th>
							<th>Supervisor &amp; Contact</th>
							<th>Status</th>
							<th class="text-end" style="width: 132px;">Actions</th>
						</tr>
					</thead>
					<tbody id="cpTableBody"></tbody>
				</table>
			</div>
		</div>
		<!-- /Configured Projects Table Card -->

	</div>

	<!-- View Project Modal -->
	<div class="modal fade" id="viewClientProjectModal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-lg">
			<div class="modal-content cp-modal-content">
				<div id="viewClientProjectBody"></div>
				<div class="modal-footer bg-light border-top d-flex justify-content-between py-2 px-4">
					<button type="button" class="btn btn-light border btn-sm px-3" data-bs-dismiss="modal">Close</button>
					<button type="button" class="btn cp-submit-btn btn-sm py-1 px-3" id="viewToEditProjectBtn">
						<i class="ti ti-edit me-1"></i>Edit Supervisor
					</button>
				</div>
			</div>
		</div>
	</div>

	<!-- Remove Supervisor Assignment Modal -->
	<!-- <div class="modal fade" id="removeClientProjectModal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-sm">
			<div class="modal-content cp-modal-content">
				<div class="modal-body text-center p-4">
					<span class="avatar avatar-xl bg-danger-transparent rounded-circle text-danger mb-3 d-inline-flex align-items-center justify-content-center">
						<i class="ti ti-trash-x fs-36"></i>
					</span>
					<h5 class="fw-bold mb-1">Remove Setup</h5>
					<p class="small text-muted mb-3">Remove supervisor details for <strong id="removeProjectLabel">this project</strong>? The project will remain available in the dropdown.</p>
					<div class="d-flex justify-content-center gap-2">
						<button type="button" class="btn btn-light border btn-sm px-3" data-bs-dismiss="modal">Cancel</button>
						<button type="button" class="btn btn-danger btn-sm px-3" id="confirmRemoveProjectBtn">Yes, Remove</button>
					</div>
				</div>
			</div>
		</div>
	</div> -->

	<!-- Toast Feedback -->
	<div class="cp-toast-wrap d-none" id="cpToastWrap">
		<div class="cp-toast-pill">
			<i class="ti ti-circle-check text-success fs-16"></i>
			<span id="cpToastMsg">Saved</span>
		</div>
	</div>

	<script src="/js/client/client-projects.js" defer></script>
<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />
