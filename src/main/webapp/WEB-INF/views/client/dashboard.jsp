<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>

<%-- 1. Header --%>
<jsp:include page="/WEB-INF/views/fragments/header.jsp">
	<jsp:param name="pageTitle" value="Vendor Dashboard" />
</jsp:include>

<%-- 2. Top Bar --%>
<jsp:include page="/WEB-INF/views/fragments/topbar.jsp" />

<%-- 3. Left Sidebar --%>
<jsp:include page="/WEB-INF/views/fragments/sidebar-client.jsp">
	<jsp:param name="activeMenu" value="dashboard" />
</jsp:include>

<style>
	.vendor-hero-banner {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4338ca 100%);
		border-radius: 16px;
		padding: 22px 26px;
		color: #ffffff;
		box-shadow: 0 12px 28px rgba(15, 23, 42, 0.14);
	}
	.vendor-hero-avatar {
		width: 60px;
		height: 60px;
		border-radius: 14px;
		background: #ffffff;
		padding: 5px;
		overflow: hidden;
		flex-shrink: 0;
		box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
	}
	.vendor-hero-avatar img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		border-radius: 10px;
	}
	.vendor-meta-chip {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		background: rgba(255, 255, 255, 0.14);
		border: 1px solid rgba(255, 255, 255, 0.22);
		color: #e2e8f0;
		font-size: 12px;
		font-weight: 500;
		padding: 4px 10px;
		border-radius: 8px;
	}
	.prj-code-tag {
		font-size: 11px;
		font-weight: 600;
		color: #4338ca;
		background: #eef2ff;
		border: 1px solid #c7d2fe;
		border-radius: 5px;
		padding: 1px 6px;
		display: inline-block;
	}
	.event-link-pill {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		font-size: 11px;
		font-weight: 600;
		padding: 4px 10px;
		border-radius: 6px;
		background: #eff6ff;
		color: #1d4ed8;
		border: 1px solid #bfdbfe;
	}
	.service-pill {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		font-size: 11px;
		font-weight: 600;
		padding: 3px 8px;
		border-radius: 6px;
		background: #f0fdfa;
		color: #0f766e;
		border: 1px solid #99f6e4;
		white-space: nowrap;
	}
	.service-summary-card {
		background: #f8fafc;
		border: 1px solid #e2e8f0;
		border-radius: 12px;
		padding: 12px 14px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
	}
	.service-summary-icon {
		width: 36px;
		height: 36px;
		border-radius: 9px;
		background: #eef2ff;
		color: #4338ca;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 17px;
		flex-shrink: 0;
	}
</style>

<!-- Pass Spring Session context to JS -->
<script>
	window.SERVER_VENDOR_CONTEXT = {
		vendorId: "${sessionScope.activeVendorId != null ? sessionScope.activeVendorId : ''}",
		companyName: "${sessionScope.activeVendorCompany != null ? sessionScope.activeVendorCompany : ''}",
		vendorName: "${sessionScope.loggedInUsername != null ? sessionScope.loggedInUsername : ''}"
	};
</script>

<!-- Page Wrapper (closed in footer.jsp) -->
<div class="page-wrapper">
	<div class="content">

		<!-- Vendor Executive Hero Banner -->
		<div class="vendor-hero-banner mb-4">
			<div class="d-flex align-items-center justify-content-between flex-wrap gap-3">
				<div class="d-flex align-items-center gap-3">
					<div class="vendor-hero-avatar">
						<img id="vendorLogoImg" src="/assets/img/company/company-01.svg" alt="Vendor Logo"
							onerror="this.src='/assets/img/company/company-01.svg'">
					</div>
					<div>
						<div class="d-flex align-items-center gap-2 flex-wrap">
							<h4 class="text-white fw-bold mb-0" id="vendorCompanyTitle">Vendor Portal</h4>
							<span class="badge bg-success rounded-pill px-3 py-1" id="vendorStatusBadge">Active</span>
						</div>
						<p class="mb-2 small" style="color: #cbd5e1;" id="vendorWelcomeText">
							Welcome to your organization operations dashboard
						</p>
						<div class="d-flex flex-wrap gap-2">
							<span class="vendor-meta-chip"><i class="ti ti-user"></i><span id="vendorPersonName">-</span></span>
							<span class="vendor-meta-chip"><i class="ti ti-mail"></i><span id="vendorEmailText">-</span></span>
							<span class="vendor-meta-chip"><i class="ti ti-phone"></i><span id="vendorContactText">-</span></span>
							<span class="vendor-meta-chip"><i class="ti ti-map-pin"></i><span id="vendorAddressText">-</span></span>
						</div>
					</div>
				</div>

				<div class="d-flex align-items-center gap-2">
					<a href="/superadmin/vendors" class="btn btn-light btn-sm fw-semibold px-3">
						<i class="ti ti-arrow-left me-1"></i>Back to Vendors
					</a>
				</div>
			</div>
		</div>
		<!-- /Vendor Executive Hero Banner -->

		<!-- KPI Summary Row -->
		<div class="row">
			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="card flex-fill">
					<div class="card-body d-flex align-items-center">
						<span class="avatar avatar-lg bg-primary flex-shrink-0">
							<i class="ti ti-briefcase fs-18"></i>
						</span>
						<div class="ms-3">
							<p class="fs-12 fw-medium text-muted mb-1">Assigned Projects</p>
							<h4 class="mb-0" id="kpiTotalProjects">0</h4>
						</div>
					</div>
				</div>
			</div>

			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="card flex-fill">
					<div class="card-body d-flex align-items-center">
						<span class="avatar avatar-lg bg-success flex-shrink-0">
							<i class="ti ti-player-play fs-18"></i>
						</span>
						<div class="ms-3">
							<p class="fs-12 fw-medium text-muted mb-1">Active / Planned</p>
							<h4 class="mb-0" id="kpiActiveProjects">0</h4>
						</div>
					</div>
				</div>
			</div>

			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="card flex-fill">
					<div class="card-body d-flex align-items-center">
						<span class="avatar avatar-lg bg-skyblue flex-shrink-0">
							<i class="ti ti-list-check fs-18"></i>
						</span>
						<div class="ms-3">
							<p class="fs-12 fw-medium text-muted mb-1">Active Services</p>
							<h4 class="mb-0" id="kpiServiceCount">0</h4>
						</div>
					</div>
				</div>
			</div>

			<div class="col-xl-3 col-sm-6 d-flex">
				<div class="card flex-fill">
					<div class="card-body d-flex align-items-center">
						<span class="avatar avatar-lg bg-secondary flex-shrink-0">
							<i class="ti ti-map-2 fs-18"></i>
						</span>
						<div class="ms-3">
							<p class="fs-12 fw-medium text-muted mb-1">Locations Covered</p>
							<h4 class="mb-0" id="kpiLocationCount">0</h4>
						</div>
					</div>
				</div>
			</div>
		</div>
		<!-- /KPI Summary Row -->

		<!-- Assigned Projects Table -->
		<div class="card mb-4" id="assignedProjectsSection">
			<div class="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
				<div>
					<h5 class="card-title mb-0 fw-bold">Assigned Projects</h5>
					<small class="text-muted">Projects mapped to <strong id="projectsVendorLabel">this organization</strong></small>
				</div>
				<div class="d-flex align-items-center gap-2 flex-wrap">
					<div class="input-group input-group-sm" style="width: 220px;">
						<span class="input-group-text bg-white border-end-0">
							<i class="ti ti-search text-muted"></i>
						</span>
						<input type="text" id="clientProjectSearch" class="form-control border-start-0" placeholder="Search project, event...">
					</div>
					<select id="clientProjectStatusFilter" class="form-select form-select-sm" style="width: 140px;">
						<option value="ALL">All Status</option>
						<option value="Active">Active</option>
						<option value="Planned">Planned</option>
						<option value="On Hold">On Hold</option>
						<option value="Completed">Completed</option>
					</select>
				</div>
			</div>

			<div class="card-body p-0">
				<div class="table-responsive">
					<table class="table table-hover align-middle mb-0">
						<thead class="thead-light">
							<tr>
								<th>Project Name &amp; Code</th>
								<th>Linked Event</th>
								<th>Location</th>
								<th>Wari Services</th>
								<th>Status</th>
							</tr>
						</thead>
						<tbody id="clientProjectsTableBody"></tbody>
					</table>
				</div>
			</div>
		</div>
		<!-- /Assigned Projects Table -->

		<!-- Assigned Services Overview -->
		<div class="card" id="servicesSummarySection">
			<div class="card-header">
				<h5 class="card-title mb-0 fw-bold">Services Coverage Summary</h5>
				<small class="text-muted">Wari services currently handled by this vendor across assigned projects</small>
			</div>
			<div class="card-body">
				<div class="row g-3" id="clientServicesGrid"></div>
			</div>
		</div>
		<!-- /Assigned Services Overview -->

	</div>

	<script src="/js/client/client-dashboard.js" defer></script>

<%-- 4. Footer --%>
<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />
