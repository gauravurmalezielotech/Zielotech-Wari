<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>

<%-- 1. Header --%>
<jsp:include page="/WEB-INF/views/fragments/header.jsp">
	<jsp:param name="pageTitle" value="User Management" />
</jsp:include>

<%-- 2. Top Bar --%>
<jsp:include page="/WEB-INF/views/fragments/topbar.jsp" />

<%-- 3. Left Sidebar --%>
<jsp:include page="/WEB-INF/views/fragments/sidebar-superadmin.jsp">
	<jsp:param name="activeMenu" value="users" />
</jsp:include>

<style>
	/* Compact One-Screen Corporate Modals (Matches ZP & Vendor Theme) */
	.user-modal-dialog {
		max-width: 680px;
	}
	.user-modal-content {
		border: none;
		border-radius: 16px;
		overflow: hidden;
		box-shadow: 0 24px 50px rgba(15, 23, 42, 0.2);
	}
	.user-modal-header {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4338ca 100%);
		color: #ffffff;
		padding: 14px 22px;
		border-bottom: none;
	}
	.user-modal-header .modal-title {
		color: #ffffff;
		font-size: 1.05rem;
		font-weight: 700;
		margin: 0;
	}
	.user-modal-header .modal-sub {
		font-size: 0.76rem;
		color: #cbd5e1;
		margin: 2px 0 0;
	}
	.user-header-icon {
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
	.user-close-btn {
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
	.user-close-btn:hover {
		background: rgba(255, 255, 255, 0.25);
	}
	.user-modal-body {
		padding: 20px 22px 16px;
		background: #ffffff;
	}
	.user-modal-body .form-label {
		font-size: 0.78rem;
		font-weight: 600;
		color: #334155;
		margin-bottom: 4px;
	}
	.user-modal-body .form-control,
	.user-modal-body .form-select {
		font-size: 0.86rem;
		padding: 8px 11px;
		border-radius: 8px;
		border-color: #cbd5e1;
	}
	.user-modal-body .input-group .form-control {
		border-top-right-radius: 0;
		border-bottom-right-radius: 0;
	}
	.user-modal-body .input-group .input-group-text {
		border-top-right-radius: 8px;
		border-bottom-right-radius: 8px;
		border-color: #cbd5e1;
		cursor: pointer;
	}
	.user-modal-body .invalid-feedback {
		font-size: 0.72rem;
		margin-top: 2px;
	}
	.user-modal-footer {
		background: #f8fafc;
		border-top: 1px solid #e2e8f0;
		padding: 12px 22px;
	}

	/* Table Avatar Initials & Styled Action Buttons */
	.user-initials-avatar {
		width: 36px;
		height: 36px;
		border-radius: 10px;
		background: linear-gradient(135deg, #1e3a8a, #4338ca);
		color: #ffffff;
		font-size: 0.78rem;
		font-weight: 700;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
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

	/* Role Pills */
	.role-pill {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		font-size: 11px;
		font-weight: 600;
		padding: 4px 10px;
		border-radius: 6px;
	}
	.role-pill-superadmin {
		background: #eff6ff;
		color: #1d4ed8;
		border: 1px solid #bfdbfe;
	}
	.role-pill-manager {
		background: #f0fdfa;
		color: #0f766e;
		border: 1px solid #99f6e4;
	}
	.role-pill-employee {
		background: #eef2ff;
		color: #4338ca;
		border: 1px solid #c7d2fe;
	}

	/* Executive User Detail Modal */
	.user-detail-hero {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4338ca 100%);
		color: #ffffff;
		padding: 18px 22px;
	}
	.user-detail-avatar {
		width: 54px;
		height: 54px;
		border-radius: 14px;
		background: rgba(255, 255, 255, 0.16);
		border: 1.5px solid rgba(255, 255, 255, 0.3);
		color: #ffffff;
		font-size: 1.2rem;
		font-weight: 700;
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
					<h4 class="fw-bold">User Management</h4>
					<h6>Manage Superadmin, Manager, and Employee accounts</h6>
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
					<a href="javascript:void(0);" data-bs-toggle="tooltip" data-bs-placement="top" title="Refresh" onclick="resetFilters()">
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
				<a href="javascript:void(0);" class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#add-user">
					<i class="ti ti-circle-plus me-1"></i>Add User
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
								<i class="ti ti-users fs-16"></i>
							</span>
							<div class="ms-2 overflow-hidden">
								<p class="fs-12 fw-medium mb-1 text-truncate">Total Users</p>
								<h4 id="statTotalUsers">0</h4>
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
								<i class="ti ti-user-check fs-16"></i>
							</span>
							<div class="ms-2 overflow-hidden">
								<p class="fs-12 fw-medium mb-1 text-truncate">Active Users</p>
								<h4 id="statActiveUsers">0</h4>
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
								<i class="ti ti-user-off fs-16"></i>
							</span>
							<div class="ms-2 overflow-hidden">
								<p class="fs-12 fw-medium mb-1 text-truncate">Inactive Users</p>
								<h4 id="statInactiveUsers">0</h4>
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
								<i class="ti ti-shield-lock fs-16"></i>
							</span>
							<div class="ms-2 overflow-hidden">
								<p class="fs-12 fw-medium mb-1 text-truncate">Admins &amp; Managers</p>
								<h4 id="statAdminManagers">0</h4>
							</div>
						</div>
						<div id="location-chart"></div>
					</div>
				</div>
			</div>
		</div>
		<!-- /KPI Summary Row -->

		<!-- Users List Card -->
		<div class="card">
			<div class="card-header d-flex align-items-center justify-content-between flex-wrap row-gap-3">
				<!-- Search -->
				<div class="search-set">
					<div class="input-group">
						<span class="input-group-text bg-white border-end-0">
							<i class="ti ti-search fs-14 text-muted"></i>
						</span>
						<input type="text" id="userSearchInput" class="form-control border-start-0" placeholder="Search name, username, phone...">
					</div>
				</div>

				<!-- Filters -->
				<div class="d-flex table-dropdown my-xl-auto right-content align-items-center flex-wrap gap-2">
					<select id="roleFilter" class="form-select form-select-sm" style="width: 150px;">
						<option value="ALL">All Roles</option>
						<option value="Superadmin">Superadmin</option>
						<option value="Manager">Manager</option>
						<option value="Employee">Employee</option>
					</select>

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
					<table class="table table-hover align-middle mb-0" id="usersTable">
						<thead class="thead-light">
							<tr>
								<th class="no-sort" style="width: 42px;">
									<div class="form-check form-check-md">
										<input class="form-check-input" type="checkbox" id="select-all">
									</div>
								</th>
								<th>Name</th>
								<th>Username</th>
								<th>Phone No</th>
								<th>Role</th>
								<th>Status</th>
								<th class="no-sort text-end">Actions</th>
							</tr>
						</thead>
						<tbody id="usersTableBody"></tbody>
					</table>
				</div>
			</div>
		</div>
		<!-- /Users List Card -->

	</div>

	<!-- ==================== MODALS ==================== -->

	<!-- Add User Modal (Compact One-Screen Corporate Layout) -->
	<div class="modal fade" id="add-user" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered user-modal-dialog">
			<div class="modal-content user-modal-content">
				<div class="modal-header user-modal-header">
					<div class="d-flex align-items-center gap-3">
						<span class="user-header-icon"><i class="ti ti-user-plus"></i></span>
						<div>
							<h4 class="modal-title">Add New User</h4>
							<p class="modal-sub">Create a Superadmin, Manager, or Employee account</p>
						</div>
					</div>
					<button type="button" class="user-close-btn" data-bs-dismiss="modal" aria-label="Close">
						<i class="ti ti-x"></i>
					</button>
				</div>
				<form id="addUserForm" novalidate>
					<div class="modal-body user-modal-body">
						<div class="row g-3">
							<!-- 1. Name -->
							<div class="col-md-6">
								<label class="form-label" for="addName">Name <span class="text-danger">*</span></label>
								<input type="text" id="addName" name="name" class="form-control" placeholder="Enter full name" required>
								<div class="invalid-feedback" id="addNameError">Name is required.</div>
							</div>

							<!-- 2. Username -->
							<div class="col-md-6">
								<label class="form-label" for="addUsername">Username <span class="text-danger">*</span></label>
								<input type="text" id="addUsername" name="username" class="form-control" placeholder="e.g. rohan_admin" required>
								<div class="invalid-feedback" id="addUsernameError">Username is required.</div>
							</div>

							<!-- 3. Role -->
							<div class="col-md-6">
								<label class="form-label" for="addRole">Role <span class="text-danger">*</span></label>
								<select id="addRole" name="role" class="form-select" required>
									<option value="">Select Role</option>
									<option value="Superadmin">Superadmin</option>
									<option value="Manager">Manager</option>
									<option value="Employee">Employee</option>
								</select>
								<div class="invalid-feedback" id="addRoleError">Please select a role.</div>
							</div>

							<!-- 4. Phone No -->
							<div class="col-md-6">
								<label class="form-label" for="addPhone">Phone No <span class="text-danger">*</span></label>
								<input type="tel" id="addPhone" name="phone" class="form-control" placeholder="9876543210 or +91 9876543210" maxlength="15" required>
								<div class="invalid-feedback" id="addPhoneError">Enter a valid 10-digit mobile number.</div>
							</div>

							<!-- 5. Password -->
							<div class="col-md-6">
								<label class="form-label" for="addPassword">Password <span class="text-danger">*</span></label>
								<div class="input-group has-validation">
									<input type="password" id="addPassword" name="password" class="form-control border-end-0" placeholder="Min. 6 characters" minlength="6" required>
									<button type="button" class="input-group-text bg-white border-start-0" onclick="togglePasswordField('addPassword', this)">
										<i class="ti ti-eye-off"></i>
									</button>
									<div class="invalid-feedback" id="addPasswordError">Password must be at least 6 characters.</div>
								</div>
							</div>

							<!-- 6. Status -->
							<div class="col-md-6">
								<label class="form-label" for="addStatus">Status <span class="text-danger">*</span></label>
								<select id="addStatus" name="status" class="form-select" required>
									<option value="Active" selected>Active</option>
									<option value="Inactive">Inactive</option>
								</select>
							</div>
						</div>
					</div>
					<div class="modal-footer user-modal-footer">
						<button type="button" class="btn btn-light border px-3 me-2" data-bs-dismiss="modal">Cancel</button>
						<button type="submit" class="btn btn-primary px-4">
							<i class="ti ti-check me-1"></i>Save User
						</button>
					</div>
				</form>
			</div>
		</div>
	</div>
	<!-- /Add User Modal -->

	<!-- Edit User Modal (Matching Corporate One-Screen Layout) -->
	<div class="modal fade" id="edit-user" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered user-modal-dialog">
			<div class="modal-content user-modal-content">
				<div class="modal-header user-modal-header">
					<div class="d-flex align-items-center gap-3">
						<span class="user-header-icon"><i class="ti ti-user-edit"></i></span>
						<div>
							<h4 class="modal-title">Edit User</h4>
							<p class="modal-sub" id="editUserSubtitle">Update user account details, role, and status</p>
						</div>
					</div>
					<button type="button" class="user-close-btn" data-bs-dismiss="modal" aria-label="Close">
						<i class="ti ti-x"></i>
					</button>
				</div>
				<form id="editUserForm" novalidate>
					<input type="hidden" id="editUserId">
					<div class="modal-body user-modal-body">
						<div class="row g-3">
							<div class="col-md-6">
								<label class="form-label" for="editName">Name <span class="text-danger">*</span></label>
								<input type="text" id="editName" class="form-control" required>
								<div class="invalid-feedback" id="editNameError">Name is required.</div>
							</div>

							<div class="col-md-6">
								<label class="form-label" for="editUsername">Username <span class="text-danger">*</span></label>
								<input type="text" id="editUsername" class="form-control" required>
								<div class="invalid-feedback" id="editUsernameError">Username is required.</div>
							</div>

							<div class="col-md-6">
								<label class="form-label" for="editRole">Role <span class="text-danger">*</span></label>
								<select id="editRole" class="form-select" required>
									<option value="">Select Role</option>
									<option value="Superadmin">Superadmin</option>
									<option value="Manager">Manager</option>
									<option value="Employee">Employee</option>
								</select>
								<div class="invalid-feedback" id="editRoleError">Please select a role.</div>
							</div>

							<div class="col-md-6">
								<label class="form-label" for="editPhone">Phone No <span class="text-danger">*</span></label>
								<input type="tel" id="editPhone" class="form-control" maxlength="15" required>
								<div class="invalid-feedback" id="editPhoneError">Enter a valid 10-digit mobile number.</div>
							</div>

							<div class="col-md-6">
								<label class="form-label" for="editPassword">New Password <span class="text-muted fw-normal">(Optional)</span></label>
								<div class="input-group has-validation">
									<input type="password" id="editPassword" class="form-control border-end-0" placeholder="Leave blank to keep existing">
									<button type="button" class="input-group-text bg-white border-start-0" onclick="togglePasswordField('editPassword', this)">
										<i class="ti ti-eye-off"></i>
									</button>
									<div class="invalid-feedback" id="editPasswordError">Password must be at least 6 characters.</div>
								</div>
							</div>

							<div class="col-md-6">
								<label class="form-label" for="editStatus">Status <span class="text-danger">*</span></label>
								<select id="editStatus" class="form-select" required>
									<option value="Active">Active</option>
									<option value="Inactive">Inactive</option>
								</select>
							</div>
						</div>
					</div>
					<div class="modal-footer user-modal-footer">
						<button type="button" class="btn btn-light border px-3 me-2" data-bs-dismiss="modal">Cancel</button>
						<button type="submit" class="btn btn-primary px-4">
							<i class="ti ti-device-floppy me-1"></i>Update User
						</button>
					</div>
				</form>
			</div>
		</div>
	</div>
	<!-- /Edit User Modal -->

	<!-- View User Modal (Executive Card Design) -->
	<div class="modal fade" id="view-user" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered user-modal-dialog">
			<div class="modal-content user-modal-content">
				<div id="viewUserBody"></div>
				<div class="modal-footer user-modal-footer d-flex justify-content-between">
					<button type="button" class="btn btn-light border px-3" data-bs-dismiss="modal">Close</button>
					<button type="button" id="detailToEditUserBtn" class="btn btn-primary px-4">
						<i class="ti ti-edit me-1"></i>Edit User
					</button>
				</div>
			</div>
		</div>
	</div>
	<!-- /View User Modal -->

	<!-- Delete User Modal -->
	<div class="modal fade" id="delete-modal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-sm">
			<div class="modal-content user-modal-content">
				<div class="modal-body text-center p-4">
					<span class="avatar avatar-xl bg-danger-transparent rounded-circle text-danger mb-3">
						<i class="ti ti-trash-x fs-36"></i>
					</span>
					<h4 class="mb-1 fw-bold">Confirm Delete</h4>
					<p class="mb-3 small text-muted">Are you sure you want to delete <strong id="deleteUserName">this user</strong>?</p>
					<div class="d-flex justify-content-center gap-2">
						<button type="button" class="btn btn-light border" data-bs-dismiss="modal">Cancel</button>
						<button type="button" id="confirmDeleteBtn" class="btn btn-danger">Yes, Delete</button>
					</div>
				</div>
			</div>
		</div>
	</div>
	<!-- /Delete User Modal -->

	<script src="/js/superadmin/user-management.js" defer></script>

<%-- 4. Footer --%>
<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />
