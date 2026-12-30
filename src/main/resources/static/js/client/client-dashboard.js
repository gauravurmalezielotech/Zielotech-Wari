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
		vendorType: 'Event',
		state: 'Maharashtra',
		district: 'Pune',
		taluka: 'Shirur',
		startDate: '2026-12-30',
		endDate: '2027-01-03',
		paymentType: 'One Time',
		totalAmount: 250000,
		paidAmount: 100000,
		dueBalance: 150000,
		setupCost: 0,
		monthlyAmount: 0,
		services: ['Toilets Services', 'German Hanger Services', 'Medical Services', 'Security Services'],
		status: 'Planned'
	},
	{
		id: 2,
		projectName: 'Alandi Palkhi Route Units',
		projectCode: 'PRJ-2026-012',
		eventName: 'Alandi Kartiki Yatra 2026',
		clientOrg: 'Stellar Logistics',
		vendorType: 'Event',
		state: 'Maharashtra',
		district: 'Pune',
		taluka: 'Khed',
		startDate: '2026-11-28',
		endDate: '2026-12-08',
		paymentType: 'One Time',
		totalAmount: 180000,
		paidAmount: 180000,
		dueBalance: 0,
		setupCost: 0,
		monthlyAmount: 0,
		services: ['Foot Care Services', 'Toilets Services', 'Hospitality Services'],
		status: 'Completed'
	},
	{
		id: 3,
		projectName: 'Haveli Block School & Office Audit',
		projectCode: 'PRJ-2026-018',
		eventName: 'Pune ZP Clean Campus Drive',
		clientOrg: 'UrbanPulse Vendors',
		vendorType: 'Recurring',
		state: 'Maharashtra',
		district: 'Pune',
		taluka: 'Haveli',
		startDate: '2026-12-01',
		endDate: '2027-05-31',
		paymentType: 'Monthly',
		totalAmount: 0,
		paidAmount: 0,
		dueBalance: 0,
		setupCost: 35000,
		monthlyAmount: 45000,
		services: ['Toilets Services', 'Security Services'],
		status: 'Active'
	}
];

var activeVendor = null;
var vendorProjects = [];
var billingChartInstance = null;

function formatINR(amount) {
	var num = Number(amount);
	if (isNaN(num)) num = 0;
	return '\u20B9' + num.toLocaleString('en-IN', { maximumFractionDigits: 2 });
}

function formatShortDate(isoDate) {
	if (!isoDate) return '-';
	var parts = isoDate.split('-');
	if (parts.length !== 3) return isoDate;
	var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
	if (isNaN(d.getTime())) return isoDate;
	return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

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
	document.getElementById('vendorPersonName').textContent = v.clientName || 'Not provided';
	document.getElementById('vendorEmailText').textContent = v.emailId || 'Not provided';
	document.getElementById('vendorContactText').textContent = v.contactNo || 'Not provided';
	document.getElementById('vendorAddressText').textContent = v.address || 'Location not provided';

	var badge = document.getElementById('vendorStatusBadge');
	if (v.status === 'Inactive') {
		badge.className = 'badge bg-danger';
		badge.textContent = 'Inactive';
	} else {
		badge.className = 'badge bg-success';
		badge.textContent = 'Active';
	}
}

function updateKpis() {
	var totalProjects = vendorProjects.length;
	var activeOrPlanned = vendorProjects.filter(function (p) {
		return p.status === 'Active' || p.status === 'Planned';
	}).length;

	var totalContract = 0;
	var totalPaid = 0;
	var totalDue = 0;
	var totalMonthly = 0;
	var totalSetup = 0;

	var uniqueServices = new Set();
	var uniqueLocations = new Set();

	vendorProjects.forEach(function (p) {
		if (p.paymentType === 'Monthly') {
			var setup = Number(p.setupCost) || 0;
			var monthly = Number(p.monthlyAmount) || 0;
			totalSetup += setup;
			totalMonthly += monthly;
			totalContract += setup + monthly;
		} else {
			var tot = Number(p.totalAmount) || 0;
			var paid = Number(p.paidAmount) || 0;
			var due = Math.max(0, tot - paid);
			totalContract += tot;
			totalPaid += paid;
			totalDue += due;
		}

		(p.services || []).forEach(function (s) { uniqueServices.add(s); });
		if (p.taluka || p.district) {
			uniqueLocations.add((p.taluka || '') + '|' + (p.district || ''));
		}
	});

	// Row 1 DreamsPOS Dash Widgets
	document.getElementById('kpiContractValue').textContent = formatINR(totalContract);
	document.getElementById('kpiDueBalance').textContent = formatINR(totalDue);
	document.getElementById('kpiPaidAmount').textContent = formatINR(totalPaid);
	document.getElementById('kpiMonthlyRecurring').textContent = formatINR(totalMonthly) + '/mo';
	document.getElementById('kpiSetupCostSub').textContent = 'Monthly (Setup: ' + formatINR(totalSetup) + ')';

	// Row 2 DreamsPOS Colored Count Cards
	document.getElementById('kpiTotalProjects').textContent = totalProjects;
	document.getElementById('kpiActiveProjects').textContent = activeOrPlanned;
	document.getElementById('kpiServiceCount').textContent = uniqueServices.size;
	document.getElementById('kpiLocationCount').textContent = uniqueLocations.size;
}

// ==================== DREAMSPOS BAR CHART ====================

function renderBillingChart() {
	var container = document.getElementById('vendor_billing_chart');
	if (!container) return;

	if (billingChartInstance) {
		billingChartInstance.destroy();
		billingChartInstance = null;
	}

	if (typeof ApexCharts === 'undefined') {
		container.innerHTML = '<div class="text-center text-muted py-5 small">Chart library unavailable.</div>';
		return;
	}

	var filterVal = document.getElementById('chartPaymentFilter').value;
	var chartProjects = vendorProjects.filter(function (p) {
		return filterVal === 'ALL' || (p.paymentType || 'One Time') === filterVal;
	});

	if (!chartProjects.length) {
		container.innerHTML = '<div class="text-center text-muted py-5 small">No billing records for this filter.</div>';
		return;
	}

	var categories = chartProjects.map(function (p) {
		return p.projectCode || (p.projectName ? p.projectName.slice(0, 12) : 'Project');
	});

	var greenSeries = chartProjects.map(function (p) {
		return p.paymentType === 'Monthly'
			? (Number(p.setupCost) || 0)
			: (Number(p.paidAmount) || 0);
	});

	var redSeries = chartProjects.map(function (p) {
		if (p.paymentType === 'Monthly') return Number(p.monthlyAmount) || 0;
		return Math.max(0, (Number(p.totalAmount) || 0) - (Number(p.paidAmount) || 0));
	});

	// Matches DreamsPOS Purchase & Sales chart palette (#28C76F green & #EA5455 coral-red)
	var options = {
		series: [
			{ name: 'Paid / Setup', data: greenSeries },
			{ name: 'Due / Monthly', data: redSeries }
		],
		colors: ['#28C76F', '#EA5455'],
		chart: {
			type: 'bar',
			height: 290,
			toolbar: { show: false },
			zoom: { enabled: false }
		},
		plotOptions: {
			bar: {
				horizontal: false,
				borderRadius: 6,
				borderRadiusApplication: 'end',
				columnWidth: '38%'
			}
		},
		dataLabels: { enabled: false },
		stroke: { show: true, width: 2, colors: ['transparent'] },
		xaxis: {
			categories: categories,
			labels: { style: { colors: '#6B7280', fontSize: '12px' } }
		},
		yaxis: {
			labels: {
				style: { colors: '#6B7280', fontSize: '12px' },
				formatter: function (val) {
					return val >= 1000 ? '\u20B9' + (val / 1000).toFixed(0) + 'k' : '\u20B9' + val;
				}
			}
		},
		grid: { borderColor: '#E5E7EB', strokeDashArray: 4 },
		legend: { show: false },
		fill: { opacity: 1 },
		tooltip: {
			y: {
				formatter: function (val) { return formatINR(val); }
			}
		}
	};

	container.innerHTML = '';
	billingChartInstance = new ApexCharts(container, options);
	billingChartInstance.render();
}

// ==================== RIGHT CARD: ASSIGNED WARI SERVICES ====================

function renderServicesTable() {
	var counts = {};
	vendorProjects.forEach(function (p) {
		(p.services || []).forEach(function (s) {
			counts[s] = (counts[s] || 0) + 1;
		});
	});

	var keys = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; });
	var tbody = document.getElementById('clientServicesTableBody');

	if (!keys.length) {
		tbody.innerHTML = '<tr><td colspan="3" class="text-center text-muted py-4">No Wari services assigned yet.</td></tr>';
		return;
	}

	tbody.innerHTML = keys.map(function (svc, idx) {
		var icon = SERVICE_ICONS[svc] || 'ti-check';
		var count = counts[svc];
		return '<tr>'
			+ '<td>' + (idx + 1) + '</td>'
			+ '<td><div class="d-flex align-items-center">'
			+ '<span class="avatar avatar-md bg-light text-primary me-2 d-inline-flex align-items-center justify-content-center">'
			+ '<i class="ti ' + icon + ' fs-18"></i></span>'
			+ '<div><h6 class="fw-bold mb-0">' + escapeHtml(svc) + '</h6></div>'
			+ '</div></td>'
			+ '<td><span class="badge bg-primary-transparent text-primary">' + count + (count === 1 ? ' Project' : ' Projects') + '</span></td>'
			+ '</tr>';
	}).join('');
}

// ==================== BOTTOM TABLE: ASSIGNED PROJECTS ====================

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

function renderPaymentCell(p) {
	if (p.paymentType === 'Monthly') {
		return '<div class="fw-semibold text-dark">Monthly</div>'
			+ '<small class="text-muted d-block">Setup: ' + formatINR(p.setupCost) + '</small>'
			+ '<small class="text-primary fw-semibold">' + formatINR(p.monthlyAmount) + '/mo</small>';
	}
	var due = Math.max(0, (Number(p.totalAmount) || 0) - (Number(p.paidAmount) || 0));
	var dueHtml = due > 0
		? '<small class="text-danger fw-semibold">Due: ' + formatINR(due) + '</small>'
		: '<small class="text-success fw-semibold">Settled</small>';
	return '<div class="fw-semibold text-dark">One Time &bull; ' + formatINR(p.totalAmount) + '</div>' + dueHtml;
}

function renderServiceChips(services, maxVisible) {
	var list = Array.isArray(services) ? services : [];
	if (!list.length) return '<span class="text-muted small">None</span>';

	var limit = maxVisible || list.length;
	var visible = list.slice(0, limit);
	var remaining = list.length - visible.length;

	var html = visible.map(function (s) {
		var icon = SERVICE_ICONS[s] || 'ti-check';
		return '<span class="service-tag-chip"><i class="ti ' + icon + '"></i>' + escapeHtml(s) + '</span>';
	}).join(' ');

	if (remaining > 0) {
		html += ' <span class="service-tag-chip service-tag-more" title="' + escapeHtml(list.slice(limit).join(', ')) + '">+' + remaining + ' more</span>';
	}
	return '<div class="d-flex flex-wrap gap-1">' + html + '</div>';
}

function renderClientProjectsTable() {
	var query = document.getElementById('clientProjectSearch').value.trim().toLowerCase();
	var vType = document.getElementById('clientVendorTypeFilter').value;
	var pType = document.getElementById('clientPaymentTypeFilter').value;
	var status = document.getElementById('clientProjectStatusFilter').value;

	var filtered = vendorProjects.filter(function (p) {
		var svcs = Array.isArray(p.services) ? p.services : [];
		var matchesSearch = (p.projectName || '').toLowerCase().includes(query)
			|| (p.projectCode || '').toLowerCase().includes(query)
			|| (p.eventName || '').toLowerCase().includes(query)
			|| (p.taluka || '').toLowerCase().includes(query)
			|| (p.district || '').toLowerCase().includes(query)
			|| svcs.some(function (s) { return s.toLowerCase().includes(query); });
		var matchesVType = vType === 'ALL' || (p.vendorType || 'Event') === vType;
		var matchesPType = pType === 'ALL' || (p.paymentType || 'One Time') === pType;
		var matchesStatus = status === 'ALL' || p.status === status;
		return matchesSearch && matchesVType && matchesPType && matchesStatus;
	});

	var tbody = document.getElementById('clientProjectsTableBody');
	if (!filtered.length) {
		tbody.innerHTML = '<tr><td colspan="9" class="text-center text-muted py-4">'
			+ 'No projects found for <strong>' + escapeHtml(activeVendor.companyName) + '</strong>.</td></tr>';
		return;
	}

	tbody.innerHTML = filtered.map(function (p) {
		return '<tr>'
			+ '<td><label class="checkboxs"><input type="checkbox" class="row-check"><span class="checkmarks"></span></label></td>'
			+ '<td><div class="d-flex align-items-center">'
			+ '<span class="avatar avatar-md bg-light text-primary me-2 d-inline-flex align-items-center justify-content-center"><i class="ti ti-briefcase fs-18"></i></span>'
			+ '<div><h6 class="mb-0"><a href="javascript:void(0);" class="fw-bold" onclick="openClientProjectModal(' + p.id + ')">' + escapeHtml(p.projectName) + '</a></h6>'
			+ '<span class="prj-code-badge">' + escapeHtml(p.projectCode) + '</span> '
			+ '<small class="text-muted">(' + escapeHtml(p.vendorType || 'Event') + ')</small></div>'
			+ '</div></td>'
			+ '<td>' + escapeHtml(p.eventName || '-') + '</td>'
			+ '<td><div>' + escapeHtml(p.taluka || '-') + ', ' + escapeHtml(p.district || '-') + '</div><small class="text-muted">' + escapeHtml(p.state || '-') + '</small></td>'
			+ '<td><div>' + escapeHtml(formatShortDate(p.startDate)) + '</div><small class="text-muted">to ' + escapeHtml(formatShortDate(p.endDate)) + '</small></td>'
			+ '<td>' + renderPaymentCell(p) + '</td>'
			+ '<td>' + renderServiceChips(p.services, 2) + '</td>'
			+ '<td>' + renderStatusBadge(p.status) + '</td>'
			+ '<td class="action-table-data"><div class="edit-delete-action">'
			+ '<a class="me-2 p-2" href="javascript:void(0);" title="View Details" onclick="openClientProjectModal(' + p.id + ')"><i class="ti ti-eye fs-16"></i></a>'
			+ '</div></td>'
			+ '</tr>';
	}).join('');
}

function openClientProjectModal(id) {
	var p = vendorProjects.find(function (item) { return item.id === id; });
	if (!p) return;

	document.getElementById('modalProjectTitle').textContent = p.projectName + ' (' + p.projectCode + ')';

	var paymentTiles = '';
	if (p.paymentType === 'Monthly') {
		paymentTiles =
			'<div class="col-md-4"><div class="detail-tile"><small>Payment Type</small><strong>Monthly</strong></div></div>'
			+ '<div class="col-md-4"><div class="detail-tile"><small>Setup Cost</small><strong>' + formatINR(p.setupCost) + '</strong></div></div>'
			+ '<div class="col-md-4"><div class="detail-tile"><small>Monthly Amount</small><strong class="text-primary">' + formatINR(p.monthlyAmount) + ' / mo</strong></div></div>';
	} else {
		var due = Math.max(0, (Number(p.totalAmount) || 0) - (Number(p.paidAmount) || 0));
		paymentTiles =
			'<div class="col-md-3"><div class="detail-tile"><small>Payment Type</small><strong>One Time</strong></div></div>'
			+ '<div class="col-md-3"><div class="detail-tile"><small>Total Amount</small><strong>' + formatINR(p.totalAmount) + '</strong></div></div>'
			+ '<div class="col-md-3"><div class="detail-tile"><small>Paid Amount</small><strong class="text-success">' + formatINR(p.paidAmount) + '</strong></div></div>'
			+ '<div class="col-md-3"><div class="detail-tile"><small>Due Balance</small><strong class="' + (due > 0 ? 'text-danger' : 'text-success') + '">' + formatINR(due) + '</strong></div></div>';
	}

	document.getElementById('clientViewProjectBody').innerHTML =
		'<div class="row g-3">'
		+ '<div class="col-md-6"><div class="detail-tile"><small>Linked Event</small><strong>' + escapeHtml(p.eventName || '-') + '</strong></div></div>'
		+ '<div class="col-md-3"><div class="detail-tile"><small>Vendor Type</small><strong>' + escapeHtml(p.vendorType || 'Event') + '</strong></div></div>'
		+ '<div class="col-md-3"><div class="detail-tile"><small>Status</small><div>' + renderStatusBadge(p.status) + '</div></div></div>'
		+ '<div class="col-md-4"><div class="detail-tile"><small>State</small><strong>' + escapeHtml(p.state || '-') + '</strong></div></div>'
		+ '<div class="col-md-4"><div class="detail-tile"><small>District</small><strong>' + escapeHtml(p.district || '-') + '</strong></div></div>'
		+ '<div class="col-md-4"><div class="detail-tile"><small>Taluka</small><strong>' + escapeHtml(p.taluka || '-') + '</strong></div></div>'
		+ '<div class="col-md-6"><div class="detail-tile"><small>Start Date</small><strong>' + escapeHtml(formatShortDate(p.startDate)) + '</strong></div></div>'
		+ '<div class="col-md-6"><div class="detail-tile"><small>End Date</small><strong>' + escapeHtml(formatShortDate(p.endDate)) + '</strong></div></div>'
		+ paymentTiles
		+ '<div class="col-12"><div class="detail-tile"><small>Wari Services Provided</small><div class="mt-1">' + renderServiceChips(p.services) + '</div></div></div>'
		+ '</div>';

	new bootstrap.Modal(document.getElementById('client-view-project')).show();
}

function escapeHtml(str) {
	return String(str)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

document.addEventListener('DOMContentLoaded', function () {
	var modalEl = document.getElementById('client-view-project');
	if (modalEl) document.body.appendChild(modalEl);

	activeVendor = resolveActiveVendor();
	var allProjects = getStoredList(PROJECTS_STORAGE_KEY, FALLBACK_PROJECTS);

	vendorProjects = allProjects.filter(function (p) {
		return (p.clientOrg || '').trim().toLowerCase() === (activeVendor.companyName || '').trim().toLowerCase();
	});

	renderVendorHeader(activeVendor);
	updateKpis();
	renderServicesTable();
	renderClientProjectsTable();
	renderBillingChart();

	if (typeof feather !== 'undefined') {
		feather.replace();
	}

	document.getElementById('select-all').addEventListener('change', function () {
		var checked = this.checked;
		document.querySelectorAll('#clientProjectsTableBody .row-check').forEach(function (cb) {
			cb.checked = checked;
		});
	});

	document.getElementById('chartPaymentFilter').addEventListener('change', renderBillingChart);
	document.getElementById('clientProjectSearch').addEventListener('input', renderClientProjectsTable);
	document.getElementById('clientVendorTypeFilter').addEventListener('change', renderClientProjectsTable);
	document.getElementById('clientPaymentTypeFilter').addEventListener('change', renderClientProjectsTable);
	document.getElementById('clientProjectStatusFilter').addEventListener('change', renderClientProjectsTable);
});
