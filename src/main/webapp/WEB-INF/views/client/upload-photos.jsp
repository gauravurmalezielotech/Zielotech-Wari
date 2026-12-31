<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<jsp:include page="/WEB-INF/views/fragments/header.jsp"><jsp:param name="pageTitle" value="Upload Site Photos" /></jsp:include>
<jsp:include page="/WEB-INF/views/fragments/topbar.jsp" />
<jsp:include page="/WEB-INF/views/fragments/sidebar-client.jsp"><jsp:param name="activeMenu" value="upload-photos" /></jsp:include>

<style>
	/* ==================== VIBRANT HERO BANNER ==================== */
	.up-hero-banner {
		background:
			radial-gradient(circle at 86% 18%, rgba(129, 140, 248, 0.45) 0%, transparent 46%),
			radial-gradient(circle at 12% 88%, rgba(16, 185, 129, 0.28) 0%, transparent 44%),
			linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 52%, #4f46e5 100%);
		border-radius: 18px;
		padding: 22px 26px;
		color: #ffffff;
		position: relative;
		overflow: hidden;
		box-shadow: 0 16px 34px rgba(30, 58, 138, 0.2);
		border: 1px solid rgba(255, 255, 255, 0.12);
	}
	.up-hero-banner::before {
		content: "";
		position: absolute;
		inset: 0;
		background-image: radial-gradient(rgba(255, 255, 255, 0.09) 1px, transparent 1px);
		background-size: 20px 20px;
		pointer-events: none;
	}
	.up-hero-inner {
		position: relative;
		z-index: 2;
	}
	.up-vendor-pill {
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
	.up-hero-glass-btn {
		background: rgba(255, 255, 255, 0.14);
		color: #ffffff;
		border: 1px solid rgba(255, 255, 255, 0.3);
		border-radius: 10px;
		font-weight: 600;
		font-size: 0.82rem;
		padding: 8px 15px;
		transition: all 0.18s ease;
	}
	.up-hero-glass-btn:hover {
		background: rgba(255, 255, 255, 0.26);
		color: #ffffff;
		transform: translateY(-1px);
	}

	/* ==================== COLORFUL KPI CARDS ==================== */
	.up-kpi-card {
		border-radius: 16px;
		position: relative;
		overflow: hidden;
		border: 1px solid #e2e8f0;
		box-shadow: 0 6px 18px rgba(15, 23, 42, 0.05);
		transition: transform 0.18s ease, box-shadow 0.18s ease;
	}
	.up-kpi-card::before {
		content: "";
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		height: 4px;
	}
	.up-kpi-card:hover {
		transform: translateY(-3px);
		box-shadow: 0 14px 28px rgba(15, 23, 42, 0.1);
	}
	.up-kpi-card.kpi-indigo  { background: linear-gradient(145deg, #ffffff 0%, #eef2ff 100%); border-color: #c7d2fe; }
	.up-kpi-card.kpi-indigo::before  { background: linear-gradient(90deg, #3730a3, #6366f1); }
	.up-kpi-card.kpi-emerald { background: linear-gradient(145deg, #ffffff 0%, #ecfdf5 100%); border-color: #a7f3d0; }
	.up-kpi-card.kpi-emerald::before { background: linear-gradient(90deg, #047857, #10b981); }
	.up-kpi-card.kpi-sky     { background: linear-gradient(145deg, #ffffff 0%, #eff6ff 100%); border-color: #bfdbfe; }
	.up-kpi-card.kpi-sky::before     { background: linear-gradient(90deg, #1d4ed8, #0ea5e9); }
	.up-kpi-card.kpi-amber   { background: linear-gradient(145deg, #ffffff 0%, #fff7ed 100%); border-color: #fed7aa; }
	.up-kpi-card.kpi-amber::before   { background: linear-gradient(90deg, #ea580c, #f59e0b); }

	.up-kpi-icon {
		width: 48px;
		height: 48px;
		border-radius: 13px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 21px;
		color: #ffffff;
		flex-shrink: 0;
	}
	.up-kpi-indigo  { background: linear-gradient(135deg, #3730a3, #6366f1); box-shadow: 0 8px 16px rgba(79, 70, 229, 0.28); }
	.up-kpi-emerald { background: linear-gradient(135deg, #059669, #10b981); box-shadow: 0 8px 16px rgba(16, 185, 129, 0.28); }
	.up-kpi-sky     { background: linear-gradient(135deg, #1d4ed8, #0ea5e9); box-shadow: 0 8px 16px rgba(14, 165, 233, 0.28); }
	.up-kpi-amber   { background: linear-gradient(135deg, #ea580c, #f59e0b); box-shadow: 0 8px 16px rgba(245, 158, 11, 0.28); }
	.up-kpi-num {
		font-size: 1.65rem;
		font-weight: 800;
		color: #0f172a;
		line-height: 1.1;
	}

	/* ==================== FORM & LIST CARDS ==================== */
	.up-card {
		border: 1px solid #dbe2ea;
		border-radius: 16px;
		overflow: hidden;
		box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
		background: #ffffff;
	}
	.up-card-header-grad {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4f46e5 100%);
		color: #ffffff;
		padding: 15px 22px;
	}
	.up-card-header-emerald {
		background: linear-gradient(135deg, #064e3b 0%, #0f766e 58%, #10b981 100%);
		color: #ffffff;
		padding: 15px 22px;
	}
	.up-header-icon {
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
	.up-card .form-label,
	.up-modal-content .form-label {
		font-size: 0.78rem;
		font-weight: 700;
		color: #334155;
		margin-bottom: 5px;
	}
	.up-card .form-control,
	.up-card .form-select,
	.up-modal-content .form-control,
	.up-modal-content .form-select {
		font-size: 0.86rem;
		padding: 8px 12px;
		border-radius: 9px;
		border-color: #cbd5e1;
	}
	.up-card .form-control:focus,
	.up-card .form-select:focus,
	.up-modal-content .form-control:focus,
	.up-modal-content .form-select:focus {
		border-color: #4f46e5;
		box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.14);
	}
	.up-count-pill {
		background: rgba(255, 255, 255, 0.22);
		color: #ffffff;
		border: 1px solid rgba(255, 255, 255, 0.3);
		font-size: 0.74rem;
		font-weight: 800;
		padding: 3px 10px;
		border-radius: 999px;
	}

	/* Editable Entity Box (Select + Direct Spelling Input) */
	.up-entity-box {
		background: #f8fafc;
		border: 1px solid #dbe2ea;
		border-radius: 12px;
		padding: 11px 12px;
		height: 100%;
		transition: border-color 0.18s ease, box-shadow 0.18s ease;
	}
	.up-entity-box.is-edited {
		background: linear-gradient(180deg, #ffffff 0%, #fffbeb 100%);
		border-color: #f59e0b;
		box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.12);
	}
	.up-edit-input-group .input-group-text {
		background: #eef2ff;
		border-color: #c7d2fe;
		color: #4338ca;
		border-radius: 8px 0 0 8px;
		padding: 6px 9px;
	}
	.up-edit-input-group .form-control {
		border-color: #c7d2fe;
		border-radius: 0 8px 8px 0;
		font-size: 0.83rem;
		padding: 6px 10px;
		font-weight: 600;
	}
	.up-entity-box.is-edited .up-edit-input-group .input-group-text {
		background: #fef3c7;
		border-color: #f59e0b;
		color: #b45309;
	}
	.up-entity-box.is-edited .up-edit-input-group .form-control {
		border-color: #f59e0b;
	}
	.up-sync-tag {
		font-size: 0.67rem;
		font-weight: 700;
		padding: 2px 7px;
		border-radius: 999px;
		background: #fef3c7;
		color: #b45309;
		border: 1px solid #fcd34d;
	}

	/* Spelling Sync Banner */
	.up-sync-banner {
		background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
		border: 1.5px solid #f59e0b;
		border-radius: 12px;
		padding: 11px 16px;
	}
	.up-save-spelling-btn {
		background: linear-gradient(135deg, #d97706 0%, #f59e0b 100%);
		color: #ffffff;
		border: none;
		border-radius: 9px;
		font-size: 0.78rem;
		font-weight: 700;
		padding: 6px 14px;
		box-shadow: 0 4px 12px rgba(217, 119, 6, 0.28);
		transition: all 0.16s ease;
	}
	.up-save-spelling-btn:hover {
		color: #ffffff;
		filter: brightness(1.06);
		transform: translateY(-1px);
	}

	/* Geo-Location Sub-Panel */
	.up-geo-panel {
		background: linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%);
		border: 1px solid #bfdbfe;
		border-radius: 13px;
		padding: 14px 16px;
	}
	.up-mini-action-btn {
		font-size: 0.74rem;
		font-weight: 700;
		padding: 5px 11px;
		border-radius: 8px;
		display: inline-flex;
		align-items: center;
		gap: 5px;
		transition: all 0.16s ease;
	}
	.up-btn-gps {
		background: #eef2ff;
		color: #3730a3;
		border: 1px solid #c7d2fe;
	}
	.up-btn-gps:hover { background: #4338ca; color: #ffffff; border-color: #4338ca; }
	.up-btn-site-loc {
		background: #ecfdf5;
		color: #047857;
		border: 1px solid #a7f3d0;
	}
	.up-btn-site-loc:hover { background: #059669; color: #ffffff; border-color: #059669; }
	.up-btn-now {
		background: #fff7ed;
		color: #c2410c;
		border: 1px solid #fed7aa;
	}
	.up-btn-now:hover { background: #ea580c; color: #ffffff; border-color: #ea580c; }

	/* Photo Dropzone & Previews with Staggered Timestamps */
	.up-dropzone {
		border: 2px dashed #a5b4fc;
		border-radius: 14px;
		background: linear-gradient(135deg, #fafbff 0%, #eef2ff 100%);
		padding: 22px 18px;
		text-align: center;
		cursor: pointer;
		transition: all 0.18s ease;
	}
	.up-dropzone:hover,
	.up-dropzone.is-dragover {
		border-color: #4338ca;
		background: #e0e7ff;
	}
	.up-dropzone.is-invalid {
		border-color: #dc2626;
		background: #fef2f2;
	}
	.up-dropzone-icon {
		width: 48px;
		height: 48px;
		border-radius: 13px;
		background: linear-gradient(135deg, #1e3a8a, #4f46e5);
		color: #ffffff;
		font-size: 22px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		margin-bottom: 8px;
		box-shadow: 0 6px 14px rgba(67, 56, 202, 0.25);
	}
	.up-preview-grid {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		margin-top: 12px;
	}
	.up-preview-item {
		position: relative;
		width: 148px;
		border-radius: 11px;
		overflow: hidden;
		border: 1.5px solid #c7d2fe;
		background: #0f172a;
		box-shadow: 0 5px 14px rgba(15, 23, 42, 0.14);
	}
	.up-preview-img-wrap {
		height: 92px;
		position: relative;
		overflow: hidden;
	}
	.up-preview-img-wrap img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.up-preview-meta {
		background: #ffffff;
		padding: 6px 8px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 4px;
		border-top: 1px solid #e2e8f0;
	}
	.up-time-pill {
		font-size: 10px;
		font-weight: 800;
		padding: 2px 6px;
		border-radius: 5px;
		background: #ecfdf5;
		color: #047857;
		display: inline-flex;
		align-items: center;
		gap: 3px;
		white-space: nowrap;
	}
	.up-preview-time {
		font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
		font-size: 10.5px;
		font-weight: 700;
		color: #0f172a;
	}
	.up-preview-remove {
		position: absolute;
		top: 5px;
		right: 5px;
		width: 22px;
		height: 22px;
		border-radius: 50%;
		border: none;
		background: rgba(220, 38, 38, 0.92);
		color: #ffffff;
		font-size: 13px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		z-index: 2;
	}
	.up-preview-seq {
		position: absolute;
		top: 5px;
		left: 5px;
		background: rgba(11, 31, 58, 0.85);
		color: #ffffff;
		font-size: 10px;
		font-weight: 700;
		padding: 1px 6px;
		border-radius: 999px;
	}

	/* Submit Button */
	.up-submit-btn {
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
	.up-submit-btn:hover {
		color: #ffffff;
		transform: translateY(-1px);
		box-shadow: 0 12px 24px rgba(30, 58, 138, 0.34);
	}

	/* Toolbar, View Switcher & Table */
	.up-toolbar {
		background: #f8fafc;
		border-bottom: 1px solid #e2e8f0;
		padding: 12px 20px;
	}
	.up-view-toggle {
		display: inline-flex;
		background: rgba(255, 255, 255, 0.16);
		border: 1px solid rgba(255, 255, 255, 0.25);
		border-radius: 9px;
		padding: 3px;
	}
	.up-view-btn {
		border: none;
		background: transparent;
		color: #ecfdf5;
		font-size: 0.77rem;
		font-weight: 700;
		padding: 5px 11px;
		border-radius: 7px;
		display: inline-flex;
		align-items: center;
		gap: 5px;
		transition: all 0.16s ease;
	}
	.up-view-btn.active {
		background: #ffffff;
		color: #065f46;
		box-shadow: 0 2px 6px rgba(15, 23, 42, 0.18);
	}

	.up-table thead th {
		background: linear-gradient(180deg, #eef2ff 0%, #e0e7ff 100%);
		color: #1e3a8a;
		font-size: 0.72rem;
		font-weight: 800;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		border-bottom: 1.5px solid #c7d2fe;
		padding: 12px 13px;
		white-space: nowrap;
	}
	.up-table tbody td {
		padding: 12px 13px;
		vertical-align: middle;
		border-color: #f1f5f9;
		white-space: normal;
	}
	.up-table tbody tr:nth-child(even) { background: #fafbff; }
	.up-table tbody tr:hover { background: #eef2ff; }

	.up-work-id {
		font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
		font-size: 0.79rem;
		font-weight: 800;
		color: #4338ca;
		background: #eef2ff;
		border: 1px solid #a5b4fc;
		border-radius: 7px;
		padding: 3px 9px;
		display: inline-block;
		white-space: nowrap;
	}
	.up-table-thumb {
		width: 64px;
		height: 46px;
		border-radius: 8px;
		overflow: hidden;
		border: 1.5px solid #c7d2fe;
		cursor: pointer;
		background: #0f172a;
		transition: transform 0.16s ease;
	}
	.up-table-thumb:hover { transform: scale(1.06); }
	.up-table-thumb img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.up-city-chip {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		font-size: 0.75rem;
		font-weight: 700;
		padding: 3px 9px;
		border-radius: 7px;
		background: #f0f9ff;
		color: #0369a1;
		border: 1px solid #bae6fd;
	}
	.up-map-link {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		font-size: 0.74rem;
		font-weight: 700;
		padding: 3px 9px;
		border-radius: 7px;
		background: #eff6ff;
		color: #1d4ed8;
		border: 1px solid #93c5fd;
		text-decoration: none;
	}
	.up-map-link:hover { background: #1d4ed8; color: #ffffff; }
	.up-map-link i { color: #e11d48; }
	.up-map-link:hover i { color: #ffffff; }

	/* Gallery View Cards */
	.up-gallery-card {
		border: 1px solid #dbe2ea;
		border-radius: 14px;
		overflow: hidden;
		background: #ffffff;
		height: 100%;
		display: flex;
		flex-direction: column;
		box-shadow: 0 6px 16px rgba(15, 23, 42, 0.05);
		transition: transform 0.18s ease, box-shadow 0.18s ease;
	}
	.up-gallery-card:hover {
		transform: translateY(-2px);
		box-shadow: 0 14px 26px rgba(30, 58, 138, 0.12);
	}
	.up-gallery-thumb {
		position: relative;
		height: 165px;
		background: #0f172a;
		cursor: pointer;
		overflow: hidden;
	}
	.up-gallery-thumb img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.up-gallery-float-id {
		position: absolute;
		top: 10px;
		left: 10px;
		background: linear-gradient(135deg, #1e3a8a, #4f46e5);
		color: #ffffff;
		font-size: 0.72rem;
		font-weight: 700;
		padding: 3px 9px;
		border-radius: 999px;
	}
	.up-gallery-float-time {
		position: absolute;
		bottom: 8px;
		right: 10px;
		background: rgba(15, 23, 42, 0.85);
		color: #e2e8f0;
		font-size: 0.69rem;
		font-weight: 600;
		padding: 2px 8px;
		border-radius: 6px;
	}

	/* Action Buttons */
	.action-btn {
		width: 31px;
		height: 31px;
		border-radius: 8px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 15px;
		transition: all 0.16s ease;
		text-decoration: none;
	}
	.action-btn-view   { background: #eef2ff; color: #4338ca; border: 1px solid #c7d2fe; }
	.action-btn-view:hover   { background: #4338ca; color: #ffffff; }
	.action-btn-edit   { background: #eff6ff; color: #1d4ed8; border: 1px solid #93c5fd; }
	.action-btn-edit:hover   { background: #1d4ed8; color: #ffffff; }
	.action-btn-delete { background: #fef2f2; color: #dc2626; border: 1px solid #fecaca; }
	.action-btn-delete:hover { background: #dc2626; color: #ffffff; }

	/* Pagination Footer & Modals */
	.up-table-footer {
		background: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%);
		border-top: 1px solid #e2e8f0;
		padding: 11px 18px;
	}
	.up-modal-content {
		border: none;
		border-radius: 18px;
		overflow: hidden;
		box-shadow: 0 28px 60px rgba(15, 23, 42, 0.28);
	}
	.up-modal-close {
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
	.up-modal-close:hover { background: rgba(255, 255, 255, 0.26); }
	.up-detail-tile {
		background: #f8fafc;
		border: 1px solid #dbe2ea;
		border-left: 3px solid #4f46e5;
		border-radius: 10px;
		padding: 9px 12px;
		height: 100%;
	}
	.up-detail-label {
		font-size: 0.67rem;
		font-weight: 700;
		text-transform: uppercase;
		color: #64748b;
		display: block;
		margin-bottom: 2px;
	}
	.up-detail-val {
		font-size: 0.84rem;
		font-weight: 700;
		color: #0f172a;
		display: block;
		word-break: break-word;
	}

	/* Edit Modal Photo Preview Box */
	.ed-photo-preview-box {
		position: relative;
		height: 180px;
		border-radius: 12px;
		overflow: hidden;
		background: #0f172a;
		border: 2px solid #c7d2fe;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.ed-photo-preview-box img {
		max-width: 100%;
		max-height: 100%;
		object-fit: contain;
	}

	/* Toast */
	.up-toast-wrap {
		position: fixed;
		bottom: 24px;
		right: 24px;
		z-index: 1090;
	}
	.up-toast-pill {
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
		<div class="up-hero-banner mb-4">
			<div class="up-hero-inner d-flex align-items-center justify-content-between flex-wrap gap-3">
				<div>
					<div class="d-flex align-items-center gap-2 flex-wrap mb-1">
						<h4 class="text-white fw-bold mb-0">Upload Site Photos &amp; Field Logs</h4>
						<span class="up-vendor-pill">
							<i class="ti ti-building-store"></i>
							<span id="upVendorLabel">your organization</span>
						</span>
					</div>
					<p class="mb-0 small" style="color: #dbeafe;">
						Select &amp; edit Project, City, or Site spellings inline, verify GPS &amp; Date/Time, and upload multiple site photos with +2–3 sec increments
					</p>
				</div>

				<div class="d-flex align-items-center gap-2 flex-wrap">
					<a href="/client/reports" class="btn up-hero-glass-btn d-inline-flex align-items-center gap-1">
						<i class="ti ti-file-report fs-15"></i><span>View Reports</span>
					</a>
					<a href="/client/area-report" class="btn up-hero-glass-btn d-inline-flex align-items-center gap-1">
						<i class="ti ti-file-analytics fs-15"></i><span>Area Wise Report</span>
					</a>
				</div>
			</div>
		</div>
		<!-- /Executive Gradient Hero Banner -->

		<!-- KPI Summary Row -->
		<div class="row g-3 mb-4">
			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="card up-kpi-card kpi-indigo flex-fill mb-0">
					<div class="card-body d-flex align-items-center gap-3 py-3">
						<span class="up-kpi-icon up-kpi-indigo"><i class="ti ti-photo-up"></i></span>
						<div>
							<p class="fs-12 fw-semibold text-muted mb-1">Total Photo Logs</p>
							<span class="up-kpi-num" id="kpiUpTotal">0</span>
						</div>
					</div>
				</div>
			</div>

			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="card up-kpi-card kpi-emerald flex-fill mb-0">
					<div class="card-body d-flex align-items-center gap-3 py-3">
						<span class="up-kpi-icon up-kpi-emerald"><i class="ti ti-calendar-check"></i></span>
						<div>
							<p class="fs-12 fw-semibold text-muted mb-1">Uploaded Today</p>
							<span class="up-kpi-num" id="kpiUpToday">0</span>
						</div>
					</div>
				</div>
			</div>

			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="card up-kpi-card kpi-sky flex-fill mb-0">
					<div class="card-body d-flex align-items-center gap-3 py-3">
						<span class="up-kpi-icon up-kpi-sky"><i class="ti ti-map-pin-2"></i></span>
						<div>
							<p class="fs-12 fw-semibold text-muted mb-1">Sites Covered</p>
							<span class="up-kpi-num" id="kpiUpSites">0</span>
						</div>
					</div>
				</div>
			</div>

			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="card up-kpi-card kpi-amber flex-fill mb-0">
					<div class="card-body d-flex align-items-center gap-3 py-3">
						<span class="up-kpi-icon up-kpi-amber"><i class="ti ti-map-2"></i></span>
						<div>
							<p class="fs-12 fw-semibold text-muted mb-1">Cities Covered</p>
							<span class="up-kpi-num" id="kpiUpCities">0</span>
						</div>
					</div>
				</div>
			</div>
		</div>
		<!-- /KPI Summary Row -->

		<!-- Upload Photo Form Card -->
		<div class="up-card mb-4">
			<div class="up-card-header-grad d-flex align-items-center justify-content-between flex-wrap gap-2">
				<div class="d-flex align-items-center gap-3">
					<span class="up-header-icon"><i class="ti ti-camera-plus"></i></span>
					<div>
						<h5 class="text-white fw-bold mb-0" style="font-size: 1rem;">Upload New Site Photo</h5>
						<p class="mb-0" style="font-size: 0.75rem; color: #dbeafe;">Select Project, City &amp; Site, verify GPS and Date/Time, then upload one or more site photos</p>
					</div>
				</div>
			</div>

			<div class="p-4">
				<form id="upPhotoForm" novalidate>
					<div class="row g-3">
						<!-- Row 1: Select + Direct Editable Spelling Boxes for Project, City & Site -->
						<div class="col-md-4">
							<div class="up-entity-box" id="upProjectBox">
								<div class="d-flex align-items-center justify-content-between mb-1">
									<label class="form-label mb-0" for="upProject">Project Name <span class="text-danger">*</span></label>
									<span class="up-sync-tag d-none" id="upProjectChangedTag">Edited</span>
								</div>
								<select id="upProject" class="form-select form-select-sm mb-2">
									<option value="">Select Project</option>
								</select>
								<div class="input-group up-edit-input-group">
									<span class="input-group-text" title="Edit Project Name spelling"><i class="ti ti-pencil fs-14"></i></span>
									<input type="text" id="upProjectEdit" class="form-control" placeholder="Select above or edit spelling..." required>
								</div>
								<div class="invalid-feedback d-block d-none" id="upProjectErr">Project Name is required (min 2 characters).</div>
							</div>
						</div>

						<div class="col-md-4">
							<div class="up-entity-box" id="upCityBox">
								<div class="d-flex align-items-center justify-content-between mb-1">
									<label class="form-label mb-0" for="upCity">City Name <span class="text-danger">*</span></label>
									<span class="up-sync-tag d-none" id="upCityChangedTag">Edited</span>
								</div>
								<select id="upCity" class="form-select form-select-sm mb-2" disabled>
									<option value="">Select Project first</option>
								</select>
								<div class="input-group up-edit-input-group">
									<span class="input-group-text" title="Edit City Name spelling"><i class="ti ti-pencil fs-14"></i></span>
									<input type="text" id="upCityEdit" class="form-control" placeholder="Select above or edit spelling..." required>
								</div>
								<div class="invalid-feedback d-block d-none" id="upCityErr">City Name is required (min 2 characters).</div>
							</div>
						</div>

						<div class="col-md-4">
							<div class="up-entity-box" id="upSiteBox">
								<div class="d-flex align-items-center justify-content-between mb-1">
									<label class="form-label mb-0" for="upSite">Site Name <span class="text-danger">*</span></label>
									<span class="up-sync-tag d-none" id="upSiteChangedTag">Edited</span>
								</div>
								<select id="upSite" class="form-select form-select-sm mb-2" disabled>
									<option value="">Select City first</option>
								</select>
								<div class="input-group up-edit-input-group">
									<span class="input-group-text" title="Edit Site Name spelling"><i class="ti ti-pencil fs-14"></i></span>
									<input type="text" id="upSiteEdit" class="form-control" placeholder="Select above or edit spelling..." required>
								</div>
								<div class="invalid-feedback d-block d-none" id="upSiteErr">Site Name is required (min 2 characters).</div>
							</div>
						</div>

						<!-- Live Spelling Sync Banner -->
						<div class="col-12 d-none" id="upNameSyncBar">
							<div class="up-sync-banner d-flex align-items-center justify-content-between flex-wrap gap-2">
								<div class="small text-dark">
									<i class="ti ti-refresh text-warning me-1 fs-16"></i>
									<strong id="upSyncSummaryText">Spelling modified</strong>
									<span class="text-muted"> — click <strong>Save Spelling Changes</strong> now or upload your photo to sync across Superadmin &amp; Client portals.</span>
								</div>
								<div class="d-flex align-items-center gap-2">
									<button type="button" class="btn btn-white border btn-sm py-1 px-2" id="upRevertNamesBtn" style="font-size: 0.76rem;">Revert</button>
									<button type="button" class="btn up-save-spelling-btn d-inline-flex align-items-center gap-1" id="upSaveNamesNowBtn">
										<i class="ti ti-device-floppy fs-15"></i><span>Save Spelling Changes</span>
									</button>
								</div>
							</div>
						</div>

						<!-- Row 2: Geo-Location Panel -->
						<div class="col-12">
							<div class="up-geo-panel">
								<div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2">
									<span class="fw-bold text-dark small"><i class="ti ti-map-pin text-primary me-1"></i>Location &amp; GPS Coordinates</span>
									<div class="d-flex align-items-center gap-2 flex-wrap">
										<button type="button" class="btn up-mini-action-btn up-btn-gps" id="upAutoGpsBtn">
											<i class="ti ti-current-location fs-14"></i><span>Auto GPS</span>
										</button>
										<button type="button" class="btn up-mini-action-btn up-btn-site-loc" id="upSyncSiteLocBtn">
											<i class="ti ti-map-search fs-14"></i><span>Use Site Location</span>
										</button>
										<a href="javascript:void(0);" target="_blank" rel="noopener noreferrer" class="btn up-mini-action-btn btn-white border text-primary d-none" id="upPreviewMapLink">
											<i class="ti ti-external-link fs-14"></i><span>Open Map</span>
										</a>
									</div>
								</div>

								<div class="row g-2">
									<div class="col-md-3">
										<label class="form-label" for="upLat">Latitude <span class="text-danger">*</span></label>
										<input type="text" id="upLat" class="form-control" placeholder="e.g. 18.651800" required>
										<div class="invalid-feedback">Enter valid latitude (-90 to 90).</div>
									</div>

									<div class="col-md-3">
										<label class="form-label" for="upLng">Longitude <span class="text-danger">*</span></label>
										<input type="text" id="upLng" class="form-control" placeholder="e.g. 74.060900" required>
										<div class="invalid-feedback">Enter valid longitude (-180 to 180).</div>
									</div>

									<div class="col-md-6">
										<label class="form-label" for="upMapUrl">Location Map URL</label>
										<input type="url" id="upMapUrl" class="form-control" placeholder="Auto-generated from Lat/Long or paste Google Maps URL">
									</div>

									<div class="col-12">
										<label class="form-label" for="upLocationNote">Location Address / Remarks <span class="text-muted fw-normal">(Optional)</span></label>
										<input type="text" id="upLocationNote" class="form-control" placeholder="e.g. Near Vijay Stambh Gate 2, North Parking Row">
									</div>
								</div>
							</div>
						</div>

						<!-- Row 3: Date, Capture Time & Optional Photo URL -->
						<div class="col-md-4">
							<label class="form-label" for="upDate">Capture Date <span class="text-danger">*</span></label>
							<input type="date" id="upDate" class="form-control" required>
							<div class="invalid-feedback">Please select capture date.</div>
						</div>

						<div class="col-md-4">
							<div class="d-flex align-items-center justify-content-between">
								<label class="form-label mb-1" for="upTime">Capture Time <span class="text-danger">*</span></label>
								<button type="button" class="btn up-mini-action-btn up-btn-now py-0 px-2 mb-1" id="upSetNowBtn" title="Set current IST time">Now</button>
							</div>
							<input type="time" id="upTime" step="1" class="form-control" required>
							<div class="invalid-feedback">Please select capture time.</div>
							<small class="text-muted d-block mt-1" style="font-size: 0.71rem;" id="upTimeHint">
								<i class="ti ti-clock text-primary me-1"></i>Multiple photos increment by +2–3 sec each
							</small>
						</div>

						<div class="col-md-4">
							<label class="form-label" for="upPhotoUrlInput">Or Paste Photo URL <span class="text-muted fw-normal">(Optional)</span></label>
							<input type="url" id="upPhotoUrlInput" class="form-control" placeholder="https://s3.../site-photo.jpg">
						</div>

						<!-- Row 4: Photo File Upload Dropzone -->
						<div class="col-12">
							<label class="form-label">Upload Photo(s) <span class="text-danger">*</span></label>
							<div class="up-dropzone" id="upDropzone">
								<input type="file" id="upFileInput" accept="image/*" multiple class="d-none">
								<span class="up-dropzone-icon"><i class="ti ti-cloud-upload"></i></span>
								<div class="fw-bold text-dark small" id="upDropzoneTitle">Click to browse or drag &amp; drop site photos here</div>
								<small class="text-muted">Supports JPG, PNG, WEBP — multiple photos allowed (each photo increments by +2 to +3 sec)</small>
							</div>
							<div class="invalid-feedback d-block d-none" id="upPhotoErr">Please upload at least one photo or enter a valid photo URL.</div>
							<div class="up-preview-grid" id="upPreviewGrid"></div>
						</div>

						<!-- Submit / Reset -->
						<div class="col-12 d-flex align-items-center gap-2 pt-1">
							<button type="submit" class="btn up-submit-btn d-inline-flex align-items-center gap-1" id="upSubmitBtn">
								<i class="ti ti-cloud-upload fs-16"></i>
								<span>Upload &amp; Save Photo</span>
							</button>
							<button type="button" class="btn btn-light border px-3" id="upResetBtn">Reset</button>
						</div>
					</div>
				</form>
			</div>
		</div>
		<!-- /Upload Photo Form Card -->

		<!-- Manage Uploaded Photos Card -->
		<div class="up-card">
			<div class="up-card-header-emerald d-flex align-items-center justify-content-between flex-wrap gap-2">
				<div class="d-flex align-items-center gap-3">
					<span class="up-header-icon"><i class="ti ti-photo-edit"></i></span>
					<div>
						<div class="d-flex align-items-center gap-2">
							<h5 class="text-white fw-bold mb-0" style="font-size: 1rem;">Manage Uploaded Photos</h5>
							<span class="up-count-pill" id="upCountPill">0</span>
						</div>
						<p class="mb-0" style="font-size: 0.74rem; color: #d1fae5;">Click Edit on any row to fix Project Name, City, Site, Lat/Long, Location URL, Date, Time, or Photo</p>
					</div>
				</div>

				<div class="up-view-toggle" role="group" aria-label="View Mode">
					<button type="button" class="up-view-btn active" id="upTableViewBtn" title="Table View">
						<i class="ti ti-list"></i><span>Table</span>
					</button>
					<button type="button" class="up-view-btn" id="upGridViewBtn" title="Gallery View">
						<i class="ti ti-layout-grid"></i><span>Gallery</span>
					</button>
				</div>
			</div>

			<!-- Filter Toolbar -->
			<div class="up-toolbar d-flex align-items-center justify-content-between flex-wrap gap-2">
				<div class="input-group input-group-sm" style="width: 240px;">
					<span class="input-group-text bg-white border-end-0 text-primary"><i class="ti ti-search"></i></span>
					<input type="text" id="upSearch" class="form-control border-start-0" placeholder="Search Work ID, site, city, note...">
				</div>

				<div class="d-flex align-items-center gap-2 flex-wrap">
					<select id="upFilterProject" class="form-select form-select-sm" style="width: 195px;">
						<option value="ALL">All Projects</option>
					</select>

					<select id="upFilterCity" class="form-select form-select-sm" style="width: 155px;">
						<option value="ALL">All Cities</option>
					</select>

					<input type="date" id="upFilterDate" class="form-control form-control-sm" style="width: 145px;" title="Filter by Date">

					<button type="button" class="btn btn-white border btn-sm text-danger d-none align-items-center gap-1" id="upClearFilterBtn">
						<i class="ti ti-x"></i><span>Reset</span>
					</button>
				</div>
			</div>

			<!-- Table View -->
			<div id="upTableWrap">
				<div class="table-responsive">
					<table class="table up-table mb-0">
						<thead>
							<tr>
								<th style="width: 92px;">Work ID</th>
								<th style="width: 82px;">Photo</th>
								<th>Project &amp; City</th>
								<th>Site &amp; Location</th>
								<th style="width: 150px;">Lat / Long</th>
								<th style="width: 130px;">Date &amp; Time</th>
								<th class="text-end" style="width: 122px;">Actions</th>
							</tr>
						</thead>
						<tbody id="upTableBody"></tbody>
					</table>
				</div>
			</div>

			<!-- Gallery View -->
			<div id="upGalleryWrap" class="p-4 d-none">
				<div class="row g-3" id="upGalleryBody"></div>
			</div>

			<!-- Pagination Footer -->
			<div class="up-table-footer d-flex align-items-center justify-content-between flex-wrap gap-2">
				<small class="text-muted fw-semibold" id="upShowingText">Showing 0 photos</small>
				<div class="d-flex align-items-center gap-2">
					<button type="button" class="btn btn-white border btn-sm px-2 py-1" id="upPrevPageBtn" disabled>
						<i class="ti ti-chevron-left"></i>
					</button>
					<span class="small fw-bold text-dark" id="upPageLabel">Page 1 of 1</span>
					<button type="button" class="btn btn-white border btn-sm px-2 py-1" id="upNextPageBtn" disabled>
						<i class="ti ti-chevron-right"></i>
					</button>
				</div>
			</div>
		</div>
		<!-- /Manage Uploaded Photos Card -->

	</div>

	<!-- ==================== EDIT ALL FIELDS MODAL ==================== -->
	<div class="modal" id="upEditPhotoModal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-xl modal-dialog-scrollable">
			<div class="modal-content up-modal-content">
				<div class="up-card-header-grad d-flex align-items-center justify-content-between gap-3">
					<div class="d-flex align-items-center gap-3">
						<span class="up-header-icon"><i class="ti ti-edit"></i></span>
						<div>
							<h5 class="text-white fw-bold mb-0" id="edModalTitle">Edit Photo Record</h5>
							<p class="mb-0" style="font-size: 0.75rem; color: #dbeafe;">Correct any field — Project Name, City Name, Site Name, Lat/Long, Location URL, Date, Time, or Photo</p>
						</div>
					</div>
					<div class="d-flex align-items-center gap-2">
						<span class="badge bg-warning text-dark px-3 py-2 rounded-pill fw-bold" id="edModalWorkId">#12000</span>
						<button type="button" class="up-modal-close" data-bs-dismiss="modal" aria-label="Close">
							<i class="ti ti-x"></i>
						</button>
					</div>
				</div>

				<form id="edPhotoForm" novalidate>
					<input type="hidden" id="edRecordId" value="">
					<div class="modal-body p-4">
						<div class="row g-3">
							<div class="col-lg-8">
								<div class="row g-3">
									<div class="col-md-12">
										<label class="form-label" for="edProjectName">Project Name <span class="text-danger">*</span></label>
										<input type="text" id="edProjectName" list="edProjectList" class="form-control" placeholder="Edit Project Name" required>
										<datalist id="edProjectList"></datalist>
										<div class="invalid-feedback">Project Name is required.</div>
									</div>

									<div class="col-md-6">
										<label class="form-label" for="edCityName">City Name <span class="text-danger">*</span></label>
										<input type="text" id="edCityName" list="edCityList" class="form-control" placeholder="Edit City Name" required>
										<datalist id="edCityList"></datalist>
										<div class="invalid-feedback">City Name is required.</div>
									</div>

									<div class="col-md-6">
										<label class="form-label" for="edSiteName">Site Name <span class="text-danger">*</span></label>
										<input type="text" id="edSiteName" list="edSiteList" class="form-control" placeholder="Edit Site Name" required>
										<datalist id="edSiteList"></datalist>
										<div class="invalid-feedback">Site Name is required.</div>
									</div>

									<div class="col-12">
										<div class="form-check bg-light border rounded-3 px-3 py-2 ps-5 mb-0">
											<input class="form-check-input" type="checkbox" id="edSyncMasterCheck" checked>
											<label class="form-check-label small fw-semibold text-dark" for="edSyncMasterCheck">
												Also update Project / City / Site spelling in Superadmin &amp; Client master lists
											</label>
										</div>
									</div>

									<div class="col-12">
										<div class="up-geo-panel">
											<div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2">
												<span class="fw-bold text-dark small"><i class="ti ti-map-pin text-primary me-1"></i>Location &amp; GPS Coordinates</span>
												<div class="d-flex align-items-center gap-2 flex-wrap">
													<button type="button" class="btn up-mini-action-btn up-btn-gps" id="edAutoGpsBtn">
														<i class="ti ti-current-location fs-14"></i><span>Auto GPS</span>
													</button>
													<button type="button" class="btn up-mini-action-btn up-btn-site-loc" id="edSyncSiteLocBtn">
														<i class="ti ti-map-search fs-14"></i><span>Use Site Location</span>
													</button>
													<a href="javascript:void(0);" target="_blank" rel="noopener noreferrer" class="btn up-mini-action-btn btn-white border text-primary d-none" id="edPreviewMapLink">
														<i class="ti ti-external-link fs-14"></i><span>Open Map</span>
													</a>
												</div>
											</div>

											<div class="row g-2">
												<div class="col-md-6">
													<label class="form-label" for="edLat">Latitude <span class="text-danger">*</span></label>
													<input type="text" id="edLat" class="form-control" placeholder="e.g. 18.651800" required>
													<div class="invalid-feedback">Enter valid latitude (-90 to 90).</div>
												</div>
												<div class="col-md-6">
													<label class="form-label" for="edLng">Longitude <span class="text-danger">*</span></label>
													<input type="text" id="edLng" class="form-control" placeholder="e.g. 74.060900" required>
													<div class="invalid-feedback">Enter valid longitude (-180 to 180).</div>
												</div>
												<div class="col-12">
													<label class="form-label" for="edMapUrl">Location Map URL</label>
													<input type="url" id="edMapUrl" class="form-control" placeholder="https://www.google.com/maps?q=...">
												</div>
												<div class="col-12">
													<label class="form-label" for="edLocationNote">Location Address / Remarks</label>
													<input type="text" id="edLocationNote" class="form-control" placeholder="Optional landmark or remarks">
												</div>
											</div>
										</div>
									</div>

									<div class="col-md-6">
										<label class="form-label" for="edDate">Capture Date <span class="text-danger">*</span></label>
										<input type="date" id="edDate" class="form-control" required>
										<div class="invalid-feedback">Capture Date is required.</div>
									</div>

									<div class="col-md-6">
										<div class="d-flex align-items-center justify-content-between">
											<label class="form-label mb-1" for="edTime">Capture Time <span class="text-danger">*</span></label>
											<button type="button" class="btn up-mini-action-btn up-btn-now py-0 px-2 mb-1" id="edSetNowBtn">Now</button>
										</div>
										<input type="time" id="edTime" step="1" class="form-control" required>
										<div class="invalid-feedback">Capture Time is required.</div>
									</div>
								</div>
							</div>

							<div class="col-lg-4">
								<label class="form-label">Current Photo</label>
								<div class="ed-photo-preview-box mb-3">
									<img id="edPhotoPreviewImg" src="" alt="Current site photo">
								</div>

								<input type="file" id="edFileInput" accept="image/*" class="d-none">
								<button type="button" class="btn btn-outline-primary btn-sm w-100 mb-3 d-inline-flex align-items-center justify-content-center gap-1" id="edReplaceFileBtn">
									<i class="ti ti-upload fs-15"></i><span>Upload Replacement Photo</span>
								</button>

								<label class="form-label" for="edPhotoUrl">Or Edit Photo URL</label>
								<input type="url" id="edPhotoUrl" class="form-control" placeholder="https://s3.../photo.jpg">
								<small class="text-muted d-block mt-1" style="font-size: 0.72rem;">
									Leave unchanged to keep the existing photo.
								</small>
							</div>
						</div>
					</div>

					<div class="modal-footer bg-light border-top d-flex justify-content-between py-2 px-4">
						<button type="button" class="btn btn-light border btn-sm px-3" data-bs-dismiss="modal">Cancel</button>
						<button type="submit" class="btn up-submit-btn btn-sm py-2 px-4 d-inline-flex align-items-center gap-1">
							<i class="ti ti-device-floppy fs-15"></i><span>Save Changes</span>
						</button>
					</div>
				</form>
			</div>
		</div>
	</div>
	<!-- /EDIT ALL FIELDS MODAL -->

	<!-- ==================== VIEW PHOTO DETAIL MODAL ==================== -->
	<div class="modal" id="upViewPhotoModal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
			<div class="modal-content up-modal-content">
				<div class="up-card-header-grad d-flex align-items-center justify-content-between gap-3">
					<div class="d-flex align-items-center gap-3">
						<span class="up-header-icon"><i class="ti ti-camera"></i></span>
						<div>
							<h5 class="text-white fw-bold mb-0" id="uvModalTitle">Site Photo Details</h5>
							<p class="mb-0" style="font-size: 0.75rem; color: #dbeafe;" id="uvModalSub">Geo-tagged field photo record</p>
						</div>
					</div>
					<div class="d-flex align-items-center gap-2">
						<span class="badge bg-success px-3 py-2 rounded-pill" id="uvModalWorkId">#12000</span>
						<button type="button" class="up-modal-close" data-bs-dismiss="modal" aria-label="Close">
							<i class="ti ti-x"></i>
						</button>
					</div>
				</div>

				<div class="modal-body p-4">
					<div class="bg-dark rounded-3 text-center mb-3 overflow-hidden" style="max-height: 390px;">
						<img id="uvModalImg" src="" alt="Uploaded site photo" style="max-width: 100%; max-height: 390px; object-fit: contain;">
					</div>

					<div class="row g-2">
						<div class="col-md-6"><div class="up-detail-tile"><span class="up-detail-label">Project Name</span><span class="up-detail-val" id="uvProject">-</span></div></div>
						<div class="col-md-6"><div class="up-detail-tile"><span class="up-detail-label">City Name</span><span class="up-detail-val" id="uvCity">-</span></div></div>
						<div class="col-md-6"><div class="up-detail-tile"><span class="up-detail-label">Site Name</span><span class="up-detail-val" id="uvSite">-</span></div></div>
						<div class="col-md-6"><div class="up-detail-tile"><span class="up-detail-label">Latitude / Longitude</span><span class="up-detail-val" id="uvCoords">-</span></div></div>
						<div class="col-md-6"><div class="up-detail-tile"><span class="up-detail-label">Capture Date &amp; Time</span><span class="up-detail-val" id="uvDateTime">-</span></div></div>
						<div class="col-md-6"><div class="up-detail-tile"><span class="up-detail-label">Submitted At</span><span class="up-detail-val" id="uvSubmitted">-</span></div></div>
						<div class="col-12"><div class="up-detail-tile"><span class="up-detail-label">Location Note / Address</span><span class="up-detail-val" id="uvNote">-</span></div></div>
					</div>
				</div>

				<div class="modal-footer bg-light border-top d-flex justify-content-between py-2 px-4">
					<a href="#" target="_blank" rel="noopener noreferrer" class="btn btn-outline-primary btn-sm px-3" id="uvOpenMapBtn">
						<i class="ti ti-map-pin me-1"></i>Open in Google Maps
					</a>
					<div class="d-flex gap-2">
						<button type="button" class="btn up-submit-btn btn-sm py-1 px-3" id="uvEditFromModalBtn">
							<i class="ti ti-edit me-1"></i>Edit All Fields
						</button>
						<button type="button" class="btn btn-light border btn-sm px-3" data-bs-dismiss="modal">Close</button>
					</div>
				</div>
			</div>
		</div>
	</div>
	<!-- /VIEW PHOTO DETAIL MODAL -->

	<!-- ==================== DELETE CONFIRM MODAL ==================== -->
	<div class="modal" id="upDeleteModal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-sm">
			<div class="modal-content up-modal-content">
				<div class="modal-body text-center p-4">
					<span class="avatar avatar-xl bg-danger-transparent rounded-circle text-danger mb-3 d-inline-flex align-items-center justify-content-center">
						<i class="ti ti-trash-x fs-36"></i>
					</span>
					<h5 class="fw-bold mb-1">Delete Photo Record</h5>
					<p class="small text-muted mb-3">Delete photo log <strong id="upDeleteLabel">#12000</strong>? It will also be removed from Daily Work &amp; Area Reports.</p>
					<div class="d-flex justify-content-center gap-2">
						<button type="button" class="btn btn-light border btn-sm px-3" data-bs-dismiss="modal">Cancel</button>
						<button type="button" class="btn btn-danger btn-sm px-3" id="upConfirmDeleteBtn">Yes, Delete</button>
					</div>
				</div>
			</div>
		</div>
	</div>
	<!-- /DELETE CONFIRM MODAL -->

	<!-- Toast Feedback -->
	<div class="up-toast-wrap d-none" id="upToastWrap">
		<div class="up-toast-pill">
			<i class="ti ti-circle-check text-success fs-16"></i>
			<span id="upToastMsg">Saved</span>
		</div>
	</div>

	<script src="/js/client/client-upload-photos.js?v=5" defer></script>
<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />
