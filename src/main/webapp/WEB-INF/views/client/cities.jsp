<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<jsp:include page="/WEB-INF/views/fragments/header.jsp"><jsp:param name="pageTitle" value="Add City" /></jsp:include>
<jsp:include page="/WEB-INF/views/fragments/topbar.jsp" />
<jsp:include page="/WEB-INF/views/fragments/sidebar-client.jsp"><jsp:param name="activeMenu" value="cities" /></jsp:include>

<style>
	/* ==================== VIBRANT HERO BANNER ==================== */
	.cc-hero-banner {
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
	.cc-hero-banner::before {
		content: "";
		position: absolute;
		inset: 0;
		background-image: radial-gradient(rgba(255, 255, 255, 0.09) 1px, transparent 1px);
		background-size: 20px 20px;
		pointer-events: none;
	}
	.cc-hero-inner {
		position: relative;
		z-index: 2;
	}
	.cc-vendor-pill {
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
	.cc-hero-glass-btn {
		background: rgba(255, 255, 255, 0.14);
		color: #ffffff;
		border: 1px solid rgba(255, 255, 255, 0.3);
		border-radius: 10px;
		font-weight: 600;
		font-size: 0.82rem;
		padding: 8px 15px;
		transition: all 0.18s ease;
	}
	.cc-hero-glass-btn:hover {
		background: rgba(255, 255, 255, 0.26);
		color: #ffffff;
		transform: translateY(-1px);
	}
	.cc-hero-next-btn {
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
	.cc-hero-next-btn:hover {
		color: #ffffff;
		filter: brightness(1.06);
		transform: translateY(-1px);
	}

	/* ==================== FORM CARD ==================== */
	.cc-card {
		border: 1px solid #dbe2ea;
		border-radius: 16px;
		overflow: hidden;
		box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
		background: #ffffff;
	}
	.cc-card-header-grad {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4f46e5 100%);
		color: #ffffff;
		padding: 16px 24px;
	}
	.cc-header-icon {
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
	.cc-card .form-label {
		font-size: 0.78rem;
		font-weight: 700;
		color: #334155;
		margin-bottom: 5px;
	}
	.cc-card .form-control,
	.cc-card .form-select {
		font-size: 0.86rem;
		padding: 9px 12px;
		border-radius: 9px;
		border-color: #cbd5e1;
	}
	.cc-card .form-control:focus,
	.cc-card .form-select:focus {
		border-color: #4f46e5;
		box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.14);
	}
	.cc-readonly-field {
		background: linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%) !important;
		border-color: #c7d2fe !important;
		color: #1e293b !important;
		font-weight: 700;
		cursor: not-allowed;
	}
	.cc-auto-tag {
		font-size: 0.67rem;
		font-weight: 700;
		color: #4338ca;
		background: #e0e7ff;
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
		font-weight: 700;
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

	/* Submit Button */
	.cc-submit-btn {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 55%, #4f46e5 100%);
		border: none;
		color: #ffffff;
		border-radius: 10px;
		padding: 9px 22px;
		font-weight: 700;
		font-size: 0.86rem;
		box-shadow: 0 8px 18px rgba(30, 58, 138, 0.26);
		transition: transform 0.16s ease, box-shadow 0.16s ease;
	}
	.cc-submit-btn:hover {
		color: #ffffff;
		transform: translateY(-1px);
		box-shadow: 0 12px 24px rgba(30, 58, 138, 0.34);
	}

	/* Toast Notification */
	.cc-toast-wrap {
		position: fixed;
		bottom: 24px;
		right: 24px;
		z-index: 1090;
	}
	.cc-toast-pill {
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
		<div class="cc-hero-banner mb-4">
			<div class="cc-hero-inner d-flex align-items-center justify-content-between flex-wrap gap-3">
				<div>
					<div class="d-flex align-items-center gap-2 flex-wrap mb-1">
						<h4 class="text-white fw-bold mb-0">Add City</h4>
						<span class="cc-vendor-pill">
							<i class="ti ti-building-store"></i>
							<span id="ccVendorLabel">your organization</span>
						</span>
					</div>
					<p class="mb-0 small" style="color: #dbeafe;">
						Select a city from the project list or type a new city manually to map it to operations
					</p>
				</div>

				<div class="d-flex align-items-center gap-2 flex-wrap">
					<a href="/client/all-projects" class="btn cc-hero-glass-btn d-inline-flex align-items-center gap-1">
						<i class="ti ti-folders fs-15"></i>
						<span>View All Projects</span>
					</a>
					<a href="/client/sites" class="btn cc-hero-next-btn d-inline-flex align-items-center gap-1">
						<i class="ti ti-map-pin-plus fs-15"></i>
						<span>Next: Add Site Details</span>
						<i class="ti ti-arrow-right fs-14"></i>
					</a>
				</div>
			</div>
		</div>
		<!-- /Executive Gradient Hero Banner -->

		<!-- Select or Manually Add City Form Card -->
		<div class="cc-card">
			<div class="cc-card-header-grad d-flex align-items-center gap-3">
				<span class="cc-header-icon"><i class="ti ti-map-pin"></i></span>
				<div>
					<h5 class="text-white fw-bold mb-0" style="font-size: 1rem;">Map City to Operations</h5>
					<p class="mb-0" style="font-size: 0.75rem; color: #dbeafe;">Pick from the dropdown or enter a new city manually — new cities automatically appear in future dropdowns</p>
				</div>
			</div>

			<div class="p-4">
				<div id="ccNoProjectsNotice" class="alert alert-warning d-none py-2 px-3 small mb-3">
					<i class="ti ti-alert-triangle me-1"></i>No projects are currently available for your organization. Please contact your account administrator to enable projects.
				</div>

				<div id="ccNoCitiesNotice" class="alert alert-info d-none py-2 px-3 small mb-3">
					<i class="ti ti-info-circle me-1"></i>No cities exist for this project yet. Type a city name manually below to add and save it.
				</div>

				<form id="ccCityForm" novalidate>
					<div class="row g-3">
						<!-- Row 1: Project Name & City Name (Dropdown OR Manual Input) -->
						<div class="col-md-6">
							<label class="form-label" for="ccProject">Project Name <span class="text-danger">*</span></label>
							<select id="ccProject" class="form-select" required>
								<option value="">Select Project</option>
							</select>
							<div class="invalid-feedback" id="ccProjectErr">Please select a project.</div>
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
									<i class="ti ti-refresh text-primary me-1"></i>Automatically saved for future selections
								</small>
							</div>

							<div class="invalid-feedback d-block d-none" id="ccCitySelectErr">Please select or enter a city name.</div>
						</div>

						<!-- Row 2: State, District, Taluka (Auto-filled) -->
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

	</div>

	<!-- Toast Notification -->
	<div class="cc-toast-wrap d-none" id="ccToastWrap">
		<div class="cc-toast-pill">
			<i class="ti ti-circle-check text-success fs-16"></i>
			<span id="ccToastMsg">Saved</span>
		</div>
	</div>

	<script src="/js/client/client-cities.js?v=7" defer></script>
<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />
