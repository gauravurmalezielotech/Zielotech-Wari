<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<jsp:include page="/WEB-INF/views/fragments/header.jsp"><jsp:param name="pageTitle" value="Add Site Details" /></jsp:include>
<jsp:include page="/WEB-INF/views/fragments/topbar.jsp" />
<jsp:include page="/WEB-INF/views/fragments/sidebar-client.jsp"><jsp:param name="activeMenu" value="sites" /></jsp:include>

<style>
	/* ==================== VIBRANT HERO BANNER ==================== */
	.cs-hero-banner {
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
	.cs-hero-banner::before {
		content: "";
		position: absolute;
		inset: 0;
		background-image: radial-gradient(rgba(255, 255, 255, 0.09) 1px, transparent 1px);
		background-size: 20px 20px;
		pointer-events: none;
	}
	.cs-hero-inner {
		position: relative;
		z-index: 2;
	}
	.cs-vendor-pill {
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
	.cs-hero-glass-btn {
		background: rgba(255, 255, 255, 0.14);
		color: #ffffff;
		border: 1px solid rgba(255, 255, 255, 0.3);
		border-radius: 10px;
		font-weight: 600;
		font-size: 0.82rem;
		padding: 8px 15px;
		transition: all 0.18s ease;
	}
	.cs-hero-glass-btn:hover {
		background: rgba(255, 255, 255, 0.26);
		color: #ffffff;
		transform: translateY(-1px);
	}
	.cs-hero-next-btn {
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
	.cs-hero-next-btn:hover {
		color: #ffffff;
		filter: brightness(1.06);
		transform: translateY(-1px);
	}

	/* ==================== FORM CARD ==================== */
	.cs-card {
		border: 1px solid #dbe2ea;
		border-radius: 16px;
		overflow: hidden;
		box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
		background: #ffffff;
	}
	.cs-card-header-grad {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4f46e5 100%);
		color: #ffffff;
		padding: 16px 24px;
	}
	.cs-header-icon {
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
	.cs-card .form-label {
		font-size: 0.78rem;
		font-weight: 700;
		color: #334155;
		margin-bottom: 5px;
	}
	.cs-card .form-control,
	.cs-card .form-select {
		font-size: 0.86rem;
		padding: 9px 12px;
		border-radius: 9px;
		border-color: #cbd5e1;
	}
	.cs-card .form-control:focus,
	.cs-card .form-select:focus {
		border-color: #4f46e5;
		box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.14);
	}
	.cs-input-group .input-group-text {
		background: #f8fafc;
		border-color: #cbd5e1;
		color: #4338ca;
		border-radius: 9px 0 0 9px;
	}
	.cs-input-group .form-control {
		border-radius: 0 9px 9px 0;
	}

	/* Location Map Panel */
	.cs-map-panel {
		background: linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%);
		border: 1px solid #bfdbfe;
		border-radius: 13px;
		padding: 15px 17px;
	}
	.cs-map-action-btn {
		font-size: 0.75rem;
		font-weight: 700;
		padding: 5px 11px;
		border-radius: 8px;
		display: inline-flex;
		align-items: center;
		gap: 5px;
		transition: all 0.16s ease;
	}
	.cs-btn-gps {
		background: #eef2ff;
		color: #3730a3;
		border: 1px solid #c7d2fe;
	}
	.cs-btn-gps:hover {
		background: #4338ca;
		color: #ffffff;
		border-color: #4338ca;
	}
	.cs-btn-auto-addr {
		background: #ecfdf5;
		color: #047857;
		border: 1px solid #a7f3d0;
	}
	.cs-btn-auto-addr:hover {
		background: #059669;
		color: #ffffff;
		border-color: #059669;
	}
	.cs-btn-preview {
		background: #ffffff;
		color: #1d4ed8;
		border: 1px solid #93c5fd;
	}
	.cs-btn-preview:hover {
		background: #1d4ed8;
		color: #ffffff;
		border-color: #1d4ed8;
	}
	.cs-map-mode-badge {
		font-size: 10.5px;
		font-weight: 700;
		padding: 2px 9px;
		border-radius: 999px;
		background: #e2e8f0;
		color: #475569;
	}
	.cs-map-mode-badge.mode-auto {
		background: #d1fae5;
		color: #047857;
	}
	.cs-map-mode-badge.mode-manual {
		background: #e0e7ff;
		color: #3730a3;
	}

	/* Submit Button */
	.cs-submit-btn {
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
	.cs-submit-btn:hover {
		color: #ffffff;
		transform: translateY(-1px);
		box-shadow: 0 12px 24px rgba(30, 58, 138, 0.34);
	}

	/* Toast Notification */
	.cs-toast-wrap {
		position: fixed;
		bottom: 24px;
		right: 24px;
		z-index: 1090;
	}
	.cs-toast-pill {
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
		<div class="cs-hero-banner mb-4">
			<div class="cs-hero-inner d-flex align-items-center justify-content-between flex-wrap gap-3">
				<div>
					<div class="d-flex align-items-center gap-2 flex-wrap mb-1">
						<h4 class="text-white fw-bold mb-0">Add Site Details</h4>
						<span class="cs-vendor-pill">
							<i class="ti ti-building-store"></i>
							<span id="csVendorLabel">your organization</span>
						</span>
					</div>
					<p class="mb-0 small" style="color: #dbeafe;">
						Register field sites with unit quantities and geo-tagged Google Maps locations
					</p>
				</div>

				<div class="d-flex align-items-center gap-2 flex-wrap">
					<a href="/client/all-projects" class="btn cs-hero-glass-btn d-inline-flex align-items-center gap-1">
						<i class="ti ti-folders fs-15"></i>
						<span>View All Projects</span>
					</a>
					<!-- <a href="/client/upload-photos" class="btn cs-hero-next-btn d-inline-flex align-items-center gap-1">
						<i class="ti ti-camera-up fs-15"></i>
						<span>Next: Upload Photos</span>
						<i class="ti ti-arrow-right fs-14"></i>
					</a> -->
				</div>
			</div>
		</div>
		<!-- /Executive Gradient Hero Banner -->

		<!-- Register Site Form Card -->
		<div class="cs-card">
			<div class="cs-card-header-grad d-flex align-items-center gap-3">
				<span class="cs-header-icon"><i class="ti ti-map-pin-plus"></i></span>
				<div>
					<h5 class="text-white fw-bold mb-0" style="font-size: 1rem;" id="csFormTitle">Register New Site</h5>
					<p class="mb-0" style="font-size: 0.75rem; color: #dbeafe;">Select Project &amp; City, enter Site Name &amp; Total Qty, and auto-detect or paste Location Map URL</p>
				</div>
			</div>

			<div class="p-4">
				<div id="csNoCityNotice" class="alert alert-info d-none py-2 px-3 small mb-3">
					<i class="ti ti-info-circle me-1"></i>No cities found for this project yet. <a href="/client/cities" class="fw-semibold text-decoration-underline">Add a city first</a>.
				</div>

				<form id="csSiteForm" novalidate>
					<input type="hidden" id="csMapSource" value="Manual">
					<input type="hidden" id="csLat" value="">
					<input type="hidden" id="csLng" value="">

					<div class="row g-3">
						<!-- Row 1: Project Name & City Name Dropdowns -->
						<div class="col-md-6">
							<label class="form-label" for="csProject">Project Name <span class="text-danger">*</span></label>
							<select id="csProject" class="form-select" required>
								<option value="">Select Project</option>
							</select>
							<div class="invalid-feedback" id="csProjectErr">Please select a project.</div>
						</div>

						<div class="col-md-6">
							<label class="form-label" for="csCity">City Name <span class="text-danger">*</span></label>
							<select id="csCity" class="form-select" disabled required>
								<option value="">Select Project first</option>
							</select>
							<div class="invalid-feedback" id="csCityErr">Please select a city.</div>
						</div>

						<!-- Row 2: Site Name & Total Qty -->
						<div class="col-md-8">
							<label class="form-label" for="csSiteName">Site Name <span class="text-danger">*</span></label>
							<div class="input-group cs-input-group">
								<span class="input-group-text"><i class="ti ti-building-community"></i></span>
								<input type="text" id="csSiteName" class="form-control" placeholder="e.g. Parking Zone B - Gate 2" required>
							</div>
							<div class="invalid-feedback d-block d-none" id="csSiteNameErr">Site Name is required (min 2 characters).</div>
						</div>

						<div class="col-md-4">
							<label class="form-label" for="csTotalQty">Total Qty <span class="text-danger">*</span></label>
							<div class="input-group cs-input-group">
								<span class="input-group-text"><i class="ti ti-box"></i></span>
								<input type="number" id="csTotalQty" class="form-control" min="1" step="1" placeholder="e.g. 20" required>
							</div>
							<div class="invalid-feedback d-block d-none" id="csTotalQtyErr">Enter a valid quantity (1 or more).</div>
						</div>

						<!-- Row 3: Location Map (Auto GPS, Auto from Site+City, or Manual URL) -->
						<div class="col-12">
							<div class="cs-map-panel">
								<div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2">
									<div class="d-flex align-items-center gap-2">
										<label class="form-label mb-0" for="csMapUrl">Location Map URL <span class="text-danger">*</span></label>
										<span class="cs-map-mode-badge" id="csMapModeBadge">Auto / Manual</span>
									</div>
									<div class="d-flex align-items-center gap-2 flex-wrap">
										<button type="button" class="btn cs-map-action-btn cs-btn-gps" id="csAutoGpsBtn">
											<i class="ti ti-current-location fs-14"></i>
											<span>Auto GPS Location</span>
										</button>
										<button type="button" class="btn cs-map-action-btn cs-btn-auto-addr" id="csAutoSiteMapBtn">
											<i class="ti ti-map-search fs-14"></i>
											<span>Auto from Site &amp; City</span>
										</button>
										<a href="javascript:void(0);" target="_blank" rel="noopener noreferrer" class="btn cs-map-action-btn cs-btn-preview d-none" id="csPreviewMapBtn">
											<i class="ti ti-external-link fs-14"></i>
											<span>Preview Map</span>
										</a>
									</div>
								</div>

								<div class="input-group cs-input-group">
									<span class="input-group-text"><i class="ti ti-map-2"></i></span>
									<input type="url" id="csMapUrl" class="form-control" placeholder="Paste Google Maps link manually or click Auto GPS / Auto from Site &amp; City" required>
								</div>
								<div class="d-flex justify-content-between align-items-center flex-wrap gap-1 mt-1">
									<small class="text-muted" style="font-size: 0.72rem;" id="csMapHelperText">Accepts any Google Maps URL (https://maps.google.com/... or https://maps.app.goo.gl/...)</small>
									<small class="text-danger d-none" style="font-size: 0.74rem;" id="csMapUrlErr">Enter a valid map URL starting with https:// or click Auto.</small>
								</div>
							</div>
						</div>

						<!-- Submit / Reset -->
						<div class="col-12 d-flex align-items-center gap-2 pt-1">
							<button type="submit" class="btn cs-submit-btn d-inline-flex align-items-center gap-1" id="csSubmitBtn">
								<i class="ti ti-plus fs-16"></i>
								<span>Add Site</span>
							</button>
							<button type="button" class="btn btn-light border px-3" id="csResetBtn">Reset</button>
						</div>
					</div>
				</form>
			</div>
		</div>
		<!-- /Register Site Form Card -->

	</div>

	<!-- Toast Feedback -->
	<div class="cs-toast-wrap d-none" id="csToastWrap">
		<div class="cs-toast-pill">
			<i class="ti ti-circle-check text-success fs-16"></i>
			<span id="csToastMsg">Saved</span>
		</div>
	</div>

	<script src="/js/client/client-sites.js?v=3" defer></script>
<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />
