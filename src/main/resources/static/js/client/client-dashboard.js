var VENDORS_STORAGE_KEY = 'zielotech_vendors_v1';
var PROJECTS_STORAGE_KEY = 'zielotech_projects_v1';

var SERVICE_ICONS = {
	'Foot Care Services':     'ti-walk',
	'Toilets Services':       'ti-droplet',
	'German Hanger Services': 'ti-tent',
	'Hospitality Services':   'ti-coffee',
	'Medical Services':       'ti-first-aid-kit',
	'Security Services':      'ti-shield-check'
};

var FALLBACK_VENDORS = [
	{
		id: 1,
		companyName: 'BrightWave Supplies',
		clientName: 'Rajesh Kulkarni',
		contactNo: '+91 9823011223',
		emailId: 'contact@brightwave.in',
		address: 'Baner Road, Pune, Maharashtra',
		status: 'Active',
		photos: ['/assets/img/company/company-01.svg']
	},
	{
		id: 2,
		companyName: 'Stellar Logistics',
		clientName: 'Snehal Patil',
		contactNo: '+91 9823044556',
		emailId: 'info@stellarlogistics.in',
		address: 'MIDC Chinchwad, Pune',
		status: 'Active',
		photos: ['/assets/img/company/company-03.svg']
	}
];

var FALLBACK_PROJECTS = [
	{
		id: 1,
		projectName: 'Bhima Koregaon Core Zone Sanitation',
		projectCode: 'PRJ-2027-001',
		eventName: 'Jay Stambh Manavandana 2027',
		clientOrg: 'BrightWave Supplies',
		state: 'Maharashtra',
		district: 'Pune',
		taluka: 'Shirur',
		services: ['Toilets Services', 'German Hanger Services', 'Medical Services', 'Security Services'],
		status: 'Planned'
	},
	{
		id: 2,
		projectName: 'Alandi Palkhi Route Units',
		projectCode: 'PRJ-2026-012',
		eventName: 'Alandi Kartiki Yatra 2026',
		clientOrg: 'Stellar Logistics',
		state: 'Maharashtra',
		district: 'Pune',
		taluka: 'Khed',
		services: ['Foot Care Services', 'Toilets Services', 'Hospitality Services'],
		status: 'Completed'
	}
];

var activeVendor = null;
var vendorProjects = [];

function getStoredList(key, fallback) {
	try {
		var raw = localStorage.getItem(key);
		if (raw) {
			var parsed = JSON.parse(raw);
			if (Array.isArray(parsed) && parsed.length) return parsed;
		}
	} catch (e) { /* ignore storage errors */ }
	return fallback.slice();
}

function resolveActiveVendor() {
	var vendors = getStoredList(VENDORS_STORAGE_KEY, FALLBACK_VENDORS);
	var params = new URLSearchParams(window.location.search);
	var urlVendorId = params.get('vendorId');
	var urlCompany = params.get('company');
	var urlVendorName = params.get('vendorName');

	var sessionVendor = null;
	try {
		var rawSession = sessionStorage.getItem('activeVendorSession');
		if (rawSession) sessionVendor = JSON.parse(rawSession);
	} catch (e) { /* ignore */ }

	var serverCtx = window.SERVER_VENDOR_CONTEXT || {};
	var targetId = urlVendorId || (sessionVendor && sessionVendor.vendorId) || serverCtx.vendorId;
	var targetCompany = urlCompany || (sessionVendor && sessionVendor.companyName) || serverCtx.companyName;

	var match = null;
	if (targetId) {
		match = vendors.find(function (v) { return String(v.id) === String(targetId); });
	}
	if (!match && targetCompany) {
		match = vendors.find(function (v) {
			return (v.companyName || '').toLowerCase() === targetCompany.toLowerCase();
		});
	}
	if (match) return match;

	if (targetCompany) {
		return {
			id: targetId || 0,
			companyName: targetCompany,
			clientName: urlVendorName || (sessionVendor && sessionVendor.vendorName) || serverCtx.vendorName || 'Vendor Admin',
			contactNo: 'Not provided',
			emailId: (sessionVendor && sessionVendor.emailId) || 'Not provided',
			address: 'Not provided',
			status: 'Active',
			photos: ['/assets/img/company/company-01.svg']
		};
	}

	return vendors[0];
}

function renderVendorHeader(v) {
	var logo = (v.photos && v.photos.length) ? v.photos[0] : '/assets/img/company/company-01.svg';
	document.getElementById('vendorLogoImg').src = logo;
	document.getElementById('vendorCompanyTitle').textContent = v.companyName || 'Vendor Portal';
	document.getElementById('projectsVendorLabel').textContent = v.companyName || 'this organization';
	document.getElementById('vendorWelcomeText').textContent = 'Logged in as ' + (v.clientName || 'Vendor Admin') + ' • Real-time overview of assigned Wari operations';
	document.getElementById('vendorPersonName').textContent = v.clientName || 'Not provided';
	document.getElementById('vendorEmailText').textContent = v.emailId || 'Not provided';
	document.getElementById('vendorContactText').textContent = v.contactNo || 'Not provided';
	document.getElementById('vendorAddressText').textContent = v.address || 'Location not provided';

	var badge = document.getElementById('vendorStatusBadge');
	if (v.status === 'Inactive') {
		badge.className = 'badge bg-danger rounded-pill px-3 py-1';
		badge.textContent = 'Inactive';
	} else {
		badge.className = 'badge bg-success rounded-pill px-3 py-1';
		badge.textContent = 'Active';
	}
}

function updateKpis() {
	var total = vendorProjects.length;
	var activeOrPlanned = vendorProjects.filter(function (p) {
		return p.status === 'Active' || p.status === 'Planned';
	}).length;

	var uniqueServices = new Set();
	var uniqueLocations = new Set();
	vendorProjects.forEach(function (p) {
		(p.services || []).forEach(function (s) { uniqueServices.add(s); });
		if (p.taluka || p.district) {
			uniqueLocations.add((p.taluka || '') + '|' + (p.district || ''));
		}
	});

	document.getElementById('kpiTotalProjects').textContent = total;
	document.getElementById('kpiActiveProjects').textContent = activeOrPlanned;
	document.getElementById('kpiServiceCount').textContent = uniqueServices.size;
	document.getElementById('kpiLocationCount').textContent = uniqueLocations.size;
}

function renderStatusBadge(status) {
	if (status === 'Active') {
		return '<span class="badge badge-success d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Active</span>';
	}
	if (status === 'Planned') {
		return '<span class="badge bg-info text-white d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Planned</span>';
	}
	if (status === 'On Hold') {
		return '<span class="badge bg-warning text-dark d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>On Hold</span>';
	}
	if (status === 'Completed') {
		return '<span class="badge bg-secondary d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Completed</span>';
	}
	return '<span class="badge badge-danger d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Cancelled</span>';
}

function renderClientProjectsTable() {
	var query = document.getElementById('clientProjectSearch').value.trim().toLowerCase();
	var status = document.getElementById('clientProjectStatusFilter').value;

	var filtered = vendorProjects.filter(function (p) {
		var svcs = Array.isArray(p.services) ? p.services : [];
		var matchesSearch = (p.projectName || '').toLowerCase().includes(query)
			|| (p.projectCode || '').toLowerCase().includes(query)
			|| (p.eventName || '').toLowerCase().includes(query)
			|| (p.taluka || '').toLowerCase().includes(query)
			|| (p.district || '').toLowerCase().includes(query)
			|| svcs.some(function (s) { return s.toLowerCase().includes(query); });
		var matchesStatus = status === 'ALL' || p.status === status;
		return matchesSearch && matchesStatus;
	});

	var tbody = document.getElementById('clientProjectsTableBody');
	if (!filtered.length) {
		tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-4">'
			+ 'No projects assigned to <strong>' + escapeHtml(activeVendor.companyName) + '</strong> yet. '
			+ 'Assign one from Superadmin &rarr; Project Management.</td></tr>';
		return;
	}

	tbody.innerHTML = filtered.map(function (p) {
		var svcs = Array.isArray(p.services) ? p.services : [];
		var servicesHtml = svcs.length
			? '<div class="d-flex flex-wrap gap-1">' + svcs.map(function (s) {
				var icon = SERVICE_ICONS[s] || 'ti-check';
				return '<span class="service-pill"><i class="ti ' + icon + '"></i>' + escapeHtml(s) + '</span>';
			}).join('') + '</div>'
			: '<span class="text-muted small">None</span>';

		return '<tr>'
			+ '<td><div class="fw-semibold text-dark">' + escapeHtml(p.projectName) + '</div>'
			+ '<span class="prj-code-tag">' + escapeHtml(p.projectCode) + '</span></td>'
			+ '<td><span class="event-link-pill"><i class="ti ti-calendar-event"></i>' + escapeHtml(p.eventName || '-') + '</span></td>'
			+ '<td><div class="fw-medium">' + escapeHtml(p.taluka || '-') + ', ' + escapeHtml(p.district || '-') + '</div>'
			+ '<small class="text-muted">' + escapeHtml(p.state || '-') + '</small></td>'
			+ '<td>' + servicesHtml + '</td>'
			+ '<td>' + renderStatusBadge(p.status) + '</td>'
			+ '</tr>';
	}).join('');
}

function renderServicesSummary() {
	var counts = {};
	vendorProjects.forEach(function (p) {
		(p.services || []).forEach(function (s) {
			counts[s] = (counts[s] || 0) + 1;
		});
	});

	var keys = Object.keys(counts);
	var grid = document.getElementById('clientServicesGrid');
	if (!keys.length) {
		grid.innerHTML = '<div class="col-12 text-muted small">No Wari services assigned to this vendor yet.</div>';
		return;
	}

	grid.innerHTML = keys.map(function (svc) {
		var icon = SERVICE_ICONS[svc] || 'ti-check';
		var count = counts[svc];
		return '<div class="col-md-4 col-sm-6">'
			+ '<div class="service-summary-card">'
			+ '<div class="d-flex align-items-center gap-2">'
			+ '<span class="service-summary-icon"><i class="ti ' + icon + '"></i></span>'
			+ '<div><div class="fw-semibold text-dark small">' + escapeHtml(svc) + '</div>'
			+ '<small class="text-muted">Assigned service</small></div>'
			+ '</div>'
			+ '<span class="badge bg-primary-transparent text-primary rounded-pill">' + count + (count === 1 ? ' Project' : ' Projects') + '</span>'
			+ '</div>'
			+ '</div>';
	}).join('');
}

function escapeHtml(str) {
	return String(str)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

document.addEventListener('DOMContentLoaded', function () {
	activeVendor = resolveActiveVendor();
	var allProjects = getStoredList(PROJECTS_STORAGE_KEY, FALLBACK_PROJECTS);

	vendorProjects = allProjects.filter(function (p) {
		return (p.clientOrg || '').trim().toLowerCase() === (activeVendor.companyName || '').trim().toLowerCase();
	});

	renderVendorHeader(activeVendor);
	updateKpis();
	renderClientProjectsTable();
	renderServicesSummary();

	document.getElementById('clientProjectSearch').addEventListener('input', renderClientProjectsTable);
	document.getElementById('clientProjectStatusFilter').addEventListener('change', renderClientProjectsTable);
});
