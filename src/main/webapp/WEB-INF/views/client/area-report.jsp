<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<jsp:include page="/WEB-INF/views/fragments/header.jsp"><jsp:param name="pageTitle" value="Area Wise Report" /></jsp:include>
<jsp:include page="/WEB-INF/views/fragments/topbar.jsp" />
<jsp:include page="/WEB-INF/views/fragments/sidebar-client.jsp"><jsp:param name="activeMenu" value="area-report" /></jsp:include>

<div class="page-wrapper">
	<div class="content">
		<div class="page-header">
			<div class="page-title">
				<h4 class="fw-bold" id="arProjectTitle">Area Wise Report</h4>
				<h6 id="arProjectSub">Select an active project from the sidebar dropdown</h6>
			</div>
			<div class="d-flex gap-2">
				<button type="button" class="btn btn-outline-secondary btn-sm" onclick="window.print()"><i class="ti ti-printer me-1"></i>Print</button>
				<button type="button" class="btn btn-primary btn-sm" id="arExportBtn"><i class="ti ti-download me-1"></i>Export CSV</button>
			</div>
		</div>

		<div class="row g-3 mb-3">
			<div class="col-md-3 col-6"><div class="card mb-0"><div class="card-body py-3"><small class="text-muted">Cities Covered</small><h4 id="arCitiesCount" class="mb-0 fw-bold">0</h4></div></div></div>
			<div class="col-md-3 col-6"><div class="card mb-0"><div class="card-body py-3"><small class="text-muted">Total Sites</small><h4 id="arSitesCount" class="mb-0 fw-bold text-primary">0</h4></div></div></div>
			<div class="col-md-3 col-6"><div class="card mb-0"><div class="card-body py-3"><small class="text-muted">Active Sites</small><h4 id="arActiveSitesCount" class="mb-0 fw-bold text-success">0</h4></div></div></div>
			<div class="col-md-3 col-6"><div class="card mb-0"><div class="card-body py-3"><small class="text-muted">Total Units</small><h4 id="arUnitsCount" class="mb-0 fw-bold text-info">0</h4></div></div></div>
		</div>

		<div class="card mb-3">
			<div class="card-header py-3"><h5 class="card-title mb-0 fw-bold">Area / City Wise Summary</h5></div>
			<div class="card-body p-0">
				<div class="table-responsive">
					<table class="table table-hover align-middle mb-0">
						<thead class="thead-light">
							<tr><th>City / Area</th><th>Taluka / District</th><th>Sites</th><th>Units</th><th>Services</th><th>Status</th></tr>
						</thead>
						<tbody id="arCityBody"></tbody>
					</table>
				</div>
			</div>
		</div>

		<div class="card">
			<div class="card-header py-3"><h5 class="card-title mb-0 fw-bold">Site Wise Details</h5></div>
			<div class="card-body p-0">
				<div class="table-responsive">
					<table class="table table-hover align-middle mb-0">
						<thead class="thead-light">
							<tr><th>Site &amp; Code</th><th>City / Area</th><th>Service</th><th>Units</th><th>In-Charge &amp; Contact</th><th>Status</th></tr>
						</thead>
						<tbody id="arSiteBody"></tbody>
					</table>
				</div>
			</div>
		</div>
	</div>
	<script src="/js/client/client-area-report.js" defer></script>
<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />
