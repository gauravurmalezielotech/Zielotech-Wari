<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<jsp:include page="/WEB-INF/views/fragments/header.jsp"><jsp:param name="pageTitle" value="Add City" /></jsp:include>
<jsp:include page="/WEB-INF/views/fragments/topbar.jsp" />
<jsp:include page="/WEB-INF/views/fragments/sidebar-client.jsp"><jsp:param name="activeMenu" value="cities" /></jsp:include>

<style>
	/* Corporate Navy-Indigo Theme (Matches Client Admin & Project Management) */
	.cc-brand-text {
		color: #4338ca !important;
	}
	.cc-nav-btn {
		background: #ffffff;
		color: #1e3a8a;
		border: 1.5px solid #c7d2fe;
		border-radius: 10px;
		font-weight: 600;
		font-size: 0.82rem;
		padding: 8px 14px;
		transition: all 0.18s ease;
	}
	.cc-nav-btn:hover {
		background: #eef2ff;
		color: #1e3a8a;
		border-color: #4338ca;
		transform: translateY(-1px);
	}

	/* KPI Cards */
	.cc-kpi-card {
		border: 1px solid #e2e8f0;
		border-radius: 14px;
		box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
		transition: transform 0.18s ease, box-shadow 0.18s ease;
	}
	.cc-kpi-card:hover {
		transform: translateY(-2px);
		box-shadow: 0 10px 22px rgba(15, 23, 42, 0.07);
	}
	.cc-kpi-icon {
		width: 46px;
		height: 46px;
		border-radius: 12px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 20px;
		flex-shrink: 0;
	}
	.cc-kpi-indigo  { background: #eef2ff; color: #4338ca; }
	.cc-kpi-emerald { background: #ecfdf5; color: #059669; }
	.cc-kpi-sky     { background: #eff6ff; color: #1d4ed8; }

	/* Main Cards */
	.cc-card {
		border: 1px solid #e2e8f0;
		border-radius: 16px;
		overflow: hidden;
		box-shadow: 0 6px 20px rgba(15, 23, 42, 0.05);
		background: #ffffff;
	}
	.cc-card-header-grad {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4338ca 100%);
		color: #ffffff;
		padding: 15px 22px;
	}
	.cc-header-icon {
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
	.cc-card .form-label {
		font-size: 0.78rem;
		font-weight: 600;
		color: #334155;
		margin-bottom: 5px;
	}
	.cc-card .form-control,
	.cc-card .form-select {
		font-size: 0.86rem;
		padding: 8px 12px;
		border-radius: 9px;
		border-color: #cbd5e1;
	}
	.cc-card .form-control:focus,
	.cc-card .form-select:focus {
		border-color: #4338ca;
		box-shadow: 0 0 0 3px rgba(67, 56, 202, 0.12);
	}
	.cc-readonly-field {
		background-color: #f1f5f9 !important;
		border-color: #dbeafe !important;
		color: #1e293b !important;
		font-weight: 600;
		cursor: not-allowed;
	}
	.cc-auto-tag {
		font-size: 0.68rem;
		font-weight: 600;
		color: #6366f1;
		background: #eef2ff;
		padding: 1px 6px;
		border-radius: 4px;
		margin-left: 4px;
	}

	/* Manual City Mode Toggle Pill */
	.cc-manual-toggle-btn {
		border: 1px solid #c7d2fe;
		background: #eef2ff;
		color: #3730a3;
		border-radius: 999px;
		padding: 2px 10px;
		font-size: 0.72rem;
		font-weight: 600;
		display: inline-flex;
		align-items: center;
		gap: 4px;
		cursor: pointer;
		transition: all 0.16s ease;
	}
	.cc-manual-toggle-btn:hover {
		background: #4338ca;
		color: #ffffff;
		border-color: #4338ca;
	}
	.cc-manual-toggle-btn.is-manual {
		background: #f0fdfa;
		color: #0f766e;
		border-color: #99f6e4;
	}
	.cc-manual-toggle-btn.is-manual:hover {
		background: #0d9488;
		color: #ffffff;
		border-color: #0d9488;
	}

	/* Buttons */
	.cc-submit-btn {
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
	.cc-submit-btn:hover {
		color: #ffffff;
		transform: translateY(-1px);
		box-shadow: 0 10px 22px rgba(30, 58, 138, 0.3);
	}

	/* Table Styling */
	.cc-table thead th {
		background: #f8fafc;
		color: #475569;
		font-size: 0.73rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		border-bottom: 1px solid #e2e8f0;
		padding: 12px 15px;
	}
	.cc-table tbody td {
		padding: 13px 15px;
		vertical-align: middle;
		border-color: #f1f5f9;
	}
	.cc-table tbody tr:hover {
		background: #f8fafc;
	}
	.cc-city-badge {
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
	.cc-code-tag {
		font-size: 11px;
		font-weight: 600;
		color: #4338ca;
		background: #eef2ff;
		border: 1px solid #c7d2fe;
		border-radius: 5px;
		padding: 1px 6px;
		display: inline-block;
	}
	.cc-count-pill {
		background: #eef2ff;
		color: #4338ca;
		border: 1px solid #c7d2fe;
		font-size: 0.74rem;
		font-weight: 700;
		padding: 3px 9px;
		border-radius: 999px;
	}

	/* Inline Active / Inactive Toggle Switch */
	.cc-status-toggle {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		cursor: pointer;
		user-select: none;
		margin: 0;
	}
	.cc-status-toggle input {
		position: absolute;
		opacity: 0;
		width: 0;
		height: 0;
	}
	.cc-toggle-slider {
		position: relative;
		width: 40px;
		height: 22px;
		background: #cbd5e1;
		border-radius: 999px;
		transition: background-color 0.2s ease;
		flex-shrink: 0;
	}
	.cc-toggle-slider::after {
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
	.cc-status-toggle input:checked + .cc-toggle-slider {
		background: #10b981;
	}
	.cc-status-toggle input:checked + .cc-toggle-slider::after {
		transform: translateX(18px);
	}
	.cc-toggle-label {
		font-size: 11.5px;
		font-weight: 700;
		min-width: 50px;
	}
	.cc-toggle-label.is-active   { color: #059669; }
	.cc-toggle-label.is-inactive { color: #dc2626; }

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
	.action-btn-delete {
		background: #fef2f2;
		color: #dc2626;
		border: 1px solid #fecaca;
	}
	.action-btn-delete:hover { background: #dc2626; color: #ffffff; }

	/* Modals & Detail Tiles */
	.cc-modal-content {
		border: none;
		border-radius: 16px;
		overflow: hidden;
		box-shadow: 0 24px 50px rgba(15, 23, 42, 0.22);
	}
	.cc-modal-close {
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
	.cc-modal-close:hover { background: rgba(255, 255, 255, 0.25); }
	.cc-detail-tile {
		background: #f8fafc;
		border: 1px solid #e2e8f0;
		border-radius: 10px;
		padding: 10px 12px;
		display: flex;
		align-items: center;
		gap: 10px;
		height: 100%;
	}
	.cc-detail-icon {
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
	.cc-detail-label {
		font-size: 0.68rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: #64748b;
		display: block;
		line-height: 1.1;
		margin-bottom: 2px;
	}
	.cc-detail-val {
		font-size: 0.85rem;
		font-weight: 700;
		color: #0f172a;
		display: block;
		word-break: break-word;
	}

	/* Toast Notification */
	.cc-toast-wrap {
		position: fixed;
		bottom: 24px;
		right: 24px;
		z-index: 1090;
	}
	.cc-toast-pill {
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
				<h4 class="fw-bold">Add City</h4>
				<h6>Select Superadmin-assigned cities or enter a new city manually for <span id="ccVendorLabel" class="fw-semibold cc-brand-text">your organization</span></h6>
			</div>
			<div class="page-btn">
				<a href="/client/sites" class="btn cc-nav-btn d-inline-flex align-items-center gap-1">
					<i class="ti ti-map-pin-plus fs-15"></i>
					<span>Next: Add Site Details</span>
				</a>
			</div>
		</div>
		<!-- /Page Header -->

		<!-- KPI Summary Row -->
		<div class="row g-3 mb-4">
			<div class="col-md-4 d-flex">
				<div class="card cc-kpi-card flex-fill mb-0">
					<div class="card-body d-flex align-items-center gap-3 py-3">
						<span class="cc-kpi-icon cc-kpi-indigo"><i class="ti ti-map-2"></i></span>
						<div>
							<p class="fs-12 fw-medium text-muted mb-0">Available Master Cities</p>
							<h4 class="fw-bold mb-0 text-dark" id="kpiSuperadminCities">0</h4>
						</div>
					</div>
				</div>
			</div>

			<div class="col-md-4 d-flex">
				<div class="card cc-kpi-card flex-fill mb-0">
					<div class="card-body d-flex align-items-center gap-3 py-3">
						<span class="cc-kpi-icon cc-kpi-emerald"><i class="ti ti-map-pin-check"></i></span>
						<div>
							<p class="fs-12 fw-medium text-muted mb-0">Active Operational Cities</p>
							<h4 class="fw-bold mb-0 text-dark" id="kpiActiveCities">0</h4>
						</div>
					</div>
				</div>
			</div>

			<div class="col-md-4 d-flex">
				<div class="card cc-kpi-card flex-fill mb-0">
					<div class="card-body d-flex align-items-center gap-3 py-3">
						<span class="cc-kpi-icon cc-kpi-sky"><i class="ti ti-briefcase"></i></span>
						<div>
							<p class="fs-12 fw-medium text-muted mb-0">Projects Covered</p>
							<h4 class="fw-bold mb-0 text-dark" id="kpiProjectsCovered">0</h4>
						</div>
					</div>
				</div>
			</div>
		</div>
		<!-- /KPI Summary Row -->

		<!-- Select or Manually Add City Form Card -->
		<div class="cc-card mb-4">
			<div class="cc-card-header-grad d-flex align-items-center gap-3">
				<span class="cc-header-icon"><i class="ti ti-map-pin"></i></span>
				<div>
					<h5 class="text-white fw-bold mb-0" style="font-size: 1rem;">Map City to Operations</h5>
					<p class="mb-0" style="font-size: 0.75rem; color: #cbd5e1;">Pick from Superadmin dropdown or type a new city manually — new cities sync automatically to both portals</p>
				</div>
			</div>

			<div class="p-4">
				<div id="ccNoProjectsNotice" class="alert alert-warning d-none py-2 px-3 small mb-3">
					<i class="ti ti-alert-triangle me-1"></i>No projects are assigned by Superadmin to this vendor yet. Assign a project under <strong>Superadmin &rarr; Project Management</strong> first.
				</div>

				<div id="ccNoCitiesNotice" class="alert alert-info d-none py-2 px-3 small mb-3">
					<i class="ti ti-info-circle me-1"></i>No cities exist in Superadmin for this project yet. Type a city name manually below — it will be saved to both Vendor and Superadmin dropdowns.
				</div>

				<form id="ccCityForm" novalidate>
					<div class="row g-3">
						<!-- Row 1: Project Name & City Name (Dropdown OR Manual Input) -->
						<div class="col-md-6">
							<label class="form-label" for="ccProject">Project Name <span class="text-danger">*</span></label>
							<select id="ccProject" class="form-select" required>
								<option value="">Select Assigned Project</option>
							</select>
							<div class="invalid-feedback" id="ccProjectErr">Please select a project assigned by Superadmin.</div>
						</div>

						<div class="col-md-6">
							<div class="d-flex align-items-center justify-content-between mb-1">
								<label class="form-label mb-0" for="ccCitySelect" id="ccCityFieldLabel">City Name <span class="text-danger">*</span></label>
								<button type="button" class="cc-manual-toggle-btn d-none" id="ccToggleManualBtn">
									<i class="ti ti-pencil-plus"></i><span>Type Manually</span>
								</button>
							</div>

							<!-- Dropdown Mode -->
							<select id="ccCitySelect" class="form-select" disabled required>
								<option value="">Select Project first</option>
							</select>

							<!-- Manual Input Mode -->
							<div id="ccManualCityWrap" class="d-none">
								<input type="text" id="ccManualCityName" class="form-control" placeholder="e.g. Shikrapur / Perne Phata / Lonikand">
								<small class="text-muted d-block mt-1" style="font-size: 0.72rem;">
									<i class="ti ti-refresh text-primary me-1"></i>Automatically appears in both Vendor &amp; Superadmin dropdowns next time
								</small>
							</div>

							<div class="invalid-feedback d-block d-none" id="ccCitySelectErr">Please select or enter a city name.</div>
						</div>

						<!-- Row 2: State, District, Taluka (Auto-filled from Superadmin) -->
						<div class="col-md-4">
							<label class="form-label" for="ccState">State <span class="cc-auto-tag">Auto</span></label>
							<input type="text" id="ccState" class="form-control cc-readonly-field" placeholder="Auto-filled" readonly>
						</div>

						<div class="col-md-4">
							<label class="form-label" for="ccDistrict">District <span class="cc-auto-tag">Auto</span></label>
							<input type="text" id="ccDistrict" class="form-control cc-readonly-field" placeholder="Auto-filled" readonly>
						</div>

						<div class="col-md-4">
							<label class="form-label" for="ccTaluka">Taluka <span class="cc-auto-tag">Auto</span></label>
							<input type="text" id="ccTaluka" class="form-control cc-readonly-field" placeholder="Auto-filled" readonly>
						</div>

						<!-- Submit -->
						<div class="col-12 d-flex align-items-center gap-2 pt-1">
							<button type="submit" class="btn cc-submit-btn d-inline-flex align-items-center gap-1" id="ccSubmitBtn">
								<i class="ti ti-plus fs-16"></i>
								<span>Add City</span>
							</button>
							<button type="button" class="btn btn-light border px-3" id="ccResetBtn">Reset</button>
						</div>
					</div>
				</form>
			</div>
		</div>
		<!-- /Select or Manually Add City Form Card -->

		<!-- Mapped Cities Table Card -->
		<div class="cc-card">
			<div class="p-3 px-4 border-bottom d-flex align-items-center justify-content-between flex-wrap gap-2">
				<div class="d-flex align-items-center gap-2">
					<h5 class="fw-bold mb-0 text-dark" style="font-size: 0.98rem;">Mapped Cities</h5>
					<span class="cc-count-pill" id="ccCount">0</span>
				</div>
				<div class="d-flex align-items-center gap-2 flex-wrap">
					<div class="input-group input-group-sm" style="width: 210px;">
						<span class="input-group-text bg-white border-end-0 text-muted"><i class="ti ti-search"></i></span>
						<input type="text" id="ccSearchInput" class="form-control border-start-0" placeholder="Search city, project, taluka...">
					</div>
					<select id="ccProjectFilter" class="form-select form-select-sm" style="width: 185px;">
						<option value="ALL">All Projects</option>
					</select>
					<select id="ccStatusFilter" class="form-select form-select-sm" style="width: 130px;">
						<option value="ALL">All Status</option>
						<option value="Active">Active</option>
						<option value="Inactive">Inactive</option>
					</select>
				</div>
			</div>

			<div class="table-responsive">
				<table class="table cc-table mb-0">
					<thead>
						<tr>
							<th style="width: 50px;">#</th>
							<th>City Name</th>
							<th>Project Name &amp; Code</th>
							<th>State / District / Taluka</th>
							<th>Status</th>
							<th class="text-end" style="width: 100px;">Actions</th>
						</tr>
					</thead>
					<tbody id="ccTableBody"></tbody>
				</table>
			</div>
		</div>
		<!-- /Mapped Cities Table Card -->

	</div>

	<!-- View City Modal -->
	<div class="modal fade" id="viewClientCityModal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered">
			<div class="modal-content cc-modal-content">
				<div id="viewClientCityBody"></div>
				<div class="modal-footer bg-light border-top py-2 px-4">
					<button type="button" class="btn btn-light border btn-sm px-3" data-bs-dismiss="modal">Close</button>
				</div>
			</div>
		</div>
	</div>

	<!-- Delete Confirm Modal -->
	<div class="modal fade" id="deleteClientCityModal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-sm">
			<div class="modal-content cc-modal-content">
				<div class="modal-body text-center p-4">
					<span class="avatar avatar-xl bg-danger-transparent rounded-circle text-danger mb-3 d-inline-flex align-items-center justify-content-center">
						<i class="ti ti-trash-x fs-36"></i>
					</span>
					<h5 class="fw-bold mb-1">Remove City</h5>
					<p class="small text-muted mb-3">Remove <strong id="deleteCityLabel">this city</strong> from your active list? You can re-add it from the dropdown anytime.</p>
					<div class="d-flex justify-content-center gap-2">
						<button type="button" class="btn btn-light border btn-sm px-3" data-bs-dismiss="modal">Cancel</button>
						<button type="button" class="btn btn-danger btn-sm px-3" id="confirmDeleteCityBtn">Yes, Remove</button>
					</div>
				</div>
			</div>
		</div>
	</div>

	<!-- Toast Notification -->
	<div class="cc-toast-wrap d-none" id="ccToastWrap">
		<div class="cc-toast-pill">
			<i class="ti ti-circle-check text-success fs-16"></i>
			<span id="ccToastMsg">Saved</span>
		</div>
	</div>

	<script src="/js/client/client-cities.js?v=5" defer></script>
<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />
