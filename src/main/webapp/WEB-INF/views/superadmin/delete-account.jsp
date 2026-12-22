<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>

<%-- 1. Header --%>
<jsp:include page="/WEB-INF/views/fragments/header.jsp">
	<jsp:param name="pageTitle" value="Delete Account Requests" />
</jsp:include>

<%-- 2. Top Bar --%>
<jsp:include page="/WEB-INF/views/fragments/topbar.jsp" />

<%-- 3. Left Sidebar --%>
<jsp:include page="/WEB-INF/views/fragments/sidebar-superadmin.jsp">
	<jsp:param name="activeMenu" value="delete-account" />
</jsp:include>

<style>
	/* Corporate Modals (Matches ZP, Vendor, User & Role Theme) */
	.del-modal-dialog {
		max-width: 680px;
	}
	.del-modal-content {
		border: none;
		border-radius: 16px;
		overflow: hidden;
		box-shadow: 0 24px 50px rgba(15, 23, 42, 0.2);
	}
	.del-modal-header {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4338ca 100%);
		color: #ffffff;
		padding: 14px 22px;
		border-bottom: none;
	}
	.del-modal-header .modal-title {
		color: #ffffff;
		font-size: 1.05rem;
		font-weight: 700;
		margin: 0;
	}
	.del-modal-header .modal-sub {
		font-size: 0.76rem;
		color: #cbd5e1;
		margin: 2px 0 0;
	}
	.del-header-icon {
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
	.del-close-btn {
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
	.del-close-btn:hover {
		background: rgba(255, 255, 255, 0.25);
	}
	.del-modal-body {
		padding: 18px 22px 16px;
		background: #ffffff;
	}
	.del-modal-footer {
		background: #f8fafc;
		border-top: 1px solid #e2e8f0;
		padding: 12px 22px;
	}

	/* Table Avatars & Portal Pills */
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
	.action-btn-reject {
		background: #f0fdfa;
		color: #0f766e;
		border: 1px solid #99f6e4;
	}
	.action-btn-reject:hover {
		background: #0f766e;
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

	/* Executive Detail Hero & Info Tiles */
	.del-detail-hero {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4338ca 100%);
		color: #ffffff;
		padding: 18px 22px;
	}
	.del-detail-avatar {
		width: 54px;
		height: 54px;
		border-radius: 14px;
		background: rgba(255, 255, 255, 0.16);
		border: 1.5px solid rgba(255, 255, 255, 0.3);
		color: #ffffff;
		font-size: 1.15rem;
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
	.reason-box {
		background: #fffbeb;
		border: 1px solid #fde68a;
		border-left: 3.5px solid #d97706;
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
					<h4 class="fw-bold">Delete Account Requests</h4>
					<h6>Review, reject, or approve user account deletion requests</h6>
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
					<a href="javascript:void(0);" data-bs-toggle="tooltip" data-bs-placement="top" title="Print" onclick="window.print()">
						<i class="ti ti-printer"></i>
					</a>
				</li>
				<li>
					<a href="javascript:void(0);" data-bs-toggle="tooltip" data-bs-placement="top" title="Refresh" onclick="resetRequestFilters()">
						<i class="ti ti-refresh"></i>
					</a>
				</li>
				<li>
					<a href="javascript:void(0);" data-bs-toggle="tooltip" data-bs-placement="top" title="Collapse" id="collapse-header">
						<i class="ti ti-chevron-up"></i>
					</a>
				</li>
			</ul>
		</div>
		<!-- /Page Header -->

		<!-- KPI Summary Row -->
		<div class="row">
			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="card flex-fill">
					<div class="card-body d-flex align-items-center justify-content-between">
						<div class="d-flex align-items-center overflow-hidden">
							<span class="avatar avatar-lg bg-primary flex-shrink-0">
								<i class="ti ti-file-alert fs-16"></i>
							</span>
							<div class="ms-2 overflow-hidden">
								<p class="fs-12 fw-medium mb-1 text-truncate">Total Requests</p>
								<h4 id="statTotalRequests">0</h4>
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
							<span class="avatar avatar-lg bg-warning flex-shrink-0">
								<i class="ti ti-clock-hour-4 fs-16"></i>
							</span>
							<div class="ms-2 overflow-hidden">
								<p class="fs-12 fw-medium mb-1 text-truncate">Pending Review</p>
								<h4 id="statPendingRequests">0</h4>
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
								<i class="ti ti-user-x fs-16"></i>
							</span>
							<div class="ms-2 overflow-hidden">
								<p class="fs-12 fw-medium mb-1 text-truncate">Deleted Accounts</p>
								<h4 id="statDeletedAccounts">0</h4>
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
							<span class="avatar avatar-lg bg-success flex-shrink-0">
								<i class="ti ti-user-check fs-16"></i>
							</span>
							<div class="ms-2 overflow-hidden">
								<p class="fs-12 fw-medium mb-1 text-truncate">Rejected / Kept</p>
								<h4 id="statRejectedRequests">0</h4>
							</div>
						</div>
						<div id="location-chart"></div>
					</div>
				</div>
			</div>
		</div>
		<!-- /KPI Summary Row -->

		<!-- Delete Requests List Card -->
		<div class="card">
			<div class="card-header d-flex align-items-center justify-content-between flex-wrap row-gap-3">
				<div class="search-set">
					<div class="input-group">
						<span class="input-group-text bg-white border-end-0">
							<i class="ti ti-search fs-14 text-muted"></i>
						</span>
						<input type="text" id="reqSearchInput" class="form-control border-start-0" placeholder="Search user, username, role, reason...">
					</div>
				</div>

				<div class="d-flex table-dropdown my-xl-auto right-content align-items-center flex-wrap gap-2">
					<select id="portalFilter" class="form-select form-select-sm" style="width: 150px;">
						<option value="ALL">All Portals</option>
						<option value="Superadmin">Superadmin</option>
						<option value="Client">Client</option>
						<option value="ZP">ZP</option>
					</select>

					<select id="statusFilter" class="form-select form-select-sm" style="width: 145px;">
						<option value="ALL">All Status</option>
						<option value="Pending">Pending</option>
						<option value="Deleted">Deleted</option>
						<option value="Rejected">Rejected</option>
					</select>

					<select id="sortFilter" class="form-select form-select-sm" style="width: 170px;">
						<option value="RECENT">Sort: Latest Request</option>
						<option value="ASC">Sort: Name (A - Z)</option>
						<option value="DESC">Sort: Name (Z - A)</option>
					</select>
				</div>
			</div>

			<div class="card-body p-0">
				<div class="table-responsive">
					<table class="table table-hover align-middle mb-0" id="deleteRequestsTable">
						<thead class="thead-light">
							<tr>
								<th class="no-sort" style="width: 42px;">
									<div class="form-check form-check-md">
										<input class="form-check-input" type="checkbox" id="select-all">
									</div>
								</th>
								<th>User Name</th>
								<th>Portal &amp; Role</th>
								<th>Requisition Date</th>
								<th>Delete Request Date</th>
								<th>Status</th>
								<th class="no-sort text-end">Actions</th>
							</tr>
						</thead>
						<tbody id="deleteRequestsTableBody"></tbody>
					</table>
				</div>
			</div>
		</div>
		<!-- /Delete Requests List Card -->

	</div>

	<!-- ==================== MODALS ==================== -->

	<!-- View Request Details Modal (Executive Card Design) -->
	<div class="modal fade" id="view-request" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered del-modal-dialog">
			<div class="modal-content del-modal-content">
				<div id="viewRequestBody"></div>
				<div class="modal-footer del-modal-footer d-flex justify-content-between">
					<button type="button" class="btn btn-light border px-3" data-bs-dismiss="modal">Close</button>
					<div class="d-flex gap-2" id="detailActionGroup">
						<button type="button" id="detailToRejectBtn" class="btn btn-outline-success px-3">
							<i class="ti ti-restore me-1"></i>Reject &amp; Keep
						</button>
						<button type="button" id="detailToDeleteBtn" class="btn btn-danger px-4">
							<i class="ti ti-trash me-1"></i>Approve Delete
						</button>
					</div>
				</div>
			</div>
		</div>
	</div>
	<!-- /View Request Details Modal -->

	<!-- Reject Request Modal (Keep Account Active) -->
	<div class="modal fade" id="reject-modal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered">
			<div class="modal-content del-modal-content">
				<div class="modal-header del-modal-header">
					<div class="d-flex align-items-center gap-3">
						<span class="del-header-icon"><i class="ti ti-user-check"></i></span>
						<div>
							<h4 class="modal-title">Reject Deletion Request</h4>
							<p class="modal-sub">Keep this user account active and close the request</p>
						</div>
					</div>
					<button type="button" class="del-close-btn" data-bs-dismiss="modal" aria-label="Close">
						<i class="ti ti-x"></i>
					</button>
				</div>
				<form id="rejectRequestForm">
					<div class="modal-body del-modal-body">
						<p class="small text-muted mb-3">
							You are rejecting the account deletion request for <strong class="text-dark" id="rejectUserName">this user</strong>.
						</p>
						<div>
							<label class="form-label fw-semibold small" for="rejectRemark">Admin Remark <span class="text-muted fw-normal">(Optional)</span></label>
							<textarea id="rejectRemark" class="form-control" rows="2" placeholder="e.g. Pending active project handover; account retained."></textarea>
						</div>
					</div>
					<div class="modal-footer del-modal-footer">
						<button type="button" class="btn btn-light border px-3 me-2" data-bs-dismiss="modal">Cancel</button>
						<button type="submit" class="btn btn-success px-4">
							<i class="ti ti-check me-1"></i>Confirm Reject
						</button>
					</div>
				</form>
			</div>
		</div>
	</div>
	<!-- /Reject Request Modal -->

	<!-- Approve & Delete Account Modal -->
	<div class="modal fade" id="delete_modal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-sm">
			<div class="modal-content del-modal-content">
				<div class="modal-body text-center p-4">
					<span class="avatar avatar-xl bg-danger-transparent rounded-circle text-danger mb-3">
						<i class="ti ti-trash-x fs-36"></i>
					</span>
					<h4 class="mb-1 fw-bold">Delete Account</h4>
					<p class="mb-3 small text-muted">
						Approve permanent deletion for <strong class="text-dark" id="deleteUserName">this account</strong>? This action cannot be undone.
					</p>
					<div class="d-flex justify-content-center gap-2">
						<button type="button" class="btn btn-light border" data-bs-dismiss="modal">Cancel</button>
						<button type="button" id="confirmDeleteBtn" class="btn btn-danger">Yes, Delete</button>
					</div>
				</div>
			</div>
		</div>
	</div>
	<!-- /Approve & Delete Account Modal -->

	<!-- Page Script -->
	<script src="/js/superadmin/delete-account.js" defer></script>

<%-- 4. Footer --%>
<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />
