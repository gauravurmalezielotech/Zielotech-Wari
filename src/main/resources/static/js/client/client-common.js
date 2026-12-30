(function () {
	var KEYS = {
		VENDORS:  'zielotech_vendors_v1',
		PROJECTS: 'zielotech_projects_v1',
		ADMINS:   'zielotech_client_admins_v1',
		CITIES:   'zielotech_client_cities_v1',
		SITES:    'zielotech_client_sites_v1'
	};

	var WARI_SERVICES = [
		'Foot Care Services',
		'Toilets Services',
		'German Hanger Services',
		'Hospitality Services',
		'Medical Services',
		'Security Services'
	];

	var SERVICE_ICONS = {
		'Foot Care Services':     'ti-walk',
		'Toilets Services':       'ti-droplet',
		'German Hanger Services': 'ti-tent',
		'Hospitality Services':   'ti-coffee',
		'Medical Services':       'ti-first-aid-kit',
		'Security Services':      'ti-shield-check'
	};

	var LOCATION_DATA = {
		'Maharashtra': {
			'Pune': ['Ambegaon', 'Baramati', 'Bhor', 'Daund', 'Haveli', 'Indapur', 'Junnar', 'Khed', 'Maval', 'Mulshi', 'Pune City', 'Purandar', 'Shirur', 'Velhe'],
			'Satara': ['Jaoli', 'Karad', 'Khandala', 'Khatav', 'Koregaon', 'Mahabaleshwar', 'Man', 'Patan', 'Phaltan', 'Satara', 'Wai'],
			'Solapur': ['Akkalkot', 'Barshi', 'Karmala', 'Madha', 'Malshiras', 'Mangalvedhe', 'Mohol', 'North Solapur', 'Pandharpur', 'Sangole', 'South Solapur'],
			'Mumbai Suburban': ['Andheri', 'Borivali', 'Kurla'],
			'Thane': ['Ambarnath', 'Bhiwandi', 'Kalyan', 'Murbad', 'Shahapur', 'Thane', 'Ulhasnagar'],
			'Nashik': ['Baglan', 'Chandvad', 'Dindori', 'Igatpuri', 'Malegaon', 'Nashik', 'Niphad', 'Sinnar', 'Trimbakeshwar', 'Yeola']
		},
		'Gujarat': {
			'Ahmedabad': ['Ahmadabad City', 'Bavla', 'Daskroi', 'Dhandhuka', 'Dholka', 'Sanand', 'Viramgam'],
			'Surat': ['Bardoli', 'Chorasi', 'Kamrej', 'Mandvi', 'Olpad', 'Palsana', 'Surat City']
		},
		'Karnataka': {
			'Bengaluru Urban': ['Anekal', 'Bengaluru East', 'Bengaluru North', 'Bengaluru South', 'Yelahanka'],
			'Belagavi': ['Athani', 'Bailhongal', 'Belagavi', 'Chikkodi', 'Gokak', 'Hukkeri', 'Khanapur', 'Savadatti']
		}
	};

	var FALLBACK_VENDORS = [
		{ id: 1, companyName: 'BrightWave Supplies', clientName: 'Rajesh Kulkarni', contactNo: '+91 9823011223', emailId: 'contact@brightwave.in', address: 'Baner Road, Pune', status: 'Active', photos: ['/assets/img/company/company-01.svg'] },
		{ id: 2, companyName: 'Stellar Logistics', clientName: 'Snehal Patil', contactNo: '+91 9823044556', emailId: 'info@stellarlogistics.in', address: 'MIDC Chinchwad, Pune', status: 'Active', photos: ['/assets/img/company/company-03.svg'] }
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
			status: 'Active'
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
		}
	];

	function readList(key, fallback) {
		try {
			var raw = localStorage.getItem(key);
			if (raw) {
				var parsed = JSON.parse(raw);
				if (Array.isArray(parsed)) return parsed;
			}
		} catch (e) { /* ignore */ }
		return fallback ? fallback.slice() : [];
	}

	function writeList(key, list) {
		try {
			localStorage.setItem(key, JSON.stringify(list));
		} catch (e) { /* ignore */ }
	}

	function resolveActiveVendor() {
		var vendors = readList(KEYS.VENDORS, FALLBACK_VENDORS);
		var params = new URLSearchParams(window.location.search);
		var urlId = params.get('vendorId');
		var urlCompany = params.get('company');
		var urlName = params.get('vendorName');
		var sess = null;
		try {
			var raw = sessionStorage.getItem('activeVendorSession');
			if (raw) sess = JSON.parse(raw);
		} catch (e) { /* ignore */ }
		var srv = window.SERVER_VENDOR_CONTEXT || {};
		var targetId = urlId || (sess && sess.vendorId) || srv.vendorId;
		var targetCompany = urlCompany || (sess && sess.companyName) || srv.companyName;

		var match = null;
		if (targetId) {
			match = vendors.find(function (v) { return String(v.id) === String(targetId); });
		}
		if (!match && targetCompany) {
			match = vendors.find(function (v) { return (v.companyName || '').toLowerCase() === targetCompany.toLowerCase(); });
		}
		if (match) return match;
		if (targetCompany) {
			return { id: targetId || 0, companyName: targetCompany, clientName: urlName || (sess && sess.vendorName) || srv.vendorName || 'Vendor Admin', status: 'Active' };
		}
		return vendors[0] || { id: 0, companyName: 'Default Vendor', clientName: 'Admin', status: 'Active' };
	}

	function getVendorProjects(vendor) {
		var active = vendor || resolveActiveVendor();
		var all = readList(KEYS.PROJECTS, FALLBACK_PROJECTS);
		var company = (active.companyName || '').trim().toLowerCase();
		return all.filter(function (p) {
			return (p.clientOrg || '').trim().toLowerCase() === company;
		});
	}

	function escapeHtml(str) {
		return String(str === undefined || str === null ? '' : str)
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;');
	}

	function formatSqlDateTime(date) {
		var d = date || new Date();
		function pad(n) { return String(n).padStart(2, '0'); }
		return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
			+ ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
	}

	function formatShortDate(iso) {
		if (!iso) return '-';
		var parts = String(iso).split('-');
		if (parts.length !== 3) return iso;
		var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
		return isNaN(d.getTime()) ? iso : d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
	}

	function formatINR(num) {
		var n = Number(num);
		if (isNaN(n)) n = 0;
		return '\u20B9' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 });
	}

	function renderStatusBadge(status) {
		if (status === 'Active')    return '<span class="badge badge-success d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Active</span>';
		if (status === 'Planned')   return '<span class="badge bg-info text-white d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Planned</span>';
		if (status === 'On Hold')   return '<span class="badge bg-warning text-dark d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>On Hold</span>';
		if (status === 'Completed') return '<span class="badge bg-secondary d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Completed</span>';
		return '<span class="badge badge-danger d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>' + escapeHtml(status || 'Inactive') + '</span>';
	}

	function exportToCsv(filename, headers, rows) {
		function cell(v) {
			return '"' + String(v === undefined || v === null ? '' : v).replace(/"/g, '""') + '"';
		}
		var csv = [headers.map(cell).join(',')].concat(rows.map(function (r) { return r.map(cell).join(','); })).join('\r\n');
		var blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
		var url = URL.createObjectURL(blob);
		var a = document.createElement('a');
		a.href = url;
		a.download = filename;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		URL.revokeObjectURL(url);
	}

	function refreshAreaWiseSidebar() {
		var listEl = document.getElementById('sidebarAreaWiseList');
		if (!listEl) return;

		var vendor = resolveActiveVendor();
		var activeProjects = getVendorProjects(vendor).filter(function (p) { return p.status === 'Active'; });
		var currentId = new URLSearchParams(window.location.search).get('projectId');

		if (!activeProjects.length) {
			listEl.innerHTML = '<li><a href="/client/projects" class="text-muted">No active projects</a></li>';
			return;
		}

		listEl.innerHTML = activeProjects.map(function (p) {
			var isCurr = currentId && String(p.id) === String(currentId);
			return '<li><a href="/client/area-report?projectId=' + encodeURIComponent(p.id) + '" class="' + (isCurr ? 'active' : '') + '">'
				+ escapeHtml(p.projectName) + '</a></li>';
		}).join('');
	}

	window.CLIENT_PORTAL = {
		KEYS: KEYS,
		WARI_SERVICES: WARI_SERVICES,
		SERVICE_ICONS: SERVICE_ICONS,
		LOCATION_DATA: LOCATION_DATA,
		readList: readList,
		writeList: writeList,
		resolveActiveVendor: resolveActiveVendor,
		getVendorProjects: getVendorProjects,
		escapeHtml: escapeHtml,
		formatSqlDateTime: formatSqlDateTime,
		formatShortDate: formatShortDate,
		formatINR: formatINR,
		renderStatusBadge: renderStatusBadge,
		exportToCsv: exportToCsv,
		refreshAreaWiseSidebar: refreshAreaWiseSidebar
	};

	window.refreshAreaWiseSidebar = refreshAreaWiseSidebar;

	document.addEventListener('DOMContentLoaded', function () {
		refreshAreaWiseSidebar();
		window.addEventListener('storage', function (e) {
			if (e.key === KEYS.PROJECTS) refreshAreaWiseSidebar();
		});
	});
})();
