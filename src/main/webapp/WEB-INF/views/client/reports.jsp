<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<jsp:include page="/WEB-INF/views/fragments/header.jsp"><jsp:param name="pageTitle" value="View Reports" /></jsp:include>
<jsp:include page="/WEB-INF/views/fragments/topbar.jsp" />
<jsp:include page="/WEB-INF/views/fragments/sidebar-client.jsp"><jsp:param name="activeMenu" value="reports" /></jsp:include>

<div class="page-wrapper">
	<div class="content">
		<div class="page-header">
			<div class="page-title">
				<h4 class="fw-bold">View Reports</h4>
				<h6>Consolidated Project, Site, and Admin Username reports with CSV export &amp; print</h6>
			</div>
			<div class="d-flex gap-2">
				<button type="button" class="btn btn-outline-secondary btn-sm" onclick="window.print()"><i class="ti ti-printer me-1"></i>Print</button>
				<button type="button" class="btn btn-primary btn-sm" id="repExportCsvBtn"><i class="ti ti-download me-1"></i>Export CSV</button>
			</div>
		</div>

		<ul class="nav nav-tabs mb-3" role="tablist">
			<li class="nav-item"><button class="nav-link active" data-tab="projects" type="button">Project Report</button></li>
			<li class="nav-item"><button class="nav-link" data-tab="sites" type="button">Site Report</button></li>
			<li class="nav-item"><button class="nav-link" data-tab="admins" type="button">Admin Username Report</button></li>
		</ul>

		<div class="card">
			<div class="card-header d-flex justify-content-between align-items-center flex-wrap gap-2 py-3">
				<h5 class="card-title mb-0 fw-bold" id="repTitle">Project Report</h5>
				<select id="repProjectFilter" class="form-select form-select-sm" style="width: 220px;"><option value="ALL">All Projects</option></select>
			</div>
			<div class="card-body p-0">
				<div class="table-responsive">
					<table class="table table-hover align-middle mb-0">
						<thead class="thead-light" id="repTableHead"></thead>
						<tbody id="repTableBody"></tbody>
					</table>
				</div>
			</div>
		</div>
	</div>
	<script src="/js/client/client-reports.js" defer></script>
<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />
