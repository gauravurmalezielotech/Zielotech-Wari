<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<jsp:include page="/WEB-INF/views/fragments/header.jsp"><jsp:param name="pageTitle" value="Admin Management" /></jsp:include>
<jsp:include page="/WEB-INF/views/fragments/topbar.jsp" />
<jsp:include page="/WEB-INF/views/fragments/sidebar-client.jsp"><jsp:param name="activeMenu" value="admins" /></jsp:include>

<style>
	/* Zielotech Corporate Indigo Palette Overrides */
	.adm-brand-text {
		color: #4338ca !important;
	}
	.adm-export-btn {
		background: #ffffff;
		color: #1e3a8a;
		border: 1.5px solid #c7d2fe;
		border-radius: 10px;
		font-weight: 600;
		font-size: 0.82rem;
		padding: 8px 14px;
		transition: all 0.18s ease;
	}
	.adm-export-btn:hover {
		background: #eef2ff;
		color: #1e3a8a;
		border-color: #4338ca;
		transform: translateY(-1px);
	}

	/* KPI Cards */
	.adm-kpi-card {
		border: 1px solid #e2e8f0;
		border-radius: 14px;
		box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
		transition: transform 0.18s ease, box-shadow 0.18s ease;
	}
	.adm-kpi-card:hover {
		transform: translateY(-2px);
		box-shadow: 0 10px 22px rgba(15, 23, 42, 0.07);
	}
	.adm-kpi-icon {
		width: 46px;
		height: 46px;
		border-radius: 12px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 20px;
		flex-shrink: 0;
	}
	.adm-kpi-indigo { background: #eef2ff; color: #4338ca; }
	.adm-kpi-emerald { background: #ecfdf5; color: #059669; }
	.adm-kpi-sky { background: #eff6ff; color: #1d4ed8; }

	/* Main Cards */
	.adm-card {
		border: 1px solid #e2e8f0;
		border-radius: 16px;
		overflow: hidden;
		box-shadow: 0 6px 20px rgba(15, 23, 42, 0.05);
		background: #ffffff;
	}
	.adm-form-header {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4338ca 100%);
		color: #ffffff;
		padding: 16px 20px;
	}
	.adm-form-header-icon {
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
	.adm-card .form-label {
		font-size: 0.78rem;
		font-weight: 600;
		color: #334155;
		margin-bottom: 5px;
	}
	.adm-input-group .input-group-text {
		background: #f8fafc;
		border-color: #cbd5e1;
		color: #64748b;
		border-radius: 9px 0 0 9px;
	}
	.adm-input-group .form-control {
		border-color: #cbd5e1;
		font-size: 0.87rem;
		padding: 9px 12px;
	}
	.adm-input-group .form-control:focus {
		border-color: #4338ca;
		box-shadow: 0 0 0 3px rgba(67, 56, 202, 0.12);
	}
	.adm-pwd-toggle {
		background: #f8fafc;
		border: 1px solid #cbd5e1;
		border-left: none;
		color: #475569;
		border-radius: 0 9px 9px 0;
		padding: 0 12px;
	}
	.adm-pwd-toggle:hover {
		background: #eef2ff;
		color: #4338ca;
	}
	.adm-submit-btn {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 55%, #4338ca 100%);
		border: none;
		color: #ffffff;
		border-radius: 10px;
		padding: 10px 16px;
		font-weight: 600;
		font-size: 0.88rem;
		box-shadow: 0 6px 16px rgba(30, 58, 138, 0.24);
		transition: transform 0.16s ease, box-shadow 0.16s ease;
	}
	.adm-submit-btn:hover {
		color: #ffffff;
		transform: translateY(-1px);
		box-shadow: 0 10px 22px rgba(30, 58, 138, 0.3);
	}

	/* Password Strength Bar */
	.pwd-strength-track {
		height: 5px;
		background: #e2e8f0;
		border-radius: 999px;
		overflow: hidden;
		margin-top: 6px;
	}
	.pwd-strength-fill {
		height: 100%;
		width: 0%;
		border-radius: 999px;
		transition: width 0.25s ease, background-color 0.25s ease;
	}

	/* Directory Table */
	.adm-table thead th {
		background: #f8fafc;
		color: #475569;
		font-size: 0.74rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		border-bottom: 1px solid #e2e8f0;
		padding: 12px 16px;
	}
	.adm-table tbody td {
		padding: 13px 16px;
		vertical-align: middle;
		border-color: #f1f5f9;
	}
	.adm-table tbody tr:hover {
		background: #f8fafc;
	}
	.adm-avatar {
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
		letter-spacing: 0.03em;
	}
	.adm-username-pill {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		background: #eef2ff;
		color: #3730a3;
		border: 1px solid #c7d2fe;
		border-radius: 7px;
		padding: 4px 9px;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.78rem;
		font-weight: 600;
	}
	.adm-copy-btn {
		border: none;
		background: transparent;
		color: #6366f1;
		padding: 0;
		line-height: 1;
		cursor: pointer;
	}
	.adm-copy-btn:hover {
		color: #1e3a8a;
	}
	.adm-count-pill {
		background: #eef2ff;
		color: #4338ca;
		border: 1px solid #c7d2fe;
		font-size: 0.74rem;
		font-weight: 700;
		padding: 3px 9px;
		border-radius: 999px;
	}

	/* Styled Action Buttons (Matches Superadmin Theme) */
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

	/* Executive Modals */
	.adm-modal-content {
		border: none;
		border-radius: 16px;
		overflow: hidden;
		box-shadow: 0 24px 50px rgba(15, 23, 42, 0.22);
	}
	.adm-modal-header {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4338ca 100%);
		color: #ffffff;
		padding: 15px 22px;
		border-bottom: none;
	}
	.adm-modal-header .modal-title {
		color: #ffffff;
		font-size: 1.02rem;
		font-weight: 700;
		margin: 0;
	}
	.adm-modal-close {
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
	.adm-modal-close:hover {
		background: rgba(255, 255, 255, 0.25);
	}
	.adm-detail-tile {
		background: #f8fafc;
		border: 1px solid #e2e8f0;
		border-radius: 10px;
		padding: 10px 12px;
		display: flex;
		align-items: center;
		gap: 10px;
		height: 100%;
	}
	.adm-detail-icon {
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
	.adm-detail-label {
		font-size: 0.68rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: #64748b;
		display: block;
		line-height: 1.1;
		margin-bottom: 2px;
	}
	.adm-detail-val {
		font-size: 0.86rem;
		font-weight: 700;
		color: #0f172a;
		display: block;
		word-break: break-word;
	}

	/* Floating Toast Notification */
	.adm-toast-wrap {
		position: fixed;
		bottom: 24px;
		right: 24px;
		z-index: 1090;
	}
	.adm-toast-pill {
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
				<h4 class="fw-bold">Admin Management</h4>
				<h6>Create portal credentials and manage admin username reports for <span id="adminVendorTitle" class="fw-semibold adm-brand-text">your organization</span></h6>
			</div>
			<div class="page-btn">
				<button type="button" class="btn adm-export-btn d-inline-flex align-items-center gap-2" id="exportAdminsCsvBtn">
					<i class="ti ti-file-spreadsheet fs-16"></i>
					<span>Export Username Report</span>
				</button>
			</div>
		</div>
		<!-- /Page Header -->

		<!-- KPI Summary Row -->
		<div class="row g-3 mb-4">
			<div class="col-md-4 d-flex">
				<div class="card adm-kpi-card flex-fill mb-0">
					<div class="card-body d-flex align-items-center gap-3 py-3">
						<span class="adm-kpi-icon adm-kpi-indigo"><i class="ti ti-users"></i></span>
						<div>
							<p class="fs-12 fw-medium text-muted mb-0">Total Admin Accounts</p>
							<h4 class="fw-bold mb-0 text-dark" id="kpiTotalAdmins">0</h4>
						</div>
					</div>
				</div>
			</div>

			<div class="col-md-4 d-flex">
				<div class="card adm-kpi-card flex-fill mb-0">
					<div class="card-body d-flex align-items-center gap-3 py-3">
						<span class="adm-kpi-icon adm-kpi-emerald"><i class="ti ti-shield-check"></i></span>
						<div class="overflow-hidden">
							<p class="fs-12 fw-medium text-muted mb-0">Organization Scope</p>
							<h6 class="fw-bold mb-0 text-dark text-truncate" id="kpiOrgScope">-</h6>
						</div>
					</div>
				</div>
			</div>

			<div class="col-md-4 d-flex">
				<div class="card adm-kpi-card flex-fill mb-0">
					<div class="card-body d-flex align-items-center gap-3 py-3">
						<span class="adm-kpi-icon adm-kpi-sky"><i class="ti ti-user-plus"></i></span>
						<div class="overflow-hidden">
							<p class="fs-12 fw-medium text-muted mb-0">Latest Admin Added</p>
							<h6 class="fw-bold mb-0 text-dark text-truncate" id="kpiLatestAdmin">None yet</h6>
						</div>
					</div>
				</div>
			</div>
		</div>
		<!-- /KPI Summary Row -->

		<div class="row g-4 align-items-start">
			<!-- Left Column: Create New Admin Card -->
			<div class="col-xl-4 col-lg-5">
				<div class="adm-card">
					<div class="adm-form-header d-flex align-items-center gap-3">
						<span class="adm-form-header-icon"><i class="ti ti-user-shield"></i></span>
						<div>
							<h5 class="text-white fw-bold mb-0" style="font-size: 0.98rem;">Create New Admin</h5>
							<p class="mb-0" style="font-size: 0.74rem; color: #cbd5e1;">Provision login access for field &amp; office admins</p>
						</div>
					</div>

					<div class="p-4">
						<form id="addAdminForm" novalidate>
							<div class="mb-3">
								<label class="form-label" for="addAdminName">Full Name <span class="text-danger">*</span></label>
								<div class="input-group adm-input-group">
									<span class="input-group-text"><i class="ti ti-user"></i></span>
									<input type="text" id="addAdminName" class="form-control" placeholder="e.g. Ajay Deshpande" required>
								</div>
								<div class="invalid-feedback d-block d-none" id="addAdminNameErr">Name is required (min 2 characters).</div>
							</div>

							<div class="mb-3">
								<label class="form-label" for="addAdminUsername">New Username <span class="text-danger">*</span></label>
								<div class="input-group adm-input-group">
									<span class="input-group-text"><i class="ti ti-at"></i></span>
									<input type="text" id="addAdminUsername" class="form-control" placeholder="e.g. ajay_admin" autocomplete="off" required>
								</div>
								<div class="invalid-feedback d-block d-none" id="addAdminUsernameErr">Username is required (min 3 chars, no spaces).</div>
							</div>

							<div class="mb-4">
								<div class="d-flex align-items-center justify-content-between mb-1">
									<label class="form-label mb-0" for="addAdminPassword">Password <span class="text-danger">*</span></label>
									<button type="button" class="btn btn-link btn-sm p-0 text-decoration-none adm-brand-text" style="font-size: 0.74rem; font-weight: 600;" id="generatePwdBtn">
										<i class="ti ti-sparkles me-1"></i>Generate
									</button>
								</div>
								<div class="input-group adm-input-group">
									<span class="input-group-text"><i class="ti ti-lock"></i></span>
									<input type="password" id="addAdminPassword" class="form-control border-end-0" placeholder="Min 6 characters" autocomplete="new-password" required>
									<button type="button" class="adm-pwd-toggle" onclick="togglePwd('addAdminPassword', this)" title="Show / Hide password">
										<i class="ti ti-eye"></i>
									</button>
								</div>
								<div class="pwd-strength-track">
									<div class="pwd-strength-fill" id="addPwdStrengthBar"></div>
								</div>
								<div class="d-flex justify-content-between align-items-center mt-1">
									<small class="text-muted" style="font-size: 0.7rem;" id="addPwdStrengthText">Enter at least 6 characters</small>
								</div>
								<div class="invalid-feedback d-block d-none" id="addAdminPasswordErr">Password must be at least 6 characters.</div>
							</div>

							<button type="submit" class="btn adm-submit-btn w-100 d-inline-flex align-items-center justify-content-center gap-2">
								<i class="ti ti-user-plus fs-16"></i>
								<span>Add Admin Account</span>
							</button>
						</form>
					</div>
				</div>
			</div>

			<!-- Right Column: Admin Usernames Directory -->
			<div class="col-xl-8 col-lg-7">
				<div class="adm-card">
					<div class="p-3 px-4 border-bottom d-flex align-items-center justify-content-between flex-wrap gap-2">
						<div class="d-flex align-items-center gap-2">
							<h5 class="fw-bold mb-0 text-dark" style="font-size: 0.98rem;">Admin Usernames</h5>
							<span class="adm-count-pill" id="adminTotalCount">0</span>
						</div>

						<div class="d-flex align-items-center gap-2 flex-wrap">
							<div class="input-group input-group-sm" style="width: 215px;">
								<span class="input-group-text bg-white border-end-0 text-muted"><i class="ti ti-search"></i></span>
								<input type="text" id="adminSearchInput" class="form-control border-start-0" placeholder="Search name or username...">
							</div>
							<select id="adminSortSelect" class="form-select form-select-sm" style="width: 155px;">
								<option value="RECENT">Sort: Latest</option>
								<option value="NAME_ASC">Sort: Name (A-Z)</option>
								<option value="USER_ASC">Sort: Username (A-Z)</option>
							</select>
						</div>
					</div>

					<div class="table-responsive">
						<table class="table adm-table mb-0">
							<thead>
								<tr>
									<th style="width: 52px;">#</th>
									<th>Admin Name</th>
									<th>Username</th>
									<th>Created At</th>
									<th class="text-end" style="width: 132px;">Actions</th>
								</tr>
							</thead>
							<tbody id="adminsTableBody"></tbody>
						</table>
					</div>
				</div>
			</div>
		</div>
	</div>

	<!-- View Admin Modal -->
	<div class="modal fade" id="viewAdminModal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered">
			<div class="modal-content adm-modal-content">
				<div id="viewAdminBody"></div>
				<div class="modal-footer bg-light border-top d-flex justify-content-between py-2 px-4">
					<button type="button" class="btn btn-light border btn-sm px-3" data-bs-dismiss="modal">Close</button>
					<button type="button" class="btn adm-submit-btn btn-sm px-3 py-1" id="viewToEditAdminBtn">
						<i class="ti ti-edit me-1"></i>Edit Account
					</button>
				</div>
			</div>
		</div>
	</div>

	<!-- Edit Admin Modal -->
	<div class="modal fade" id="editAdminModal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered">
			<div class="modal-content adm-modal-content">
				<div class="modal-header adm-modal-header">
					<div class="d-flex align-items-center gap-3">
						<span class="adm-form-header-icon"><i class="ti ti-user-edit"></i></span>
						<div>
							<h5 class="modal-title">Edit Admin Account</h5>
							<p class="mb-0" style="font-size: 0.74rem; color: #cbd5e1;" id="editAdminSubtitle">Update account info or reset password</p>
						</div>
					</div>
					<button type="button" class="adm-modal-close" data-bs-dismiss="modal" aria-label="Close">
						<i class="ti ti-x"></i>
					</button>
				</div>
				<form id="editAdminForm" novalidate>
					<input type="hidden" id="editAdminId">
					<div class="modal-body p-4">
						<div class="mb-3">
							<label class="form-label" for="editAdminName">Full Name <span class="text-danger">*</span></label>
							<div class="input-group adm-input-group">
								<span class="input-group-text"><i class="ti ti-user"></i></span>
								<input type="text" id="editAdminName" class="form-control" required>
							</div>
							<div class="invalid-feedback d-block d-none" id="editAdminNameErr">Name is required (min 2 characters).</div>
						</div>

						<div class="mb-3">
							<label class="form-label" for="editAdminUsername">Username <span class="text-danger">*</span></label>
							<div class="input-group adm-input-group">
								<span class="input-group-text"><i class="ti ti-at"></i></span>
								<input type="text" id="editAdminUsername" class="form-control" required>
							</div>
							<div class="invalid-feedback d-block d-none" id="editAdminUsernameErr">Invalid or duplicate username.</div>
						</div>

						<div class="mb-1">
							<label class="form-label" for="editAdminPassword">Reset Password <span class="text-muted fw-normal">(Optional)</span></label>
							<div class="input-group adm-input-group">
								<span class="input-group-text"><i class="ti ti-lock"></i></span>
								<input type="password" id="editAdminPassword" class="form-control border-end-0" placeholder="Leave blank to keep existing" autocomplete="new-password">
								<button type="button" class="adm-pwd-toggle" onclick="togglePwd('editAdminPassword', this)">
									<i class="ti ti-eye"></i>
								</button>
							</div>
							<div class="invalid-feedback d-block d-none" id="editAdminPasswordErr">Password must be at least 6 characters.</div>
						</div>
					</div>
					<div class="modal-footer bg-light border-top py-2 px-4">
						<button type="button" class="btn btn-light border px-3" data-bs-dismiss="modal">Cancel</button>
						<button type="submit" class="btn adm-submit-btn px-4">
							<i class="ti ti-device-floppy me-1"></i>Save Changes
						</button>
					</div>
				</form>
			</div>
		</div>
	</div>

	<!-- Delete Confirm Modal -->
	<div class="modal fade" id="deleteAdminModal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-sm">
			<div class="modal-content adm-modal-content">
				<div class="modal-body text-center p-4">
					<span class="avatar avatar-xl bg-danger-transparent rounded-circle text-danger mb-3 d-inline-flex align-items-center justify-content-center">
						<i class="ti ti-trash-x fs-36"></i>
					</span>
					<h5 class="fw-bold mb-1">Delete Admin</h5>
					<p class="small text-muted mb-3">Remove login access for <strong id="deleteAdminLabel">this admin</strong>?</p>
					<div class="d-flex justify-content-center gap-2">
						<button type="button" class="btn btn-light border btn-sm px-3" data-bs-dismiss="modal">Cancel</button>
						<button type="button" class="btn btn-danger btn-sm px-3" id="confirmDeleteAdminBtn">Yes, Delete</button>
					</div>
				</div>
			</div>
		</div>
	</div>

	<!-- Toast Feedback -->
	<div class="adm-toast-wrap d-none" id="adminToastWrap">
		<div class="adm-toast-pill">
			<i class="ti ti-circle-check text-success fs-16"></i>
			<span id="adminToastMsg">Done</span>
		</div>
	</div>

	<script src="/js/client/client-admins.js" defer></script>
<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />
