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
	/* Keep DreamsPOS look; minimal utilities only for Wari service tags & modal */
	.service-tag-chip {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		font-size: 11px;
		font-weight: 500;
		padding: 2px 7px;
		border-radius: 5px;
		background: #f0fdfa;
		color: #0f766e;
		border: 1px solid #99f6e4;
		white-space: nowrap;
	}
	.service-tag-more {
		background: #f3f4f6;
		color: #4b5563;
		border: 1px solid #d1d5db;
	}
	.prj-code-badge {
		font-size: 11px;
		font-weight: 600;
		color: #fe9f43;
		background: rgba(254, 159, 67, 0.12);
		border-radius: 4px;
		padding: 1px 6px;
		display: inline-block;
	}
	.vendor-info-bar {
		background: #ffffff;
		border: 1px solid #e6eaed;
		border-radius: 8px;
		padding: 12px 16px;
		margin-bottom: 20px;
	}
	.vendor-info-bar .vendor-thumb {
		width: 44px;
		height: 44px;
		border-radius: 8px;
		border: 1px solid #e6eaed;
		padding: 3px;
		object-fit: cover;
		background: #ffffff;
	}
	.detail-tile {
		background: #f8fafc;
		border: 1px solid #e6eaed;
		border-radius: 8px;
		padding: 10px 12px;
		height: 100%;
	}
	.detail-tile small {
		font-size: 11px;
		text-transform: uppercase;
		letter-spacing: 0.03em;
		color: #64748b;
		display: block;
		margin-bottom: 2px;
	}
	.detail-tile strong {
		font-size: 13.5px;
		color: #1e293b;
		word-break: break-word;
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

		<!-- Active Vendor Strip -->
		<div class="vendor-info-bar d-flex align-items-center justify-content-between flex-wrap gap-3">
			<div class="d-flex align-items-center gap-3">
				<img id="vendorLogoImg" src="/assets/img/company/company-01.svg" alt="Vendor Logo" class="vendor-thumb"
					onerror="this.src='/assets/img/company/company-01.svg'">
				<div>
					<div class="d-flex align-items-center gap-2 flex-wrap">
						<h5 class="fw-bold mb-0" id="vendorCompanyTitle">Vendor Portal</h5>
						<span class="badge bg-success" id="vendorStatusBadge">Active</span>
					</div>
					<div class="fs-12 text-muted mt-1 d-flex flex-wrap gap-3">
						<span><i class="ti ti-user me-1"></i><span id="vendorPersonName">-</span></span>
						<span><i class="ti ti-mail me-1"></i><span id="vendorEmailText">-</span></span>
						<span><i class="ti ti-phone me-1"></i><span id="vendorContactText">-</span></span>
						<span><i class="ti ti-map-pin me-1"></i><span id="vendorAddressText">-</span></span>
					</div>
				</div>
			</div>
			<div class="d-flex align-items-center gap-2">
				<a href="/superadmin/vendors" class="btn btn-primary btn-sm d-inline-flex align-items-center">
					<i class="ti ti-arrow-left me-1"></i>Back to Vendors
				</a>
			</div>
		</div>
		<!-- /Active Vendor Strip -->

		<!-- Row 1 & Row 2: DreamsPOS Dashboard Widgets & Colored Counters -->
		<div class="row">
			<!-- Financial Dash Widgets -->
			<!-- <div class="col-xl-3 col-sm-6 col-12 d-flex">
				<div class="card dash-widget w-100">
					<div class="card-body d-flex align-items-center">
						<div class="dash-widgetimg">
							<span><img src="/assets/img/icons/dash1.svg" alt="Total Contract"></span>
						</div>
						 <div class="dash-widgetcontent">
							<h5 class="mb-1" id="kpiContractValue">&#8377;0</h5>
							<p class="mb-0">Total Contract Value</p>
						</div> 
					</div>
				</div>
			</div> -->

			<!-- <div class="col-xl-3 col-sm-6 col-12 d-flex">
				<div class="card dash-widget dash1 w-100">
					<div class="card-body d-flex align-items-center">
						<div class="dash-widgetimg">
							<span><img src="/assets/img/icons/dash2.svg" alt="Due Balance"></span>
						</div>
						<div class="dash-widgetcontent">
							<h5 class="mb-1" id="kpiDueBalance">&#8377;0</h5>
							<p class="mb-0">Total Payment Due</p>
						</div>
					</div>
				</div>
			</div> -->

			<!-- <div class="col-xl-3 col-sm-6 col-12 d-flex">
				<div class="card dash-widget dash2 w-100">
					<div class="card-body d-flex align-items-center">
						<div class="dash-widgetimg">
							<span><img src="/assets/img/icons/dash3.svg" alt="Paid Amount"></span>
						</div>
						<div class="dash-widgetcontent">
							<h5 class="mb-1" id="kpiPaidAmount">&#8377;0</h5>
							<p class="mb-0">Total Paid Amount</p>
						</div>
					</div>
				</div>
			</div> -->

			<!-- <div class="col-xl-3 col-sm-6 col-12 d-flex">
				<div class="card dash-widget dash3 w-100">
					<div class="card-body d-flex align-items-center">
						<div class="dash-widgetimg">
							<span><img src="/assets/img/icons/dash4.svg" alt="Monthly Recurring"></span>
						</div>
						<div class="dash-widgetcontent">
							<h5 class="mb-1" id="kpiMonthlyRecurring">&#8377;0</h5>
							<p class="mb-0" id="kpiSetupCostSub">Monthly (Setup: &#8377;0)</p>
						</div>
					</div>
				</div>
			</div> -->

			<!-- Colored Operational Count Cards (Exact DreamsPOS Theme) -->
			<div class="col-xl-3 col-sm-6 col-12 d-flex">
				<div class="dash-count bg-primary">
					<div class="dash-counts">
						<h4 class="mb-1" id="kpiTotalProjects">0</h4>
						<p class="text-white mb-0">Assigned Projects</p>
					</div>
					<div class="dash-imgs">
						<i data-feather="briefcase"></i>
					</div>
				</div>
			</div>

			<div class="col-xl-3 col-sm-6 col-12 d-flex">
				<div class="dash-count das1 bg-cyan-900">
					<div class="dash-counts">
						<h4 class="mb-1" id="kpiActiveProjects">0</h4>
						<p class="text-white mb-0">Active / Planned</p>
					</div>
					<div class="dash-imgs">
						<i data-feather="activity"></i>
					</div>
				</div>
			</div>

			<div class="col-xl-3 col-sm-6 col-12 d-flex">
				<div class="dash-count das2 bg-dark">
					<div class="dash-counts">
						<h4 class="mb-1" id="kpiServiceCount">0</h4>
						<p class="text-white mb-0">Wari Services</p>
					</div>
					<div class="dash-imgs">
						<img src="/assets/img/icons/file-text-icon-01.svg" class="img-fluid" alt="Services">
					</div>
				</div>
			</div>

			<div class="col-xl-3 col-sm-6 col-12 d-flex">
				<div class="dash-count das3 bg-success">
					<div class="dash-counts">
						<h4 class="mb-1" id="kpiLocationCount">0</h4>
						<p class="text-white mb-0">Locations Covered</p>
					</div>
					<div class="dash-imgs">
						<i data-feather="map-pin"></i>
					</div>
				</div>
			</div>
		</div>
		<!-- /Row 1 & Row 2 -->

		<!-- Row 3: Chart (7-col) + Assigned Wari Services (5-col) -->
		<div class="row">
			<!-- Billing & Payment Chart -->
			<div class="col-xl-7 col-sm-12 col-12 d-flex">
				<div class="card flex-fill">
					<div class="card-header d-flex justify-content-between align-items-center flex-wrap gap-2">
						<h5 class="card-title mb-0">Project Billing &amp; Dues</h5>
						<div class="graph-sets">
							<ul class="mb-0">
								<li>
									<span>Paid / Setup</span>
								</li>
								<li>
									<span>Due / Monthly</span>
								</li>
							</ul>
							<select id="chartPaymentFilter" class="form-select form-select-sm" style="width: 130px;">
								<option value="ALL">All Types</option>
								<option value="One Time">One Time</option>
								<option value="Monthly">Monthly</option>
							</select>
						</div>
					</div>
					<div class="card-body pb-0">
						<div id="vendor_billing_chart" style="min-height: 280px;"></div>
					</div>
				</div>
			</div>

			<!-- Assigned Wari Services (DreamsPOS Recently Added Card Style) -->
			<div class="col-xl-5 col-sm-12 col-12 d-flex" id="servicesSummarySection">
				<div class="card flex-fill default-cover mb-4">
					<div class="card-header d-flex justify-content-between align-items-center">
						<h4 class="card-title mb-0">Assigned Wari Services</h4>
						<a href="#assignedProjectsSection" class="fs-13 fw-medium text-decoration-underline">View Projects</a>
					</div>
					<div class="card-body p-0">
						<div class="table-responsive dataview">
							<table class="table dashboard-recent-products">
								<thead class="thead-light">
									<tr>
										<th>#</th>
										<th>Service</th>
										<th>Projects</th>
									</tr>
								</thead>
								<tbody id="clientServicesTableBody"></tbody>
							</table>
						</div>
					</div>
				</div>
			</div>
		</div>
		<!-- /Row 3 -->

		<!-- Row 4: Full-Width Assigned Projects Table (DreamsPOS Bottom Card Style) -->
		<div class="card" id="assignedProjectsSection">
			<div class="card-header d-flex justify-content-between align-items-center flex-wrap gap-2">
				<div>
					<h4 class="card-title mb-0">Assigned Projects</h4>
					<small class="text-muted">Projects mapped to <strong id="projectsVendorLabel">this organization</strong></small>
				</div>
				<div class="d-flex align-items-center gap-2 flex-wrap">
					<div class="input-group input-group-sm" style="width: 210px;">
						<span class="input-group-text bg-white border-end-0">
							<i class="ti ti-search text-muted"></i>
						</span>
						<input type="text" id="clientProjectSearch" class="form-control border-start-0" placeholder="Search project, event...">
					</div>

					<select id="clientVendorTypeFilter" class="form-select form-select-sm" style="width: 130px;">
						<option value="ALL">All Types</option>
						<option value="Event">Event</option>
						<option value="Recurring">Recurring</option>
					</select>

					<select id="clientPaymentTypeFilter" class="form-select form-select-sm" style="width: 135px;">
						<option value="ALL">All Payments</option>
						<option value="One Time">One Time</option>
						<option value="Monthly">Monthly</option>
					</select>

					<select id="clientProjectStatusFilter" class="form-select form-select-sm" style="width: 125px;">
						<option value="ALL">All Status</option>
						<option value="Active">Active</option>
						<option value="Planned">Planned</option>
						<option value="On Hold">On Hold</option>
						<option value="Completed">Completed</option>
						<option value="Cancelled">Cancelled</option>
					</select>
				</div>
			</div>
			<div class="card-body p-0">
				<div class="table-responsive dataview">
					<table class="table dashboard-expired-products align-middle mb-0">
						<thead class="thead-light">
							<tr>
								<th class="no-sort" style="width: 40px;">
									<label class="checkboxs">
										<input type="checkbox" id="select-all">
										<span class="checkmarks"></span>
									</label>
								</th>
								<th>Project</th>
								<th>Linked Event</th>
								<th>Location</th>
								<th>Start / End Date</th>
								<th>Payment Summary</th>
								<th>Services</th>
								<th>Status</th>
								<th class="no-sort">Action</th>
							</tr>
						</thead>
						<tbody id="clientProjectsTableBody"></tbody>
					</table>
				</div>
			</div>
		</div>
		<!-- /Row 4 -->

	</div>

	<!-- View Project Details Modal -->
	<div class="modal fade" id="client-view-project" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered modal-lg">
			<div class="modal-content">
				<div class="modal-header">
					<div class="page-title">
						<h4 class="mb-0" id="modalProjectTitle">Project Details</h4>
					</div>
					<button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
						<span aria-hidden="true">&times;</span>
					</button>
				</div>
				<div class="modal-body" id="clientViewProjectBody"></div>
				<div class="modal-footer">
					<button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
				</div>
			</div>
		</div>
	</div>
	<!-- /View Project Details Modal -->

	<!-- ApexCharts & Dashboard Script -->
	<script src="/assets/plugins/apexchart/apexcharts.min.js" defer></script>
	<script src="/js/client/client-dashboard.js" defer></script>

<%-- 4. Footer --%>
<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />
