<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>

<jsp:include page="/WEB-INF/views/fragments/header.jsp">
	<jsp:param name="pageTitle" value="Event Workspace" />
</jsp:include>
<jsp:include page="/WEB-INF/views/fragments/topbar.jsp" />
<jsp:include page="/WEB-INF/views/fragments/sidebar-superadmin.jsp">
	<jsp:param name="activeMenu" value="events" />
</jsp:include>

<style>
	/* ==================== HERO BANNER ==================== */
	.ev-hero {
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
	}
	.ev-hero::before {
		content: "";
		position: absolute;
		inset: 0;
		background-image: radial-gradient(rgba(255, 255, 255, 0.09) 1px, transparent 1px);
		background-size: 20px 20px;
		pointer-events: none;
	}
	.ev-hero-inner { position: relative; z-index: 2; }
	.ev-code-pill {
		background: rgba(255, 255, 255, 0.18);
		border: 1px solid rgba(255, 255, 255, 0.3);
		color: #ffffff;
		font-size: 0.75rem;
		font-weight: 700;
		padding: 3px 11px;
		border-radius: 999px;
	}
	.ev-hero-glass-btn {
		background: rgba(255, 255, 255, 0.14);
		color: #ffffff;
		border: 1px solid rgba(255, 255, 255, 0.3);
		border-radius: 10px;
		font-weight: 600;
		font-size: 0.82rem;
		padding: 8px 14px;
		transition: all 0.16s ease;
	}
	.ev-hero-glass-btn:hover { background: rgba(255, 255, 255, 0.26); color: #ffffff; }

	/* ==================== 4-BUTTON NAVIGATION BAR ==================== */
	.ev-tabs-bar {
		background: #ffffff;
		border: 1px solid #dbe2ea;
		border-radius: 15px;
		padding: 6px;
		display: inline-flex;
		flex-wrap: wrap;
		gap: 6px;
		box-shadow: 0 6px 16px rgba(15, 23, 42, 0.05);
	}
	.ev-tab-btn {
		border: 1px solid transparent;
		background: #f8fafc;
		color: #334155;
		font-size: 0.84rem;
		font-weight: 700;
		padding: 9px 16px;
		border-radius: 10px;
		display: inline-flex;
		align-items: center;
		gap: 8px;
		transition: all 0.18s ease;
	}
	.ev-tab-btn:hover { background: #eef2ff; color: #1e3a8a; border-color: #c7d2fe; }
	.ev-tab-btn.active { color: #ffffff; border-color: transparent; }
	.ev-tab-btn.active i { color: #ffffff !important; }
	.ev-tab-btn.active[data-evtab="details"]   { background: linear-gradient(135deg, #1d4ed8, #4f46e5); box-shadow: 0 6px 14px rgba(37, 99, 235, 0.3); }
	.ev-tab-btn.active[data-evtab="districts"] { background: linear-gradient(135deg, #0f766e, #10b981); box-shadow: 0 6px 14px rgba(16, 185, 129, 0.3); }
	.ev-tab-btn.active[data-evtab="authority"] { background: linear-gradient(135deg, #c2410c, #f59e0b); box-shadow: 0 6px 14px rgba(234, 88, 12, 0.3); }
	.ev-tab-btn.active[data-evtab="projects"]  { background: linear-gradient(135deg, #4338ca, #7c3aed); box-shadow: 0 6px 14px rgba(124, 58, 237, 0.3); }

	.ev-tab-badge {
		font-size: 10.5px;
		font-weight: 800;
		padding: 1px 8px;
		border-radius: 999px;
		background: #e2e8f0;
		color: #334155;
	}
	.ev-tab-btn.active .ev-tab-badge { background: rgba(255, 255, 255, 0.25); color: #ffffff; }

	/* ==================== KPI CARDS (EVENT DETAILS) ==================== */
	.ev-kpi-card {
		border-radius: 15px;
		position: relative;
		overflow: hidden;
		border: 1px solid #dbe2ea;
		background: #ffffff;
		box-shadow: 0 6px 18px rgba(15, 23, 42, 0.05);
		transition: transform 0.16s ease, box-shadow 0.16s ease;
		cursor: pointer;
	}
	.ev-kpi-card::before {
		content: "";
		position: absolute;
		top: 0; left: 0; right: 0;
		height: 4px;
	}
	.ev-kpi-card:hover { transform: translateY(-2px); box-shadow: 0 12px 24px rgba(15, 23, 42, 0.1); }
	.ev-kpi-emerald { background: linear-gradient(145deg, #ffffff 0%, #ecfdf5 100%); border-color: #a7f3d0; }
	.ev-kpi-emerald::before { background: linear-gradient(90deg, #059669, #10b981); }
	.ev-kpi-amber   { background: linear-gradient(145deg, #ffffff 0%, #fff7ed 100%); border-color: #fed7aa; }
	.ev-kpi-amber::before   { background: linear-gradient(90deg, #ea580c, #f59e0b); }
	.ev-kpi-indigo  { background: linear-gradient(145deg, #ffffff 0%, #eef2ff 100%); border-color: #c7d2fe; }
	.ev-kpi-indigo::before  { background: linear-gradient(90deg, #3730a3, #6366f1); }
	.ev-kpi-sky     { background: linear-gradient(145deg, #ffffff 0%, #f0f9ff 100%); border-color: #bae6fd; }
	.ev-kpi-sky::before     { background: linear-gradient(90deg, #0284c7, #38bdf8); }

	.ev-kpi-icon {
		width: 44px; height: 44px;
		border-radius: 12px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 20px;
		color: #ffffff;
		flex-shrink: 0;
	}
	.ev-icon-emerald { background: linear-gradient(135deg, #059669, #10b981); }
	.ev-icon-amber   { background: linear-gradient(135deg, #ea580c, #f59e0b); }
	.ev-icon-indigo  { background: linear-gradient(135deg, #3730a3, #6366f1); }
	.ev-icon-sky     { background: linear-gradient(135deg, #0284c7, #38bdf8); }
	.ev-kpi-num { font-size: 1.55rem; font-weight: 800; color: #0f172a; line-height: 1.1; }

	/* ==================== POLISHED EVENT DETAILS PROFILE LAYOUT ==================== */
	.ev-profile-card {
		border: 1px solid #e2e8f0;
		border-radius: 16px;
		background: #ffffff;
		box-shadow: 0 6px 20px rgba(15, 23, 42, 0.045);
		overflow: hidden;
	}
	.ev-profile-head {
		padding: 15px 22px;
		border-bottom: 1px solid #f1f5f9;
		background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
	}
	.ev-profile-head-icon {
		width: 40px;
		height: 40px;
		border-radius: 11px;
		background: linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%);
		color: #4338ca;
		border: 1px solid #c7d2fe;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 19px;
		flex-shrink: 0;
	}
	.ev-live-status-pill {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		padding: 5px 13px;
		border-radius: 999px;
		font-size: 0.76rem;
		font-weight: 700;
		background: #ecfdf5;
		color: #047857;
		border: 1px solid #a7f3d0;
	}
	.ev-live-dot {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: #10b981;
		box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.22);
	}
	.ev-live-status-pill.status-upcoming {
		background: #eff6ff;
		color: #1d4ed8;
		border-color: #bfdbfe;
	}
	.ev-live-status-pill.status-upcoming .ev-live-dot {
		background: #3b82f6;
		box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.22);
	}
	.ev-live-status-pill.status-inactive {
		background: #fffbeb;
		color: #b45309;
		border-color: #fde68a;
	}
	.ev-live-status-pill.status-inactive .ev-live-dot {
		background: #f59e0b;
		box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.22);
	}
	.ev-live-status-pill.status-completed {
		background: #f1f5f9;
		color: #475569;
		border-color: #cbd5e1;
	}
	.ev-live-status-pill.status-completed .ev-live-dot {
		background: #64748b;
		box-shadow: none;
	}
	.ev-live-status-pill.status-cancelled {
		background: #fef2f2;
		color: #b91c1c;
		border-color: #fecaca;
	}
	.ev-live-status-pill.status-cancelled .ev-live-dot {
		background: #ef4444;
		box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.2);
	}

	/* Hairline 3-Column Metadata Strip */
	.ev-meta-grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		border-bottom: 1px solid #f1f5f9;
	}
	.ev-meta-cell {
		padding: 18px 22px;
		border-right: 1px solid #f1f5f9;
	}
	.ev-meta-cell:last-child { border-right: none; }
	.ev-meta-label {
		font-size: 0.69rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: #64748b;
		display: flex;
		align-items: center;
		gap: 6px;
		margin-bottom: 6px;
	}
	.ev-meta-value {
		font-size: 1rem;
		font-weight: 800;
		color: #0f172a;
		line-height: 1.3;
		word-break: break-word;
	}
	.ev-meta-code {
		font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
		font-size: 0.86rem;
		font-weight: 800;
		color: #3730a3;
		background: #eef2ff;
		border: 1px solid #c7d2fe;
		padding: 3px 10px;
		border-radius: 7px;
		display: inline-block;
	}
	@media (max-width: 767px) {
		.ev-meta-grid { grid-template-columns: 1fr; }
		.ev-meta-cell { border-right: none; border-bottom: 1px solid #f1f5f9; }
		.ev-meta-cell:last-child { border-bottom: none; }
	}

	/* Event Description Callout */
	.ev-scope-wrap { padding: 18px 22px 22px; }
	.ev-scope-box {
		background: #f8fafc;
		border: 1px solid #e2e8f0;
		border-radius: 12px;
		padding: 14px 16px;
		font-size: 0.88rem;
		color: #334155;
		line-height: 1.6;
		min-height: 76px;
	}
	.ev-scope-box.is-empty {
		color: #94a3b8;
		font-style: italic;
	}

	/* Coordinator & Audit Sidebar Cards */
	.ev-coord-avatar {
		width: 46px;
		height: 46px;
		border-radius: 13px;
		background: linear-gradient(135deg, #1e3a8a 0%, #4f46e5 100%);
		color: #ffffff;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 0.95rem;
		font-weight: 800;
		letter-spacing: 0.03em;
		flex-shrink: 0;
		box-shadow: 0 8px 16px rgba(67, 56, 202, 0.24);
	}
	.ev-contact-pill {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		background: #f8fafc;
		border: 1px solid #e2e8f0;
		border-radius: 10px;
		padding: 8px 12px;
		font-size: 0.84rem;
		font-weight: 700;
		color: #1e293b;
		width: 100%;
	}

	/* Vertical Audit Timeline */
	.ev-timeline {
		position: relative;
		padding-left: 22px;
	}
	.ev-timeline::before {
		content: "";
		position: absolute;
		left: 6px;
		top: 8px;
		bottom: 8px;
		width: 2px;
		background: #e2e8f0;
	}
	.ev-timeline-item {
		position: relative;
		padding-bottom: 14px;
	}
	.ev-timeline-item:last-child { padding-bottom: 0; }
	.ev-timeline-dot {
		position: absolute;
		left: -22px;
		top: 3px;
		width: 14px;
		height: 14px;
		border-radius: 50%;
		border: 3px solid #ffffff;
		box-shadow: 0 0 0 1.5px #cbd5e1;
	}
	.ev-timeline-dot.dot-created { background: #10b981; box-shadow: 0 0 0 1.5px #a7f3d0; }
	.ev-timeline-dot.dot-updated { background: #4f46e5; box-shadow: 0 0 0 1.5px #c7d2fe; }

	/* Bottom 3 Preview Cards */
	.ev-preview-card {
		border: 1px solid #e2e8f0;
		border-radius: 14px;
		background: #ffffff;
		overflow: hidden;
		height: 100%;
		box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
		transition: border-color 0.16s ease, box-shadow 0.16s ease;
	}
	.ev-preview-card:hover {
		border-color: #c7d2fe;
		box-shadow: 0 10px 22px rgba(15, 23, 42, 0.07);
	}
	.ev-preview-head {
		padding: 12px 16px;
		background: #f8fafc;
		border-bottom: 1px solid #f1f5f9;
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.ev-preview-body { padding: 14px 16px; }

	/* ==================== CARDS & BANNERS (OTHER TABS) ==================== */
	.ev-card {
		border: 1px solid #dbe2ea;
		border-radius: 16px;
		overflow: hidden;
		background: #ffffff;
		box-shadow: 0 8px 24px rgba(15, 23, 42, 0.055);
	}
	.ev-card.ev-overflow-visible { overflow: visible; }
	.ev-card.ev-overflow-visible .ev-card-banner { border-radius: 15px 15px 0 0; }
	.ev-card-banner { padding: 14px 20px; color: #ffffff; }
	.ev-banner-indigo  { background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4f46e5 100%); }
	.ev-banner-emerald { background: linear-gradient(135deg, #064e3b 0%, #0f766e 58%, #10b981 100%); }
	.ev-banner-amber   { background: linear-gradient(135deg, #7c2d12 0%, #c2410c 58%, #f59e0b 100%); }
	.ev-banner-violet  { background: linear-gradient(135deg, #1e1b4b 0%, #4338ca 58%, #7c3aed 100%); }

	.ev-banner-pill {
		background: rgba(255, 255, 255, 0.2);
		border: 1px solid rgba(255, 255, 255, 0.3);
		color: #ffffff;
		font-size: 0.74rem;
		font-weight: 700;
		padding: 3px 10px;
		border-radius: 999px;
	}
	.ev-toolbar {
		background: #f8fafc;
		border-bottom: 1px solid #e2e8f0;
		padding: 12px 20px;
	}

	/* Spotlight & Modal Info Tiles */
	.ev-detail-tile {
		background: #f8fafc;
		border: 1px solid #dbe2ea;
		border-left: 3.5px solid #4f46e5;
		border-radius: 11px;
		padding: 12px 14px;
		display: flex;
		align-items: center;
		gap: 11px;
		height: 100%;
	}
	.ev-tile-icon {
		width: 36px; height: 36px;
		border-radius: 9px;
		background: #eef2ff;
		color: #4338ca;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 17px;
		flex-shrink: 0;
	}
	.ev-tile-label { font-size: 0.68rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: #64748b; display: block; margin-bottom: 2px; }
	.ev-tile-val   { font-size: 0.88rem; font-weight: 700; color: #0f172a; display: block; word-break: break-word; }

	/* ==================== MULTI-SELECT DROPDOWNS ==================== */
	.ev-ms-btn {
		width: 100%;
		background: #ffffff;
		border: 1px solid #cbd5e1;
		border-radius: 8px;
		padding: 8px 12px;
		font-size: 0.86rem;
		font-weight: 500;
		color: #1e293b;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		text-align: left;
		transition: border-color 0.16s ease, box-shadow 0.16s ease;
	}
	.ev-ms-btn:hover,
	.ev-ms-btn.has-selection { border-color: #4f46e5; background: #fafbff; }
	.ev-ms-menu {
		width: 100%;
		min-width: 250px;
		border-radius: 12px;
		border: 1px solid #dbe2ea;
		box-shadow: 0 16px 34px rgba(15, 23, 42, 0.18);
		padding: 10px;
		z-index: 1080;
	}
	.ev-ms-options { max-height: 210px; overflow-y: auto; margin-top: 6px; padding-right: 2px; }
	.ev-ms-option {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 6px 8px;
		border-radius: 8px;
		cursor: pointer;
		font-size: 0.82rem;
		color: #1e293b;
		margin-bottom: 2px;
	}
	.ev-ms-option:hover { background: #f1f5f9; }
	.ev-ms-option input[type="checkbox"] { accent-color: #4338ca; width: 15px; height: 15px; cursor: pointer; flex-shrink: 0; }

	.ev-selected-dist-tag {
		display: inline-flex; align-items: center; gap: 5px;
		background: #fff7ed; color: #c2410c; border: 1px solid #fed7aa;
		border-radius: 999px; padding: 2px 9px; font-size: 0.72rem; font-weight: 700;
	}
	.ev-selected-vendor-tag {
		display: inline-flex; align-items: center; gap: 5px;
		background: #eef2ff; color: #3730a3; border: 1px solid #c7d2fe;
		border-radius: 999px; padding: 2px 9px; font-size: 0.72rem; font-weight: 700;
	}
	.ev-selected-proj-dist-tag {
		display: inline-flex; align-items: center; gap: 5px;
		background: #ecfdf5; color: #065f46; border: 1px solid #6ee7b7;
		border-radius: 999px; padding: 2px 9px; font-size: 0.72rem; font-weight: 700;
	}
	.ev-selected-dist-remove { border: none; background: transparent; color: inherit; padding: 0; line-height: 1; cursor: pointer; font-size: 13px; }

	/* Quick Project Name Preset Chips */
	.ep-preset-chip {
		border: 1px solid #c7d2fe;
		background: #f8fafc;
		color: #3730a3;
		border-radius: 999px;
		padding: 3px 10px;
		font-size: 0.73rem;
		font-weight: 700;
		cursor: pointer;
		transition: all 0.15s ease;
	}
	.ep-preset-chip:hover,
	.ep-preset-chip.active {
		background: linear-gradient(135deg, #4338ca, #6366f1);
		color: #ffffff;
		border-color: #4338ca;
	}

	/* Project Selector Pills Bar in Event Project Report */
	.ev-proj-pills-bar {
		background: #fafbff;
		border-bottom: 1px solid #e2e8f0;
		padding: 10px 20px;
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 7px;
	}
	.ev-proj-pill-btn {
		border: 1px solid #cbd5e1;
		background: #ffffff;
		color: #334155;
		border-radius: 999px;
		padding: 5px 13px;
		font-size: 0.78rem;
		font-weight: 700;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		cursor: pointer;
		transition: all 0.16s ease;
	}
	.ev-proj-pill-btn:hover { border-color: #4f46e5; color: #3730a3; background: #eef2ff; }
	.ev-proj-pill-btn.active {
		background: linear-gradient(135deg, #1e3a8a, #4f46e5);
		color: #ffffff;
		border-color: transparent;
		box-shadow: 0 4px 12px rgba(67, 56, 202, 0.25);
	}
	.ev-proj-spotlight {
		background: linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%);
		border-bottom: 1.5px solid #c7d2fe;
		padding: 16px 20px;
	}

	/* ==================== BADGES & TABLES ==================== */
	.ev-state-chip {
		display: inline-flex; align-items: center; gap: 5px;
		background: #eef2ff; color: #3730a3; border: 1px solid #c7d2fe;
		border-radius: 7px; padding: 3px 9px; font-size: 0.76rem; font-weight: 700;
	}
	.ev-district-badge {
		display: inline-flex; align-items: center; gap: 5px;
		background: #ecfdf5; color: #065f46; border: 1px solid #6ee7b7;
		border-radius: 7px; padding: 3px 9px; font-size: 0.76rem; font-weight: 700;
	}
	.ev-vendor-badge {
		display: inline-flex; align-items: center; gap: 4px;
		background: #eef2ff; color: #3730a3; border: 1px solid #c7d2fe;
		border-radius: 6px; padding: 2px 8px; font-size: 11px; font-weight: 700;
	}
	.ev-pill-master { background: #eef2ff; color: #3730a3; border: 1px solid #a5b4fc; font-size: 11px; font-weight: 700; padding: 3px 9px; border-radius: 7px; display: inline-flex; align-items: center; }
	.ev-pill-sub    { background: #fff7ed; color: #c2410c; border: 1px solid #fed7aa; font-size: 11px; font-weight: 700; padding: 3px 9px; border-radius: 7px; display: inline-flex; align-items: center; }
	.ev-route-chip  { background: #f0f9ff; color: #0369a1; border: 1px solid #bae6fd; font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 6px; display: inline-flex; align-items: center; gap: 4px; }
	.ev-count-chip  { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; font-size: 11px; font-weight: 700; padding: 3px 9px; border-radius: 999px; display: inline-flex; align-items: center; gap: 4px; }

	.ev-table thead th {
		background: linear-gradient(180deg, #eef2ff 0%, #e0e7ff 100%);
		color: #1e3a8a;
		font-size: 0.72rem;
		font-weight: 800;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		border-bottom: 1.5px solid #c7d2fe;
		padding: 12px 14px;
		white-space: nowrap;
	}
	.ev-table tbody td { padding: 12px 14px; vertical-align: middle; border-color: #f1f5f9; }
	.ev-table tbody tr:nth-child(even) { background: #fafbff; }
	.ev-table tbody tr:hover { background: #eef2ff; }

	.ev-submit-btn {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 55%, #4f46e5 100%);
		border: none;
		color: #ffffff;
		border-radius: 9px;
		padding: 8px 18px;
		font-weight: 700;
		font-size: 0.84rem;
	}
	.ev-submit-btn:hover { color: #ffffff; filter: brightness(1.06); }

	/* Action Icon Buttons */
	.ev-action-btn {
		width: 30px; height: 30px;
		border-radius: 8px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 14px;
		border: 1px solid transparent;
		transition: all 0.15s ease;
		cursor: pointer;
		text-decoration: none;
	}
	.ev-act-view { background: #eef2ff; color: #4338ca; border-color: #c7d2fe; }
	.ev-act-view:hover { background: #4338ca; color: #ffffff; }
	.ev-act-del  { background: #fef2f2; color: #dc2626; border-color: #fecaca; }
	.ev-act-del:hover  { background: #dc2626; color: #ffffff; }

	/* Modal */
	.ev-modal-content { border: none; border-radius: 16px; overflow: hidden; box-shadow: 0 24px 54px rgba(15, 23, 42, 0.25); }
	.ev-modal-close {
		width: 32px; height: 32px; border-radius: 8px;
		border: 1px solid rgba(255, 255, 255, 0.25);
		background: rgba(255, 255, 255, 0.14);
		color: #ffffff;
		display: inline-flex; align-items: center; justify-content: center; cursor: pointer;
	}
	.ev-modal-close:hover { background: rgba(255, 255, 255, 0.28); }

	.ev-toast-wrap { position: fixed; bottom: 24px; right: 24px; z-index: 1090; }
	.ev-toast-pill {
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

		<!-- Event Hero Banner -->
		<div class="ev-hero mb-4">
			<div class="ev-hero-inner d-flex align-items-center justify-content-between flex-wrap gap-3">
				<div>
					<div class="d-flex align-items-center gap-2 flex-wrap mb-1">
						<h4 class="text-white fw-bold mb-0" id="evHeroName">Loading Event...</h4>
						<span class="ev-code-pill" id="evHeroCode">-</span>
						<span id="evHeroStatusBadge"></span>
					</div>
					<p class="mb-0 small" style="color: #dbeafe;" id="evHeroSub">
						Complete Event Overview, Covered Districts, Assigned Authorities, and Project Reports
					</p>
				</div>

				<div class="d-flex align-items-center gap-2">
					<a href="/superadmin/events" class="btn ev-hero-glass-btn d-inline-flex align-items-center gap-1">
						<i class="ti ti-arrow-left fs-15"></i><span>Back to Event Details</span>
					</a>
				</div>
			</div>
		</div>
		<!-- /Event Hero Banner -->

		<!-- 4 Horizontal Workspace Buttons -->
		<div class="mb-4">
			<div class="ev-tabs-bar" role="tablist">
				<button type="button" class="ev-tab-btn active" data-evtab="details">
					<i class="ti ti-file-description text-primary fs-16"></i>
					<span>Event Details</span>
				</button>
				<button type="button" class="ev-tab-btn" data-evtab="districts">
					<i class="ti ti-map-2 text-success fs-16"></i>
					<span>District Cover</span>
					<span class="ev-tab-badge" id="evBadgeDistricts">0</span>
				</button>
				<button type="button" class="ev-tab-btn" data-evtab="authority">
					<i class="ti ti-shield-check text-warning fs-16"></i>
					<span>Authority</span>
					<span class="ev-tab-badge" id="evBadgeAuthorities">0</span>
				</button>
				<button type="button" class="ev-tab-btn" data-evtab="projects">
					<i class="ti ti-briefcase text-primary fs-16"></i>
					<span>Projects</span>
					<span class="ev-tab-badge" id="evBadgeProjects">0</span>
				</button>
			</div>
		</div>
		<!-- /4 Horizontal Workspace Buttons -->

		<!-- ==================== TAB 1: EVENT DETAILS (EXECUTIVE PROFILE) ==================== -->
		<div id="evPaneDetails">
			<!-- 4 KPI Overview Cards -->
			<div class="row g-3 mb-4">
				<div class="col-xl-3 col-sm-6 d-flex">
					<div class="ev-kpi-card ev-kpi-emerald flex-fill p-3 d-flex align-items-center justify-content-between" onclick="switchEventTab('districts')">
						<div class="d-flex align-items-center gap-3">
							<span class="ev-kpi-icon ev-icon-emerald"><i class="ti ti-map-2"></i></span>
							<div>
								<small class="text-muted fw-semibold d-block">Districts Covered</small>
								<span class="ev-kpi-num" id="detSumDistricts">0</span>
							</div>
						</div>
						<i class="ti ti-chevron-right text-success"></i>
					</div>
				</div>

				<div class="col-xl-3 col-sm-6 d-flex">
					<div class="ev-kpi-card ev-kpi-amber flex-fill p-3 d-flex align-items-center justify-content-between" onclick="switchEventTab('authority')">
						<div class="d-flex align-items-center gap-3">
							<span class="ev-kpi-icon ev-icon-amber"><i class="ti ti-shield-check"></i></span>
							<div>
								<small class="text-muted fw-semibold d-block">Assigned Authorities</small>
								<span class="ev-kpi-num" id="detSumAuthorities">0</span>
							</div>
						</div>
						<i class="ti ti-chevron-right text-warning"></i>
					</div>
				</div>

				<div class="col-xl-3 col-sm-6 d-flex">
					<div class="ev-kpi-card ev-kpi-indigo flex-fill p-3 d-flex align-items-center justify-content-between" onclick="switchEventTab('projects')">
						<div class="d-flex align-items-center gap-3">
							<span class="ev-kpi-icon ev-icon-indigo"><i class="ti ti-briefcase"></i></span>
							<div>
								<small class="text-muted fw-semibold d-block">Linked Projects</small>
								<span class="ev-kpi-num" id="detSumProjects">0</span>
							</div>
						</div>
						<i class="ti ti-chevron-right text-primary"></i>
					</div>
				</div>

				<div class="col-xl-3 col-sm-6 d-flex">
					<div class="ev-kpi-card ev-kpi-sky flex-fill p-3 d-flex align-items-center justify-content-between" onclick="switchEventTab('projects')">
						<div class="d-flex align-items-center gap-3">
							<span class="ev-kpi-icon ev-icon-sky"><i class="ti ti-route"></i></span>
							<div>
								<small class="text-muted fw-semibold d-block">Mapped Routes (Cities)</small>
								<span class="ev-kpi-num" id="detSumRoutes">0</span>
							</div>
						</div>
						<i class="ti ti-chevron-right text-info"></i>
					</div>
				</div>
			</div>

			<!-- 2-Column Executive Event Profile -->
			<div class="row g-3 mb-4">
				<!-- Left (8 cols): Core Event Info & Scope -->
				<div class="col-lg-8 d-flex">
					<div class="ev-profile-card flex-fill d-flex flex-column">
						<div class="ev-profile-head d-flex align-items-center justify-content-between flex-wrap gap-2">
							<div class="d-flex align-items-center gap-3">
								<span class="ev-profile-head-icon"><i class="ti ti-calendar-event"></i></span>
								<div>
									<h5 class="fw-bold text-dark mb-0" style="font-size: 1rem;">Event Profile &amp; Overview</h5>
									<small class="text-muted">Core event identity, status, and operational scope</small>
								</div>
							</div>
							<span class="ev-live-status-pill" id="detStatusPillWrap">
								<span class="ev-live-dot"></span>
								<span id="detStatusPill">Active</span>
							</span>
						</div>

						<!-- Clean 3-Column Hairline Metadata Strip -->
						<div class="ev-meta-grid">
							<div class="ev-meta-cell">
								<span class="ev-meta-label"><i class="ti ti-flag text-primary"></i>Event Name</span>
								<div class="ev-meta-value" id="detEventName">-</div>
							</div>
							<div class="ev-meta-cell">
								<span class="ev-meta-label"><i class="ti ti-hash text-primary"></i>Event Code</span>
								<div><span class="ev-meta-code" id="detEventCode">-</span></div>
							</div>
							<div class="ev-meta-cell">
								<span class="ev-meta-label"><i class="ti ti-activity text-success"></i>Current Status</span>
								<div class="ev-meta-value" id="detEventStatus">-</div>
							</div>
						</div>

						<!-- Event Scope / Description -->
						<div class="ev-scope-wrap flex-fill d-flex flex-column">
							<span class="ev-meta-label mb-2"><i class="ti ti-notes text-primary"></i>Event Description &amp; Scope</span>
							<div class="ev-scope-box flex-fill" id="detDescription">No description provided.</div>
						</div>
					</div>
				</div>

				<!-- Right (4 cols): Coordinator + Audit Timeline -->
				<div class="col-lg-4 d-flex flex-column gap-3">
					<!-- Coordinator Card -->
					<div class="ev-profile-card">
						<div class="ev-profile-head py-3">
							<span class="fw-bold text-dark small"><i class="ti ti-user-check text-primary me-1"></i>Event Coordinator</span>
						</div>
						<div class="p-3 px-4">
							<div class="d-flex align-items-center gap-3 mb-3">
								<span class="ev-coord-avatar" id="detCoordAvatar">NA</span>
								<div class="overflow-hidden">
									<div class="fw-bold text-dark text-truncate" style="font-size: 0.98rem;" id="detCoordinator">-</div>
									<small class="text-muted">Primary Event Point of Contact</small>
								</div>
							</div>
							<div class="ev-contact-pill">
								<i class="ti ti-phone text-primary fs-16"></i>
								<span id="detContactNo">-</span>
							</div>
						</div>
					</div>

					<!-- Audit Timeline Card -->
					<div class="ev-profile-card flex-fill">
						<div class="ev-profile-head py-3">
							<span class="fw-bold text-dark small"><i class="ti ti-history text-primary me-1"></i>Record Activity</span>
						</div>
						<div class="p-3 px-4">
							<div class="ev-timeline">
								<div class="ev-timeline-item">
									<span class="ev-timeline-dot dot-created"></span>
									<span class="ev-meta-label mb-0">Created On</span>
									<div class="fw-bold text-dark small" id="detCreatedAt">-</div>
								</div>
								<div class="ev-timeline-item">
									<span class="ev-timeline-dot dot-updated"></span>
									<span class="ev-meta-label mb-0">Last Updated</span>
									<div class="fw-bold text-dark small" id="detUpdatedAt">-</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>

			<!-- Bottom 3 Operational Summary Cards -->
			<div class="row g-3">
				<div class="col-lg-4 d-flex">
					<div class="ev-preview-card flex-fill">
						<div class="ev-preview-head">
							<span class="fw-bold text-dark small"><i class="ti ti-map-2 text-success me-1"></i>District Cover</span>
							<button type="button" class="btn btn-link btn-sm p-0 fw-semibold text-decoration-none" onclick="switchEventTab('districts')">Manage &rarr;</button>
						</div>
						<div class="ev-preview-body">
							<div class="d-flex flex-wrap gap-2" id="detPreviewDistricts"></div>
						</div>
					</div>
				</div>

				<div class="col-lg-4 d-flex">
					<div class="ev-preview-card flex-fill">
						<div class="ev-preview-head">
							<span class="fw-bold text-dark small"><i class="ti ti-shield-check text-warning me-1"></i>Authorities</span>
							<button type="button" class="btn btn-link btn-sm p-0 fw-semibold text-decoration-none" onclick="switchEventTab('authority')">Manage &rarr;</button>
						</div>
						<div class="ev-preview-body">
							<div class="d-flex flex-column gap-2" id="detPreviewAuthorities"></div>
						</div>
					</div>
				</div>

				<div class="col-lg-4 d-flex">
					<div class="ev-preview-card flex-fill">
						<div class="ev-preview-head">
							<span class="fw-bold text-dark small"><i class="ti ti-briefcase text-primary me-1"></i>Projects (Click to Inspect)</span>
							<button type="button" class="btn btn-link btn-sm p-0 fw-semibold text-decoration-none" onclick="switchEventTab('projects')">Manage &rarr;</button>
						</div>
						<div class="ev-preview-body">
							<div class="d-flex flex-wrap gap-2" id="detPreviewProjects"></div>
						</div>
					</div>
				</div>
			</div>
		</div>
		<!-- /TAB 1: EVENT DETAILS -->

		<!-- ==================== TAB 2: DISTRICT COVER (PROPER REPORT FORMAT) ==================== -->
		<div id="evPaneDistricts" class="d-none">
			<div class="ev-card mb-4">
				<div class="ev-card-banner ev-banner-emerald d-flex align-items-center justify-content-between flex-wrap gap-2">
					<div>
						<h5 class="text-white fw-bold mb-0" style="font-size: 1rem;">Add District Cover</h5>
						<small style="color: #d1fae5;">Select State (default Maharashtra) and add covered districts for this event</small>
					</div>
				</div>

				<div class="p-4">
					<form id="evAddDistrictForm" class="row g-3 align-items-end" novalidate>
						<div class="col-md-4">
							<label class="form-label fw-bold small text-dark" for="evCoverStateSelect">State <span class="text-danger">*</span></label>
							<select id="evCoverStateSelect" class="form-select"></select>
						</div>
						<div class="col-md-4">
							<label class="form-label fw-bold small text-dark" for="evMaharashtraDistrictSelect">District <span class="text-danger">*</span></label>
							<select id="evMaharashtraDistrictSelect" class="form-select">
								<option value="">-- Select District --</option>
							</select>
						</div>
						<div class="col-md-2">
							<button type="submit" class="btn btn-success w-100 fw-semibold">
								<i class="ti ti-plus me-1"></i>Add District
							</button>
						</div>
						<div class="col-md-2">
							<button type="button" class="btn btn-outline-secondary w-100 fw-semibold" id="evQuickWariDistrictsBtn" title="Add Pune, Satara, Solapur">
								<i class="ti ti-sparkles me-1"></i>Wari Trio
							</button>
						</div>
					</form>
				</div>
			</div>

			<!-- District Cover Report Card -->
			<div class="ev-card">
				<div class="ev-card-banner ev-banner-indigo d-flex align-items-center justify-content-between flex-wrap gap-2">
					<div class="d-flex align-items-center gap-2">
						<h6 class="text-white fw-bold mb-0"><i class="ti ti-report me-1"></i>District Cover Report</h6>
						<span class="ev-banner-pill" id="evDistrictsCountLabel">0</span>
					</div>
					<button type="button" class="btn ev-hero-glass-btn btn-sm py-1 px-3 d-inline-flex align-items-center gap-1" id="evExportDistrictsCsvBtn">
						<i class="ti ti-download fs-14"></i><span>Export CSV</span>
					</button>
				</div>

				<div class="ev-toolbar d-flex align-items-center justify-content-between flex-wrap gap-2">
					<div class="input-group input-group-sm" style="width: 240px;">
						<span class="input-group-text bg-white border-end-0 text-primary"><i class="ti ti-search"></i></span>
						<input type="text" id="evDistSearchInput" class="form-control border-start-0" placeholder="Search district or state...">
					</div>
					<select id="evDistStateFilter" class="form-select form-select-sm" style="width: 180px;">
						<option value="ALL">All States</option>
					</select>
				</div>

				<div class="table-responsive">
					<table class="table ev-table mb-0">
						<thead>
							<tr>
								<th style="width: 65px;">S.No</th>
								<th style="width: 180px;">State</th>
								<th style="width: 210px;">District</th>
								<th>Assigned Authorities</th>
								<th>Linked Projects</th>
								<th class="text-end" style="width: 85px;">Action</th>
							</tr>
						</thead>
						<tbody id="evCoveredDistrictsBody"></tbody>
					</table>
				</div>
			</div>
		</div>
		<!-- /TAB 2: DISTRICT COVER -->

		<!-- ==================== TAB 3: AUTHORITY (PROPER REPORT FORMAT) ==================== -->
		<div id="evPaneAuthority" class="d-none">
			<div class="row g-3 mb-4">
				<!-- Left Card: Master Admin Authority -->
				<div class="col-lg-6 d-flex">
					<div class="ev-card flex-fill">
						<div class="ev-card-banner ev-banner-indigo">
							<h6 class="text-white fw-bold mb-0"><i class="ti ti-shield-star me-1"></i>Master Admin Authority</h6>
							<small style="color: #dbeafe;">Select ZP Type fetched from Add ZP Management</small>
						</div>
						<div class="p-4">
							<form id="evMasterAuthForm" novalidate>
								<div class="row g-3">
									<div class="col-12">
										<label class="form-label fw-bold small text-dark" for="maZpType">Select ZP Type <span class="text-danger">*</span></label>
										<select id="maZpType" class="form-select" required>
											<option value="">-- Select ZP Type --</option>
										</select>
									</div>
									<div class="col-12">
										<button type="submit" class="btn ev-submit-btn w-100">
											<i class="ti ti-plus me-1"></i>Assign Master Admin Authority
										</button>
									</div>
								</div>
							</form>
						</div>
					</div>
				</div>

				<!-- Right Card: Sub-Authority -->
				<div class="col-lg-6 d-flex">
					<div class="ev-card ev-overflow-visible flex-fill">
						<div class="ev-card-banner ev-banner-amber">
							<h6 class="text-white fw-bold mb-0"><i class="ti ti-user-shield me-1"></i>Sub-Authority (Specific Districts)</h6>
							<small style="color: #ffedd5;">Select ZP Type and assign one or more Districts</small>
						</div>
						<div class="p-4">
							<form id="evSubAuthForm" novalidate>
								<div class="row g-3">
									<div class="col-12">
										<label class="form-label fw-bold small text-dark" for="saZpType">Select ZP Type <span class="text-danger">*</span></label>
										<select id="saZpType" class="form-select" required>
											<option value="">-- Select ZP Type --</option>
										</select>
									</div>

									<div class="col-12">
										<label class="form-label fw-bold small text-dark">Assigned District(s) <span class="text-danger">*</span></label>
										<div class="dropdown">
											<button type="button" class="ev-ms-btn" id="saDistrictsBtn" data-bs-toggle="dropdown" data-bs-auto-close="outside" aria-expanded="false">
												<span class="text-truncate" id="saDistrictsBtnLabel">-- Select Assigned District(s) --</span>
												<i class="ti ti-chevron-down fs-14 text-muted flex-shrink-0"></i>
											</button>
											<div class="dropdown-menu ev-ms-menu">
												<div class="d-flex align-items-center justify-content-between mb-2">
													<span class="fw-bold text-dark" style="font-size: 0.74rem;">Choose Multiple Districts</span>
													<div class="d-flex gap-2">
														<button type="button" class="btn btn-link p-0 text-decoration-none" style="font-size: 0.72rem;" id="saDistSelectAllBtn">All</button>
														<button type="button" class="btn btn-link p-0 text-danger text-decoration-none" style="font-size: 0.72rem;" id="saDistClearBtn">Clear</button>
													</div>
												</div>
												<div class="input-group input-group-sm">
													<span class="input-group-text bg-white border-end-0 text-muted"><i class="ti ti-search fs-12"></i></span>
													<input type="text" id="saDistrictSearch" class="form-control border-start-0" placeholder="Search district...">
												</div>
												<div class="ev-ms-options" id="saDistrictsChecklist"></div>
											</div>
										</div>
										<div class="d-flex flex-wrap gap-1 mt-2" id="saSelectedDistrictTags"></div>
									</div>

									<div class="col-12">
										<button type="submit" class="btn btn-warning text-dark fw-bold w-100">
											<i class="ti ti-plus me-1"></i>Assign Sub-Authority
										</button>
									</div>
								</div>
							</form>
						</div>
					</div>
				</div>
			</div>

			<!-- Authority Cover Report Card -->
			<div class="ev-card">
				<div class="ev-card-banner ev-banner-amber d-flex align-items-center justify-content-between flex-wrap gap-2">
					<div class="d-flex align-items-center flex-wrap gap-2">
						<h6 class="text-white fw-bold mb-0"><i class="ti ti-shield-check me-1"></i>Authority Cover Report</h6>
						<span class="ev-banner-pill" id="evAuthTotalCount">0 Total</span>
						<span class="ev-banner-pill" id="evAuthMasterCount">0 Master</span>
						<span class="ev-banner-pill" id="evAuthSubCount">0 Sub-Authority</span>
					</div>
					<button type="button" class="btn ev-hero-glass-btn btn-sm py-1 px-3 d-inline-flex align-items-center gap-1" id="evExportAuthCsvBtn">
						<i class="ti ti-download fs-14"></i><span>Export CSV</span>
					</button>
				</div>

				<div class="ev-toolbar d-flex align-items-center justify-content-between flex-wrap gap-2">
					<div class="input-group input-group-sm" style="width: 240px;">
						<span class="input-group-text bg-white border-end-0 text-primary"><i class="ti ti-search"></i></span>
						<input type="text" id="evAuthSearchInput" class="form-control border-start-0" placeholder="Search ZP type or district...">
					</div>
					<div class="d-flex align-items-center gap-2 flex-wrap">
						<select id="evAuthLevelFilter" class="form-select form-select-sm" style="width: 165px;">
							<option value="ALL">All Levels</option>
							<option value="Master Admin">Master Admin</option>
							<option value="Sub-Authority">Sub-Authority</option>
						</select>
						<select id="evAuthDistrictFilter" class="form-select form-select-sm" style="width: 175px;">
							<option value="ALL">All Districts</option>
						</select>
					</div>
				</div>

				<div class="table-responsive">
					<table class="table ev-table mb-0">
						<thead>
							<tr>
								<th style="width: 65px;">S.No</th>
								<th style="width: 155px;">Authority Level</th>
								<th style="width: 210px;">ZP Type</th>
								<th>Assigned District(s)</th>
								<th style="width: 145px;">Coverage</th>
								<th class="text-end" style="width: 80px;">Action</th>
							</tr>
						</thead>
						<tbody id="evAuthoritiesTableBody"></tbody>
					</table>
				</div>
			</div>
		</div>
		<!-- /TAB 3: AUTHORITY -->

		<!-- ==================== TAB 4: PROJECTS + PARTICULAR PROJECT DETAILS ==================== -->
		<div id="evPaneProjects" class="d-none">
			<div class="row g-3 mb-4">
				<!-- Left: Add Project -->
				<div class="col-lg-7 d-flex">
					<div class="ev-card ev-overflow-visible flex-fill">
						<div class="ev-card-banner ev-banner-violet">
							<h6 class="text-white fw-bold mb-0"><i class="ti ti-briefcase-2 me-1"></i>Add / Assign Project to Event</h6>
							<small style="color: #ddd6fe;">Pick a quick project name (Toilet, German Toilet, etc.) or type a custom name</small>
						</div>
						<div class="p-4">
							<form id="evAddProjectForm" novalidate>
								<div class="row g-3">
									<div class="col-md-7">
										<label class="form-label fw-bold small" for="epName">Project Name <span class="text-danger">*</span></label>
										<input type="text" id="epName" class="form-control" placeholder="e.g. Toilet / German Toilet" required>
										<div class="d-flex flex-wrap gap-1 mt-2">
											<button type="button" class="ep-preset-chip" data-preset="Toilet">Toilet</button>
											<button type="button" class="ep-preset-chip" data-preset="German Toilet">German Toilet</button>
											<button type="button" class="ep-preset-chip" data-preset="German Hanger">German Hanger</button>
											<button type="button" class="ep-preset-chip" data-preset="Medical">Medical</button>
											<button type="button" class="ep-preset-chip" data-preset="Security">Security</button>
											<button type="button" class="ep-preset-chip" data-preset="Foot Care">Foot Care</button>
										</div>
									</div>
									<div class="col-md-5">
										<label class="form-label fw-bold small" for="epCode">Project Code <span class="text-danger">*</span></label>
										<input type="text" id="epCode" class="form-control text-uppercase" placeholder="PRJ-2027-001" required>
									</div>

									<!-- Multi-Select Assigned Vendors -->
									<div class="col-md-7">
										<label class="form-label fw-bold small">Assigned Vendor(s) <span class="text-danger">*</span></label>
										<div class="dropdown">
											<button type="button" class="ev-ms-btn" id="epVendorsBtn" data-bs-toggle="dropdown" data-bs-auto-close="outside" aria-expanded="false">
												<span class="text-truncate" id="epVendorsBtnLabel">-- Select Vendor(s) --</span>
												<i class="ti ti-chevron-down fs-14 text-muted flex-shrink-0"></i>
											</button>
											<div class="dropdown-menu ev-ms-menu">
												<div class="d-flex align-items-center justify-content-between mb-2">
													<span class="fw-bold text-dark" style="font-size: 0.74rem;">Choose Multiple Vendors</span>
													<div class="d-flex gap-2">
														<button type="button" class="btn btn-link p-0 text-decoration-none" style="font-size: 0.72rem;" id="epVendorSelectAllBtn">All</button>
														<button type="button" class="btn btn-link p-0 text-danger text-decoration-none" style="font-size: 0.72rem;" id="epVendorClearBtn">Clear</button>
													</div>
												</div>
												<div class="input-group input-group-sm">
													<span class="input-group-text bg-white border-end-0 text-muted"><i class="ti ti-search fs-12"></i></span>
													<input type="text" id="epVendorSearch" class="form-control border-start-0" placeholder="Search vendor...">
												</div>
												<div class="ev-ms-options" id="epVendorsChecklist"></div>
											</div>
										</div>
										<div class="d-flex flex-wrap gap-1 mt-2" id="epSelectedVendorTags"></div>
									</div>

									<div class="col-md-5">
										<label class="form-label fw-bold small" for="epStatus">Status</label>
										<select id="epStatus" class="form-select">
											<option value="Active">Active</option>
											<option value="Planned">Planned</option>
											<option value="On Hold">On Hold</option>
											<option value="Completed">Completed</option>
										</select>
									</div>

									<div class="col-md-5">
										<label class="form-label fw-bold small" for="epState">State <span class="text-danger">*</span></label>
										<select id="epState" class="form-select" required></select>
									</div>

									<!-- Multi-Select Districts -->
									<div class="col-md-7">
										<label class="form-label fw-bold small">District(s) <span class="text-danger">*</span></label>
										<div class="dropdown">
											<button type="button" class="ev-ms-btn" id="epDistrictsBtn" data-bs-toggle="dropdown" data-bs-auto-close="outside" aria-expanded="false">
												<span class="text-truncate" id="epDistrictsBtnLabel">-- Select District(s) --</span>
												<i class="ti ti-chevron-down fs-14 text-muted flex-shrink-0"></i>
											</button>
											<div class="dropdown-menu ev-ms-menu">
												<div class="d-flex align-items-center justify-content-between mb-2">
													<span class="fw-bold text-dark" style="font-size: 0.74rem;">Choose Multiple Districts</span>
													<div class="d-flex gap-2">
														<button type="button" class="btn btn-link p-0 text-decoration-none" style="font-size: 0.72rem;" id="epDistSelectAllBtn">All</button>
														<button type="button" class="btn btn-link p-0 text-danger text-decoration-none" style="font-size: 0.72rem;" id="epDistClearBtn">Clear</button>
													</div>
												</div>
												<div class="input-group input-group-sm">
													<span class="input-group-text bg-white border-end-0 text-muted"><i class="ti ti-search fs-12"></i></span>
													<input type="text" id="epDistrictSearch" class="form-control border-start-0" placeholder="Search district...">
												</div>
												<div class="ev-ms-options" id="epDistrictsChecklist"></div>
											</div>
										</div>
										<div class="d-flex flex-wrap gap-1 mt-2" id="epSelectedDistrictTags"></div>
									</div>

									<div class="col-md-6">
										<label class="form-label fw-bold small" for="epStartDate">Start Date</label>
										<input type="date" id="epStartDate" class="form-control">
									</div>
									<div class="col-md-6">
										<label class="form-label fw-bold small" for="epEndDate">End Date</label>
										<input type="date" id="epEndDate" class="form-control">
									</div>

									<div class="col-12 pt-1">
										<button type="submit" class="btn ev-submit-btn">
											<i class="ti ti-plus me-1"></i>Save Project
										</button>
									</div>
								</div>
							</form>
						</div>
					</div>
				</div>

				<!-- Right: Project Route Name / Add City -->
				<div class="col-lg-5 d-flex">
					<div class="ev-card flex-fill">
						<div class="ev-card-banner ev-banner-emerald">
							<h6 class="text-white fw-bold mb-0"><i class="ti ti-route me-1"></i>Project Route Name (Add City)</h6>
							<small style="color: #d1fae5;">Map cities / route stops to a project (syncs to Client Portal Add City)</small>
						</div>
						<div class="p-4">
							<form id="evAddRouteCityForm" novalidate>
								<div class="row g-3">
									<div class="col-12">
										<label class="form-label fw-bold small" for="erProject">Select Project <span class="text-danger">*</span></label>
										<select id="erProject" class="form-select" required>
											<option value="">-- Select Project --</option>
										</select>
									</div>
									<div class="col-12">
										<label class="form-label fw-bold small" for="erCityName">Project Route / City Name <span class="text-danger">*</span></label>
										<input type="text" id="erCityName" class="form-control" placeholder="e.g. Koregaon Bhima / Perne Phata / Alandi" required>
									</div>
									<div class="col-md-6">
										<label class="form-label fw-bold small" for="erState">State (Auto)</label>
										<input type="text" id="erState" class="form-control bg-light" value="Maharashtra" readonly>
									</div>
									<div class="col-md-6">
										<label class="form-label fw-bold small" for="erDistrict">District(s) (Auto)</label>
										<input type="text" id="erDistrict" class="form-control bg-light" readonly>
									</div>
									<div class="col-12">
										<button type="submit" class="btn btn-success fw-bold w-100">
											<i class="ti ti-map-pin-plus me-1"></i>Add Route / City
										</button>
									</div>
								</div>
							</form>
						</div>
					</div>
				</div>
			</div>

			<!-- Event Project Report Card with Clickable Project Pills (Toilet, German Toilet, etc.) -->
			<div class="ev-card">
				<div class="ev-card-banner ev-banner-violet d-flex align-items-center justify-content-between flex-wrap gap-2">
					<div class="d-flex align-items-center gap-2">
						<h6 class="text-white fw-bold mb-0"><i class="ti ti-folders me-1"></i>Event Project Report</h6>
						<span class="ev-banner-pill" id="evProjReportCount">0</span>
					</div>
					<button type="button" class="btn ev-hero-glass-btn btn-sm py-1 px-3 d-inline-flex align-items-center gap-1" id="evExportProjectsCsvBtn">
						<i class="ti ti-download fs-14"></i><span>Export CSV</span>
					</button>
				</div>

				<!-- Project Name Quick-Select Bar (All Projects, Toilet, German Toilet, etc.) -->
				<div class="ev-proj-pills-bar" id="evProjectFilterPills"></div>

				<!-- Particular Project Details Spotlight (Visible when a specific project pill is clicked) -->
				<div class="ev-proj-spotlight d-none" id="evSelectedProjectSpotlight"></div>

				<!-- Search & Vendor Filter Toolbar -->
				<div class="ev-toolbar d-flex align-items-center justify-content-between flex-wrap gap-2">
					<div class="input-group input-group-sm" style="width: 245px;">
						<span class="input-group-text bg-white border-end-0 text-primary"><i class="ti ti-search"></i></span>
						<input type="text" id="evProjSearchInput" class="form-control border-start-0" placeholder="Search Toilet, German Toilet, route...">
					</div>
					<select id="evProjVendorFilter" class="form-select form-select-sm" style="width: 195px;">
						<option value="ALL">All Vendors</option>
					</select>
				</div>

				<div class="table-responsive">
					<table class="table ev-table mb-0">
						<thead>
							<tr>
								<th style="width: 56px;">S.No</th>
								<th>Project Name &amp; Code</th>
								<th>Assigned Vendor(s)</th>
								<th>State &amp; District(s)</th>
								<th>Project Routes (Cities)</th>
								<th style="width: 105px;">Status</th>
								<th class="text-end" style="width: 96px;">Actions</th>
							</tr>
						</thead>
						<tbody id="evProjectsTableBody"></tbody>
					</table>
				</div>
			</div>
		</div>
		<!-- /TAB 4: PROJECTS -->

	</div>

	<!-- ==================== PARTICULAR PROJECT DETAILS MODAL (NO FADE FLASH) ==================== -->
	<div class="modal" id="evViewProjectModal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
			<div class="modal-content ev-modal-content">
				<div id="evViewProjectBody"></div>
				<div class="modal-footer bg-light border-top d-flex justify-content-end py-2 px-4">
					<button type="button" class="btn btn-light border btn-sm px-4" data-bs-dismiss="modal">Close</button>
				</div>
			</div>
		</div>
	</div>

	<div class="ev-toast-wrap d-none" id="evToastWrap">
		<div class="ev-toast-pill">
			<i class="ti ti-circle-check text-success fs-16"></i>
			<span id="evToastMsg">Saved</span>
		</div>
	</div>

	<script src="/js/superadmin/event-view.js?v=5" defer></script>

<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />
