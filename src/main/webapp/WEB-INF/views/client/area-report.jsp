<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<jsp:include page="/WEB-INF/views/fragments/header.jsp"><jsp:param name="pageTitle" value="Area Wise Report" /></jsp:include>
<jsp:include page="/WEB-INF/views/fragments/topbar.jsp" />
<jsp:include page="/WEB-INF/views/fragments/sidebar-client.jsp"><jsp:param name="activeMenu" value="area-report" /></jsp:include>

<style>
	/* ==================== TOP ACTION BAR (NO-PRINT) ==================== */
	.ar-action-bar {
		background:
			radial-gradient(circle at 86% 20%, rgba(129, 140, 248, 0.42) 0%, transparent 45%),
			linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 55%, #4f46e5 100%);
		border-radius: 16px;
		padding: 18px 24px;
		color: #ffffff;
		box-shadow: 0 14px 30px rgba(30, 58, 138, 0.18);
		position: relative;
		overflow: hidden;
	}
	.ar-action-bar::before {
		content: "";
		position: absolute;
		inset: 0;
		background-image: radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px);
		background-size: 18px 18px;
		pointer-events: none;
	}
	.ar-action-inner {
		position: relative;
		z-index: 2;
	}
	.ar-btn-print {
		background: linear-gradient(135deg, #10b981 0%, #059669 100%);
		color: #ffffff;
		border: none;
		border-radius: 10px;
		padding: 8px 16px;
		font-size: 0.82rem;
		font-weight: 700;
		box-shadow: 0 6px 16px rgba(16, 185, 129, 0.32);
		transition: all 0.18s ease;
	}
	.ar-btn-print:hover {
		color: #ffffff;
		filter: brightness(1.06);
		transform: translateY(-1px);
	}
	.ar-btn-share {
		background: linear-gradient(135deg, #0284c7 0%, #3b82f6 100%);
		color: #ffffff;
		border: none;
		border-radius: 10px;
		padding: 8px 16px;
		font-size: 0.82rem;
		font-weight: 700;
		box-shadow: 0 6px 16px rgba(59, 130, 246, 0.3);
		transition: all 0.18s ease;
	}
	.ar-btn-share:hover {
		color: #ffffff;
		filter: brightness(1.06);
		transform: translateY(-1px);
	}
	.ar-btn-glass {
		background: rgba(255, 255, 255, 0.15);
		color: #ffffff;
		border: 1px solid rgba(255, 255, 255, 0.28);
		border-radius: 10px;
		padding: 8px 14px;
		font-size: 0.82rem;
		font-weight: 600;
		transition: all 0.18s ease;
	}
	.ar-btn-glass:hover {
		background: rgba(255, 255, 255, 0.26);
		color: #ffffff;
		transform: translateY(-1px);
	}
	.ar-scope-chip {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		background: rgba(255, 255, 255, 0.15);
		border: 1px solid rgba(255, 255, 255, 0.25);
		color: #f8fafc;
		font-size: 0.75rem;
		font-weight: 600;
		padding: 4px 11px;
		border-radius: 999px;
	}

	/* ==================== EMPTY / PROMPT STATE ==================== */
	.ar-empty-box {
		background: #ffffff;
		border: 1.5px dashed #c7d2fe;
		border-radius: 18px;
		padding: 54px 24px;
		text-align: center;
		box-shadow: 0 8px 24px rgba(15, 23, 42, 0.04);
	}
	.ar-empty-icon {
		width: 68px;
		height: 68px;
		border-radius: 18px;
		background: linear-gradient(135deg, #eef2ff, #e0e7ff);
		color: #4338ca;
		font-size: 32px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		margin-bottom: 16px;
	}

	/* ==================== PRINTABLE REPORT SHEET ==================== */
	.ar-sheet {
		background: #ffffff;
		border: 1px solid #dbe2ea;
		border-top: 5px solid #4338ca;
		border-radius: 18px;
		box-shadow: 0 12px 34px rgba(15, 23, 42, 0.07);
		padding: 28px 32px;
	}
	.ar-doc-header {
		border-bottom: 2px solid #e2e8f0;
		padding-bottom: 20px;
		margin-bottom: 20px;
	}
	.ar-vendor-logo-box {
		width: 66px;
		height: 66px;
		border-radius: 15px;
		background: linear-gradient(135deg, #0b1f3a, #4338ca);
		color: #ffffff;
		font-size: 1.3rem;
		font-weight: 800;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		overflow: hidden;
		border: 2px solid #e0e7ff;
		box-shadow: 0 8px 18px rgba(30, 58, 138, 0.18);
	}
	.ar-vendor-logo-box img {
		width: 100%;
		height: 100%;
		object-fit: contain;
		background: #ffffff;
		padding: 5px;
	}
	.ar-doc-event-title {
		font-size: 1.55rem;
		font-weight: 800;
		color: #0f172a;
		letter-spacing: -0.02em;
		line-height: 1.2;
		margin: 0;
	}
	.ar-doc-proj-sub {
		font-size: 0.98rem;
		font-weight: 600;
		color: #4338ca;
		margin-top: 3px;
	}

	/* Color-Tinted Summary Metadata Strip (Location, Total Qty, Date Range, Photos) */
	.ar-meta-tile {
		border-radius: 13px;
		padding: 13px 16px;
		display: flex;
		align-items: center;
		gap: 12px;
		height: 100%;
	}
	.ar-meta-tile.tile-indigo  { background: linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%); border: 1px solid #c7d2fe; }
	.ar-meta-tile.tile-emerald { background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%); border: 1px solid #a7f3d0; }
	.ar-meta-tile.tile-sky     { background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%); border: 1px solid #bfdbfe; }
	.ar-meta-tile.tile-amber   { background: linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%); border: 1px solid #fed7aa; }

	.ar-meta-icon {
		width: 40px;
		height: 40px;
		border-radius: 10px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 19px;
		color: #ffffff;
		flex-shrink: 0;
	}
	.ar-meta-icon.icon-indigo  { background: linear-gradient(135deg, #3730a3, #6366f1); }
	.ar-meta-icon.icon-emerald { background: linear-gradient(135deg, #047857, #10b981); }
	.ar-meta-icon.icon-sky     { background: linear-gradient(135deg, #1d4ed8, #0ea5e9); }
	.ar-meta-icon.icon-amber   { background: linear-gradient(135deg, #ea580c, #f59e0b); }

	.ar-meta-label {
		font-size: 0.68rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: #475569;
		display: block;
		line-height: 1.1;
		margin-bottom: 3px;
	}
	.ar-meta-val {
		font-size: 0.96rem;
		font-weight: 800;
		color: #0f172a;
		display: block;
		line-height: 1.2;
	}

	/* Selection Control Strip */
	.ar-selection-strip {
		background: #f8fafc;
		border: 1px solid #e2e8f0;
		border-radius: 11px;
		padding: 9px 15px;
		margin-bottom: 20px;
	}

	/* ==================== SITE SECTION & 2-COLUMN PHOTO CARDS ==================== */
	.ar-site-section {
		margin-bottom: 28px;
	}
	.ar-site-section:last-child {
		margin-bottom: 0;
	}
	.ar-site-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 10px;
		padding: 11px 16px;
		background: linear-gradient(90deg, #f8fafc 0%, #eef2ff 100%);
		border-left: 4px solid #e11d48;
		border-top: 1px solid #e2e8f0;
		border-right: 1px solid #e2e8f0;
		border-bottom: 1px solid #e2e8f0;
		border-radius: 11px;
		margin-bottom: 16px;
	}
	.ar-site-pin-icon {
		width: 32px;
		height: 32px;
		border-radius: 9px;
		background: #ffe4e6;
		color: #e11d48;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 17px;
		flex-shrink: 0;
	}
	.ar-site-title {
		font-size: 1.08rem;
		font-weight: 800;
		color: #0f172a;
		margin: 0;
	}
	.ar-site-qty-badge {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		background: #1e3a8a;
		color: #ffffff;
		font-size: 0.76rem;
		font-weight: 700;
		padding: 3px 10px;
		border-radius: 999px;
	}
	.ar-site-date-pill {
		font-size: 0.76rem;
		font-weight: 600;
		color: #475569;
		background: #ffffff;
		border: 1px solid #cbd5e1;
		padding: 3px 10px;
		border-radius: 999px;
	}

	/* Geo-Tagged Photo Frame Card (Inspired by Reference, Elevated) */
	.ar-photo-card {
		border: 1.5px solid #dbe2ea;
		border-radius: 14px;
		overflow: hidden;
		background: #0f172a;
		position: relative;
		box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08);
		transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
		break-inside: avoid;
	}
	.ar-photo-card:hover {
		transform: translateY(-2px);
		box-shadow: 0 14px 28px rgba(30, 58, 138, 0.15);
		border-color: #6366f1;
	}
	.ar-photo-col.is-selected .ar-photo-card {
		border-color: #10b981;
		box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.22);
	}
	.ar-photo-media {
		position: relative;
		height: 235px;
		overflow: hidden;
		cursor: pointer;
		background: #0b1f3a;
	}
	.ar-photo-media img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
		transition: transform 0.25s ease;
	}
	.ar-photo-card:hover .ar-photo-media img {
		transform: scale(1.03);
	}
	.ar-photo-id-badge {
		position: absolute;
		top: 11px;
		left: 11px;
		background: rgba(11, 31, 58, 0.86);
		color: #ffffff;
		font-size: 0.72rem;
		font-weight: 700;
		padding: 3px 10px;
		border-radius: 999px;
		border: 1px solid rgba(255, 255, 255, 0.22);
		z-index: 3;
	}
	.ar-select-chip {
		position: absolute;
		top: 10px;
		right: 10px;
		z-index: 4;
		background: rgba(255, 255, 255, 0.94);
		color: #0f172a;
		border: 1px solid #cbd5e1;
		border-radius: 8px;
		padding: 4px 10px;
		font-size: 0.75rem;
		font-weight: 700;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		cursor: pointer;
		box-shadow: 0 4px 10px rgba(15, 23, 42, 0.2);
		user-select: none;
		margin: 0;
	}
	.ar-select-chip input {
		accent-color: #10b981;
		width: 14px;
		height: 14px;
		cursor: pointer;
	}
	.ar-photo-col.is-selected .ar-select-chip {
		background: #ecfdf5;
		border-color: #10b981;
		color: #047857;
	}

	/* Dark Geo-Tag Footer Overlay with Mini Map Card */
	.ar-photo-footer {
		background: linear-gradient(180deg, #111827 0%, #0b1324 100%);
		color: #f8fafc;
		padding: 10px 12px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
	}
	.ar-geo-meta {
		font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
		font-size: 0.74rem;
		line-height: 1.5;
		color: #e2e8f0;
	}
	.ar-geo-meta strong {
		color: #93c5fd;
		font-weight: 700;
	}
	.ar-mini-map-card {
		width: 118px;
		height: 62px;
		border-radius: 8px;
		background:
			linear-gradient(135deg, rgba(16, 185, 129, 0.14) 0%, rgba(59, 130, 246, 0.18) 100%),
			repeating-linear-gradient(45deg, #e2e8f0 0px, #e2e8f0 1px, #f8fafc 1px, #f8fafc 12px);
		border: 1.5px solid #ffffff;
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		text-decoration: none;
		flex-shrink: 0;
		overflow: hidden;
		box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
		transition: transform 0.16s ease;
	}
	.ar-mini-map-card:hover {
		transform: scale(1.04);
	}
	.ar-mini-map-pin {
		color: #dc2626;
		font-size: 22px;
		line-height: 1;
		filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.25));
	}
	.ar-mini-map-label {
		font-size: 9.5px;
		font-weight: 800;
		color: #1e3a8a;
		background: rgba(255, 255, 255, 0.92);
		padding: 1px 6px;
		border-radius: 4px;
		margin-top: 2px;
	}

	/* ==================== FILTER MODAL (REFERENCE-INSPIRED, ELEVATED) ==================== */
	.ar-modal-content {
		border: none;
		border-radius: 18px;
		overflow: hidden;
		box-shadow: 0 28px 60px rgba(15, 23, 42, 0.3);
	}
	.ar-modal-hero {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4f46e5 100%);
		color: #ffffff;
		padding: 18px 24px;
	}
	.ar-modal-icon {
		width: 42px;
		height: 42px;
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
	.ar-modal-close {
		width: 34px;
		height: 34px;
		border-radius: 9px;
		border: 1px solid rgba(255, 255, 255, 0.24);
		background: rgba(255, 255, 255, 0.14);
		color: #ffffff;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}
	.ar-modal-close:hover { background: rgba(255, 255, 255, 0.28); }
	.ar-preset-btn {
		border: 1px solid #c7d2fe;
		background: #eef2ff;
		color: #3730a3;
		border-radius: 999px;
		padding: 3px 11px;
		font-size: 0.72rem;
		font-weight: 700;
		cursor: pointer;
		transition: all 0.15s ease;
	}
	.ar-preset-btn:hover {
		background: #4338ca;
		color: #ffffff;
		border-color: #4338ca;
	}
	.ar-view-report-btn {
		background: linear-gradient(135deg, #059669 0%, #10b981 100%);
		border: none;
		color: #ffffff;
		border-radius: 10px;
		padding: 10px 22px;
		font-weight: 700;
		font-size: 0.88rem;
		box-shadow: 0 8px 18px rgba(16, 185, 129, 0.3);
		transition: all 0.16s ease;
	}
	.ar-view-report-btn:hover {
		color: #ffffff;
		filter: brightness(1.06);
		transform: translateY(-1px);
	}

	/* Toast Notification */
	.ar-toast-wrap {
		position: fixed;
		bottom: 24px;
		right: 24px;
		z-index: 1090;
	}
	.ar-toast-pill {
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

	/* ==================== CLEAN A4 PRINT LAYOUT ==================== */
	@media print {
		* {
			-webkit-print-color-adjust: exact !important;
			print-color-adjust: exact !important;
		}
		.sidebar, .header, .no-print, .ar-select-chip, .ar-selection-strip {
			display: none !important;
		}
		.page-wrapper {
			margin-left: 0 !important;
			padding: 0 !important;
		}
		.content {
			padding: 0 !important;
		}
		.ar-sheet {
			border: none !important;
			box-shadow: none !important;
			padding: 8px 0 !important;
		}
		.ar-photo-grid {
			display: grid !important;
			grid-template-columns: 1fr 1fr !important;
			gap: 12px !important;
		}
		.ar-photo-col {
			width: 100% !important;
			max-width: 100% !important;
			padding: 0 !important;
		}
		.ar-sheet.ar-print-selected-only .ar-photo-col:not(.is-selected) {
			display: none !important;
		}
		.ar-photo-card {
			break-inside: avoid !important;
			page-break-inside: avoid !important;
		}
		.ar-page-break {
			page-break-after: always !important;
			break-after: page !important;
		}
	}
</style>

<div class="page-wrapper">
	<div class="content">

		<!-- Top Action Bar (Hidden on Print) -->
		<div class="ar-action-bar mb-4 no-print">
			<div class="ar-action-inner d-flex align-items-center justify-content-between flex-wrap gap-3">
				<div>
					<div class="d-flex align-items-center gap-2 flex-wrap mb-1">
						<h4 class="text-white fw-bold mb-0" id="arTopHeading">Area Wise Report</h4>
						<span class="ar-scope-chip" id="arTopProjectPill"><i class="ti ti-briefcase"></i>Select Project</span>
					</div>
					<p class="mb-0 small" style="color: #dbeafe;" id="arTopFilterSummary">
						Choose City, From Date, and To Date to generate your site-wise visual report
					</p>
				</div>

				<div class="d-flex align-items-center gap-2 flex-wrap">
					<button type="button" class="btn ar-btn-glass d-inline-flex align-items-center gap-1" id="arOpenFilterBtn">
						<i class="ti ti-adjustments-horizontal fs-15"></i><span>Change Filter</span>
					</button>
					<button type="button" class="btn ar-btn-glass d-inline-flex align-items-center gap-1" id="arExportCsvBtn">
						<i class="ti ti-file-spreadsheet fs-15"></i><span>Export CSV</span>
					</button>
					<button type="button" class="btn ar-btn-share d-inline-flex align-items-center gap-1" id="arShareLinkBtn">
						<i class="ti ti-link fs-15"></i><span>Share Link</span>
					</button>
					<button type="button" class="btn ar-btn-print d-inline-flex align-items-center gap-1" id="arPrintBtn">
						<i class="ti ti-printer fs-15"></i><span id="arPrintBtnLabel">Download / Print Report</span>
					</button>
				</div>
			</div>
		</div>
		<!-- /Top Action Bar -->

		<!-- Empty / Pre-Filter Prompt State -->
		<div id="arEmptyPrompt" class="ar-empty-box d-none no-print">
			<span class="ar-empty-icon"><i class="ti ti-file-analytics"></i></span>
			<h4 class="fw-bold text-dark mb-1" id="arEmptyTitle">Select Area &amp; Date Range</h4>
			<p class="text-muted small mb-3 mx-auto" style="max-width: 460px;">
				Choose a City along with From Date and To Date to view geo-tagged site reports, unit quantities, and printable photo sheets.
			</p>
			<button type="button" class="btn ar-view-report-btn d-inline-flex align-items-center gap-2" id="arPromptOpenBtn">
				<i class="ti ti-filter"></i><span>Select City &amp; Dates</span>
			</button>
		</div>
		<!-- /Empty Prompt State -->

		<!-- Printable Area Wise Report Sheet -->
		<div id="arReportSheet" class="ar-sheet d-none">
			<!-- Printable Header -->
			<div class="ar-doc-header d-flex align-items-center justify-content-between flex-wrap gap-3">
				<div class="d-flex align-items-center gap-3">
					<div class="ar-vendor-logo-box" id="arVendorLogoBox">ZT</div>
					<div>
						<div class="small fw-bold text-uppercase text-muted" style="letter-spacing: 0.06em;" id="arSheetVendorName">Vendor Organization</div>
						<h2 class="ar-doc-event-title" id="arSheetEventTitle">Event Name</h2>
						<div class="ar-doc-proj-sub" id="arSheetProjectName">Project Name</div>
					</div>
				</div>

				<div class="text-md-end">
					<span class="badge bg-primary-transparent text-primary px-3 py-2 rounded-pill fw-bold mb-1" id="arSheetProjCode">PRJ-001</span>
					<div class="small text-muted" id="arSheetGeneratedDate">Generated on: -</div>
				</div>
			</div>

			<!-- Summary Metadata Strip -->
			<div class="row g-3 mb-4">
				<div class="col-lg-3 col-sm-6">
					<div class="ar-meta-tile tile-indigo">
						<span class="ar-meta-icon icon-indigo"><i class="ti ti-map-pin"></i></span>
						<div class="overflow-hidden">
							<span class="ar-meta-label">Location (City)</span>
							<span class="ar-meta-val text-truncate" id="arMetaCity">-</span>
						</div>
					</div>
				</div>

				<div class="col-lg-3 col-sm-6">
					<div class="ar-meta-tile tile-emerald">
						<span class="ar-meta-icon icon-emerald"><i class="ti ti-packages"></i></span>
						<div>
							<span class="ar-meta-label">Total Quantity</span>
							<span class="ar-meta-val" id="arMetaTotalQty">0 Units</span>
						</div>
					</div>
				</div>

				<div class="col-lg-3 col-sm-6">
					<div class="ar-meta-tile tile-sky">
						<span class="ar-meta-icon icon-sky"><i class="ti ti-calendar-stats"></i></span>
						<div class="overflow-hidden">
							<span class="ar-meta-label">Report Date Range</span>
							<span class="ar-meta-val small" id="arMetaDateRange">-</span>
						</div>
					</div>
				</div>

				<div class="col-lg-3 col-sm-6">
					<div class="ar-meta-tile tile-amber">
						<span class="ar-meta-icon icon-amber"><i class="ti ti-camera-check"></i></span>
						<div>
							<span class="ar-meta-label">Sites &amp; Photos</span>
							<span class="ar-meta-val" id="arMetaSitesPhotos">0 Sites &bull; 0 Photos</span>
						</div>
					</div>
				</div>
			</div>

			<!-- Photo Selection Strip (Hidden on Print) -->
			<div class="ar-selection-strip d-flex align-items-center justify-content-between flex-wrap gap-2 no-print" id="arSelectionStrip">
				<div class="small text-muted">
					<i class="ti ti-checkbox text-success me-1"></i>
					<strong class="text-dark" id="arSelectedCountLabel">0 photos selected</strong>
					<span>(Check specific photos to print only those, or leave unchecked to print all)</span>
				</div>
				<div class="d-flex align-items-center gap-2">
					<button type="button" class="btn btn-light border btn-sm py-1 px-2" id="arSelectAllPhotosBtn" style="font-size: 0.74rem;">Select All</button>
					<button type="button" class="btn btn-light border btn-sm py-1 px-2" id="arClearPhotosBtn" style="font-size: 0.74rem;">Clear Selection</button>
				</div>
			</div>

			<!-- Site-Wise Sections Container -->
			<div id="arSiteSectionsContainer"></div>
		</div>
		<!-- /Printable Area Wise Report Sheet -->

	</div>

	<!-- ==================== REPORT FILTER MODAL (CITY + FROM/TO DATE) ==================== -->
	<div class="modal fade" id="areaReportFilterModal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered">
			<div class="modal-content ar-modal-content">
				<div class="ar-modal-hero d-flex align-items-center justify-content-between gap-3">
					<div class="d-flex align-items-center gap-3 overflow-hidden">
						<span class="ar-modal-icon"><i class="ti ti-file-analytics"></i></span>
						<div class="overflow-hidden">
							<h5 class="text-white fw-bold mb-0 text-truncate" id="arModalTitle">Report: Select Project</h5>
							<p class="mb-0 text-truncate" style="font-size: 0.75rem; color: #cbd5e1;" id="arModalSub">Choose City and Date Range to view site photo reports</p>
						</div>
					</div>
					<button type="button" class="ar-modal-close" data-bs-dismiss="modal" aria-label="Close">
						<i class="ti ti-x"></i>
					</button>
				</div>

				<form id="arFilterForm" novalidate>
					<div class="modal-body p-4">
						<div class="row g-3">
							<!-- Project Selector -->
							<div class="col-12">
								<label class="form-label fw-semibold small text-dark" for="arModalProject">Project Name <span class="text-danger">*</span></label>
								<select id="arModalProject" class="form-select" required></select>
							</div>

							<!-- City Selector -->
							<div class="col-12">
								<label class="form-label fw-semibold small text-dark" for="arModalCity">Select City <span class="text-danger">*</span></label>
								<select id="arModalCity" class="form-select" required>
									<option value="">-- Choose a City --</option>
								</select>
								<div class="invalid-feedback">Please select a city for this report.</div>
							</div>

							<!-- Quick Date Presets -->
							<div class="col-12 d-flex align-items-center flex-wrap gap-2">
								<span class="small text-muted fw-semibold">Quick Range:</span>
								<button type="button" class="ar-preset-btn" data-preset="today">Today</button>
								<button type="button" class="ar-preset-btn" data-preset="7days">Last 7 Days</button>
								<button type="button" class="ar-preset-btn" data-preset="month">This Month</button>
							</div>

							<!-- From Date & To Date -->
							<div class="col-md-6">
								<label class="form-label fw-semibold small text-dark" for="arModalFromDate">From Date <span class="text-danger">*</span></label>
								<input type="date" id="arModalFromDate" class="form-control" required>
								<div class="invalid-feedback">Select a valid From Date.</div>
							</div>

							<div class="col-md-6">
								<label class="form-label fw-semibold small text-dark" for="arModalToDate">To Date <span class="text-danger">*</span></label>
								<input type="date" id="arModalToDate" class="form-control" required>
								<div class="invalid-feedback" id="arModalToDateErr">To Date must be on or after From Date.</div>
							</div>
						</div>
					</div>

					<div class="modal-footer bg-light border-top d-flex justify-content-between gap-2 px-4 py-3">
						<button type="button" class="btn btn-light border px-4" data-bs-dismiss="modal">Close</button>
						<button type="submit" class="btn ar-view-report-btn flex-fill d-inline-flex align-items-center justify-content-center gap-2">
							<i class="ti ti-eye fs-16"></i><span>View Report</span>
						</button>
					</div>
				</form>
			</div>
		</div>
	</div>
	<!-- /REPORT FILTER MODAL -->

	<!-- ==================== PHOTO LIGHTBOX MODAL ==================== -->
	<div class="modal fade" id="arPhotoLightboxModal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-lg">
			<div class="modal-content ar-modal-content">
				<div class="ar-modal-hero d-flex align-items-center justify-content-between gap-3">
					<div>
						<h5 class="text-white fw-bold mb-0" id="arLbSiteTitle">Site Photo</h5>
						<p class="mb-0" style="font-size: 0.75rem; color: #cbd5e1;" id="arLbMeta">Coordinates &amp; timestamp</p>
					</div>
					<button type="button" class="ar-modal-close" data-bs-dismiss="modal" aria-label="Close">
						<i class="ti ti-x"></i>
					</button>
				</div>
				<div class="modal-body p-3 bg-dark text-center">
					<img id="arLbImage" src="" alt="Full report photo" style="max-width: 100%; max-height: 460px; border-radius: 10px;">
				</div>
				<div class="modal-footer bg-light d-flex justify-content-between py-2 px-4">
					<a href="#" target="_blank" rel="noopener noreferrer" class="btn ar-btn-share btn-sm py-1 px-3" id="arLbMapBtn">
						<i class="ti ti-map-pin me-1"></i>Open in Google Maps
					</a>
					<button type="button" class="btn btn-light border btn-sm px-3" data-bs-dismiss="modal">Close</button>
				</div>
			</div>
		</div>
	</div>
	<!-- /PHOTO LIGHTBOX MODAL -->

	<!-- Toast Feedback -->
	<div class="ar-toast-wrap d-none" id="arToastWrap">
		<div class="ar-toast-pill">
			<i class="ti ti-circle-check text-success fs-16"></i>
			<span id="arToastMsg">Link copied</span>
		</div>
	</div>

	<script src="/js/client/client-area-report.js?v=2" defer></script>
<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />
