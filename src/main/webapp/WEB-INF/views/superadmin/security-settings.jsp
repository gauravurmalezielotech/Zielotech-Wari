<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>

<%-- 1. Header --%>
<jsp:include page="/WEB-INF/views/fragments/header.jsp">
	<jsp:param name="pageTitle" value="System Settings" />
</jsp:include>

<%-- 2. Top Bar --%>
<jsp:include page="/WEB-INF/views/fragments/topbar.jsp" />

<%-- 3. Left Sidebar (highlights 'System Settings') --%>
<jsp:include page="/WEB-INF/views/fragments/sidebar-superadmin.jsp">
	<jsp:param name="activeMenu" value="settings" />
</jsp:include>

<style>
	/* Settings Inner Navigation Card */
	.settings-nav-card {
		border: 1px solid #e2e8f0;
		border-radius: 14px;
		overflow: hidden;
		box-shadow: 0 6px 20px rgba(15, 23, 42, 0.04);
	}
	.settings-nav-header {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4338ca 100%);
		color: #ffffff;
		padding: 14px 18px;
	}
	.settings-nav-group {
		font-size: 0.7rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: #94a3b8;
		padding: 12px 16px 6px;
	}
	.settings-nav-link {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 10px 16px;
		font-size: 0.86rem;
		font-weight: 500;
		color: #334155;
		text-decoration: none;
		border-left: 3px solid transparent;
		transition: all 0.18s ease;
	}
	.settings-nav-link:hover {
		background: #f8fafc;
		color: #1e3a8a;
	}
	.settings-nav-link.active {
		background: #eef2ff;
		color: #1e3a8a;
		font-weight: 600;
		border-left-color: #4338ca;
	}

	/* Corporate Hero Banner & Cards */
	.sec-hero-banner {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4338ca 100%);
		border-radius: 14px;
		padding: 18px 22px;
		color: #ffffff;
		box-shadow: 0 10px 26px rgba(15, 23, 42, 0.12);
	}
	.sec-score-badge {
		background: rgba(255, 255, 255, 0.14);
		border: 1px solid rgba(255, 255, 255, 0.24);
		border-radius: 12px;
		padding: 8px 14px;
		text-align: center;
		min-width: 112px;
	}
	.sec-panel-card {
		border: 1px solid #e2e8f0;
		border-radius: 14px;
		box-shadow: 0 6px 20px rgba(15, 23, 42, 0.04);
	}
	.sec-panel-card .form-label {
		font-size: 0.78rem;
		font-weight: 600;
		color: #334155;
		margin-bottom: 4px;
	}
	.sec-panel-card .form-control,
	.sec-panel-card .form-select {
		font-size: 0.86rem;
		padding: 8px 11px;
		border-radius: 8px;
		border-color: #cbd5e1;
	}
	.sec-panel-card .invalid-feedback {
		font-size: 0.72rem;
		margin-top: 2px;
	}
	/* Prevent DreamsPOS #phone padding collision */
	.sec-panel-card input[type="tel"] {
		padding-left: 11px !important;
	}
	.sec-item-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 14px;
		padding: 15px 20px;
		border-bottom: 1px solid #f1f5f9;
		transition: background 0.15s ease;
	}
	.sec-item-row:last-child {
		border-bottom: none;
	}
	.sec-item-row:hover {
		background: #fafbff;
	}
	.sec-item-icon {
		width: 42px;
		height: 42px;
		border-radius: 11px;
		background: #eef2ff;
		color: #4338ca;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 19px;
		flex-shrink: 0;
	}
	.sec-item-icon.danger {
		background: #fef2f2;
		color: #dc2626;
	}
	.sec-item-icon.success {
		background: #ecfdf5;
		color: #059669;
	}
	.integration-card {
		border: 1px solid #e2e8f0;
		border-radius: 12px;
		transition: box-shadow 0.2s ease, border-color 0.2s ease;
	}
	.integration-card:hover {
		border-color: #c7d2fe;
		box-shadow: 0 8px 20px rgba(67, 56, 202, 0.08);
	}

	/* Company & Branding Single-Upload Auto-Resizer */
	.brand-upload-bar {
		background: #f8fafc;
		border: 1.5px dashed #94a3b8;
		border-radius: 12px;
		padding: 16px 18px;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		transition: border-color 0.2s ease, background 0.2s ease;
	}
	.brand-upload-bar:hover {
		border-color: #4338ca;
		background: #f5f7ff;
	}
	.brand-asset-card {
		background: #ffffff;
		border: 1px solid #e2e8f0;
		border-radius: 12px;
		padding: 12px;
		height: 100%;
		display: flex;
		flex-direction: column;
	}
	.brand-preview-stage {
		height: 76px;
		border-radius: 9px;
		border: 1px solid #e2e8f0;
		background: #f8fafc;
		background-image:
			linear-gradient(45deg, #f1f5f9 25%, transparent 25%),
			linear-gradient(-45deg, #f1f5f9 25%, transparent 25%),
			linear-gradient(45deg, transparent 75%, #f1f5f9 75%),
			linear-gradient(-45deg, transparent 75%, #f1f5f9 75%);
		background-size: 12px 12px;
		background-position: 0 0, 0 6px, 6px -6px, -6px 0;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 10px;
		overflow: hidden;
		margin-bottom: 10px;
	}
	.brand-preview-dark {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 100%);
		background-image: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 100%);
		border-color: #1e3a8a;
	}
	.dark-auto-pill {
		background: rgba(255, 255, 255, 0.95);
		border-radius: 7px;
		padding: 4px 10px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
	}
	.brand-preview-stage img.header-logo-img {
		max-height: 44px;
		max-width: 100%;
		object-fit: contain;
	}
	.brand-preview-stage img.icon-square-img {
		width: 50px;
		height: 50px;
		object-fit: contain;
	}
	.browser-tab-mock {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		background: #ffffff;
		border: 1px solid #cbd5e1;
		border-radius: 8px 8px 0 0;
		padding: 6px 12px;
		box-shadow: 0 2px 6px rgba(15, 23, 42, 0.06);
		font-size: 11px;
		font-weight: 600;
		color: #334155;
		max-width: 100%;
	}
	.browser-tab-mock img {
		width: 18px;
		height: 18px;
		object-fit: contain;
		flex-shrink: 0;
	}
	.brand-asset-meta {
		font-size: 11px;
		color: #64748b;
	}

	/* Corporate Navy-Indigo Modals (Matches ZP, Vendor, User & Role Theme) */
	.sec-modal-dialog {
		max-width: 560px;
	}
	.sec-modal-wide {
		max-width: 720px;
	}
	.sec-modal-content {
		border: none;
		border-radius: 16px;
		overflow: hidden;
		box-shadow: 0 24px 50px rgba(15, 23, 42, 0.2);
	}
	.sec-modal-header {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4338ca 100%);
		color: #ffffff;
		padding: 14px 22px;
		border-bottom: none;
	}
	.sec-modal-header .modal-title {
		color: #ffffff;
		font-size: 1.02rem;
		font-weight: 700;
		margin: 0;
	}
	.sec-modal-header .modal-sub {
		font-size: 0.75rem;
		color: #cbd5e1;
		margin: 2px 0 0;
	}
	.sec-header-icon {
		width: 36px;
		height: 36px;
		border-radius: 10px;
		background: rgba(255, 255, 255, 0.14);
		border: 1px solid rgba(255, 255, 255, 0.22);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 18px;
		color: #ffffff;
		flex-shrink: 0;
	}
	.sec-close-btn {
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
	}
	.sec-close-btn:hover {
		background: rgba(255, 255, 255, 0.25);
	}
	.sec-modal-body {
		padding: 18px 22px 16px;
		background: #ffffff;
	}
	.sec-modal-body .form-label {
		font-size: 0.78rem;
		font-weight: 600;
		color: #334155;
		margin-bottom: 4px;
	}
	.sec-modal-body .form-control,
	.sec-modal-body .form-select {
		font-size: 0.86rem;
		padding: 8px 11px;
		border-radius: 8px;
		border-color: #cbd5e1;
	}
	.sec-modal-body .input-group .form-control {
		border-top-right-radius: 0;
		border-bottom-right-radius: 0;
	}
	.sec-modal-body .input-group .input-group-text {
		border-top-right-radius: 8px;
		border-bottom-right-radius: 8px;
		border-color: #cbd5e1;
		cursor: pointer;
	}
	.sec-modal-footer {
		background: #f8fafc;
		border-top: 1px solid #e2e8f0;
		padding: 12px 22px;
	}
	.pwd-strength-bar {
		height: 5px;
		border-radius: 999px;
		background: #e2e8f0;
		overflow: hidden;
		margin-top: 6px;
	}
	.pwd-strength-fill {
		height: 100%;
		width: 0%;
		transition: width 0.25s ease, background-color 0.25s ease;
	}
	/* Unified Appearance Studio (Layouts, Solid/Gradient Swatches & Custom Palette Creator) */
	.app-option-card {
		border: 2px solid #e2e8f0;
		border-radius: 11px;
		padding: 8px;
		cursor: pointer;
		transition: all 0.18s ease;
		background: #ffffff;
		text-align: center;
	}
	.app-option-card:hover {
		border-color: #94a3b8;
		transform: translateY(-1px);
	}
	.app-option-card.active {
		border-color: var(--portal-primary, #4338ca);
		box-shadow: 0 0 0 3px var(--portal-soft-bg, rgba(67, 56, 202, 0.15));
	}
	.app-layout-thumb {
		height: 54px;
		border-radius: 7px;
		overflow: hidden;
		margin-bottom: 6px;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.app-pill-btn {
		border: 1.5px solid #cbd5e1;
		border-radius: 9px;
		padding: 8px 14px;
		background: #ffffff;
		color: #334155;
		font-size: 0.82rem;
		font-weight: 600;
		cursor: pointer;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		transition: all 0.16s ease;
	}
	.app-pill-btn:hover {
		border-color: #94a3b8;
	}
	.app-pill-btn.active {
		border-color: var(--portal-primary, #4338ca);
		background: var(--portal-soft-bg, #eef2ff);
		color: var(--portal-primary, #4338ca);
	}
	.swatch-section-label {
		font-size: 0.68rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: #64748b;
		margin-bottom: 6px;
	}
	.swatch-grid {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 9px;
	}
	.swatch-circle {
		width: 32px;
		height: 32px;
		border-radius: 50%;
		border: 2.5px solid #ffffff;
		box-shadow: 0 0 0 1.5px #cbd5e1;
		cursor: pointer;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		color: #ffffff;
		font-size: 14px;
		padding: 0;
		transition: transform 0.15s ease, box-shadow 0.15s ease;
	}
	.swatch-circle.light-swatch {
		color: #0f172a;
	}
	.swatch-circle:hover,
	.swatch-circle.active {
		transform: scale(1.1);
	}
	.swatch-circle.active {
		box-shadow: 0 0 0 2.5px #0f172a;
	}
	.swatch-rect {
		width: 28px;
		height: 38px;
		border-radius: 7px;
		border: 2px solid #ffffff;
		box-shadow: 0 0 0 1.5px #cbd5e1;
		cursor: pointer;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		color: #ffffff;
		font-size: 13px;
		padding: 0;
		transition: transform 0.15s ease, box-shadow 0.15s ease;
	}
	.swatch-rect.light-swatch {
		color: #0f172a;
	}
	.swatch-rect:hover,
	.swatch-rect.active {
		transform: translateY(-2px);
	}
	.swatch-rect.active {
		box-shadow: 0 0 0 2.5px #0f172a;
	}

	/* Custom Color & Gradient Palette Creator Box */
	.custom-palette-box {
		background: #f8fafc;
		border: 1px solid #e2e8f0;
		border-radius: 10px;
		padding: 10px 12px;
		margin-top: 10px;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
	}
	.palette-mode-switch {
		display: inline-flex;
		border: 1px solid #cbd5e1;
		border-radius: 7px;
		overflow: hidden;
		background: #ffffff;
	}
	.palette-mode-btn {
		border: none;
		background: transparent;
		padding: 4px 10px;
		font-size: 11.5px;
		font-weight: 600;
		color: #475569;
		cursor: pointer;
		transition: all 0.15s ease;
	}
	.palette-mode-btn.active {
		background: var(--portal-primary, #4338ca);
		color: #ffffff;
	}
	.palette-picker-pill {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 3px 9px;
		border: 1px solid #cbd5e1;
		border-radius: 999px;
		background: #ffffff;
		font-size: 11.5px;
		font-weight: 600;
		color: #334155;
		cursor: pointer;
		margin: 0;
	}
	.palette-picker-pill input[type="color"] {
		width: 20px;
		height: 20px;
		border: none;
		padding: 0;
		background: transparent;
		cursor: pointer;
	}
	.palette-live-bar {
		height: 26px;
		min-width: 68px;
		border-radius: 6px;
		border: 1px solid rgba(15, 23, 42, 0.14);
		margin-left: auto;
	}

	
</style>

<!-- Page Wrapper (closed in footer.jsp) -->
<div class="page-wrapper">
	<div class="content">

		<!-- Page Header -->
		<div class="page-header">
			<div class="add-item d-flex">
				<div class="page-title">
					<h4 class="fw-bold">System Settings</h4>
					<h6>Manage portal security controls, company branding, and integrations</h6>
				</div>
			</div>
			<ul class="table-top-head">
				<li>
					<a href="javascript:void(0);" data-bs-toggle="tooltip" data-bs-placement="top" title="Refresh" onclick="location.reload()">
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

		<!-- Feedback Alert -->
		<div id="settingsAlert" class="alert alert-success alert-dismissible fade d-none align-items-center mb-3" role="alert">
			<i class="ti ti-circle-check fs-18 me-2"></i>
			<span id="settingsAlertText">Settings saved successfully.</span>
			<button type="button" class="btn-close" onclick="hideSettingsAlert()" aria-label="Close"></button>
		</div>

		<div class="row g-3">
			<!-- Left Settings Sub-Sidebar -->
			<div class="col-xl-3 col-lg-4">
				<div class="card settings-nav-card mb-0">
					<div class="settings-nav-header">
						<h5 class="text-white fw-bold mb-0 fs-16">
							<i class="ti ti-settings me-2"></i>System Settings
						</h5>
						<small style="color: #cbd5e1; font-size: 0.74rem;">Superadmin Portal Configuration</small>
					</div>
					<div class="pb-2">
						<div class="settings-nav-group">System &amp; Branding</div>
						<a href="javascript:void(0);" class="settings-nav-link active" id="navTabSecurity" onclick="switchSettingsTab('security')">
							<span><i class="ti ti-shield-lock me-2"></i>Security Settings</span>
							<i class="ti ti-chevron-right fs-14"></i>
						</a>
						<a href="javascript:void(0);" class="settings-nav-link" id="navTabCompany" onclick="switchSettingsTab('company')">
							<span><i class="ti ti-building me-2"></i>Company &amp; Branding</span>
							<i class="ti ti-chevron-right fs-14"></i>
						</a>
						<a href="javascript:void(0);" class="settings-nav-link" id="navTabAppearance" onclick="switchSettingsTab('appearance')">
						   <span><i class="ti ti-palette me-2"></i>Appearance</span>
						   <i class="ti ti-chevron-right fs-14"></i>
                        </a>
						
						<a href="javascript:void(0);" class="settings-nav-link" id="navTabIntegrations" onclick="switchSettingsTab('integrations')">
							<span><i class="ti ti-plug-connected me-2"></i>System Integrations</span>
							<i class="ti ti-chevron-right fs-14"></i>
						</a>

						<div class="settings-nav-group">Account &amp; Access</div>
						<a href="/superadmin/profile" class="settings-nav-link">
							<span><i class="ti ti-user-circle me-2"></i>Profile Settings</span>
							<i class="ti ti-external-link fs-13 text-muted"></i>
						</a>
						<a href="/superadmin/roles" class="settings-nav-link">
							<span><i class="ti ti-key me-2"></i>Roles &amp; Permissions</span>
							<i class="ti ti-external-link fs-13 text-muted"></i>
						</a>
						<a href="/superadmin/delete-account" class="settings-nav-link">
							<span><i class="ti ti-trash-x me-2"></i>Delete Account Requests</span>
							<i class="ti ti-external-link fs-13 text-muted"></i>
						</a>
					</div>
				</div>
			</div>
			<!-- /Left Settings Sub-Sidebar -->

			<!-- Right Main Content Area -->
			<div class="col-xl-9 col-lg-8">

				<!-- ==================== TAB 1: SECURITY SETTINGS ==================== -->
				<div id="tabPanelSecurity">
					<div class="sec-hero-banner d-flex align-items-center justify-content-between flex-wrap gap-3 mb-3">
						<div>
							<h5 class="text-white fw-bold mb-1">
								<i class="ti ti-shield-check me-2"></i>Security Settings
							</h5>
							<p class="mb-0 small" style="color: #cbd5e1;">
								Protect Superadmin, Client, and ZP portals with strong authentication and session controls.
							</p>
						</div>
						<div class="sec-score-badge">
							<div class="fw-bold fs-20 text-white" id="securityScoreText">100%</div>
							<div style="font-size: 11px; color: #cbd5e1;">Security Score</div>
						</div>
					</div>

					<div class="card sec-panel-card mb-0">
						<!-- 1. Password -->
						<div class="sec-item-row">
							<div class="d-flex align-items-center gap-3">
								<span class="sec-item-icon"><i class="ti ti-lock"></i></span>
								<div>
									<h6 class="fw-bold mb-0">Password</h6>
									<small class="text-muted">Last changed: <strong class="text-dark" id="lastPwdChangedText">14 Dec 2026, 10:30 AM</strong></small>
								</div>
							</div>
							<button type="button" class="btn btn-primary btn-sm px-3" data-bs-toggle="modal" data-bs-target="#change-password-modal">
								<i class="ti ti-edit me-1"></i>Change Password
							</button>
						</div>

						<!-- 2. Two-Factor Authentication -->
						<div class="sec-item-row">
							<div class="d-flex align-items-center gap-3">
								<span class="sec-item-icon"><i class="ti ti-device-mobile-check"></i></span>
								<div>
									<div class="d-flex align-items-center gap-2">
										<h6 class="fw-bold mb-0">Two-Factor Authentication (2FA)</h6>
										<span class="badge bg-success-transparent text-success" id="twoFaMethodBadge">Authenticator App</span>
									</div>
									<small class="text-muted">Require a verification code during Superadmin sign-in</small>
								</div>
							</div>
							<div class="d-flex align-items-center gap-3">
								<button type="button" class="btn btn-light border btn-sm px-3" data-bs-toggle="modal" data-bs-target="#two-fa-modal">
									Configure
								</button>
								<div class="form-check form-switch m-0">
									<input class="form-check-input sec-score-toggle" type="checkbox" id="toggle2FA" checked>
								</div>
							</div>
						</div>

						<!-- 3. Google Captcha Login Guard -->
						<div class="sec-item-row">
							<div class="d-flex align-items-center gap-3">
								<span class="sec-item-icon"><i class="ti ti-brand-google"></i></span>
								<div>
									<h6 class="fw-bold mb-0">Google reCAPTCHA Login Protection</h6>
									<small class="text-muted">Blocks automated brute-force login attempts across all portals</small>
								</div>
							</div>
							<div class="d-flex align-items-center gap-3">
								<button type="button" class="btn btn-light border btn-sm px-3" data-bs-toggle="modal" data-bs-target="#google-captcha">
									Configure
								</button>
								<div class="form-check form-switch m-0">
									<input class="form-check-input sec-score-toggle" type="checkbox" id="toggleCaptchaSecurity" checked>
								</div>
							</div>
						</div>

						<!-- 4. Phone Number Verification -->
						<div class="sec-item-row">
							<div class="d-flex align-items-center gap-3">
								<span class="sec-item-icon success"><i class="ti ti-phone-check"></i></span>
								<div>
									<div class="d-flex align-items-center gap-2">
										<h6 class="fw-bold mb-0">Phone Number Verification</h6>
										<span class="badge bg-success rounded-pill" style="font-size: 10px;"><i class="ti ti-check me-1"></i>Verified</span>
									</div>
									<small class="text-muted">Verified mobile: <strong class="text-dark" id="secVerifiedPhone">+91 9823456701</strong></small>
								</div>
							</div>
							<button type="button" class="btn btn-light border btn-sm px-3" data-bs-toggle="modal" data-bs-target="#phone-verify-modal">
								Change
							</button>
						</div>

						<!-- 5. Email Verification -->
						<div class="sec-item-row">
							<div class="d-flex align-items-center gap-3">
								<span class="sec-item-icon success"><i class="ti ti-mail-check"></i></span>
								<div>
									<div class="d-flex align-items-center gap-2">
										<h6 class="fw-bold mb-0">Email Verification</h6>
										<span class="badge bg-success rounded-pill" style="font-size: 10px;"><i class="ti ti-check me-1"></i>Verified</span>
									</div>
									<small class="text-muted">Verified email: <strong class="text-dark" id="secVerifiedEmail">rohan@zielotech.com</strong></small>
								</div>
							</div>
							<button type="button" class="btn btn-light border btn-sm px-3" data-bs-toggle="modal" data-bs-target="#email-verify-modal">
								Change
							</button>
						</div>

						<!-- 6. Session & Lockout Policy -->
						<div class="sec-item-row">
							<div class="d-flex align-items-center gap-3">
								<span class="sec-item-icon"><i class="ti ti-clock-shield"></i></span>
								<div>
									<h6 class="fw-bold mb-0">Session Timeout &amp; Lockout Policy</h6>
									<small class="text-muted" id="sessionPolicySummary">Auto-logout after <strong>30 mins</strong> &bull; Lock after <strong>5 failed attempts</strong></small>
								</div>
							</div>
							<button type="button" class="btn btn-light border btn-sm px-3" data-bs-toggle="modal" data-bs-target="#session-policy-modal">
								Manage Policy
							</button>
						</div>

						<!-- 7. Device Management -->
						<div class="sec-item-row">
							<div class="d-flex align-items-center gap-3">
								<span class="sec-item-icon"><i class="ti ti-devices"></i></span>
								<div>
									<h6 class="fw-bold mb-0">Device Management &amp; Active Sessions</h6>
									<small class="text-muted"><strong class="text-dark" id="activeDeviceCount">3</strong> active sessions logged in across devices</small>
								</div>
							</div>
							<button type="button" class="btn btn-light border btn-sm px-3" onclick="openDevicesModal()">
								Manage Devices
							</button>
						</div>

						<!-- 8. Deactivate / Delete Account -->
						<div class="sec-item-row">
							<div class="d-flex align-items-center gap-3">
								<span class="sec-item-icon danger"><i class="ti ti-user-x"></i></span>
								<div>
									<h6 class="fw-bold mb-0 text-danger">Account Deactivation &amp; Deletion</h6>
									<small class="text-muted">Temporarily suspend access or review deletion requests</small>
								</div>
							</div>
							<div class="d-flex gap-2">
								<button type="button" class="btn btn-outline-warning btn-sm px-3" data-bs-toggle="modal" data-bs-target="#deactivate-account-modal">
									Deactivate
								</button>
								<a href="/superadmin/delete-account" class="btn btn-outline-danger btn-sm px-3">
									Deletion Requests
								</a>
							</div>
						</div>
					</div>
				</div>
				<!-- ==================== /TAB 1: SECURITY SETTINGS ==================== -->

				<!-- ==================== TAB 2: COMPANY & BRANDING (1-UPLOAD AUTO-RESIZER) ==================== -->
				<div id="tabPanelCompany" class="d-none">
					<!-- Branding Banner -->
					<div class="sec-hero-banner d-flex align-items-center justify-content-between flex-wrap gap-3 mb-3">
						<div>
							<h5 class="text-white fw-bold mb-1">
								<i class="ti ti-building me-2"></i>Company &amp; Branding Settings
							</h5>
							<p class="mb-0 small" style="color: #cbd5e1;">
								Upload one master logo to automatically generate your header logo, icon, and browser favicon.
							</p>
						</div>
						<span class="badge bg-light text-primary px-3 py-2 rounded-pill fw-semibold" style="font-size: 11px;">
							<i class="ti ti-sparkles me-1"></i>Auto-Resize Enabled
						</span>
					</div>

					<form id="companySettingsForm" novalidate>
						<!-- Hidden Data URLs for Backend Handoff -->
						<input type="hidden" id="generatedHeaderLogo" name="headerLogoData" value="">
						<input type="hidden" id="generatedDarkLogo" name="darkLogoData" value="">
						<input type="hidden" id="generatedIconLogo" name="iconLogoData" value="">
						<input type="hidden" id="generatedFavicon" name="faviconData" value="">

						<!-- Auto-Resizing Logo Studio Card -->
						<div class="card sec-panel-card mb-3">
							<div class="card-header bg-white border-bottom py-3 d-flex align-items-center justify-content-between flex-wrap gap-2">
								<div>
									<h6 class="fw-bold mb-0"><i class="ti ti-photo text-primary me-2"></i>Portal Brand Assets</h6>
									<small class="text-muted">Applies across topbar, sidebar, login screen, PDF exports, and browser tab</small>
								</div>
								<span class="badge bg-primary-transparent text-primary" id="logoUploadStatus">Using default logo</span>
							</div>
							<div class="card-body">
								<!-- Single Upload Bar -->
								<div class="brand-upload-bar mb-3">
									<div class="d-flex align-items-center gap-3">
										<span class="sec-item-icon"><i class="ti ti-upload"></i></span>
										<div>
											<h6 class="fw-bold mb-0 fs-14">Upload Master Logo</h6>
											<small class="text-muted">1 upload generates all 4 standard sizes &bull; PNG, JPG, SVG, or WebP (max 5 MB)</small>
										</div>
									</div>
									<div class="d-flex flex-wrap gap-2">
										<label class="btn btn-primary btn-sm px-3 mb-0" style="cursor: pointer;">
											<i class="ti ti-upload me-1"></i>Choose Master Logo
											<input type="file" id="masterLogoInput" accept="image/png,image/jpeg,image/svg+xml,image/webp" class="d-none">
										</label>
										<button type="button" id="resetMasterLogoBtn" class="btn btn-light border btn-sm px-3">
											<i class="ti ti-rotate me-1"></i>Reset
										</button>
									</div>
								</div>

								<div id="logoUploadError" class="alert alert-danger py-2 px-3 small d-none mb-3"></div>

								<!-- 4 Auto-Generated Preview Cards -->
								<div class="row g-3">
									<!-- 1. Header Logo (Light) -->
									<div class="col-md-6 col-xl-3">
										<div class="brand-asset-card">
											<div class="brand-preview-stage">
												<img id="previewHeaderLogo" src="/assets/img/logo-zielotech.png" class="header-logo-img" alt="Header Logo Preview">
											</div>
											<div class="d-flex align-items-center justify-content-between gap-1 mt-auto">
												<div>
													<div class="fw-bold small text-dark">Header Logo</div>
													<div class="brand-asset-meta" id="metaHeaderLogo">Max H: 44 px</div>
												</div>
												<a id="dlHeaderLogo" href="/assets/img/logo-zielotech.png" download="logo-header.png" class="btn btn-light border btn-xs py-1 px-2" title="Download PNG">
													<i class="ti ti-download"></i>
												</a>
											</div>
										</div>
									</div>

									<!-- 2. Dark Header Preview + Optional Override -->
									<div class="col-md-6 col-xl-3">
										<div class="brand-asset-card">
											<div class="brand-preview-stage brand-preview-dark">
												<div id="darkLogoBackdrop" class="dark-auto-pill">
													<img id="previewDarkLogo" src="/assets/img/logo-zielotech.png" class="header-logo-img" alt="Dark Header Logo Preview">
												</div>
											</div>
											<div class="d-flex align-items-center justify-content-between gap-1 mt-auto">
												<div>
													<div class="fw-bold small text-dark">Dark Logo</div>
													<div class="brand-asset-meta" id="metaDarkLogo">Auto pill</div>
												</div>
												<div class="d-flex gap-1">
													<label class="btn btn-light border btn-xs py-1 px-2 mb-0" style="cursor: pointer;" title="Optional white logo override">
														<i class="ti ti-upload"></i>
														<input type="file" id="darkLogoOverrideInput" accept="image/png,image/svg+xml,image/webp" class="d-none">
													</label>
													<button type="button" id="clearDarkOverrideBtn" class="btn btn-outline-danger btn-xs py-1 px-2 d-none" title="Remove dark override">
														<i class="ti ti-x"></i>
													</button>
													<a id="dlDarkLogo" href="/assets/img/logo-zielotech.png" download="logo-dark.png" class="btn btn-light border btn-xs py-1 px-2" title="Download PNG">
														<i class="ti ti-download"></i>
													</a>
												</div>
											</div>
										</div>
									</div>

									<!-- 3. Square Company Icon (192x192) -->
									<div class="col-md-6 col-xl-3">
										<div class="brand-asset-card">
											<div class="brand-preview-stage">
												<img id="previewCompanyIcon" src="/assets/img/logo-zielotech.png" class="icon-square-img" alt="Company Icon Preview">
											</div>
											<div class="d-flex align-items-center justify-content-between gap-1 mt-auto">
												<div>
													<div class="fw-bold small text-dark">App / Icon</div>
													<div class="brand-asset-meta">192 &times; 192 px</div>
												</div>
												<a id="dlCompanyIcon" href="/assets/img/logo-zielotech.png" download="logo-icon-192.png" class="btn btn-light border btn-xs py-1 px-2" title="Download 192x192 PNG">
													<i class="ti ti-download"></i>
												</a>
											</div>
										</div>
									</div>

									<!-- 4. Browser Favicon (32x32) -->
									<div class="col-md-6 col-xl-3">
										<div class="brand-asset-card">
											<div class="brand-preview-stage flex-column gap-1">
												<img id="previewFavicon" src="/assets/img/logo-zielotech.png" style="width: 32px; height: 32px; object-fit: contain;" alt="Favicon Preview">
												<div class="browser-tab-mock mt-1">
													<img id="previewTabFavicon" src="/assets/img/logo-zielotech.png" alt="Tab Icon">
													<span class="text-truncate" id="previewTabTitle">Zielotech</span>
												</div>
											</div>
											<div class="d-flex align-items-center justify-content-between gap-1 mt-auto">
												<div>
													<div class="fw-bold small text-dark">Favicon</div>
													<div class="brand-asset-meta">32 &times; 32 px</div>
												</div>
												<a id="dlFavicon" href="/assets/img/logo-zielotech.png" download="favicon-32x32.png" class="btn btn-light border btn-xs py-1 px-2" title="Download 32x32 PNG">
													<i class="ti ti-download"></i>
												</a>
											</div>
										</div>
									</div>
								</div>

								<div class="mt-2 pt-2 border-top d-flex align-items-center gap-2 text-muted" style="font-size: 11.5px;">
									<i class="ti ti-info-circle text-primary"></i>
									<span>Dark header uses a clean white backing pill automatically; use the upload button on <strong>Dark Logo</strong> only if you have a separate white-text logo.</span>
								</div>
							</div>
						</div>

						<!-- Company Info & Address Card -->
						<div class="card sec-panel-card mb-0">
							<div class="card-header bg-white border-bottom py-3">
								<h6 class="fw-bold mb-0"><i class="ti ti-building text-primary me-2"></i>Portal Organization &amp; Address</h6>
							</div>
							<div class="card-body">
								<div class="row g-3">
									<div class="col-md-6">
										<label class="form-label" for="compName">Company Name <span class="text-danger">*</span></label>
										<input type="text" id="compName" class="form-control" value="Zielotech Software Pvt. Ltd." placeholder="Enter company name" required>
										<div class="invalid-feedback" id="compNameError">Company Name is required.</div>
									</div>

									<div class="col-md-6">
										<label class="form-label" for="compEmail">Official Email Address <span class="text-danger">*</span></label>
										<input type="email" id="compEmail" class="form-control" value="info@zielotech.com" placeholder="info@company.com" required>
										<div class="invalid-feedback" id="compEmailError">Enter a valid email address.</div>
									</div>

									<div class="col-md-4">
										<label class="form-label" for="compPhoneInput">Phone Number <span class="text-danger">*</span></label>
										<input type="tel" id="compPhoneInput" class="form-control" value="+91 9823456701" placeholder="9876543210" maxlength="15" required>
										<div class="invalid-feedback" id="compPhoneInputError">Enter a valid 10-digit mobile number.</div>
									</div>

									<div class="col-md-4">
										<label class="form-label" for="compWebsite">Website URL <span class="text-muted fw-normal">(Optional)</span></label>
										<input type="text" id="compWebsite" class="form-control" value="https://www.zielotech.com" placeholder="https://www.company.com">
										<div class="invalid-feedback" id="compWebsiteError">Enter a valid website URL.</div>
									</div>

									<div class="col-md-4">
										<label class="form-label" for="compFax">Fax / Landline <span class="text-muted fw-normal">(Optional)</span></label>
										<input type="text" id="compFax" class="form-control" placeholder="e.g. 020-12345678">
									</div>

									<div class="col-12 mt-2 pt-3 border-top">
										<h6 class="fw-bold mb-0 fs-14"><i class="ti ti-map-pin text-primary me-1"></i>Registered Address</h6>
									</div>

									<div class="col-12">
										<label class="form-label" for="compAddress">Street Address <span class="text-danger">*</span></label>
										<input type="text" id="compAddress" class="form-control" value="Office Park, Pune" placeholder="Enter office street address" required>
										<div class="invalid-feedback" id="compAddressError">Address is required.</div>
									</div>

									<div class="col-md-3 col-sm-6">
										<label class="form-label" for="compCountry">Country <span class="text-danger">*</span></label>
										<select id="compCountry" class="form-select" required>
											<option value="India" selected>India</option>
											<option value="USA">USA</option>
											<option value="UK">UK</option>
											<option value="Australia">Australia</option>
										</select>
										<div class="invalid-feedback" id="compCountryError">Select a country.</div>
									</div>

									<div class="col-md-3 col-sm-6">
										<label class="form-label" for="compState">State <span class="text-danger">*</span></label>
										<input type="text" id="compState" class="form-control" value="Maharashtra" placeholder="e.g. Maharashtra" required>
										<div class="invalid-feedback" id="compStateError">State is required.</div>
									</div>

									<div class="col-md-3 col-sm-6">
										<label class="form-label" for="compCity">City <span class="text-danger">*</span></label>
										<input type="text" id="compCity" class="form-control" value="Pune" placeholder="e.g. Pune" required>
										<div class="invalid-feedback" id="compCityError">City is required.</div>
									</div>

									<div class="col-md-3 col-sm-6">
										<label class="form-label" for="compPostalCode">Postal / PIN Code <span class="text-danger">*</span></label>
										<input type="text" id="compPostalCode" class="form-control" value="411001" placeholder="e.g. 411001" maxlength="10" required>
										<div class="invalid-feedback" id="compPostalCodeError">Enter a valid 6-digit PIN code.</div>
									</div>

									<div class="col-12 d-flex justify-content-end gap-2 pt-3 border-top mt-2">
										<button type="button" id="cancelCompanyBtn" class="btn btn-light border px-3">Cancel</button>
										<button type="submit" class="btn btn-primary px-4">
											<i class="ti ti-device-floppy me-1"></i>Save Branding &amp; Info
										</button>
									</div>
								</div>
							</div>
						</div>
					</form>
				</div>
				<!-- ==================== /TAB 2: COMPANY & BRANDING ==================== -->

				<!-- ==================== TAB 3: SYSTEM INTEGRATIONS ==================== -->
				<div id="tabPanelIntegrations" class="d-none">
					<div class="card sec-panel-card mb-0">
						<div class="card-header bg-white border-bottom py-3 d-flex align-items-center justify-content-between">
							<div>
								<h5 class="fw-bold mb-0"><i class="ti ti-plug-connected text-primary me-2"></i>System Integrations</h5>
								<small class="text-muted">Configure external Google services used across Zielotech portals</small>
							</div>
						</div>
						<div class="card-body">
							<div class="row g-3">
								<!-- Google Captcha -->
								<div class="col-md-6 d-flex">
									<div class="card integration-card flex-fill mb-0">
										<div class="card-body d-flex flex-column">
											<div class="d-flex align-items-center justify-content-between mb-2">
												<div class="d-flex align-items-center gap-2">
													<span class="sec-item-icon"><img src="/assets/img/icons/app-icon-07.svg" alt="Captcha" width="22" onerror="this.style.display='none'"></span>
													<div>
														<h6 class="fw-bold mb-0">Google Captcha</h6>
														<span class="badge bg-success-transparent text-success" id="statusCaptcha" style="font-size: 10px;">Connected</span>
													</div>
												</div>
												<div class="form-check form-switch m-0">
													<input type="checkbox" id="intCaptchaToggle" class="form-check-input" checked>
												</div>
											</div>
											<p class="small text-muted mb-3">Protects portal logins and forms from automated spam and brute-force attacks.</p>
											<div class="mt-auto">
												<button type="button" class="btn btn-outline-primary btn-sm" data-bs-toggle="modal" data-bs-target="#google-captcha">
													<i class="ti ti-tool me-1"></i>Configure Integration
												</button>
											</div>
										</div>
									</div>
								</div>

								<!-- Google Analytics -->
								<div class="col-md-6 d-flex">
									<div class="card integration-card flex-fill mb-0">
										<div class="card-body d-flex flex-column">
											<div class="d-flex align-items-center justify-content-between mb-2">
												<div class="d-flex align-items-center gap-2">
													<span class="sec-item-icon"><img src="/assets/img/icons/app-icon-08.svg" alt="Analytics" width="22" onerror="this.style.display='none'"></span>
													<div>
														<h6 class="fw-bold mb-0">Google Analytics</h6>
														<span class="badge bg-light text-muted border" id="statusAnalytics" style="font-size: 10px;">Not Configured</span>
													</div>
												</div>
												<div class="form-check form-switch m-0">
													<input type="checkbox" id="intAnalyticsToggle" class="form-check-input">
												</div>
											</div>
											<p class="small text-muted mb-3">Tracks portal traffic, user engagement, and operational performance metrics.</p>
											<div class="mt-auto">
												<button type="button" class="btn btn-outline-primary btn-sm" data-bs-toggle="modal" data-bs-target="#google-analytics">
													<i class="ti ti-tool me-1"></i>Configure Integration
												</button>
											</div>
										</div>
									</div>
								</div>

								<!-- Google Map -->
								<div class="col-md-6 d-flex">
									<div class="card integration-card flex-fill mb-0">
										<div class="card-body d-flex flex-column">
											<div class="d-flex align-items-center justify-content-between mb-2">
												<div class="d-flex align-items-center gap-2">
													<span class="sec-item-icon"><img src="/assets/img/icons/app-icon-10.svg" alt="Maps" width="22" onerror="this.style.display='none'"></span>
													<div>
														<h6 class="fw-bold mb-0">Google Map</h6>
														<span class="badge bg-success-transparent text-success" id="statusMap" style="font-size: 10px;">Connected</span>
													</div>
												</div>
												<div class="form-check form-switch m-0">
													<input type="checkbox" id="intMapToggle" class="form-check-input" checked>
												</div>
											</div>
											<p class="small text-muted mb-3">Enables site geolocation, district mapping, and ZP field tracking previews.</p>
											<div class="mt-auto">
												<button type="button" class="btn btn-outline-primary btn-sm" data-bs-toggle="modal" data-bs-target="#configure-google-map">
													<i class="ti ti-tool me-1"></i>Configure Integration
												</button>
											</div>
										</div>
									</div>
								</div>

								<!-- Google Adsense Code -->
								<div class="col-md-6 d-flex">
									<div class="card integration-card flex-fill mb-0">
										<div class="card-body d-flex flex-column">
											<div class="d-flex align-items-center justify-content-between mb-2">
												<div class="d-flex align-items-center gap-2">
													<span class="sec-item-icon"><img src="/assets/img/icons/app-icon-09.svg" alt="Adsense" width="22" onerror="this.style.display='none'"></span>
													<div>
														<h6 class="fw-bold mb-0">Google Adsense Code</h6>
														<span class="badge bg-light text-muted border" id="statusAdsense" style="font-size: 10px;">Not Configured</span>
													</div>
												</div>
												<div class="form-check form-switch m-0">
													<input type="checkbox" id="intAdsenseToggle" class="form-check-input">
												</div>
											</div>
											<p class="small text-muted mb-3">Optional publisher snippet configuration for public-facing portal pages.</p>
											<div class="mt-auto">
												<button type="button" class="btn btn-outline-primary btn-sm" data-bs-toggle="modal" data-bs-target="#google-adsense">
													<i class="ti ti-tool me-1"></i>Configure Integration
												</button>
											</div>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
				<!-- ==================== /TAB 3: SYSTEM INTEGRATIONS ==================== -->
				<!-- ==================== TAB 4: APPEARANCE (LAYOUT, TOPBAR, SIDEBAR & COLOR STUDIO) ==================== -->
				<div id="tabPanelAppearance" class="d-none">
					<!-- Live Hero Preview Banner -->
					<div class="sec-hero-banner d-flex align-items-center justify-content-between flex-wrap gap-3 mb-3">
						<div>
							<h5 class="text-white fw-bold mb-1">
								<i class="ti ti-palette me-2"></i>Appearance &amp; Theme Studio
							</h5>
							<p class="mb-0 small" style="color: #cbd5e1;">
								Choose layout, theme mode, solid or gradient colors—or create your own custom color palettes.
							</p>
						</div>
						<span class="badge bg-light text-primary px-3 py-2 rounded-pill fw-semibold" id="activeColorBadge" style="font-size: 11px;">
							<i class="ti ti-brush me-1"></i>Navy Indigo (Gradient)
						</span>
					</div>

					<form id="appearanceForm">
						<div class="card sec-panel-card mb-0">
							<div class="card-body">

								<!-- 1. Theme Mode (Light / Dark / System) -->
								<div class="row align-items-center pb-3 mb-3 border-bottom">
									<div class="col-md-4 mb-2 mb-md-0">
										<h6 class="fw-bold mb-1 fs-14">Theme Mode</h6>
										<small class="text-muted">Switch between Light, Dark, or OS System mode</small>
									</div>
									<div class="col-md-8">
										<div class="d-flex flex-wrap gap-2">
											<button type="button" class="app-pill-btn flex-fill active" data-theme-mode="light" onclick="setAppOption('theme', 'light')">
												<i class="ti ti-sun-filled text-warning"></i>Light
											</button>
											<button type="button" class="app-pill-btn flex-fill" data-theme-mode="dark" onclick="setAppOption('theme', 'dark')">
												<i class="ti ti-moon-filled"></i>Dark
											</button>
											<button type="button" class="app-pill-btn flex-fill" data-theme-mode="system" onclick="setAppOption('theme', 'system')">
												<i class="ti ti-device-desktop"></i>Automatic
											</button>
										</div>
									</div>
								</div>

								<!-- 2. Theme Layout (Inline SVGs — Zero Broken Images) -->
								<div class="row align-items-start pb-3 mb-3 border-bottom">
									<div class="col-md-4 mb-2 mb-md-0">
										<h6 class="fw-bold mb-1 fs-14">Theme Layout</h6>
										<small class="text-muted">Select navigation structure and page layout</small>
									</div>
									<div class="col-md-8">
										<div class="row g-2">
											<div class="col-4">
												<div class="app-option-card active" data-layout-opt="default" onclick="setAppOption('layout', 'default')">
													<div class="app-layout-thumb">
														<svg viewBox="0 0 90 56" width="100%" height="54" xmlns="http://www.w3.org/2000/svg">
															<rect width="90" height="56" rx="4" fill="#f8fafc" stroke="#cbd5e1"/>
															<rect width="22" height="56" rx="4" fill="#1e3a8a"/>
															<rect x="22" width="68" height="10" fill="#ffffff"/>
															<rect x="27" y="15" width="26" height="14" rx="2" fill="#e2e8f0"/>
															<rect x="57" y="15" width="27" height="14" rx="2" fill="#e2e8f0"/>
															<rect x="27" y="33" width="57" height="17" rx="2" fill="#e2e8f0"/>
														</svg>
													</div>
													<div class="small fw-semibold">Default</div>
												</div>
											</div>
											<div class="col-4">
												<div class="app-option-card" data-layout-opt="mini" onclick="setAppOption('layout', 'mini')">
													<div class="app-layout-thumb">
														<svg viewBox="0 0 90 56" width="100%" height="54" xmlns="http://www.w3.org/2000/svg">
															<rect width="90" height="56" rx="4" fill="#f8fafc" stroke="#cbd5e1"/>
															<rect width="10" height="56" rx="4" fill="#1e3a8a"/>
															<rect x="10" width="80" height="10" fill="#ffffff"/>
															<rect x="15" y="15" width="33" height="14" rx="2" fill="#e2e8f0"/>
															<rect x="52" y="15" width="32" height="14" rx="2" fill="#e2e8f0"/>
															<rect x="15" y="33" width="69" height="17" rx="2" fill="#e2e8f0"/>
														</svg>
													</div>
													<div class="small fw-semibold">Mini</div>
												</div>
											</div>
											<div class="col-4">
												<div class="app-option-card" data-layout-opt="detached" onclick="setAppOption('layout', 'detached')">
													<div class="app-layout-thumb">
														<svg viewBox="0 0 90 56" width="100%" height="54" xmlns="http://www.w3.org/2000/svg">
															<rect width="90" height="56" rx="4" fill="#f8fafc" stroke="#cbd5e1"/>
															<rect width="90" height="10" fill="#ffffff"/>
															<rect x="5" y="14" width="18" height="37" rx="3" fill="#1e3a8a"/>
															<rect x="27" y="14" width="58" height="16" rx="2" fill="#e2e8f0"/>
															<rect x="27" y="34" width="58" height="17" rx="2" fill="#e2e8f0"/>
														</svg>
													</div>
													<div class="small fw-semibold">Detached</div>
												</div>
											</div>
											<div class="col-4">
												<div class="app-option-card" data-layout-opt="horizontal" onclick="setAppOption('layout', 'horizontal')">
													<div class="app-layout-thumb">
														<svg viewBox="0 0 90 56" width="100%" height="54" xmlns="http://www.w3.org/2000/svg">
															<rect width="90" height="56" rx="4" fill="#f8fafc" stroke="#cbd5e1"/>
															<rect width="90" height="9" fill="#ffffff"/>
															<rect y="9" width="90" height="8" fill="#1e3a8a"/>
															<rect x="6" y="22" width="37" height="13" rx="2" fill="#e2e8f0"/>
															<rect x="47" y="22" width="37" height="13" rx="2" fill="#e2e8f0"/>
															<rect x="6" y="39" width="78" height="12" rx="2" fill="#e2e8f0"/>
														</svg>
													</div>
													<div class="small fw-semibold">Horizontal</div>
												</div>
											</div>
											<div class="col-4">
												<div class="app-option-card" data-layout-opt="twocolumn" onclick="setAppOption('layout', 'twocolumn')">
													<div class="app-layout-thumb">
														<svg viewBox="0 0 90 56" width="100%" height="54" xmlns="http://www.w3.org/2000/svg">
															<rect width="90" height="56" rx="4" fill="#f8fafc" stroke="#cbd5e1"/>
															<rect width="10" height="56" rx="4" fill="#0b1f3a"/>
															<rect x="10" width="16" height="56" fill="#4338ca"/>
															<rect x="26" width="64" height="10" fill="#ffffff"/>
															<rect x="31" y="15" width="53" height="14" rx="2" fill="#e2e8f0"/>
															<rect x="31" y="33" width="53" height="17" rx="2" fill="#e2e8f0"/>
														</svg>
													</div>
													<div class="small fw-semibold">Two Column</div>
												</div>
											</div>
											<div class="col-4">
												<div class="app-option-card" data-layout-opt="without-header" onclick="setAppOption('layout', 'without-header')">
													<div class="app-layout-thumb">
														<svg viewBox="0 0 90 56" width="100%" height="54" xmlns="http://www.w3.org/2000/svg">
															<rect width="90" height="56" rx="4" fill="#f8fafc" stroke="#cbd5e1"/>
															<rect width="22" height="56" rx="4" fill="#1e3a8a"/>
															<rect x="27" y="6" width="57" height="18" rx="2" fill="#e2e8f0"/>
															<rect x="27" y="28" width="57" height="22" rx="2" fill="#e2e8f0"/>
														</svg>
													</div>
													<div class="small fw-semibold">Without Header</div>
												</div>
											</div>
										</div>
									</div>
								</div>

								<!-- 3. Theme Accent Color (Solid + Gradient + Custom Palette Creator) -->
								<div class="row align-items-start pb-3 mb-3 border-bottom">
									<div class="col-md-4 mb-2 mb-md-0">
										<h6 class="fw-bold mb-1 fs-14">Theme Color</h6>
										<small class="text-muted">Buttons, headers, modals, and active indicators</small>
									</div>
									<div class="col-md-8">
										<div class="swatch-section-label">Solid Colors</div>
										<div class="swatch-grid mb-2">
											<button type="button" class="swatch-circle" data-accent-preset="solid-indigo"  style="background: #4338ca;" title="Corporate Indigo" onclick="selectAccentPreset('solid', 'solid-indigo')"></button>
											<button type="button" class="swatch-circle" data-accent-preset="solid-blue"    style="background: #2563eb;" title="Royal Blue"       onclick="selectAccentPreset('solid', 'solid-blue')"></button>
											<button type="button" class="swatch-circle" data-accent-preset="solid-teal"    style="background: #0f766e;" title="Emerald Teal"     onclick="selectAccentPreset('solid', 'solid-teal')"></button>
											<button type="button" class="swatch-circle" data-accent-preset="solid-orange"  style="background: #fe9f43;" title="Sunset Orange"    onclick="selectAccentPreset('solid', 'solid-orange')"></button>
											<button type="button" class="swatch-circle" data-accent-preset="solid-violet"  style="background: #7c3aed;" title="Royal Violet"     onclick="selectAccentPreset('solid', 'solid-violet')"></button>
											<button type="button" class="swatch-circle" data-accent-preset="solid-crimson" style="background: #dc2626;" title="Crimson Red"      onclick="selectAccentPreset('solid', 'solid-crimson')"></button>
											<button type="button" class="swatch-circle" data-accent-preset="solid-emerald" style="background: #15803d;" title="Forest Green"     onclick="selectAccentPreset('solid', 'solid-emerald')"></button>
										</div>

										<div class="swatch-section-label">Gradient Colors</div>
										<div class="swatch-grid">
											<button type="button" class="swatch-circle active" data-accent-preset="grad-corporate" style="background: linear-gradient(135deg, #0b1f3a, #4338ca);" title="Navy Indigo"   onclick="selectAccentPreset('gradient', 'grad-corporate')"></button>
											<button type="button" class="swatch-circle"        data-accent-preset="grad-ocean"     style="background: linear-gradient(135deg, #1d4ed8, #06b6d4);" title="Ocean Blue"    onclick="selectAccentPreset('gradient', 'grad-ocean')"></button>
											<button type="button" class="swatch-circle"        data-accent-preset="grad-teal"      style="background: linear-gradient(135deg, #064e3b, #14b8a6);" title="Emerald Wave"  onclick="selectAccentPreset('gradient', 'grad-teal')"></button>
											<button type="button" class="swatch-circle"        data-accent-preset="grad-sunset"    style="background: linear-gradient(135deg, #ea580c, #f59e0b);" title="Sunset Glow"   onclick="selectAccentPreset('gradient', 'grad-sunset')"></button>
											<button type="button" class="swatch-circle"        data-accent-preset="grad-violet"    style="background: linear-gradient(135deg, #4c1d95, #ec4899);" title="Midnight Plum" onclick="selectAccentPreset('gradient', 'grad-violet')"></button>
											<button type="button" class="swatch-circle"        data-accent-preset="grad-crimson"   style="background: linear-gradient(135deg, #7f1d1d, #ef4444);" title="Ruby Flame"    onclick="selectAccentPreset('gradient', 'grad-crimson')"></button>
										</div>

										<!-- Custom Theme Palette Creator -->
										<div class="custom-palette-box">
											<span class="small fw-semibold text-dark"><i class="ti ti-color-picker text-primary me-1"></i>Custom:</span>
											<div class="palette-mode-switch">
												<button type="button" class="palette-mode-btn" id="accentModeSolidBtn" onclick="setCustomMode('accent', 'solid')">Solid</button>
												<button type="button" class="palette-mode-btn active" id="accentModeGradBtn" onclick="setCustomMode('accent', 'gradient')">Gradient</button>
											</div>
											<label class="palette-picker-pill" title="Pick Primary / Start Color">
												<input type="color" id="accentPicker1" value="#0b1f3a">
												<span id="accentHex1">#0B1F3A</span>
											</label>
											<label class="palette-picker-pill" id="accentPicker2Wrap" title="Pick Gradient End Color">
												<input type="color" id="accentPicker2" value="#4338ca">
												<span id="accentHex2">#4338CA</span>
											</label>
											<div class="palette-live-bar" id="accentLivePreview" title="Live Theme Color Preview"></div>
										</div>
									</div>
								</div>

								<!-- 4. Top Bar Color (Solid + Gradient + Custom Palette Creator) -->
								<div class="row align-items-start pb-3 mb-3 border-bottom">
									<div class="col-md-4 mb-2 mb-md-0">
										<h6 class="fw-bold mb-1 fs-14">Top Bar Color</h6>
										<small class="text-muted">Solid, gradient, or custom top navigation bar</small>
									</div>
									<div class="col-md-8">
										<div class="swatch-section-label">Solid Colors</div>
										<div class="swatch-grid mb-2">
											<button type="button" class="swatch-circle light-swatch active" data-topbar-preset="solid-white"    style="background: #ffffff;" title="Pure White"    onclick="selectSurfacePreset('topbar', 'solid', 'solid-white')"></button>
											<button type="button" class="swatch-circle light-swatch"        data-topbar-preset="solid-snow"     style="background: #f1f5f9;" title="Soft Slate"    onclick="selectSurfacePreset('topbar', 'solid', 'solid-snow')"></button>
											<button type="button" class="swatch-circle"                     data-topbar-preset="solid-navy"     style="background: #0b1f3a;" title="Deep Navy"     onclick="selectSurfacePreset('topbar', 'solid', 'solid-navy')"></button>
											<button type="button" class="swatch-circle"                     data-topbar-preset="solid-charcoal" style="background: #1e293b;" title="Charcoal Dark" onclick="selectSurfacePreset('topbar', 'solid', 'solid-charcoal')"></button>
											<button type="button" class="swatch-circle"                     data-topbar-preset="solid-indigo"   style="background: #312e81;" title="Indigo"        onclick="selectSurfacePreset('topbar', 'solid', 'solid-indigo')"></button>
											<button type="button" class="swatch-circle"                     data-topbar-preset="solid-teal"     style="background: #115e59;" title="Dark Teal"     onclick="selectSurfacePreset('topbar', 'solid', 'solid-teal')"></button>
											<button type="button" class="swatch-circle"                     data-topbar-preset="solid-plum"     style="background: #3b0764;" title="Deep Violet"   onclick="selectSurfacePreset('topbar', 'solid', 'solid-plum')"></button>
										</div>

										<div class="swatch-section-label">Gradient Colors</div>
										<div class="swatch-grid">
											<button type="button" class="swatch-circle"              data-topbar-preset="grad-navy"   style="background: linear-gradient(135deg, #0b1f3a, #1e3a8a);" title="Corporate Navy" onclick="selectSurfacePreset('topbar', 'gradient', 'grad-navy')"></button>
											<button type="button" class="swatch-circle"              data-topbar-preset="grad-indigo" style="background: linear-gradient(135deg, #1e1b4b, #4338ca);" title="Indigo Dusk"    onclick="selectSurfacePreset('topbar', 'gradient', 'grad-indigo')"></button>
											<button type="button" class="swatch-circle"              data-topbar-preset="grad-ocean"  style="background: linear-gradient(135deg, #0f172a, #0284c7);" title="Deep Ocean"     onclick="selectSurfacePreset('topbar', 'gradient', 'grad-ocean')"></button>
											<button type="button" class="swatch-circle"              data-topbar-preset="grad-teal"   style="background: linear-gradient(135deg, #042f2e, #0d9488);" title="Teal Horizon"   onclick="selectSurfacePreset('topbar', 'gradient', 'grad-teal')"></button>
											<button type="button" class="swatch-circle"              data-topbar-preset="grad-violet" style="background: linear-gradient(135deg, #2e1065, #7c3aed);" title="Royal Violet"   onclick="selectSurfacePreset('topbar', 'gradient', 'grad-violet')"></button>
											<button type="button" class="swatch-circle"              data-topbar-preset="grad-sunset" style="background: linear-gradient(135deg, #7c2d12, #ea580c);" title="Warm Sunset"    onclick="selectSurfacePreset('topbar', 'gradient', 'grad-sunset')"></button>
											<button type="button" class="swatch-circle light-swatch" data-topbar-preset="grad-frost"  style="background: linear-gradient(135deg, #eef2ff, #e0f2fe);" title="Light Frost"    onclick="selectSurfacePreset('topbar', 'gradient', 'grad-frost')"></button>
										</div>

										<!-- Custom Top Bar Palette Creator -->
										<div class="custom-palette-box">
											<span class="small fw-semibold text-dark"><i class="ti ti-color-picker text-primary me-1"></i>Custom:</span>
											<div class="palette-mode-switch">
												<button type="button" class="palette-mode-btn active" id="topbarModeSolidBtn" onclick="setCustomMode('topbar', 'solid')">Solid</button>
												<button type="button" class="palette-mode-btn" id="topbarModeGradBtn" onclick="setCustomMode('topbar', 'gradient')">Gradient</button>
											</div>
											<label class="palette-picker-pill" title="Pick Top Bar Color 1">
												<input type="color" id="topbarPicker1" value="#ffffff">
												<span id="topbarHex1">#FFFFFF</span>
											</label>
											<label class="palette-picker-pill d-none" id="topbarPicker2Wrap" title="Pick Top Bar Gradient End Color">
												<input type="color" id="topbarPicker2" value="#eef2ff">
												<span id="topbarHex2">#EEF2FF</span>
											</label>
											<div class="palette-live-bar" id="topbarLivePreview" title="Live Top Bar Preview"></div>
										</div>
									</div>
								</div>

								<!-- 5. Sidebar Color (Solid + Gradient + Custom Palette Creator) -->
								<div class="row align-items-start pb-3 mb-3 border-bottom">
									<div class="col-md-4 mb-2 mb-md-0">
										<h6 class="fw-bold mb-1 fs-14">Sidebar Color</h6>
										<small class="text-muted">Solid, gradient, or custom left sidebar palette</small>
									</div>
									<div class="col-md-8">
										<div class="swatch-section-label">Solid Colors</div>
										<div class="swatch-grid mb-2">
											<button type="button" class="swatch-rect light-swatch active" data-sidebar-preset="solid-white"    style="background: #ffffff;" title="Pure White"    onclick="selectSurfacePreset('sidebar', 'solid', 'solid-white')"></button>
											<button type="button" class="swatch-rect light-swatch"        data-sidebar-preset="solid-snow"     style="background: #f1f5f9;" title="Soft Slate"    onclick="selectSurfacePreset('sidebar', 'solid', 'solid-snow')"></button>
											<button type="button" class="swatch-rect"                     data-sidebar-preset="solid-navy"     style="background: #0b1f3a;" title="Deep Navy"     onclick="selectSurfacePreset('sidebar', 'solid', 'solid-navy')"></button>
											<button type="button" class="swatch-rect"                     data-sidebar-preset="solid-charcoal" style="background: #1e293b;" title="Charcoal Dark" onclick="selectSurfacePreset('sidebar', 'solid', 'solid-charcoal')"></button>
											<button type="button" class="swatch-rect"                     data-sidebar-preset="solid-indigo"   style="background: #312e81;" title="Indigo"        onclick="selectSurfacePreset('sidebar', 'solid', 'solid-indigo')"></button>
											<button type="button" class="swatch-rect"                     data-sidebar-preset="solid-teal"     style="background: #115e59;" title="Dark Teal"     onclick="selectSurfacePreset('sidebar', 'solid', 'solid-teal')"></button>
											<button type="button" class="swatch-rect"                     data-sidebar-preset="solid-plum"     style="background: #3b0764;" title="Deep Violet"   onclick="selectSurfacePreset('sidebar', 'solid', 'solid-plum')"></button>
										</div>

										<div class="swatch-section-label">Gradient Colors</div>
										<div class="swatch-grid">
											<button type="button" class="swatch-rect"              data-sidebar-preset="grad-navy"   style="background: linear-gradient(180deg, #0b1f3a, #1e3a8a);" title="Corporate Navy" onclick="selectSurfacePreset('sidebar', 'gradient', 'grad-navy')"></button>
											<button type="button" class="swatch-rect"              data-sidebar-preset="grad-indigo" style="background: linear-gradient(180deg, #1e1b4b, #4338ca);" title="Indigo Dusk"    onclick="selectSurfacePreset('sidebar', 'gradient', 'grad-indigo')"></button>
											<button type="button" class="swatch-rect"              data-sidebar-preset="grad-ocean"  style="background: linear-gradient(180deg, #0f172a, #0284c7);" title="Deep Ocean"     onclick="selectSurfacePreset('sidebar', 'gradient', 'grad-ocean')"></button>
											<button type="button" class="swatch-rect"              data-sidebar-preset="grad-teal"   style="background: linear-gradient(180deg, #042f2e, #0d9488);" title="Teal Horizon"   onclick="selectSurfacePreset('sidebar', 'gradient', 'grad-teal')"></button>
											<button type="button" class="swatch-rect"              data-sidebar-preset="grad-violet" style="background: linear-gradient(180deg, #2e1065, #7c3aed);" title="Royal Violet"   onclick="selectSurfacePreset('sidebar', 'gradient', 'grad-violet')"></button>
											<button type="button" class="swatch-rect"              data-sidebar-preset="grad-sunset" style="background: linear-gradient(180deg, #7c2d12, #ea580c);" title="Warm Sunset"    onclick="selectSurfacePreset('sidebar', 'gradient', 'grad-sunset')"></button>
											<button type="button" class="swatch-rect light-swatch" data-sidebar-preset="grad-frost"  style="background: linear-gradient(180deg, #eef2ff, #e0f2fe);" title="Light Frost"    onclick="selectSurfacePreset('sidebar', 'gradient', 'grad-frost')"></button>
										</div>

										<!-- Custom Sidebar Palette Creator -->
										<div class="custom-palette-box">
											<span class="small fw-semibold text-dark"><i class="ti ti-color-picker text-primary me-1"></i>Custom:</span>
											<div class="palette-mode-switch">
												<button type="button" class="palette-mode-btn active" id="sidebarModeSolidBtn" onclick="setCustomMode('sidebar', 'solid')">Solid</button>
												<button type="button" class="palette-mode-btn" id="sidebarModeGradBtn" onclick="setCustomMode('sidebar', 'gradient')">Gradient</button>
											</div>
											<label class="palette-picker-pill" title="Pick Sidebar Color 1">
												<input type="color" id="sidebarPicker1" value="#ffffff">
												<span id="sidebarHex1">#FFFFFF</span>
											</label>
											<label class="palette-picker-pill d-none" id="sidebarPicker2Wrap" title="Pick Sidebar Gradient End Color">
												<input type="color" id="sidebarPicker2" value="#eef2ff">
												<span id="sidebarHex2">#EEF2FF</span>
											</label>
											<div class="palette-live-bar" id="sidebarLivePreview" title="Live Sidebar Preview"></div>
										</div>
									</div>
								</div>

								<!-- 6. Layout Width & Font Family -->
								<div class="row align-items-center pb-3 mb-3 border-bottom g-3">
									<div class="col-md-4">
										<h6 class="fw-bold mb-1 fs-14">Layout Width &amp; Font</h6>
										<small class="text-muted">Toggle Fluid/Boxed container and portal typography</small>
									</div>
									<div class="col-md-4">
										<label class="form-label d-block">Layout Width</label>
										<div class="d-flex gap-2">
											<button type="button" class="app-pill-btn flex-fill active" data-width-opt="fluid" onclick="setAppOption('width', 'fluid')">
												<i class="ti ti-layout-list"></i>Fluid
											</button>
											<button type="button" class="app-pill-btn flex-fill" data-width-opt="box" onclick="setAppOption('width', 'box')">
												<i class="ti ti-layout-distribute-horizontal"></i>Boxed
											</button>
										</div>
									</div>
									<div class="col-md-4">
										<label class="form-label" for="appearanceFontFamily">Font Family</label>
										<select id="appearanceFontFamily" class="form-select">
											<option value="Nunito" selected>Nunito</option>
											<option value="Poppins">Poppins</option>
											<option value="Inter">Inter</option>
											<option value="Segoe UI">System Default (Segoe UI)</option>
										</select>
									</div>
								</div>

								<!-- Actions -->
								<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 pt-1">
									<button type="button" id="resetAppearanceBtn" class="btn btn-outline-secondary btn-sm px-3">
										<i class="ti ti-rotate me-1"></i>Reset to Default
									</button>
									<div class="d-flex gap-2">
										<button type="button" id="cancelAppearanceBtn" class="btn btn-light border px-3">Cancel</button>
										<button type="submit" class="btn btn-primary px-4">
											<i class="ti ti-device-floppy me-1"></i>Save Appearance
										</button>
									</div>
								</div>

							</div>
						</div>
					</form>
				</div>
				<!-- ==================== /TAB 4: APPEARANCE ==================== -->


			</div>
		</div>

	</div>

	<!-- ==================== MODALS ==================== -->

	<!-- Change Password Modal -->
	<div class="modal fade" id="change-password-modal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered sec-modal-dialog">
			<div class="modal-content sec-modal-content">
				<div class="modal-header sec-modal-header">
					<div class="d-flex align-items-center gap-3">
						<span class="sec-header-icon"><i class="ti ti-lock"></i></span>
						<div>
							<h4 class="modal-title">Change Password</h4>
							<p class="modal-sub">Use at least 8 characters with letters and numbers</p>
						</div>
					</div>
					<button type="button" class="sec-close-btn" data-bs-dismiss="modal" aria-label="Close">
						<i class="ti ti-x"></i>
					</button>
				</div>
				<form id="changePasswordForm" novalidate>
					<div class="modal-body sec-modal-body">
						<div class="mb-3">
							<label class="form-label" for="currentPwd">Current Password <span class="text-danger">*</span></label>
							<div class="input-group has-validation">
								<input type="password" id="currentPwd" class="form-control border-end-0" placeholder="Enter current password" required>
								<button type="button" class="input-group-text bg-white border-start-0" onclick="toggleSecPwd('currentPwd', this)"><i class="ti ti-eye-off"></i></button>
								<div class="invalid-feedback" id="currentPwdError">Current password is required.</div>
							</div>
						</div>
						<div class="mb-3">
							<label class="form-label" for="newPwd">New Password <span class="text-danger">*</span></label>
							<div class="input-group has-validation">
								<input type="password" id="newPwd" class="form-control border-end-0" placeholder="Enter new password" minlength="6" required>
								<button type="button" class="input-group-text bg-white border-start-0" onclick="toggleSecPwd('newPwd', this)"><i class="ti ti-eye-off"></i></button>
								<div class="invalid-feedback" id="newPwdError">Password must be at least 6 characters.</div>
							</div>
							<div class="pwd-strength-bar"><div class="pwd-strength-fill" id="pwdStrengthFill"></div></div>
							<small id="pwdStrengthLabel" class="text-muted" style="font-size: 11px;"></small>
						</div>
						<div class="mb-0">
							<label class="form-label" for="confirmPwd">Confirm New Password <span class="text-danger">*</span></label>
							<div class="input-group has-validation">
								<input type="password" id="confirmPwd" class="form-control border-end-0" placeholder="Re-enter new password" required>
								<button type="button" class="input-group-text bg-white border-start-0" onclick="toggleSecPwd('confirmPwd', this)"><i class="ti ti-eye-off"></i></button>
								<div class="invalid-feedback" id="confirmPwdError">Passwords do not match.</div>
							</div>
						</div>
					</div>
					<div class="modal-footer sec-modal-footer">
						<button type="button" class="btn btn-light border px-3 me-2" data-bs-dismiss="modal">Cancel</button>
						<button type="submit" class="btn btn-primary px-4"><i class="ti ti-device-floppy me-1"></i>Update Password</button>
					</div>
				</form>
			</div>
		</div>
	</div>

	<!-- 2FA Configure Modal -->
	<div class="modal fade" id="two-fa-modal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered sec-modal-dialog">
			<div class="modal-content sec-modal-content">
				<div class="modal-header sec-modal-header">
					<div class="d-flex align-items-center gap-3">
						<span class="sec-header-icon"><i class="ti ti-device-mobile-check"></i></span>
						<div>
							<h4 class="modal-title">Two-Factor Authentication</h4>
							<p class="modal-sub">Select your preferred OTP delivery channel</p>
						</div>
					</div>
					<button type="button" class="sec-close-btn" data-bs-dismiss="modal" aria-label="Close"><i class="ti ti-x"></i></button>
				</div>
				<form id="twoFaForm">
					<div class="modal-body sec-modal-body">
						<div class="mb-3">
							<label class="form-label" for="twoFaMethodSelect">Verification Method <span class="text-danger">*</span></label>
							<select id="twoFaMethodSelect" class="form-select">
								<option value="Authenticator App" selected>Authenticator App (Google / Microsoft)</option>
								<option value="Email OTP">Email OTP</option>
								<option value="SMS OTP">SMS OTP</option>
							</select>
						</div>
						<div class="form-check">
							<input class="form-check-input" type="checkbox" id="enforce2FAAllAdmins" checked>
							<label class="form-check-label small" for="enforce2FAAllAdmins">Enforce 2FA for all Superadmin &amp; ZP Admin accounts</label>
						</div>
					</div>
					<div class="modal-footer sec-modal-footer">
						<button type="button" class="btn btn-light border px-3 me-2" data-bs-dismiss="modal">Cancel</button>
						<button type="submit" class="btn btn-primary px-4">Save Configuration</button>
					</div>
				</form>
			</div>
		</div>
	</div>

	<!-- Phone Verification Modal -->
	<div class="modal fade" id="phone-verify-modal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered sec-modal-dialog">
			<div class="modal-content sec-modal-content">
				<div class="modal-header sec-modal-header">
					<div class="d-flex align-items-center gap-3">
						<span class="sec-header-icon"><i class="ti ti-phone-check"></i></span>
						<div>
							<h4 class="modal-title">Update Verified Phone</h4>
							<p class="modal-sub">Used for recovery alerts and SMS OTP verification</p>
						</div>
					</div>
					<button type="button" class="sec-close-btn" data-bs-dismiss="modal" aria-label="Close"><i class="ti ti-x"></i></button>
				</div>
				<form id="phoneVerifyForm" novalidate>
					<div class="modal-body sec-modal-body">
						<div class="mb-0">
							<label class="form-label" for="secPhoneInput">Mobile Number <span class="text-danger">*</span></label>
							<input type="tel" id="secPhoneInput" class="form-control" value="+91 9823456701" placeholder="9876543210 or +91 9876543210" maxlength="15" required>
							<div class="invalid-feedback" id="secPhoneInputError">Enter a valid 10-digit mobile number (starts with 6-9).</div>
						</div>
					</div>
					<div class="modal-footer sec-modal-footer">
						<button type="button" class="btn btn-light border px-3 me-2" data-bs-dismiss="modal">Cancel</button>
						<button type="submit" class="btn btn-primary px-4">Verify &amp; Save</button>
					</div>
				</form>
			</div>
		</div>
	</div>

	<!-- Email Verification Modal -->
	<div class="modal fade" id="email-verify-modal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered sec-modal-dialog">
			<div class="modal-content sec-modal-content">
				<div class="modal-header sec-modal-header">
					<div class="d-flex align-items-center gap-3">
						<span class="sec-header-icon"><i class="ti ti-mail-check"></i></span>
						<div>
							<h4 class="modal-title">Update Verified Email</h4>
							<p class="modal-sub">Used for security alerts and password recovery</p>
						</div>
					</div>
					<button type="button" class="sec-close-btn" data-bs-dismiss="modal" aria-label="Close"><i class="ti ti-x"></i></button>
				</div>
				<form id="emailVerifyForm" novalidate>
					<div class="modal-body sec-modal-body">
						<div class="mb-0">
							<label class="form-label" for="secEmailInput">Email Address <span class="text-danger">*</span></label>
							<input type="email" id="secEmailInput" class="form-control" value="rohan@zielotech.com" placeholder="admin@zielotech.com" required>
							<div class="invalid-feedback" id="secEmailInputError">Enter a valid email address.</div>
						</div>
					</div>
					<div class="modal-footer sec-modal-footer">
						<button type="button" class="btn btn-light border px-3 me-2" data-bs-dismiss="modal">Cancel</button>
						<button type="submit" class="btn btn-primary px-4">Verify &amp; Save</button>
					</div>
				</form>
			</div>
		</div>
	</div>

	<!-- Session Policy Modal -->
	<div class="modal fade" id="session-policy-modal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered sec-modal-dialog">
			<div class="modal-content sec-modal-content">
				<div class="modal-header sec-modal-header">
					<div class="d-flex align-items-center gap-3">
						<span class="sec-header-icon"><i class="ti ti-clock-shield"></i></span>
						<div>
							<h4 class="modal-title">Session &amp; Lockout Policy</h4>
							<p class="modal-sub">Configure idle timeouts and brute-force lockouts</p>
						</div>
					</div>
					<button type="button" class="sec-close-btn" data-bs-dismiss="modal" aria-label="Close"><i class="ti ti-x"></i></button>
				</div>
				<form id="sessionPolicyForm">
					<div class="modal-body sec-modal-body">
						<div class="row g-3">
							<div class="col-md-6">
								<label class="form-label" for="sessionTimeoutSelect">Idle Session Timeout</label>
								<select id="sessionTimeoutSelect" class="form-select">
									<option value="15 mins">15 Minutes</option>
									<option value="30 mins" selected>30 Minutes</option>
									<option value="60 mins">60 Minutes</option>
									<option value="120 mins">2 Hours</option>
								</select>
							</div>
							<div class="col-md-6">
								<label class="form-label" for="maxAttemptsSelect">Max Failed Login Attempts</label>
								<select id="maxAttemptsSelect" class="form-select">
									<option value="3">3 Attempts</option>
									<option value="5" selected>5 Attempts</option>
									<option value="10">10 Attempts</option>
								</select>
							</div>
						</div>
					</div>
					<div class="modal-footer sec-modal-footer">
						<button type="button" class="btn btn-light border px-3 me-2" data-bs-dismiss="modal">Cancel</button>
						<button type="submit" class="btn btn-primary px-4">Save Policy</button>
					</div>
				</form>
			</div>
		</div>
	</div>

	<!-- Active Devices Modal -->
	<div class="modal fade" id="devices-modal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered sec-modal-wide">
			<div class="modal-content sec-modal-content">
				<div class="modal-header sec-modal-header">
					<div class="d-flex align-items-center gap-3">
						<span class="sec-header-icon"><i class="ti ti-devices"></i></span>
						<div>
							<h4 class="modal-title">Active Devices &amp; Sessions</h4>
							<p class="modal-sub">Revoke unrecognized devices immediately</p>
						</div>
					</div>
					<button type="button" class="sec-close-btn" data-bs-dismiss="modal" aria-label="Close"><i class="ti ti-x"></i></button>
				</div>
				<div class="modal-body p-0">
					<div class="table-responsive">
						<table class="table table-hover align-middle mb-0">
							<thead class="thead-light">
								<tr>
									<th>Device &amp; Browser</th>
									<th>Location</th>
									<th>IP Address</th>
									<th>Last Active</th>
									<th class="text-end">Action</th>
								</tr>
							</thead>
							<tbody id="devicesTableBody"></tbody>
						</table>
					</div>
				</div>
				<div class="modal-footer sec-modal-footer">
					<button type="button" class="btn btn-light border px-3" data-bs-dismiss="modal">Close</button>
				</div>
			</div>
		</div>
	</div>

	<!-- Deactivate Account Modal -->
	<div class="modal fade" id="deactivate-account-modal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-sm">
			<div class="modal-content sec-modal-content">
				<div class="modal-body text-center p-4">
					<span class="avatar avatar-xl bg-warning-transparent rounded-circle text-warning mb-3">
						<i class="ti ti-alert-triangle fs-36"></i>
					</span>
					<h4 class="mb-1 fw-bold">Deactivate Account?</h4>
					<p class="mb-3 small text-muted">Your account will be temporarily suspended until reactivated by another Superadmin.</p>
					<div class="d-flex justify-content-center gap-2">
						<button type="button" class="btn btn-light border" data-bs-dismiss="modal">Cancel</button>
						<button type="button" id="confirmDeactivateBtn" class="btn btn-warning">Deactivate</button>
					</div>
				</div>
			</div>
		</div>
	</div>

	<!-- Integration Modals -->
	<div class="modal fade" id="google-captcha" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered sec-modal-dialog">
			<div class="modal-content sec-modal-content">
				<div class="modal-header sec-modal-header">
					<div class="d-flex align-items-center gap-3">
						<span class="sec-header-icon"><i class="ti ti-shield-check"></i></span>
						<div>
							<h4 class="modal-title">Configure Google Captcha</h4>
							<p class="modal-sub">Enter your Google reCAPTCHA v2/v3 keys</p>
						</div>
					</div>
					<button type="button" class="sec-close-btn" data-bs-dismiss="modal" aria-label="Close"><i class="ti ti-x"></i></button>
				</div>
				<form id="captchaForm" novalidate>
					<div class="modal-body sec-modal-body">
						<div class="mb-3">
							<label class="form-label" for="captchaSiteKey">Google reCAPTCHA Site Key <span class="text-danger">*</span></label>
							<input type="text" id="captchaSiteKey" class="form-control" placeholder="6Lc..." required>
							<div class="invalid-feedback">Site Key is required.</div>
						</div>
						<div class="mb-0">
							<label class="form-label" for="captchaSecretKey">Google reCAPTCHA Secret Key <span class="text-danger">*</span></label>
							<input type="text" id="captchaSecretKey" class="form-control" placeholder="6Lc..." required>
							<div class="invalid-feedback">Secret Key is required.</div>
						</div>
					</div>
					<div class="modal-footer sec-modal-footer">
						<button type="button" class="btn btn-light border px-3 me-2" data-bs-dismiss="modal">Cancel</button>
						<button type="submit" class="btn btn-primary px-4">Save Keys</button>
					</div>
				</form>
			</div>
		</div>
	</div>

	<div class="modal fade" id="google-analytics" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered sec-modal-dialog">
			<div class="modal-content sec-modal-content">
				<div class="modal-header sec-modal-header">
					<div class="d-flex align-items-center gap-3">
						<span class="sec-header-icon"><i class="ti ti-chart-bar"></i></span>
						<div>
							<h4 class="modal-title">Configure Google Analytics</h4>
							<p class="modal-sub">Enter your GA4 Measurement ID</p>
						</div>
					</div>
					<button type="button" class="sec-close-btn" data-bs-dismiss="modal" aria-label="Close"><i class="ti ti-x"></i></button>
				</div>
				<form id="analyticsForm" novalidate>
					<div class="modal-body sec-modal-body">
						<label class="form-label" for="analyticsKey">Google Analytics Measurement ID <span class="text-danger">*</span></label>
						<input type="text" id="analyticsKey" class="form-control" placeholder="e.g. G-XXXXXXXXXX" required>
						<div class="invalid-feedback">Measurement ID is required.</div>
					</div>
					<div class="modal-footer sec-modal-footer">
						<button type="button" class="btn btn-light border px-3 me-2" data-bs-dismiss="modal">Cancel</button>
						<button type="submit" class="btn btn-primary px-4">Save</button>
					</div>
				</form>
			</div>
		</div>
	</div>

	<div class="modal fade" id="configure-google-map" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered sec-modal-dialog">
			<div class="modal-content sec-modal-content">
				<div class="modal-header sec-modal-header">
					<div class="d-flex align-items-center gap-3">
						<span class="sec-header-icon"><i class="ti ti-map-pin"></i></span>
						<div>
							<h4 class="modal-title">Configure Google Map</h4>
							<p class="modal-sub">Enter your Google Maps API / Map ID</p>
						</div>
					</div>
					<button type="button" class="sec-close-btn" data-bs-dismiss="modal" aria-label="Close"><i class="ti ti-x"></i></button>
				</div>
				<form id="mapForm" novalidate>
					<div class="modal-body sec-modal-body">
						<label class="form-label" for="googleMapId">Map ID / API Key <span class="text-danger">*</span></label>
						<input type="text" id="googleMapId" class="form-control" placeholder="AIzaSy..." required>
						<div class="invalid-feedback">Map ID is required.</div>
					</div>
					<div class="modal-footer sec-modal-footer">
						<button type="button" class="btn btn-light border px-3 me-2" data-bs-dismiss="modal">Cancel</button>
						<button type="submit" class="btn btn-primary px-4">Save</button>
					</div>
				</form>
			</div>
		</div>
	</div>

	<div class="modal fade" id="google-adsense" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered sec-modal-dialog">
			<div class="modal-content sec-modal-content">
				<div class="modal-header sec-modal-header">
					<div class="d-flex align-items-center gap-3">
						<span class="sec-header-icon"><i class="ti ti-code"></i></span>
						<div>
							<h4 class="modal-title">Configure Google Adsense Code</h4>
							<p class="modal-sub">Enter your Adsense publisher code</p>
						</div>
					</div>
					<button type="button" class="sec-close-btn" data-bs-dismiss="modal" aria-label="Close"><i class="ti ti-x"></i></button>
				</div>
				<form id="adsenseForm" novalidate>
					<div class="modal-body sec-modal-body">
						<label class="form-label" for="adsenseCode">Adsense Publisher Code <span class="text-danger">*</span></label>
						<input type="text" id="adsenseCode" class="form-control" placeholder="ca-pub-XXXXXXXXXXXXXXXX" required>
						<div class="invalid-feedback">Adsense Code is required.</div>
					</div>
					<div class="modal-footer sec-modal-footer">
						<button type="button" class="btn btn-light border px-3 me-2" data-bs-dismiss="modal">Cancel</button>
						<button type="submit" class="btn btn-primary px-4">Save</button>
					</div>
				</form>
			</div>
		</div>
	</div>

		<!-- Page Scripts (portal-appearance.js MUST load before security-settings.js) -->
	<script src="/js/superadmin/portal-appearance.js" defer></script>
	<script src="/js/superadmin/security-settings.js" defer></script>

<%-- 4. Footer --%>
<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />

