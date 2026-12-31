<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<jsp:include page="/WEB-INF/views/fragments/header.jsp"><jsp:param name="pageTitle" value="Add Project" /></jsp:include>
<jsp:include page="/WEB-INF/views/fragments/topbar.jsp" />
<jsp:include page="/WEB-INF/views/fragments/sidebar-client.jsp"><jsp:param name="activeMenu" value="projects" /></jsp:include>

<style>
	/* ==================== VIBRANT HERO BANNER ==================== */
	.cp-hero-banner {
		background:
			radial-gradient(circle at 86% 18%, rgba(129, 140, 248, 0.45) 0%, transparent 46%),
			radial-gradient(circle at 12% 88%, rgba(14, 165, 233, 0.28) 0%, transparent 44%),
			linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 52%, #4f46e5 100%);
		border-radius: 18px;
		padding: 22px 26px;
		color: #ffffff;
		position: relative;
		overflow: hidden;
		box-shadow: 0 16px 34px rgba(30, 58, 138, 0.2);
		border: 1px solid rgba(255, 255, 255, 0.12);
	}
	.cp-hero-banner::before {
		content: "";
		position: absolute;
		inset: 0;
		background-image: radial-gradient(rgba(255, 255, 255, 0.09) 1px, transparent 1px);
		background-size: 20px 20px;
		pointer-events: none;
	}
	.cp-hero-inner {
		position: relative;
		z-index: 2;
	}
	.cp-vendor-pill {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		background: rgba(255, 255, 255, 0.16);
		backdrop-filter: blur(8px);
		border: 1px solid rgba(255, 255, 255, 0.26);
		color: #ffffff;
		font-size: 0.76rem;
		font-weight: 700;
		padding: 4px 12px;
		border-radius: 999px;
	}
	.cp-hero-glass-btn {
		background: rgba(255, 255, 255, 0.14);
		color: #ffffff;
		border: 1px solid rgba(255, 255, 255, 0.3);
		border-radius: 10px;
		font-weight: 600;
		font-size: 0.82rem;
		padding: 8px 15px;
		transition: all 0.18s ease;
	}
	.cp-hero-glass-btn:hover {
		background: rgba(255, 255, 255, 0.26);
		color: #ffffff;
		transform: translateY(-1px);
	}
	.cp-hero-next-btn {
		background: linear-gradient(135deg, #10b981 0%, #059669 100%);
		color: #ffffff;
		border: none;
		border-radius: 10px;
		font-weight: 700;
		font-size: 0.82rem;
		padding: 9px 16px;
		box-shadow: 0 8px 18px rgba(16, 185, 129, 0.34);
		transition: all 0.18s ease;
	}
	.cp-hero-next-btn:hover {
		color: #ffffff;
		filter: brightness(1.06);
		transform: translateY(-1px);
	}

	/* ==================== FORM CARD ==================== */
	.cp-card {
		border: 1px solid #dbe2ea;
		border-radius: 16px;
		overflow: hidden;
		box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
		background: #ffffff;
	}
	.cp-card-header-grad {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4f46e5 100%);
		color: #ffffff;
		padding: 16px 24px;
	}
	.cp-header-icon {
		width: 40px;
		height: 40px;
		border-radius: 11px;
		background: rgba(255, 255, 255, 0.16);
		border: 1px solid rgba(255, 255, 255, 0.28);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 20px;
		color: #ffffff;
		flex-shrink: 0;
	}
	.cp-card .form-label {
		font-size: 0.78rem;
		font-weight: 700;
		color: #334155;
		margin-bottom: 5px;
	}
	.cp-card .form-control,
	.cp-card .form-select {
		font-size: 0.86rem;
		padding: 9px 12px;
		border-radius: 9px;
		border-color: #cbd5e1;
	}
	.cp-card .form-control:focus,
	.cp-card .form-select:focus {
		border-color: #4f46e5;
		box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.14);
	}
	.cp-readonly-field {
		background: linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%) !important;
		border-color: #c7d2fe !important;
		color: #1e293b !important;
		font-weight: 700;
		cursor: not-allowed;
	}
	.cp-auto-tag {
		font-size: 0.67rem;
		font-weight: 700;
		color: #4338ca;
		background: #e0e7ff;
		padding: 1px 6px;
		border-radius: 4px;
		margin-left: 4px;
	}

	/* Auto-filled Services Display Box */
	.cp-services-display {
		min-height: 46px;
		background: linear-gradient(135deg, #f8fafc 0%, #f0f9ff 100%);
		border: 1px solid #bae6fd;
		border-radius: 11px;
		padding: 9px 13px;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 7px;
	}
	.cp-service-pill {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		font-size: 11.5px;
		font-weight: 700;
		padding: 4px 10px;
		border-radius: 7px;
		background: #e0f2fe;
		color: #0369a1;
		border: 1px solid #7dd3fc;
		white-space: nowrap;
	}
	.cp-service-pill.svc-violet  { background: #f3e8ff; color: #7e22ce; border-color: #d8b4fe; }
	.cp-service-pill.svc-rose    { background: #ffe4e6; color: #be123c; border-color: #fda4af; }
	.cp-service-pill.svc-indigo  { background: #e0e7ff; color: #3730a3; border-color: #a5b4fc; }
	.cp-service-pill.svc-amber   { background: #fef3c7; color: #b45309; border-color: #fcd34d; }
	.cp-service-pill.svc-emerald { background: #d1fae5; color: #047857; border-color: #6ee7b7; }

	/* Highlighted Supervisor Panel */
	.cp-supervisor-panel {
		background: linear-gradient(135deg, #f8fafc 0%, #ecfdf5 100%);
		border: 1px solid #a7f3d0;
		border-radius: 12px;
		padding: 16px 18px;
	}
	.cp-input-group .input-group-text {
		background: #ffffff;
		border-color: #a7f3d0;
		color: #059669;
		border-radius: 9px 0 0 9px;
	}
	.cp-input-group .form-control {
		border-radius: 0 9px 9px 0;
	}

	/* Update Button */
	.cp-submit-btn {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 55%, #4f46e5 100%);
		border: none;
		color: #ffffff;
		border-radius: 10px;
		padding: 9px 22px;
		font-weight: 700;
		font-size: 0.86rem;
		box-shadow: 0 8px 18px rgba(30, 58, 138, 0.26);
		transition: transform 0.16s ease, box-shadow 0.16s ease, opacity 0.16s ease;
	}
	.cp-submit-btn:hover:not(:disabled) {
		color: #ffffff;
		transform: translateY(-1px);
		box-shadow: 0 12px 24px rgba(30, 58, 138, 0.34);
	}
	.cp-submit-btn:disabled {
		opacity: 0.52;
		cursor: not-allowed;
		box-shadow: none;
	}

	/* Change Status Pill */
	.cp-change-hint {
		font-size: 0.78rem;
		font-weight: 600;
		padding: 5px 11px;
		border-radius: 999px;
		display: inline-flex;
		align-items: center;
		gap: 5px;
		background: #f1f5f9;
		color: #64748b;
		border: 1px solid #e2e8f0;
	}
	.cp-change-hint.has-changes {
		background: #ecfdf5;
		color: #047857;
		border-color: #a7f3d0;
	}

	/* ==================== UPDATED FIELDS POPUP MODAL ==================== */
	.cp-modal-content {
		border: none;
		border-radius: 18px;
		overflow: hidden;
		box-shadow: 0 28px 60px rgba(15, 23, 42, 0.28);
	}
	.cp-modal-hero {
		background: linear-gradient(135deg, #064e3b 0%, #059669 58%, #10b981 100%);
		color: #ffffff;
		padding: 18px 22px;
	}
	.cp-modal-close {
		width: 32px;
		height: 32px;
		border-radius: 8px;
		border: 1px solid rgba(255, 255, 255, 0.28);
		background: rgba(255, 255, 255, 0.14);
		color: #ffffff;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}
	.cp-modal-close:hover { background: rgba(255, 255, 255, 0.28); }
	.cp-diff-row {
		background: #f8fafc;
		border: 1px solid #e2e8f0;
		border-left: 3.5px solid #10b981;
		border-radius: 10px;
		padding: 10px 13px;
	}
	.cp-diff-field {
		font-size: 0.72rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: #475569;
		margin-bottom: 4px;
	}
	.cp-diff-old {
		font-size: 0.8rem;
		color: #94a3b8;
		text-decoration: line-through;
	}
	.cp-diff-new {
		font-size: 0.86rem;
		font-weight: 700;
		color: #047857;
	}

	/* Toast Notification */
	.cp-toast-wrap {
		position: fixed;
		bottom: 24px;
		right: 24px;
		z-index: 1090;
	}
	.cp-toast-pill {
		background: linear-gradient(135deg, #0b1f3a, #1e3a8a);
		color: #ffffff;
		padding: 10px 16px;
		border-radius: 10px;
		font-size: 0.83rem;
		font-weight: 600;
		box-shadow: 0 12px 28px rgba(15, 23, 42, 0.3);
		display: inline-flex;
		align-items: center;
		gap: 8px;
	}
</style>

<div class="page-wrapper">
	<div class="content">

		<!-- Executive Gradient Hero Banner -->
		<div class="cp-hero-banner mb-4">
			<div class="cp-hero-inner d-flex align-items-center justify-content-between flex-wrap gap-3">
				<div>
					<div class="d-flex align-items-center gap-2 flex-wrap mb-1">
						<h4 class="text-white fw-bold mb-0">Add Project</h4>
						<span class="cp-vendor-pill">
							<i class="ti ti-building-store"></i>
							<span id="cpVendorLabel">your organization</span>
						</span>
					</div>
					<p class="mb-0 small" style="color: #dbeafe;">
						Select a project to view details and update on-ground supervisor information
					</p>
				</div>

				<div class="d-flex align-items-center gap-2 flex-wrap">
					<a href="/client/all-projects" class="btn cp-hero-glass-btn d-inline-flex align-items-center gap-1">
						<i class="ti ti-folders fs-15"></i>
						<span>View All Projects</span>
					</a>
					<a href="/client/cities" class="btn cp-hero-next-btn d-inline-flex align-items-center gap-1">
						<i class="ti ti-map-pin fs-15"></i>
						<span>Next: Add City</span>
						<i class="ti ti-arrow-right fs-14"></i>
					</a>
				</div>
			</div>
		</div>
		<!-- /Executive Gradient Hero Banner -->

		<!-- Project & Supervisor Form Card -->
		<div class="cp-card">
			<div class="cp-card-header-grad d-flex align-items-center justify-content-between flex-wrap gap-2">
				<div class="d-flex align-items-center gap-3">
					<span class="cp-header-icon"><i class="ti ti-briefcase-2"></i></span>
					<div>
						<h5 class="text-white fw-bold mb-0" style="font-size: 1rem;" id="cpFormTitle">Project &amp; Supervisor Details</h5>
						<p class="mb-0" style="font-size: 0.75rem; color: #dbeafe;">Choose a project below to auto-fill code, event, location &amp; services, then update supervisor details</p>
					</div>
				</div>
			</div>

			<div class="p-4">
				<div id="cpNoAssignedNotice" class="alert alert-warning d-none py-2 px-3 small mb-3">
					<i class="ti ti-alert-triangle me-1"></i>No projects are currently available for your organization. Please contact your account administrator to enable projects.
				</div>

				<form id="cpProjectForm" novalidate>
					<div class="row g-3">
						<!-- Row 1: Project Name (Dropdown), Project Code (Auto), Event Name (Auto) -->
						<div class="col-md-5">
							<label class="form-label" for="cpProjectSelect">Project Name <span class="text-danger">*</span></label>
							<select id="cpProjectSelect" class="form-select" required>
								<option value="">Select Project</option>
							</select>
							<div class="invalid-feedback" id="cpProjectSelectErr">Please select a project.</div>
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
								<span class="text-muted small">Select a project above to view included services</span>
							</div>
						</div>

						<!-- Row 4: Supervisor Name & Contact No -->
						<div class="col-12">
							<div class="cp-supervisor-panel">
								<div class="row g-3">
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
								</div>
							</div>
						</div>

						<!-- Actions -->
						<div class="col-12 d-flex align-items-center justify-content-between flex-wrap gap-2 pt-1">
							<div class="d-flex align-items-center gap-2 flex-wrap">
								<button type="submit" class="btn cp-submit-btn d-inline-flex align-items-center gap-1" id="cpSubmitBtn" disabled>
									<i class="ti ti-device-floppy fs-16"></i>
									<span>Update Project</span>
								</button>
								<button type="button" class="btn btn-light border px-3" id="cpResetBtn">Reset</button>
							</div>
							<span class="cp-change-hint" id="cpChangeHint">
								<i class="ti ti-info-circle"></i>
								<span>Select a project and edit fields to enable update</span>
							</span>
						</div>
					</div>
				</form>
			</div>
		</div>
		<!-- /Project & Supervisor Form Card -->

	</div>

	<!-- ==================== UPDATED FIELDS CONFIRMATION POPUP ==================== -->
	<div class="modal fade" id="cpUpdateSuccessModal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered">
			<div class="modal-content cp-modal-content">
				<div class="cp-modal-hero d-flex align-items-center justify-content-between gap-3">
					<div class="d-flex align-items-center gap-3">
						<span class="cp-header-icon"><i class="ti ti-circle-check"></i></span>
						<div>
							<h5 class="text-white fw-bold mb-0">Project Updated Successfully</h5>
							<p class="mb-0" style="font-size: 0.75rem; color: #d1fae5;" id="cpUpdatedProjectName">Project Name</p>
						</div>
					</div>
					<button type="button" class="cp-modal-close" data-bs-dismiss="modal" aria-label="Close">
						<i class="ti ti-x"></i>
					</button>
				</div>

				<div class="modal-body p-4">
					<p class="small text-muted mb-3">The following fields have been updated:</p>
					<div class="d-flex flex-column gap-2" id="cpUpdatedFieldsList"></div>
					<div class="mt-3 pt-2 border-top d-flex align-items-center justify-content-between small text-muted">
						<span><i class="ti ti-clock me-1"></i>Updated At</span>
						<strong class="text-dark" id="cpUpdatedTimestamp">-</strong>
					</div>
				</div>

				<div class="modal-footer bg-light border-top d-flex justify-content-between py-2 px-4">
					<a href="/client/all-projects" class="btn btn-outline-primary btn-sm px-3">
						<i class="ti ti-folders me-1"></i>View All Projects
					</a>
					<button type="button" class="btn cp-submit-btn btn-sm py-1 px-4" data-bs-dismiss="modal">OK</button>
				</div>
			</div>
		</div>
	</div>
	<!-- /UPDATED FIELDS CONFIRMATION POPUP -->

	<!-- Toast Feedback -->
	<div class="cp-toast-wrap d-none" id="cpToastWrap">
		<div class="cp-toast-pill">
			<i class="ti ti-info-circle text-warning fs-16"></i>
			<span id="cpToastMsg">No changes made</span>
		</div>
	</div>

	<script src="/js/client/client-projects.js?v=4" defer></script>
<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />
