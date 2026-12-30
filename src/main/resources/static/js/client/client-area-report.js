document.addEventListener('DOMContentLoaded', function () {
	var CP = window.CLIENT_PORTAL;
	var vendor = CP.resolveActiveVendor();
	var projects = CP.getVendorProjects(vendor);
	var pid = new URLSearchParams(window.location.search).get('projectId');
	var project = projects.find(function (p) { return String(p.id) === String(pid); })
		|| projects.find(function (p) { return p.status === 'Active'; })
		|| projects[0];

	if (!project) {
		document.getElementById('arProjectSub').textContent = 'No projects available for ' + vendor.companyName + '.';
		document.getElementById('arCityBody').innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">Add an active project first.</td></tr>';
		document.getElementById('arSiteBody').innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">No sites found.</td></tr>';
		return;
	}

	document.getElementById('arProjectTitle').textContent = project.projectName + ' — Area Wise Report';
	document.getElementById('arProjectSub').textContent = (project.projectCode || '') + ' • ' + (project.eventName || '') + ' • ' + (project.taluka || '') + ', ' + (project.district || '') + ', ' + (project.state || '');

	var cities = CP.readList(CP.KEYS.CITIES, []).filter(function (c) { return String(c.projectId) === String(project.id); });
	var sites = CP.readList(CP.KEYS.SITES, []).filter(function (s) { return String(s.projectId) === String(project.id); });

	var totalUnits = sites.reduce(function (sum, s) { return sum + (Number(s.units) || 0); }, 0);
	document.getElementById('arCitiesCount').textContent = cities.length;
	document.getElementById('arSitesCount').textContent = sites.length;
	document.getElementById('arActiveSitesCount').textContent = sites.filter(function (s) { return s.status === 'Active'; }).length;
	document.getElementById('arUnitsCount').textContent = totalUnits;

	document.getElementById('arCityBody').innerHTML = cities.length ? cities.map(function (c) {
		var cSites = sites.filter(function (s) { return (s.cityName || '').toLowerCase() === (c.cityName || '').toLowerCase(); });
		var cUnits = cSites.reduce(function (sum, s) { return sum + (Number(s.units) || 0); }, 0);
		var svcs = Array.from(new Set(cSites.map(function (s) { return s.service; }))).join(', ') || '-';
		return '<tr>'
			+ '<td class="fw-semibold">' + CP.escapeHtml(c.cityName) + '</td>'
			+ '<td class="small">' + CP.escapeHtml(c.taluka) + ', ' + CP.escapeHtml(c.district) + '</td>'
			+ '<td><span class="badge bg-light text-dark border">' + cSites.length + '</span></td>'
			+ '<td class="fw-bold">' + cUnits + '</td>'
			+ '<td class="small">' + CP.escapeHtml(svcs) + '</td>'
			+ '<td>' + CP.renderStatusBadge(c.status) + '</td></tr>';
	}).join('') : '<tr><td colspan="6" class="text-center text-muted py-4">No cities mapped yet. <a href="/client/cities">Add cities</a>.</td></tr>';

	document.getElementById('arSiteBody').innerHTML = sites.length ? sites.map(function (s) {
		return '<tr>'
			+ '<td><div class="fw-semibold">' + CP.escapeHtml(s.siteName) + '</div><small class="text-muted">' + CP.escapeHtml(s.siteCode) + '</small></td>'
			+ '<td>' + CP.escapeHtml(s.cityName) + '</td>'
			+ '<td>' + CP.escapeHtml(s.service) + '</td>'
			+ '<td class="fw-bold">' + CP.escapeHtml(s.units) + '</td>'
			+ '<td class="small">' + CP.escapeHtml(s.incharge) + ' (' + CP.escapeHtml(s.contactNo) + ')</td>'
			+ '<td>' + CP.renderStatusBadge(s.status) + '</td></tr>';
	}).join('') : '<tr><td colspan="6" class="text-center text-muted py-4">No sites added yet. <a href="/client/sites">Add site details</a>.</td></tr>';

	document.getElementById('arExportBtn').addEventListener('click', function () {
		var rows = sites.map(function (s) { return [project.projectName, s.cityName, s.siteCode, s.siteName, s.service, s.units, s.incharge, s.contactNo, s.status]; });
		CP.exportToCsv((project.projectCode || 'area') + '-area-report.csv', ['Project', 'City', 'Site Code', 'Site Name', 'Service', 'Units', 'In-Charge', 'Contact', 'Status'], rows);
	});
});
