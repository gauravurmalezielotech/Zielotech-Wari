document.addEventListener('DOMContentLoaded', function () {
	var CP = window.CLIENT_PORTAL;
	var vendor = CP.resolveActiveVendor();
	var co = (vendor.companyName || '').toLowerCase();
	var projects = CP.getVendorProjects(vendor);
	var sites = CP.readList(CP.KEYS.SITES, []).filter(function (s) { return (s.companyName || '').toLowerCase() === co; });
	var admins = CP.readList(CP.KEYS.ADMINS, []).filter(function (a) { return (a.companyName || '').toLowerCase() === co; });

	var currentTab = 'projects';
	var lastExport = { name: 'report.csv', headers: [], rows: [] };

	var projFilter = document.getElementById('repProjectFilter');
	projFilter.innerHTML = '<option value="ALL">All Projects</option>' + projects.map(function (p) {
		return '<option value="' + p.id + '">' + CP.escapeHtml(p.projectName) + '</option>';
	}).join('');

	function render() {
		var pid = projFilter.value;
		var head = document.getElementById('repTableHead');
		var body = document.getElementById('repTableBody');
		var title = document.getElementById('repTitle');
		projFilter.classList.toggle('d-none', currentTab === 'admins');

		if (currentTab === 'projects') {
			title.textContent = 'Project Report';
			var list = projects.filter(function (p) { return pid === 'ALL' || String(p.id) === String(pid); });
			head.innerHTML = '<tr><th>Code</th><th>Project</th><th>Event</th><th>Location</th><th>Services</th><th>Status</th></tr>';
			lastExport = {
				name: 'project-report.csv',
				headers: ['Code', 'Project Name', 'Event', 'State', 'District', 'Taluka', 'Services', 'Status'],
				rows: list.map(function (p) { return [p.projectCode, p.projectName, p.eventName, p.state, p.district, p.taluka, (p.services || []).join(' | '), p.status]; })
			};
			body.innerHTML = list.length ? list.map(function (p) {
				return '<tr><td>' + CP.escapeHtml(p.projectCode) + '</td><td class="fw-semibold">' + CP.escapeHtml(p.projectName) + '</td><td>' + CP.escapeHtml(p.eventName || '-') + '</td><td class="small">' + CP.escapeHtml(p.taluka + ', ' + p.district) + '</td><td class="small">' + CP.escapeHtml((p.services || []).join(', ')) + '</td><td>' + CP.renderStatusBadge(p.status) + '</td></tr>';
			}).join('') : '<tr><td colspan="6" class="text-center text-muted py-4">No projects found.</td></tr>';
		} else if (currentTab === 'sites') {
			title.textContent = 'Site Allocation Report';
			var sList = sites.filter(function (s) { return pid === 'ALL' || String(s.projectId) === String(pid); });
			head.innerHTML = '<tr><th>Site Code</th><th>Site Name</th><th>Project / City</th><th>Service</th><th>Units</th><th>In-Charge</th><th>Status</th></tr>';
			lastExport = {
				name: 'site-report.csv',
				headers: ['Site Code', 'Site Name', 'Project', 'City', 'Service', 'Units', 'In-Charge', 'Contact', 'Status'],
				rows: sList.map(function (s) { return [s.siteCode, s.siteName, s.projectName, s.cityName, s.service, s.units, s.incharge, s.contactNo, s.status]; })
			};
			body.innerHTML = sList.length ? sList.map(function (s) {
				return '<tr><td>' + CP.escapeHtml(s.siteCode) + '</td><td class="fw-semibold">' + CP.escapeHtml(s.siteName) + '</td><td>' + CP.escapeHtml(s.projectName) + ' / ' + CP.escapeHtml(s.cityName) + '</td><td>' + CP.escapeHtml(s.service) + '</td><td class="fw-bold">' + CP.escapeHtml(s.units) + '</td><td class="small">' + CP.escapeHtml(s.incharge) + ' (' + CP.escapeHtml(s.contactNo) + ')</td><td>' + CP.renderStatusBadge(s.status) + '</td></tr>';
			}).join('') : '<tr><td colspan="7" class="text-center text-muted py-4">No sites found.</td></tr>';
		} else {
			title.textContent = 'Admin Username Report';
			head.innerHTML = '<tr><th>#</th><th>Name</th><th>Username</th><th>Created At</th><th>Password Updated</th></tr>';
			lastExport = {
				name: 'admin-username-report.csv',
				headers: ['ID', 'Name', 'Username', 'Created At', 'Password Updated'],
				rows: admins.map(function (a, i) { return [i + 1, a.name, a.username, a.createdAt || '-', a.passwordUpdatedAt || '-']; })
			};
			body.innerHTML = admins.length ? admins.map(function (a, i) {
				return '<tr><td>' + (i + 1) + '</td><td class="fw-semibold">' + CP.escapeHtml(a.name) + '</td><td><span class="badge bg-primary-transparent text-primary">' + CP.escapeHtml(a.username) + '</span></td><td class="small">' + CP.escapeHtml(a.createdAt || '-') + '</td><td class="small">' + CP.escapeHtml(a.passwordUpdatedAt || '-') + '</td></tr>';
			}).join('') : '<tr><td colspan="5" class="text-center text-muted py-4">No admin accounts found.</td></tr>';
		}
	}

	document.querySelectorAll('[data-tab]').forEach(function (btn) {
		btn.addEventListener('click', function () {
			document.querySelectorAll('[data-tab]').forEach(function (b) { b.classList.remove('active'); });
			this.classList.add('active');
			currentTab = this.getAttribute('data-tab');
			render();
		});
	});
	projFilter.addEventListener('change', render);
	document.getElementById('repExportCsvBtn').addEventListener('click', function () {
		CP.exportToCsv(lastExport.name, lastExport.headers, lastExport.rows);
	});
	render();
});
