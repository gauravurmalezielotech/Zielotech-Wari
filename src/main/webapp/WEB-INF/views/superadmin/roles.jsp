<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>

<%-- 1. Header --%>
<jsp:include page="/WEB-INF/views/fragments/header.jsp">
	<jsp:param name="pageTitle" value="Role Management" />
</jsp:include>

<%-- 2. Top Bar --%>
<jsp:include page="/WEB-INF/views/fragments/topbar.jsp" />

<%-- 3. Left Sidebar (highlights 'Role Management') --%>
<jsp:include page="/WEB-INF/views/fragments/sidebar-superadmin.jsp">
	<jsp:param name="activeMenu" value="roles" />
</jsp:include>

<style>
	/* Compact One-Screen Corporate Modals (Matches ZP, Vendor & User Theme) */
	.role-modal-dialog {
		max-width: 660px;
	}
	.perm-modal-dialog {
		max-width: 780px;
	}
	.role-modal-content {
		border: none;
		border-radius: 16px;
		overflow: hidden;
		box-shadow: 0 24px 50px rgba(15, 23, 42, 0.2);
	}
	.role-modal-header {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4338ca 100%);
		color: #ffffff;
		padding: 14px 22px;
		border-bottom: none;
	}
	.role-modal-header .modal-title {
		color: #ffffff;
		font-size: 1.05rem;
		font-weight: 700;
		margin: 0;
	}
	.role-modal-header .modal-sub {
		font-size: 0.76rem;
		color: #cbd5e1;
		margin: 2px 0 0;
	}
	.role-header-icon {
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
	.role-close-btn {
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
	.role-close-btn:hover {
		background: rgba(255, 255, 255, 0.25);
	}
	.role-modal-body {
		padding: 18px 22px 16px;
		background: #ffffff;
	}
	.role-modal-body .form-label {
		font-size: 0.78rem;
		font-weight: 600;
		color: #334155;
		margin-bottom: 4px;
	}
	.role-modal-body .form-control,
	.role-modal-body .form-select {
		font-size: 0.86rem;
		padding: 8px 11px;
		border-radius: 8px;
		border-color: #cbd5e1;
	}
	.role-modal-body .invalid-feedback {
		font-size: 0.72rem;
		margin-top: 2px;
	}
	.role-modal-footer {
		background: #f8fafc;
		border-top: 1px solid #e2e8f0;
		padding: 12px 22px;
	}

	/* Role Icon Badge & Portal Pills */
	.role-avatar-badge {
		width: 34px;
		height: 34px;
		border-radius: 9px;
		background: linear-gradient(135deg, #1e3a8a, #4338ca);
		color: #ffffff;
		font-size: 16px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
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
	.portal-pill-all {
		background: #fefce8;
		color: #a16207;
		border: 1px solid #fde68a;
	}

	/* Color-Coded Action Buttons */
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
	.action-btn-perm {
		background: #f0fdfa;
		color: #0f766e;
		border: 1px solid #99f6e4;
	}
	.action-btn-perm:hover {
		background: #0f766e;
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

	/* Executive Detail Hero & Tiles */
	.role-detail-hero {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4338ca 100%);
		color: #ffffff;
		padding: 18px 22px;
	}
	.role-detail-avatar {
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
		font-size: 0.88rem;
		font-weight: 700;
		color: #0f172a;
		display: block;
	}

	/* Compact Permissions Matrix Table */
	.perm-matrix-table th {
		font-size: 0.74rem;
		text-transform: uppercase;
		letter-spacing: 0.03em;
		color: #475569;
		background: #f8fafc;
		padding: 9px 12px;
	}
	.perm-matrix-table td {
		padding: 8px 12px;
		font-size: 0.85rem;
		vertical-align: middle;
	}
</style>

<!-- Page Wrapper (closed in footer.jsp) -->
<div class="page-wrapper">
	<div class="content">

		<!-- Page Header -->
		<div class="page-header">
			<div class="add-item d-flex">
				<div class="page-title">
					<h4 class="fw-bold">Roles &amp; Permissions</h4>
					<h6>Manage system roles, portal scopes, and module access rights</h6>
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
					<a href="javascript:void(0);" data-bs-toggle="tooltip" data-bs-placement="top" title="Refresh" onclick="resetRoleFilters()">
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
				<a href="javascript:void(0);" class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#add-role">
					<i class="ti ti-circle-plus me-1"></i>Add Role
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
								<i class="ti ti-shield-lock fs-16"></i>
							</span>
							<div class="ms-2 overflow-hidden">
								<p class="fs-12 fw-medium mb-1 text-truncate">Total Roles</p>
								<h4 id="statTotalRoles">0</h4>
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
								<i class="ti ti-shield-check fs-16"></i>
							</span>
							<div class="ms-2 overflow-hidden">
								<p class="fs-12 fw-medium mb-1 text-truncate">Active Roles</p>
								<h4 id="statActiveRoles">0</h4>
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
								<i class="ti ti-shield-off fs-16"></i>
							</span>
							<div class="ms-2 overflow-hidden">
								<p class="fs-12 fw-medium mb-1 text-truncate">Inactive Roles</p>
								<h4 id="statInactiveRoles">0</h4>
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
								<i class="ti ti-users fs-16"></i>
							</span>
							<div class="ms-2 overflow-hidden">
								<p class="fs-12 fw-medium mb-1 text-truncate">Assigned Users</p>
								<h4 id="statAssignedUsers">0</h4>
							</div>
						</div>
						<div id="location-chart"></div>
					</div>
				</div>
			</div>
		</div>
		<!-- /KPI Summary Row -->

		<!-- Roles Table Card -->
		<div class="card">
			<div class="card-header d-flex align-items-center justify-content-between flex-wrap row-gap-3">
				<div class="search-set">
					<div class="input-group">
						<span class="input-group-text bg-white border-end-0">
							<i class="ti ti-search fs-14 text-muted"></i>
						</span>
						<input type="text" id="roleSearchInput" class="form-control border-start-0" placeholder="Search role name, portal, description...">
					</div>
				</div>

				<div class="d-flex table-dropdown my-xl-auto right-content align-items-center flex-wrap gap-2">
					<select id="portalFilter" class="form-select form-select-sm" style="width: 155px;">
						<option value="ALL">All Portals</option>
						<option value="Superadmin">Superadmin</option>
						<option value="Client">Client</option>
						<option value="ZP">ZP</option>
						<option value="All Portals">All Portals</option>
					</select>

					<select id="statusFilter" class="form-select form-select-sm" style="width: 140px;">
						<option value="ALL">All Status</option>
						<option value="Active">Active</option>
						<option value="Inactive">Inactive</option>
					</select>

					<select id="sortFilter" class="form-select form-select-sm" style="width: 170px;">
						<option value="RECENT">Sort: Recently Added</option>
						<option value="ASC">Sort: Role (A - Z)</option>
						<option value="DESC">Sort: Role (Z - A)</option>
					</select>
				</div>
			</div>

			<div class="card-body p-0">
				<div class="table-responsive">
					<table class="table table-hover align-middle mb-0" id="rolesTable">
						<thead class="thead-light">
							<tr>
								<th class="no-sort" style="width: 42px;">
									<div class="form-check form-check-md">
										<input class="form-check-input" type="checkbox" id="select-all">
									</div>
								</th>
								<th>Role Name</th>
								<th>Portal Scope</th>
								<th>Permissions</th>
								<th>Created Date</th>
								<th>Status</th>
								<th class="no-sort text-end">Actions</th>
							</tr>
						</thead>
						<tbody id="rolesTableBody"></tbody>
					</table>
				</div>
			</div>
		</div>
		<!-- /Roles Table Card -->

	</div>

	<!-- ==================== MODALS ==================== -->

	<!-- Add Role Modal (Compact One-Screen Corporate Layout) -->
	<div class="modal fade" id="add-role" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered role-modal-dialog">
			<div class="modal-content role-modal-content">
				<div class="modal-header role-modal-header">
					<div class="d-flex align-items-center gap-3">
						<span class="role-header-icon"><i class="ti ti-shield-plus"></i></span>
						<div>
							<h4 class="modal-title">Create New Role</h4>
							<p class="modal-sub">Define a role name, portal scope, and active status</p>
						</div>
					</div>
					<button type="button" class="role-close-btn" data-bs-dismiss="modal" aria-label="Close">
						<i class="ti ti-x"></i>
					</button>
				</div>
				<form id="addRoleForm" novalidate>
					<div class="modal-body role-modal-body">
						<div class="row g-3">
							<div class="col-md-12">
								<label class="form-label" for="addRoleName">Role Name <span class="text-danger">*</span></label>
								<input type="text" id="addRoleName" name="roleName" class="form-control" placeholder="e.g. ZP District Admin" required>
								<div class="invalid-feedback" id="addRoleNameError">Role Name is required.</div>
							</div>

							<div class="col-md-6">
								<label class="form-label" for="addPortalScope">Portal Scope <span class="text-danger">*</span></label>
								<select id="addPortalScope" name="portalScope" class="form-select" required>
									<option value="">Select Portal</option>
									<option value="Superadmin">Superadmin</option>
									<option value="Client">Client</option>
									<option value="ZP">ZP</option>
									<option value="All Portals">All Portals</option>
								</select>
								<div class="invalid-feedback" id="addPortalScopeError">Please select a portal scope.</div>
							</div>

							<div class="col-md-6">
								<label class="form-label" for="addRoleStatus">Status <span class="text-danger">*</span></label>
								<select id="addRoleStatus" name="status" class="form-select" required>
									<option value="Active" selected>Active</option>
									<option value="Inactive">Inactive</option>
								</select>
							</div>

							<div class="col-md-12">
								<label class="form-label" for="addRoleDesc">Description <span class="text-muted fw-normal">(Optional)</span></label>
								<textarea id="addRoleDesc" name="description" class="form-control" rows="2" placeholder="Briefly describe responsibilities for this role"></textarea>
							</div>
						</div>
					</div>
					<div class="modal-footer role-modal-footer">
						<button type="button" class="btn btn-light border px-3 me-2" data-bs-dismiss="modal">Cancel</button>
						<button type="submit" class="btn btn-primary px-4">
							<i class="ti ti-check me-1"></i>Create Role
						</button>
					</div>
				</form>
			</div>
		</div>
	</div>
	<!-- /Add Role Modal -->

	<!-- Edit Role Modal -->
	<div class="modal fade" id="edit-role" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered role-modal-dialog">
			<div class="modal-content role-modal-content">
				<div class="modal-header role-modal-header">
					<div class="d-flex align-items-center gap-3">
						<span class="role-header-icon"><i class="ti ti-edit"></i></span>
						<div>
							<h4 class="modal-title">Edit Role</h4>
							<p class="modal-sub" id="editRoleSubtitle">Update role details, portal scope, and status</p>
						</div>
					</div>
					<button type="button" class="role-close-btn" data-bs-dismiss="modal" aria-label="Close">
						<i class="ti ti-x"></i>
					</button>
				</div>
				<form id="editRoleForm" novalidate>
					<input type="hidden" id="editRoleId">
					<div class="modal-body role-modal-body">
						<div class="row g-3">
							<div class="col-md-12">
								<label class="form-label" for="editRoleName">Role Name <span class="text-danger">*</span></label>
								<input type="text" id="editRoleName" class="form-control" required>
								<div class="invalid-feedback" id="editRoleNameError">Role Name is required.</div>
							</div>

							<div class="col-md-6">
								<label class="form-label" for="editPortalScope">Portal Scope <span class="text-danger">*</span></label>
								<select id="editPortalScope" class="form-select" required>
									<option value="">Select Portal</option>
									<option value="Superadmin">Superadmin</option>
									<option value="Client">Client</option>
									<option value="ZP">ZP</option>
									<option value="All Portals">All Portals</option>
								</select>
								<div class="invalid-feedback" id="editPortalScopeError">Please select a portal scope.</div>
							</div>

							<div class="col-md-6">
								<label class="form-label" for="editRoleStatus">Status <span class="text-danger">*</span></label>
								<select id="editRoleStatus" class="form-select" required>
									<option value="Active">Active</option>
									<option value="Inactive">Inactive</option>
								</select>
							</div>

							<div class="col-md-12">
								<label class="form-label" for="editRoleDesc">Description <span class="text-muted fw-normal">(Optional)</span></label>
								<textarea id="editRoleDesc" class="form-control" rows="2"></textarea>
							</div>
						</div>
					</div>
					<div class="modal-footer role-modal-footer">
						<button type="button" class="btn btn-light border px-3 me-2" data-bs-dismiss="modal">Cancel</button>
						<button type="submit" class="btn btn-primary px-4">
							<i class="ti ti-device-floppy me-1"></i>Update Role
						</button>
					</div>
				</form>
			</div>
		</div>
	</div>
	<!-- /Edit Role Modal -->

	<!-- View Role Details Modal (Executive Card Design) -->
	<div class="modal fade" id="view-role" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered role-modal-dialog">
			<div class="modal-content role-modal-content">
				<div id="viewRoleBody"></div>
				<div class="modal-footer role-modal-footer d-flex justify-content-between">
					<button type="button" class="btn btn-light border px-3" data-bs-dismiss="modal">Close</button>
					<div class="d-flex gap-2">
						<button type="button" id="detailToPermBtn" class="btn btn-outline-primary px-3">
							<i class="ti ti-shield me-1"></i>Permissions
						</button>
						<button type="button" id="detailToEditRoleBtn" class="btn btn-primary px-4">
							<i class="ti ti-edit me-1"></i>Edit Role
						</button>
					</div>
				</div>
			</div>
		</div>
	</div>
	<!-- /View Role Details Modal -->

	<!-- Manage Permissions Matrix Modal (Shield Button) -->
	<div class="modal fade" id="permissions-modal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered perm-modal-dialog">
			<div class="modal-content role-modal-content">
				<div class="modal-header role-modal-header">
					<div class="d-flex align-items-center gap-3">
						<span class="role-header-icon"><i class="ti ti-shield-check"></i></span>
						<div>
							<h4 class="modal-title">Manage Module Permissions</h4>
							<p class="modal-sub" id="permissionsModalSubtitle">Configure View, Create, Edit, and Delete rights</p>
						</div>
					</div>
					<button type="button" class="role-close-btn" data-bs-dismiss="modal" aria-label="Close">
						<i class="ti ti-x"></i>
					</button>
				</div>
				<form id="permissionsForm">
					<input type="hidden" id="permissionsRoleId">
					<div class="modal-body role-modal-body p-0">
						<div class="d-flex align-items-center justify-content-between px-4 py-2 bg-light border-bottom">
							<span class="small fw-semibold text-dark">Module Access Matrix</span>
							<div class="form-check m-0">
								<input class="form-check-input" type="checkbox" id="selectAllPermissions">
								<label class="form-check-label small fw-semibold text-primary" for="selectAllPermissions">Grant All Permissions</label>
							</div>
						</div>
						<div class="table-responsive">
							<table class="table table-hover perm-matrix-table mb-0">
								<thead>
									<tr>
										<th>Module</th>
										<th class="text-center">View</th>
										<th class="text-center">Create</th>
										<th class="text-center">Edit</th>
										<th class="text-center">Delete</th>
										<th class="text-center">Allow All</th>
									</tr>
								</thead>
								<tbody id="permissionsTableBody"></tbody>
							</table>
						</div>
					</div>
					<div class="modal-footer role-modal-footer">
						<button type="button" class="btn btn-light border px-3 me-2" data-bs-dismiss="modal">Cancel</button>
						<button type="submit" class="btn btn-primary px-4">
							<i class="ti ti-device-floppy me-1"></i>Save Permissions
						</button>
					</div>
				</form>
			</div>
		</div>
	</div>
	<!-- /Manage Permissions Matrix Modal -->

	<!-- Delete Role Modal -->
	<div class="modal fade" id="delete-modal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-sm">
			<div class="modal-content role-modal-content">
				<div class="modal-body text-center p-4">
					<span class="avatar avatar-xl bg-danger-transparent rounded-circle text-danger mb-3">
						<i class="ti ti-trash-x fs-36"></i>
					</span>
					<h4 class="mb-1 fw-bold">Confirm Delete</h4>
					<p class="mb-3 small text-muted">Are you sure you want to delete <strong id="deleteRoleName">this role</strong>?</p>
					<div class="d-flex justify-content-center gap-2">
						<button type="button" class="btn btn-light border" data-bs-dismiss="modal">Cancel</button>
						<button type="button" id="confirmDeleteRoleBtn" class="btn btn-danger">Yes, Delete</button>
					</div>
				</div>
			</div>
		</div>
	</div>
	<!-- /Delete Role Modal -->

	<!-- Page Script -->
	<script src="/js/superadmin/role-management.js" defer></script>

<%-- 4. Footer --%>
<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />
