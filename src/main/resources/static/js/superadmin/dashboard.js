(function () {
	var KEYS = {
		VENDORS:       'zielotech_vendors_v1',
		PROJECTS:      'zielotech_projects_v1',
		SUPER_CITIES:  'zielotech_cities_v1',
		CLIENT_CITIES: 'zielotech_client_cities_v1',
		SITES:         'zielotech_client_sites_v1',
		ADMINS:        'zielotech_client_admins_v1',
		FEEDBACK:      'zielotech_vendor_feedback_v1'
	};

	// Distinct pin colors assigned per vendor
	var VENDOR_COLORS = ['#4338ca', '#059669', '#ea580c', '#0284c7', '#9333ea', '#dc2626', '#0d9488'];

	// Reference coordinates for Pune / Maharashtra cities & talukas (used when a site has no explicit lat/lng)
	var CITY_COORDS = {
		'koregaon bhima': [18.6512, 74.0604],
		'bhima koregaon': [18.6512, 74.0604],
		'perne phata':    [18.6226, 74.0419],
		'vadhu budruk':   [18.6708, 74.0357],
		'alandi':         [18.6770, 73.8965],
		'alandi devachi': [18.6770, 73.8965],
		'chakan':         [18.7606, 73.8636],
		'wagholi':        [18.5808, 73.9787],
		'loni kalbhor':   [18.4878, 74.0221],
		'shirur':         [18.8273, 74.3746],
		'khed':           [18.8548, 73.8866],
		'haveli':         [18.5204, 73.9200],
		'pune':           [18.5204, 73.8567],
		'pimpri':         [18.6298, 73.7997],
		'pandharpur':     [17.6746, 75.3237],
		'satara':         [17.6805, 74.0183],
		'nashik':         [19.9975, 73.7898],
		'mumbai':         [19.0760, 72.8777]
	};

	var FALLBACK_VENDORS = [
		{ id: 1, companyName: 'BrightWave Supplies', clientName: 'Rajesh Kulkarni', contactNo: '+91 9823011223', emailId: 'contact@brightwave.in', status: 'Active', photos: ['/assets/img/company/company-01.svg'] },
		{ id: 2, companyName: 'Stellar Logistics',   clientName: 'Snehal Patil',    contactNo: '+91 9823044556', emailId: 'info@stellarlogistics.in', status: 'Active', photos: ['/assets/img/company/company-03.svg'] },
		{ id: 3, companyName: 'UrbanPulse Vendors',  clientName: 'Amit Deshmukh',   contactNo: '+91 9823099001', emailId: 'ops@urbanpulse.in', status: 'Active', photos: ['/assets/img/company/company-05.svg'] }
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
			status: 'Active'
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
			status: 'Active'
		},
		{
			id: 3,
			projectName: 'Haveli Block School & Office Audit',
			projectCode: 'PRJ-2026-018',
			eventName: 'Pune ZP Clean Campus Drive',
			clientOrg: 'UrbanPulse Vendors',
			state: 'Maharashtra',
			district: 'Pune',
			taluka: 'Haveli',
			status: 'Active'
		}
	];

	var FALLBACK_CITIES = [
		{ id: 1, projectId: 1, cityName: 'Koregaon Bhima', projectName: 'Bhima Koregaon Core Zone Sanitation', state: 'Maharashtra', district: 'Pune', taluka: 'Shirur', status: 'Active' },
		{ id: 2, projectId: 2, cityName: 'Alandi',         projectName: 'Alandi Palkhi Route Units',           state: 'Maharashtra', district: 'Pune', taluka: 'Khed',   status: 'Active' },
		{ id: 3, projectId: 3, cityName: 'Wagholi',        projectName: 'Haveli Block School & Office Audit',  state: 'Maharashtra', district: 'Pune', taluka: 'Haveli', status: 'Active' }
	];

	var FALLBACK_SITES = [
		{
			id: 1001,
			companyName: 'BrightWave Supplies',
			projectId: 1,
			projectName: 'Bhima Koregaon Core Zone Sanitation',
			cityName: 'Koregaon Bhima',
			siteName: 'Vijay Stambh Main Gate Zone A',
			totalQty: 40,
			latitude: 18.6518,
			longitude: 74.0609,
			mapUrl: 'https://www.google.com/maps?q=18.6518,74.0609',
			status: 'Active'
		},
		{
			id: 1002,
			companyName: 'BrightWave Supplies',
			projectId: 1,
			projectName: 'Bhima Koregaon Core Zone Sanitation',
			cityName: 'Perne Phata',
			siteName: 'Perne Phata Parking Hub',
			totalQty: 25,
			latitude: 18.6226,
			longitude: 74.0419,
			mapUrl: 'https://www.google.com/maps?q=18.6226,74.0419',
			status: 'Active'
		},
		{
			id: 1003,
			companyName: 'Stellar Logistics',
			projectId: 2,
			projectName: 'Alandi Palkhi Route Units',
			cityName: 'Alandi',
			siteName: 'Indrayani Ghat North Block',
			totalQty: 30,
			latitude: 18.6776,
			longitude: 73.8971,
			mapUrl: 'https://www.google.com/maps?q=18.6776,73.8971',
			status: 'Active'
		},
		{
			id: 1004,
			companyName: 'UrbanPulse Vendors',
			projectId: 3,
			projectName: 'Haveli Block School & Office Audit',
			cityName: 'Wagholi',
			siteName: 'Wagholi Bus Stand Sector 2',
			totalQty: 18,
			latitude: 18.5812,
			longitude: 73.9793,
			mapUrl: 'https://www.google.com/maps?q=18.5812,73.9793',
			status: 'Active'
		}
	];

	var FALLBACK_FEEDBACK = [
		{ id: 1, companyName: 'BrightWave Supplies', siteName: 'Vijay Stambh Main Gate Zone A', rating: 5, comment: 'Clean units, timely water refill, and responsive on-ground staff.', reviewer: 'ZP Inspector - Shirur', date: '29 Dec 2026' },
		{ id: 2, companyName: 'BrightWave Supplies', siteName: 'Perne Phata Parking Hub',       rating: 5, comment: 'Sanitation schedule followed strictly during peak crowd hours.',  reviewer: 'Field Officer',          date: '28 Dec 2026' },
		{ id: 3, companyName: 'BrightWave Supplies', siteName: 'Vijay Stambh Main Gate Zone A', rating: 4, comment: 'Good overall maintenance; lighting near Gate 2 improved quickly.', reviewer: 'Public Feedback QR',     date: '28 Dec 2026' },
		{ id: 4, companyName: 'Stellar Logistics',   siteName: 'Indrayani Ghat North Block',    rating: 5, comment: 'Well-maintained toilets and courteous volunteers throughout yatra.', reviewer: 'Alandi Ward Lead',       date: '27 Dec 2026' },
		{ id: 5, companyName: 'Stellar Logistics',   siteName: 'Indrayani Ghat North Block',    rating: 4, comment: 'Cleanliness maintained well, minor queue during morning peak.',     reviewer: 'Public Feedback QR',     date: '26 Dec 2026' },
		{ id: 6, companyName: 'Stellar Logistics',   siteName: 'Indrayani Ghat North Block',    rating: 4, comment: 'Prompt response from supervisor for water tanker refill.',          reviewer: 'ZP Supervisor',          date: '25 Dec 2026' },
		{ id: 7, companyName: 'UrbanPulse Vendors',  siteName: 'Wagholi Bus Stand Sector 2',    rating: 5, comment: 'Spotless campus audit sites and accurate geo-tagged reporting.',    reviewer: 'Haveli Block Officer',   date: '28 Dec 2026' },
		{ id: 8, companyName: 'UrbanPulse Vendors',  siteName: 'Wagholi Bus Stand Sector 2',    rating: 3, comment: 'Service was satisfactory; evening shift handover delayed 15 mins.', reviewer: 'Site Coordinator',       date: '26 Dec 2026' }
	];

	var state = {
		vendors: [],
		projects: [],
		cities: [],
		sites: [],
		admins: [],
		feedback: []
	};

	// Map-specific multi-select filter state (empty array = all)
	var mapFilter = {
		cities: [], // normalized lowercase city names
		sites: []   // string site IDs
	};

	var mapInstance = null;
	var markersLayer = null;
	var vendorColorMap = {};
	var activeFeedbackVendorId = null;

	function esc(str) {
		return String(str === undefined || str === null ? '' : str)
			.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
	}

	function escJs(str) {
		return esc(str).replace(/'/g, "\\'");
	}

	function readList(key, fallback) {
		try {
			var raw = localStorage.getItem(key);
			if (raw) {
				var parsed = JSON.parse(raw);
				if (Array.isArray(parsed) && parsed.length) return parsed;
			}
		} catch (e) { /* ignore storage errors */ }
		return fallback ? fallback.slice() : [];
	}

	function getInitials(name) {
		var parts = String(name || 'V').trim().split(/\s+/).filter(Boolean);
		if (!parts.length) return 'VN';
		if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
		return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
	}

	function getSiteQty(s) {
		return Number(s.totalQty !== undefined ? s.totalQty : s.units) || 0;
	}

	function pctWidth(part, total) {
		if (!total) return '0%';
		return Math.min(100, Math.max(8, Math.round((part / total) * 100))) + '%';
	}

	function renderStatusBadge(status) {
		if (status === 'Active')    return '<span class="badge badge-success badge-xs">Active</span>';
		if (status === 'Planned')   return '<span class="badge bg-info text-white badge-xs">Planned</span>';
		if (status === 'On Hold')   return '<span class="badge bg-warning text-dark badge-xs">On Hold</span>';
		if (status === 'Completed') return '<span class="badge bg-secondary badge-xs">Completed</span>';
		return '<span class="badge badge-danger badge-xs">' + esc(status || 'Inactive') + '</span>';
	}

	function renderStarsHtml(rating) {
		var r = Number(rating) || 0;
		var html = '';
		for (var i = 1; i <= 5; i++) {
			if (r >= i - 0.25) {
				html += '<i class="ti ti-star-filled"></i>';
			} else if (r >= i - 0.75) {
				html += '<i class="ti ti-star-half-filled"></i>';
			} else {
				html += '<i class="ti ti-star opacity-50"></i>';
			}
		}
		return html;
	}

	function assignVendorColors() {
		vendorColorMap = {};
		state.vendors.forEach(function (v, idx) {
			if (v && v.companyName) {
				vendorColorMap[v.companyName.trim().toLowerCase()] = VENDOR_COLORS[idx % VENDOR_COLORS.length];
			}
		});
	}

	function getVendorColor(companyName) {
		var key = (companyName || '').trim().toLowerCase();
		if (vendorColorMap[key]) return vendorColorMap[key];
		var hash = 0;
		for (var i = 0; i < key.length; i++) hash = ((hash << 5) - hash) + key.charCodeAt(i);
		return VENDOR_COLORS[Math.abs(hash) % VENDOR_COLORS.length];
	}

	// ==================== VENDOR CLIENT LOGIN REDIRECT ====================

	function buildVendorLoginUrl(v) {
		var params = new URLSearchParams();
		if (v.id !== undefined && v.id !== null) params.set('vendorId', String(v.id));
		if (v.companyName) params.set('company', v.companyName);
		if (v.clientName) params.set('vendorName', v.clientName);
		return '/client/login?' + params.toString();
	}

	window.redirectToVendorLogin = function (vendorId) {
		var v = state.vendors.find(function (item) { return String(item.id) === String(vendorId); });
		if (!v) {
			window.location.href = '/client/login';
			return;
		}
		try {
			sessionStorage.setItem('activeVendorSession', JSON.stringify({
				vendorId: v.id,
				companyName: v.companyName || '',
				vendorName: v.clientName || '',
				emailId: v.emailId || ''
			}));
		} catch (e) { /* ignore */ }
		window.location.href = buildVendorLoginUrl(v);
	};

	// ==================== COORDINATE RESOLUTION FOR MAP PINS ====================

	function extractLatLngFromUrl(url) {
		if (!url) return null;
		var m = String(url).match(/(?:[?&]q=|@)(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/);
		if (m) {
			var lat = parseFloat(m[1]);
			var lng = parseFloat(m[2]);
			if (!isNaN(lat) && !isNaN(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
				return [lat, lng];
			}
		}
		return null;
	}

	function resolveSiteCoords(site, index) {
		var lat = parseFloat(site.latitude);
		var lng = parseFloat(site.longitude);
		if (!isNaN(lat) && !isNaN(lng) && (lat !== 0 || lng !== 0)) {
			return [lat, lng];
		}

		var fromUrl = extractLatLngFromUrl(site.mapUrl);
		if (fromUrl) return fromUrl;

		var cityKey = (site.cityName || '').trim().toLowerCase();
		var base = CITY_COORDS[cityKey];
		if (!base) {
			var proj = state.projects.find(function (p) {
				return String(p.id) === String(site.projectId)
					|| (p.projectName || '').trim().toLowerCase() === (site.projectName || '').trim().toLowerCase();
			});
			if (proj) {
				base = CITY_COORDS[(proj.taluka || '').trim().toLowerCase()]
					|| CITY_COORDS[(proj.district || '').trim().toLowerCase()];
			}
		}
		if (!base) base = [18.5950, 73.9450];

		var angle = (index * 137.5) * (Math.PI / 180);
		var radius = 0.004 * (1 + (index % 4));
		return [
			Number((base[0] + Math.sin(angle) * radius).toFixed(6)),
			Number((base[1] + Math.cos(angle) * radius).toFixed(6))
		];
	}

	// ==================== LOAD & SCOPE DATA ====================

	function resolveSiteVendorName(site) {
		if (site.companyName && site.companyName.trim()) return site.companyName.trim();
		var proj = state.projects.find(function (p) {
			return String(p.id) === String(site.projectId)
				|| (p.projectName || '').trim().toLowerCase() === (site.projectName || '').trim().toLowerCase();
		});
		return (proj && proj.clientOrg) ? proj.clientOrg : (state.vendors[0] ? state.vendors[0].companyName : 'Vendor');
	}

	function loadRawData() {
		state.vendors = readList(KEYS.VENDORS, FALLBACK_VENDORS);
		state.projects = readList(KEYS.PROJECTS, FALLBACK_PROJECTS);

		var superCities = readList(KEYS.SUPER_CITIES, FALLBACK_CITIES);
		var clientCities = readList(KEYS.CLIENT_CITIES, []);
		var mergedCities = superCities.slice();
		clientCities.forEach(function (cc) {
			var exists = mergedCities.some(function (sc) {
				return (sc.cityName || '').trim().toLowerCase() === (cc.cityName || '').trim().toLowerCase()
					&& (sc.projectName || '').trim().toLowerCase() === (cc.projectName || '').trim().toLowerCase();
			});
			if (!exists) mergedCities.push(cc);
		});
		state.cities = mergedCities;

		var storedSites = readList(KEYS.SITES, []);
		state.sites = (storedSites.length ? storedSites : FALLBACK_SITES).map(function (s) {
			return Object.assign({}, s, { companyName: resolveSiteVendorName(s) });
		});

		state.admins = readList(KEYS.ADMINS, []);
		state.feedback = readList(KEYS.FEEDBACK, FALLBACK_FEEDBACK);

		assignVendorColors();
	}

	function getVendorFeedbackStats(companyName) {
		var lower = (companyName || '').trim().toLowerCase();
		var items = state.feedback.filter(function (f) {
			return (f.companyName || '').trim().toLowerCase() === lower;
		});
		var count = items.length;
		if (!count) {
			return { avg: 0, count: 0, positivePct: 0, breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }, items: [] };
		}
		var sum = 0;
		var positive = 0;
		var breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
		items.forEach(function (f) {
			var r = Math.min(5, Math.max(1, Math.round(Number(f.rating) || 0)));
			sum += r;
			if (r >= 4) positive++;
			breakdown[r]++;
		});
		return {
			avg: sum / count,
			count: count,
			positivePct: Math.round((positive / count) * 100),
			breakdown: breakdown,
			items: items
		};
	}

	function populateVendorFilter() {
		var select = document.getElementById('saVendorScopeFilter');
		var prev = select.value || 'ALL';
		var names = [];

		state.vendors.forEach(function (v) {
			if (v.companyName && names.indexOf(v.companyName) === -1) names.push(v.companyName);
		});
		state.projects.forEach(function (p) {
			if (p.clientOrg && names.indexOf(p.clientOrg) === -1) names.push(p.clientOrg);
		});
		names.sort();

		select.innerHTML = '<option value="ALL">All Vendors (Enterprise)</option>' + names.map(function (n) {
			return '<option value="' + esc(n) + '">' + esc(n) + '</option>';
		}).join('');
		select.value = names.indexOf(prev) !== -1 ? prev : 'ALL';
	}

	function getScopedData() {
		var scope = document.getElementById('saVendorScopeFilter').value || 'ALL';
		if (scope === 'ALL') {
			return {
				scope: 'ALL',
				vendors: state.vendors,
				projects: state.projects,
				cities: state.cities,
				sites: state.sites,
				admins: state.admins,
				feedback: state.feedback
			};
		}

		var lowerScope = scope.trim().toLowerCase();
		var scopedVendors = state.vendors.filter(function (v) {
			return (v.companyName || '').trim().toLowerCase() === lowerScope;
		});
		var scopedProjects = state.projects.filter(function (p) {
			return (p.clientOrg || '').trim().toLowerCase() === lowerScope;
		});
		var projIds = new Set(scopedProjects.map(function (p) { return String(p.id); }));
		var projNames = new Set(scopedProjects.map(function (p) { return (p.projectName || '').trim().toLowerCase(); }));

		var scopedCities = state.cities.filter(function (c) {
			return (c.projectId !== undefined && projIds.has(String(c.projectId)))
				|| projNames.has((c.projectName || '').trim().toLowerCase());
		});
		var scopedSites = state.sites.filter(function (s) {
			return (s.companyName || '').trim().toLowerCase() === lowerScope
				|| projIds.has(String(s.projectId))
				|| projNames.has((s.projectName || '').trim().toLowerCase());
		});
		var scopedAdmins = state.admins.filter(function (a) {
			return (a.companyName || '').trim().toLowerCase() === lowerScope;
		});
		var scopedFeedback = state.feedback.filter(function (f) {
			return (f.companyName || '').trim().toLowerCase() === lowerScope;
		});

		return {
			scope: scope,
			vendors: scopedVendors,
			projects: scopedProjects,
			cities: scopedCities,
			sites: scopedSites,
			admins: scopedAdmins,
			feedback: scopedFeedback
		};
	}

	// ==================== HERO & ROW 1 KPIs ====================

	function renderHeroAndKpis(data) {
		var activeVendors  = data.vendors.filter(function (v) { return v.status !== 'Inactive'; }).length;
		var activeProjects = data.projects.filter(function (p) { return p.status === 'Active'; }).length;
		var activeSites    = data.sites.filter(function (s) { return s.status !== 'Inactive'; });
		var totalQty       = activeSites.reduce(function (sum, s) { return sum + getSiteQty(s); }, 0);
		var uniqueEvents   = new Set(data.projects.map(function (p) { return p.eventName; }).filter(Boolean));

		var fbCount = data.feedback.length;
		var fbAvg = fbCount
			? (data.feedback.reduce(function (sum, f) { return sum + (Number(f.rating) || 0); }, 0) / fbCount)
			: 0;

		document.getElementById('saScopeBadge').innerHTML = data.scope === 'ALL'
			? '<i class="ti ti-world"></i>All Organizations'
			: '<i class="ti ti-building-store"></i>' + esc(data.scope);
		document.getElementById('saHeroSummaryText').textContent =
			'Tracking ' + activeSites.length + ' active map ' + (activeSites.length === 1 ? 'site' : 'sites')
			+ ' across ' + data.vendors.length + ' ' + (data.vendors.length === 1 ? 'vendor' : 'vendors')
			+ ' with ' + fbAvg.toFixed(1) + ' / 5.0 average feedback rating.';

		document.getElementById('heroEventsCount').textContent = uniqueEvents.size;
		document.getElementById('heroCitiesCount').textContent = data.cities.length;
		document.getElementById('heroAdminsCount').textContent = data.admins.length;
		document.getElementById('heroVendorBtnCount').textContent = state.vendors.length;

		document.getElementById('kpiTotalVendors').textContent = data.vendors.length;
		document.getElementById('kpiActiveVendorsPill').textContent = activeVendors + ' Active';
		document.getElementById('kpiVendorsBar').style.width = pctWidth(activeVendors, data.vendors.length);

		document.getElementById('kpiTotalProjects').textContent = data.projects.length;
		document.getElementById('kpiActiveProjectsPill').textContent = activeProjects + ' Active';
		document.getElementById('kpiProjectsBar').style.width = pctWidth(activeProjects, data.projects.length);

		document.getElementById('kpiActiveSites').textContent = activeSites.length;
		document.getElementById('kpiTotalQtyPill').textContent = totalQty.toLocaleString('en-IN') + ' Units';
		document.getElementById('kpiSitesBar').style.width = pctWidth(activeSites.length, data.sites.length);

		document.getElementById('kpiAvgRating').textContent = fbAvg.toFixed(1);
		document.getElementById('kpiTotalReviewsPill').textContent = fbCount + (fbCount === 1 ? ' Review' : ' Reviews');
		document.getElementById('kpiRatingBar').style.width = Math.min(100, Math.round((fbAvg / 5) * 100)) + '%';
	}

	// ==================== ACTIVE SITE LOCATIONS MAP + CITY/SITE MULTI-SELECT ====================

	function ensureMapInitialized() {
		if (mapInstance || typeof L === 'undefined') return;
		var container = document.getElementById('saActiveSitesMap');
		if (!container) return;

		mapInstance = L.map('saActiveSitesMap', {
			center: [18.6100, 73.9600],
			zoom: 11,
			scrollWheelZoom: true
		});

		L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
			maxZoom: 19,
			attribution: '&copy; OpenStreetMap contributors'
		}).addTo(mapInstance);

		markersLayer = L.layerGroup().addTo(mapInstance);
	}

	function createVendorPinIcon(color) {
		return L.divIcon({
			className: 'sa-custom-pin-wrap',
			html: '<div style="position:relative;">'
				+ '<span class="sa-map-pin-pulse" style="background:' + color + ';"></span>'
				+ '<div class="sa-map-pin" style="background:' + color + ';">'
				+ '<i class="ti ti-map-pin-filled"></i>'
				+ '</div></div>',
			iconSize: [34, 42],
			iconAnchor: [17, 38],
			popupAnchor: [0, -34],
			tooltipAnchor: [0, 4]
		});
	}

	function renderMapVendorLegend(currentScope) {
		var legend = document.getElementById('saMapVendorLegend');
		if (!legend) return;

		var allSelected = currentScope === 'ALL';
		var html = '<button type="button" class="sa-vendor-pin-chip ' + (allSelected ? 'is-selected' : '') + '" onclick="selectVendorScope(\'ALL\')">'
			+ '<i class="ti ti-world text-primary"></i><span>All Vendors</span></button>';

		state.vendors.forEach(function (v) {
			var color = getVendorColor(v.companyName);
			var activeCount = state.sites.filter(function (s) {
				return s.status !== 'Inactive'
					&& (s.companyName || '').trim().toLowerCase() === (v.companyName || '').trim().toLowerCase();
			}).length;
			var isSel = currentScope !== 'ALL' && currentScope.toLowerCase() === (v.companyName || '').toLowerCase();

			html += '<button type="button" class="sa-vendor-pin-chip ' + (isSel ? 'is-selected' : '') + '" onclick="selectVendorScope(\'' + escJs(v.companyName) + '\')">'
				+ '<span class="sa-vendor-dot" style="background:' + color + ';"></span>'
				+ '<span>' + esc(v.companyName) + '</span>'
				+ '<span class="badge bg-light text-dark border rounded-pill">' + activeCount + '</span>'
				+ '</button>';
		});

		legend.innerHTML = html;
	}

	window.selectVendorScope = function (vendorName) {
		var select = document.getElementById('saVendorScopeFilter');
		if (select) {
			select.value = vendorName || 'ALL';
			mapFilter.cities = [];
			mapFilter.sites = [];
			document.getElementById('saMapCitySearch').value = '';
			document.getElementById('saMapSiteSearch').value = '';
			renderDashboard();
		}
	};

	function getAvailableMapCities(vendorActiveSites) {
		var cityMap = {};
		vendorActiveSites.forEach(function (s) {
			var raw = (s.cityName || '').trim();
			if (!raw) return;
			var key = raw.toLowerCase();
			if (!cityMap[key]) {
				cityMap[key] = { key: key, name: raw, count: 0 };
			}
			cityMap[key].count++;
		});
		return Object.keys(cityMap).map(function (k) { return cityMap[k]; })
			.sort(function (a, b) { return a.name.localeCompare(b.name); });
	}

	function getCityFilteredSites(vendorActiveSites) {
		if (!mapFilter.cities.length) return vendorActiveSites;
		return vendorActiveSites.filter(function (s) {
			return mapFilter.cities.indexOf((s.cityName || '').trim().toLowerCase()) !== -1;
		});
	}

	function getFinalMapSites(vendorActiveSites) {
		var byCity = getCityFilteredSites(vendorActiveSites);
		if (!mapFilter.sites.length) return byCity;
		return byCity.filter(function (s) {
			return mapFilter.sites.indexOf(String(s.id)) !== -1;
		});
	}

	function renderMapCityDropdown(availableCities) {
		var q = (document.getElementById('saMapCitySearch').value || '').trim().toLowerCase();
		var listEl = document.getElementById('saMapCityList');
		var filtered = availableCities.filter(function (c) {
			return c.name.toLowerCase().includes(q);
		});

		if (!filtered.length) {
			listEl.innerHTML = '<div class="text-center text-muted py-3 small">No matching cities</div>';
		} else {
			listEl.innerHTML = filtered.map(function (c) {
				var checked = mapFilter.cities.indexOf(c.key) !== -1;
				return '<label class="sa-ms-option">'
					+ '<span class="d-inline-flex align-items-center gap-2 overflow-hidden">'
					+ '<input type="checkbox" ' + (checked ? 'checked' : '') + ' onchange="toggleMapCityFilter(\'' + escJs(c.key) + '\', this.checked)">'
					+ '<span class="text-truncate fw-medium">' + esc(c.name) + '</span>'
					+ '</span>'
					+ '<span class="badge bg-light text-dark border rounded-pill">' + c.count + '</span>'
					+ '</label>';
			}).join('');
		}

		// Update button label
		var btn = document.getElementById('saMapCityDropdownBtn');
		var labelEl = document.getElementById('saMapCityBtnLabel');
		if (!availableCities.length) {
			labelEl.textContent = 'No Cities';
			btn.classList.remove('has-selection');
		} else if (!mapFilter.cities.length) {
			labelEl.textContent = 'All Cities (' + availableCities.length + ')';
			btn.classList.remove('has-selection');
		} else if (mapFilter.cities.length === 1) {
			var found = availableCities.find(function (c) { return c.key === mapFilter.cities[0]; });
			labelEl.textContent = 'City: ' + (found ? found.name : mapFilter.cities[0]);
			btn.classList.add('has-selection');
		} else {
			labelEl.textContent = 'Cities: ' + mapFilter.cities.length + ' selected';
			btn.classList.add('has-selection');
		}
	}

	function renderMapSiteDropdown(cityMatchedSites, currentScope) {
		var q = (document.getElementById('saMapSiteSearch').value || '').trim().toLowerCase();
		var listEl = document.getElementById('saMapSiteList');
		var filtered = cityMatchedSites.filter(function (s) {
			return (s.siteName || '').toLowerCase().includes(q)
				|| (s.cityName || '').toLowerCase().includes(q)
				|| (s.companyName || '').toLowerCase().includes(q);
		});

		if (!filtered.length) {
			listEl.innerHTML = '<div class="text-center text-muted py-3 small">No matching active sites</div>';
		} else {
			listEl.innerHTML = filtered.map(function (s) {
				var sid = String(s.id);
				var checked = mapFilter.sites.indexOf(sid) !== -1;
				var color = getVendorColor(s.companyName);
				return '<label class="sa-ms-option">'
					+ '<span class="d-inline-flex align-items-center gap-2 overflow-hidden">'
					+ '<input type="checkbox" ' + (checked ? 'checked' : '') + ' onchange="toggleMapSiteFilter(\'' + escJs(sid) + '\', this.checked)">'
					+ '<span class="overflow-hidden">'
					+ '<span class="d-block text-truncate fw-medium">' + esc(s.siteName || 'Active Site') + '</span>'
					+ '<span class="sa-ms-subtext text-truncate">'
					+ '<span class="sa-vendor-dot me-1" style="background:' + color + ';width:6px;height:6px;"></span>'
					+ esc(s.cityName || '-') + (currentScope === 'ALL' ? ' &bull; ' + esc(s.companyName || '') : '')
					+ '</span>'
					+ '</span>'
					+ '</span>'
					+ '<span class="badge bg-light text-dark border rounded-pill flex-shrink-0">' + getSiteQty(s) + '</span>'
					+ '</label>';
			}).join('');
		}

		// Update button label
		var btn = document.getElementById('saMapSiteDropdownBtn');
		var labelEl = document.getElementById('saMapSiteBtnLabel');
		if (!cityMatchedSites.length) {
			labelEl.textContent = 'No Sites';
			btn.classList.remove('has-selection');
		} else if (!mapFilter.sites.length) {
			labelEl.textContent = 'All Sites (' + cityMatchedSites.length + ')';
			btn.classList.remove('has-selection');
		} else if (mapFilter.sites.length === 1) {
			var found = cityMatchedSites.find(function (s) { return String(s.id) === mapFilter.sites[0]; });
			labelEl.textContent = 'Site: ' + (found ? found.siteName : '1 selected');
			btn.classList.add('has-selection');
		} else {
			labelEl.textContent = 'Sites: ' + mapFilter.sites.length + ' selected';
			btn.classList.add('has-selection');
		}
	}

	function renderActiveFilterTags(availableCities, cityMatchedSites) {
		var tagsEl = document.getElementById('saMapActiveFilterTags');
		var clearBtn = document.getElementById('saMapClearFiltersBtn');
		var hasAny = mapFilter.cities.length > 0 || mapFilter.sites.length > 0;

		clearBtn.classList.toggle('d-none', !hasAny);
		clearBtn.classList.toggle('d-inline-flex', hasAny);

		if (!hasAny) {
			tagsEl.classList.add('d-none');
			tagsEl.classList.remove('d-flex');
			tagsEl.innerHTML = '';
			return;
		}

		var pills = [];
		mapFilter.cities.forEach(function (cKey) {
			var cObj = availableCities.find(function (x) { return x.key === cKey; });
			var label = cObj ? cObj.name : cKey;
			pills.push('<span class="sa-filter-tag"><i class="ti ti-map-2 fs-12"></i>' + esc(label)
				+ '<button type="button" class="sa-filter-tag-remove" title="Remove city" onclick="removeMapCityTag(\'' + escJs(cKey) + '\')">&times;</button></span>');
		});
		mapFilter.sites.forEach(function (sid) {
			var sObj = cityMatchedSites.find(function (x) { return String(x.id) === sid; });
			var label = sObj ? sObj.siteName : sid;
			pills.push('<span class="sa-filter-tag tag-site"><i class="ti ti-map-pin fs-12"></i>' + esc(label)
				+ '<button type="button" class="sa-filter-tag-remove" title="Remove site" onclick="removeMapSiteTag(\'' + escJs(sid) + '\')">&times;</button></span>');
		});

		tagsEl.innerHTML = pills.join('');
		tagsEl.classList.remove('d-none');
		tagsEl.classList.add('d-flex');
	}

	function plotMapMarkers(visibleSites, data) {
		document.getElementById('saMapActiveCountPill').textContent =
			visibleSites.length + (visibleSites.length === 1 ? ' Active Pin' : ' Active Pins');

		var scopeText = data.scope === 'ALL' ? 'all vendors' : data.scope;
		var filterParts = [];
		if (mapFilter.cities.length) filterParts.push(mapFilter.cities.length + (mapFilter.cities.length === 1 ? ' city' : ' cities'));
		if (mapFilter.sites.length) filterParts.push(mapFilter.sites.length + (mapFilter.sites.length === 1 ? ' site' : ' sites'));
		document.getElementById('saMapFooterInfo').textContent =
			'Showing ' + visibleSites.length + ' active site' + (visibleSites.length === 1 ? '' : 's')
			+ ' for ' + scopeText
			+ (filterParts.length ? ' (filtered by ' + filterParts.join(' & ') + ')' : '');

		ensureMapInitialized();
		if (!mapInstance || !markersLayer) return;

		markersLayer.clearLayers();
		var bounds = [];

		visibleSites.forEach(function (site, idx) {
			var coords = resolveSiteCoords(site, idx);
			var vendorName = site.companyName || 'Vendor';
			var color = getVendorColor(vendorName);
			var vendorObj = state.vendors.find(function (v) {
				return (v.companyName || '').trim().toLowerCase() === vendorName.trim().toLowerCase();
			});
			var fbStats = getVendorFeedbackStats(vendorName);
			var gmapsUrl = (site.mapUrl && /^https?:\/\//i.test(site.mapUrl))
				? site.mapUrl
				: ('https://www.google.com/maps?q=' + coords[0] + ',' + coords[1]);

			var popupHtml =
				'<div class="sa-popup-head" style="background:' + color + ';">'
				+ '<div class="fw-bold" style="font-size: 0.86rem;">' + esc(site.siteName) + '</div>'
				+ '<div style="font-size: 0.72rem; opacity: 0.92;"><i class="ti ti-building-store me-1"></i>' + esc(vendorName) + '</div>'
				+ '</div>'
				+ '<div class="sa-popup-body">'
				+ '<div class="mb-1"><strong>Project:</strong> ' + esc(site.projectName || '-') + '</div>'
				+ '<div class="mb-1"><strong>City:</strong> ' + esc(site.cityName || '-') + ' &bull; <strong>Qty:</strong> ' + getSiteQty(site) + ' units</div>'
				+ '<div class="mb-2 d-flex align-items-center gap-1"><strong>Vendor Rating:</strong> '
				+ '<span class="text-warning fw-bold">' + (fbStats.count ? fbStats.avg.toFixed(1) + ' \u2605' : 'No ratings') + '</span>'
				+ (fbStats.count ? '<span class="text-muted">(' + fbStats.count + ')</span>' : '')
				+ '</div>'
				+ '<div class="d-flex align-items-center gap-2 pt-2 border-top">'
				+ '<a href="' + esc(gmapsUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-outline-primary py-1 px-2 flex-fill" style="font-size:0.72rem;">'
				+ '<i class="ti ti-external-link me-1"></i>Google Maps</a>'
				+ (vendorObj ? '<button type="button" class="btn btn-sm btn-primary py-1 px-2 flex-fill" style="font-size:0.72rem;" onclick="redirectToVendorLogin(' + vendorObj.id + ')"><i class="ti ti-login me-1"></i>Login</button>' : '')
				+ '</div>'
				+ '</div>';

			var labelHtml = '<span class="sa-map-label-inner" title="' + esc(site.siteName || 'Active Site') + '">'
				+ '<span class="sa-vendor-dot" style="background:' + color + ';width:7px;height:7px;"></span>'
				+ '<span class="sa-map-label-text">' + esc(site.siteName || 'Active Site') + '</span>'
				+ '</span>';

			var marker = L.marker(coords, { icon: createVendorPinIcon(color) })
				.bindTooltip(labelHtml, {
					permanent: true,
					direction: 'bottom',
					offset: [0, 4],
					interactive: true,
					className: 'sa-site-map-label'
				})
				.bindPopup(popupHtml);
			markersLayer.addLayer(marker);
			bounds.push(coords);
		});

		setTimeout(function () {
			if (!mapInstance) return;
			mapInstance.invalidateSize();
			if (bounds.length === 1) {
				mapInstance.setView(bounds[0], 15);
			} else if (bounds.length > 1) {
				mapInstance.fitBounds(bounds, { padding: [55, 55], maxZoom: 14 });
			} else {
				mapInstance.setView([18.6100, 73.9600], 11);
			}
		}, 120);
	}

	function renderActiveSitesMap(data, options) {
		var opts = options || {};
		renderMapVendorLegend(data.scope);

		// Update filter bar vendor scope indicator
		var filterBar = document.getElementById('saMapFilterBar');
		var scopePill = document.getElementById('saMapFilterScopePill');
		if (data.scope === 'ALL') {
			filterBar.classList.remove('is-vendor-focused');
			scopePill.innerHTML = '<i class="ti ti-filter"></i><span>All Vendors</span>';
		} else {
			var vColor = getVendorColor(data.scope);
			filterBar.classList.add('is-vendor-focused');
			scopePill.innerHTML = '<span class="sa-vendor-dot" style="background:' + vColor + ';width:8px;height:8px;"></span><span>' + esc(data.scope) + '</span>';
		}

		var vendorActiveSites = data.sites.filter(function (s) { return s.status !== 'Inactive'; });
		var availableCities = getAvailableMapCities(vendorActiveSites);

		// Prune stale city selections that don't exist in current vendor scope
		var validCityKeys = availableCities.map(function (c) { return c.key; });
		mapFilter.cities = mapFilter.cities.filter(function (k) { return validCityKeys.indexOf(k) !== -1; });

		// Cascade: sites available depend on selected cities (or all if no city selected)
		var cityMatchedSites = getCityFilteredSites(vendorActiveSites);
		var validSiteIds = cityMatchedSites.map(function (s) { return String(s.id); });
		mapFilter.sites = mapFilter.sites.filter(function (id) { return validSiteIds.indexOf(id) !== -1; });

		if (!opts.skipCityList) {
			renderMapCityDropdown(availableCities);
		} else {
			// Update only button text when toggling inside open city menu
			renderMapCityDropdown(availableCities);
		}
		if (!opts.skipSiteList) {
			renderMapSiteDropdown(cityMatchedSites, data.scope);
		}

		renderActiveFilterTags(availableCities, cityMatchedSites);

		var finalSites = getFinalMapSites(vendorActiveSites);
		plotMapMarkers(finalSites, data);
	}

	window.toggleMapCityFilter = function (cityKey, checked) {
		var idx = mapFilter.cities.indexOf(cityKey);
		if (checked && idx === -1) mapFilter.cities.push(cityKey);
		if (!checked && idx !== -1) mapFilter.cities.splice(idx, 1);
		renderActiveSitesMap(getScopedData());
	};

	window.toggleMapSiteFilter = function (siteId, checked) {
		var idx = mapFilter.sites.indexOf(siteId);
		if (checked && idx === -1) mapFilter.sites.push(siteId);
		if (!checked && idx !== -1) mapFilter.sites.splice(idx, 1);
		renderActiveSitesMap(getScopedData());
	};

	window.removeMapCityTag = function (cityKey) {
		mapFilter.cities = mapFilter.cities.filter(function (k) { return k !== cityKey; });
		renderActiveSitesMap(getScopedData());
	};

	window.removeMapSiteTag = function (siteId) {
		mapFilter.sites = mapFilter.sites.filter(function (id) { return id !== siteId; });
		renderActiveSitesMap(getScopedData());
	};

	// ==================== VENDOR FEEDBACK & RATINGS PANEL ====================

	function renderStarBreakdown(containerEl, breakdown, total) {
		var html = '';
		for (var star = 5; star >= 1; star--) {
			var count = breakdown[star] || 0;
			var pct = total > 0 ? Math.round((count / total) * 100) : 0;
			html += '<div class="sa-star-row">'
				+ '<span class="fw-semibold text-dark" style="width: 28px;">' + star + ' <i class="ti ti-star-filled text-warning"></i></span>'
				+ '<div class="sa-star-track"><div class="sa-star-fill" style="width:' + pct + '%;"></div></div>'
				+ '<span class="text-muted text-end" style="width: 46px;">' + count + ' (' + pct + '%)</span>'
				+ '</div>';
		}
		containerEl.innerHTML = html;
	}

	function renderFeedbackPanel(data) {
		document.getElementById('saFeedbackScopeLabel').textContent = data.scope === 'ALL'
			? 'Ratings received across all vendors'
			: 'Feedback score for ' + data.scope;

		var items = data.feedback;
		var total = items.length;
		var sum = 0;
		var positive = 0;
		var breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

		items.forEach(function (f) {
			var r = Math.min(5, Math.max(1, Math.round(Number(f.rating) || 0)));
			sum += r;
			if (r >= 4) positive++;
			breakdown[r]++;
		});

		var avg = total ? (sum / total) : 0;
		var posPct = total ? Math.round((positive / total) * 100) : 0;

		document.getElementById('saOverallRatingScore').textContent = avg.toFixed(1);
		document.getElementById('saOverallStars').innerHTML = renderStarsHtml(avg);
		document.getElementById('saOverallReviewCount').textContent = total + (total === 1 ? ' feedback rating' : ' feedback ratings');
		document.getElementById('saPositivePct').textContent = posPct + '%';

		renderStarBreakdown(document.getElementById('saStarBreakdownList'), breakdown, total);

		var listEl = document.getElementById('saVendorRatingsList');
		var vendorsToShow = data.vendors.length ? data.vendors : state.vendors;
		if (!vendorsToShow.length) {
			listEl.innerHTML = '<div class="text-center text-muted py-3 small">No vendors found.</div>';
			return;
		}

		listEl.innerHTML = vendorsToShow.map(function (v) {
			var stats = getVendorFeedbackStats(v.companyName);
			var color = getVendorColor(v.companyName);
			var activeSitesCount = state.sites.filter(function (s) {
				return s.status !== 'Inactive'
					&& (s.companyName || '').trim().toLowerCase() === (v.companyName || '').trim().toLowerCase();
			}).length;

			return '<div class="sa-vendor-rating-card" onclick="openVendorFeedbackModal(' + v.id + ')">'
				+ '<div class="d-flex align-items-center justify-content-between gap-2">'
				+ '<div class="d-flex align-items-center gap-2 overflow-hidden">'
				+ '<span class="sa-vendor-dot" style="background:' + color + ';width:11px;height:11px;"></span>'
				+ '<div class="overflow-hidden">'
				+ '<div class="fw-bold text-dark small text-truncate">' + esc(v.companyName) + '</div>'
				+ '<small class="text-muted" style="font-size:0.71rem;">' + stats.count + ' feedback' + (stats.count === 1 ? '' : 's') + ' &bull; ' + activeSitesCount + ' active ' + (activeSitesCount === 1 ? 'site' : 'sites') + '</small>'
				+ '</div></div>'
				+ '<div class="text-end flex-shrink-0">'
				+ '<span class="sa-rating-badge"><i class="ti ti-star-filled text-warning"></i>' + stats.avg.toFixed(1) + '</span>'
				+ '<div class="text-warning" style="font-size: 0.7rem; margin-top: 2px;">' + renderStarsHtml(stats.avg) + '</div>'
				+ '</div>'
				+ '</div>'
				+ '</div>';
		}).join('');
	}

	window.openVendorFeedbackModal = function (vendorId) {
		var v = state.vendors.find(function (item) { return String(item.id) === String(vendorId); });
		if (!v) return;
		activeFeedbackVendorId = v.id;

		var stats = getVendorFeedbackStats(v.companyName);
		document.getElementById('vfModalTitle').textContent = v.companyName + ' — Feedback Ratings';
		document.getElementById('vfModalSub').textContent = (v.clientName || 'Vendor Admin') + ' • ' + stats.positivePct + '% positive field ratings';
		document.getElementById('vfModalScore').textContent = stats.avg.toFixed(1);
		document.getElementById('vfModalStars').innerHTML = renderStarsHtml(stats.avg);
		document.getElementById('vfModalCount').textContent = stats.count + (stats.count === 1 ? ' rating received' : ' ratings received');

		renderStarBreakdown(document.getElementById('vfModalBreakdown'), stats.breakdown, stats.count);

		var reviewsEl = document.getElementById('vfModalReviewsList');
		if (!stats.items.length) {
			reviewsEl.innerHTML = '<div class="text-center text-muted py-4 small">No feedback entries recorded for this vendor yet.</div>';
		} else {
			reviewsEl.innerHTML = stats.items.map(function (f) {
				return '<div class="sa-review-card">'
					+ '<div class="d-flex align-items-center justify-content-between gap-2 mb-1">'
					+ '<div class="fw-semibold text-dark small"><i class="ti ti-map-pin text-primary me-1"></i>' + esc(f.siteName || 'Field Site') + '</div>'
					+ '<span class="sa-rating-badge"><i class="ti ti-star-filled text-warning"></i>' + Number(f.rating).toFixed(1) + '</span>'
					+ '</div>'
					+ '<p class="mb-1 small text-muted">' + esc(f.comment || 'No remarks provided.') + '</p>'
					+ '<div class="d-flex justify-content-between align-items-center" style="font-size:0.72rem;">'
					+ '<span class="text-dark fw-medium"><i class="ti ti-user me-1 text-muted"></i>' + esc(f.reviewer || 'Field Reviewer') + '</span>'
					+ '<span class="text-muted">' + esc(f.date || '-') + '</span>'
					+ '</div></div>';
			}).join('');
		}

		new bootstrap.Modal(document.getElementById('vendorFeedbackModal')).show();
	};

	// ==================== OPERATIONAL LISTS ====================

	function renderRecentProjects(data) {
		var container = document.getElementById('saRecentProjectsList');
		var list = data.projects.slice(0, 5);
		if (!list.length) {
			container.innerHTML = '<div class="text-center text-muted py-5 small">No projects found.</div>';
			return;
		}

		container.innerHTML = list.map(function (p) {
			var pSites = state.sites.filter(function (s) {
				return s.status !== 'Inactive' && (String(s.projectId) === String(p.id) || (s.projectName || '').toLowerCase() === (p.projectName || '').toLowerCase());
			});
			var pQty = pSites.reduce(function (sum, s) { return sum + getSiteQty(s); }, 0);

			return '<div class="sa-list-item">'
				+ '<div class="d-flex align-items-center gap-2 overflow-hidden">'
				+ '<span class="sa-list-avatar"><i class="ti ti-briefcase fs-17"></i></span>'
				+ '<div class="overflow-hidden">'
				+ '<div class="fw-semibold text-dark small text-truncate">' + esc(p.projectName) + '</div>'
				+ '<div class="d-flex align-items-center gap-1 flex-wrap mt-1">'
				+ '<span class="sa-code-tag">' + esc(p.projectCode || '-') + '</span>'
				+ '<small class="text-muted text-truncate">' + esc(p.clientOrg || '-') + '</small>'
				+ '</div></div></div>'
				+ '<div class="text-end flex-shrink-0">'
				+ '<div class="fw-bold text-dark small">' + pSites.length + ' Active ' + (pSites.length === 1 ? 'Site' : 'Sites') + '</div>'
				+ '<div class="d-flex align-items-center justify-content-end gap-1 mt-1">'
				+ '<small class="text-muted" style="font-size: 10.5px;">' + pQty + ' qty</small>'
				+ renderStatusBadge(p.status)
				+ '</div></div>'
				+ '</div>';
		}).join('');
	}

	function renderVendorsList(data) {
		var container = document.getElementById('saVendorsList');
		var list = data.vendors.slice(0, 5);
		if (!list.length) {
			container.innerHTML = '<div class="text-center text-muted py-5 small">No vendors registered.</div>';
			return;
		}

		container.innerHTML = list.map(function (v) {
			var stats = getVendorFeedbackStats(v.companyName);
			var avatarInner = (v.photos && v.photos.length)
				? '<img src="' + esc(v.photos[0]) + '" alt="logo" onerror="this.remove();">'
				: esc(getInitials(v.companyName));

			return '<div class="sa-list-item">'
				+ '<div class="d-flex align-items-center gap-2 overflow-hidden">'
				+ '<span class="sa-list-avatar">' + avatarInner + '</span>'
				+ '<div class="overflow-hidden">'
				+ '<a href="javascript:void(0);" class="fw-semibold text-dark small text-truncate d-block" onclick="redirectToVendorLogin(' + v.id + ')">' + esc(v.companyName) + '</a>'
				+ '<small class="text-muted d-block text-truncate">' + esc(v.clientName || 'Admin') + ' &bull; <span class="text-warning fw-bold">' + stats.avg.toFixed(1) + ' \u2605</span> (' + stats.count + ')</small>'
				+ '</div></div>'
				+ '<div class="d-flex align-items-center gap-2 flex-shrink-0">'
				+ renderStatusBadge(v.status || 'Active')
				+ '<button type="button" class="sa-login-pill-btn" onclick="redirectToVendorLogin(' + v.id + ')" title="Open Vendor Client Login">'
				+ '<i class="ti ti-login"></i><span>Login</span>'
				+ '</button>'
				+ '</div>'
				+ '</div>';
		}).join('');
	}

	function renderCitiesCoverage(data) {
		var container = document.getElementById('saCitiesCoverageList');
		var list = data.cities.slice(0, 5);
		if (!list.length) {
			container.innerHTML = '<div class="text-center text-muted py-5 small">No cities mapped yet.</div>';
			return;
		}

		container.innerHTML = list.map(function (c) {
			var cNameLower = (c.cityName || '').trim().toLowerCase();
			var cSites = data.sites.filter(function (s) {
				return s.status !== 'Inactive' && (s.cityName || '').trim().toLowerCase() === cNameLower;
			});
			var cQty = cSites.reduce(function (sum, s) { return sum + getSiteQty(s); }, 0);

			return '<div class="sa-list-item">'
				+ '<div class="d-flex align-items-center gap-2 overflow-hidden">'
				+ '<span class="sa-list-avatar"><i class="ti ti-map-pin fs-17"></i></span>'
				+ '<div class="overflow-hidden">'
				+ '<div class="fw-semibold text-dark small text-truncate">' + esc(c.cityName) + '</div>'
				+ '<small class="text-muted d-block text-truncate">' + esc(c.projectName || '-') + ' &bull; ' + esc(c.taluka || '-') + ', ' + esc(c.district || '-') + '</small>'
				+ '</div></div>'
				+ '<div class="text-end flex-shrink-0">'
				+ '<div class="fw-bold text-dark small">' + cSites.length + ' Active ' + (cSites.length === 1 ? 'Site' : 'Sites') + ' <span class="text-muted fw-normal">(' + cQty + ' qty)</span></div>'
				+ '<div class="mt-1">' + renderStatusBadge(c.status || 'Active') + '</div>'
				+ '</div>'
				+ '</div>';
		}).join('');
	}

	// ==================== VENDOR LOGIN DIRECTORY MODAL ====================

	function renderVendorLoginModalList() {
		var q = (document.getElementById('saVendorModalSearch').value || '').trim().toLowerCase();
		var filtered = state.vendors.filter(function (v) {
			return (v.companyName || '').toLowerCase().includes(q)
				|| (v.clientName || '').toLowerCase().includes(q)
				|| (v.emailId || '').toLowerCase().includes(q)
				|| (v.contactNo || '').toLowerCase().includes(q);
		});

		document.getElementById('saVendorModalCount').textContent = filtered.length + (filtered.length === 1 ? ' Vendor' : ' Vendors');

		var container = document.getElementById('saVendorModalList');
		if (!filtered.length) {
			container.innerHTML = '<div class="text-center py-5 text-muted small">'
				+ '<i class="ti ti-building-off fs-28 d-block mb-2 opacity-50"></i>'
				+ 'No vendors match your search.</div>';
			return;
		}

		container.innerHTML = filtered.map(function (v) {
			var stats = getVendorFeedbackStats(v.companyName);
			var activeSitesCount = state.sites.filter(function (s) {
				return s.status !== 'Inactive'
					&& (s.companyName || '').trim().toLowerCase() === (v.companyName || '').trim().toLowerCase();
			}).length;
			var avatarInner = (v.photos && v.photos.length)
				? '<img src="' + esc(v.photos[0]) + '" alt="logo" onerror="this.remove();">'
				: esc(getInitials(v.companyName));

			return '<div class="sa-vendor-modal-card">'
				+ '<div class="d-flex align-items-center gap-3 overflow-hidden">'
				+ '<span class="sa-list-avatar" style="width:44px;height:44px;">' + avatarInner + '</span>'
				+ '<div class="overflow-hidden">'
				+ '<div class="d-flex align-items-center gap-2 flex-wrap">'
				+ '<h6 class="fw-bold text-dark mb-0 text-truncate">' + esc(v.companyName) + '</h6>'
				+ renderStatusBadge(v.status || 'Active')
				+ '<span class="sa-rating-badge"><i class="ti ti-star-filled text-warning"></i>' + stats.avg.toFixed(1) + '</span>'
				+ '</div>'
				+ '<div class="small text-muted text-truncate mt-1">'
				+ '<i class="ti ti-user me-1"></i>' + esc(v.clientName || 'Vendor Admin')
				+ ' &bull; <strong class="text-primary">' + activeSitesCount + ' Active ' + (activeSitesCount === 1 ? 'Site' : 'Sites') + '</strong>'
				+ ' &bull; ' + stats.count + ' Reviews'
				+ '</div></div></div>'
				+ '<button type="button" class="sa-login-pill-btn py-2 px-3 flex-shrink-0" onclick="redirectToVendorLogin(' + v.id + ')">'
				+ '<i class="ti ti-login fs-15"></i><span>Vendor Login</span>'
				+ '</button>'
				+ '</div>';
		}).join('');
	}

	function openVendorLoginDirectory() {
		loadRawData();
		document.getElementById('saVendorModalSearch').value = '';
		renderVendorLoginModalList();
		new bootstrap.Modal(document.getElementById('vendorLoginDirectoryModal')).show();
	}

	// ==================== ORCHESTRATE RENDER ====================

	function renderDashboard() {
		var data = getScopedData();
		renderHeroAndKpis(data);
		renderActiveSitesMap(data);
		renderFeedbackPanel(data);
		renderRecentProjects(data);
		renderVendorsList(data);
		renderCitiesCoverage(data);
	}

	document.addEventListener('DOMContentLoaded', function () {
		['vendorLoginDirectoryModal', 'vendorFeedbackModal'].forEach(function (id) {
			var el = document.getElementById(id);
			if (el) document.body.appendChild(el);
		});

		loadRawData();
		populateVendorFilter();
		renderDashboard();

		window.addEventListener('load', function () {
			if (!mapInstance) {
				renderActiveSitesMap(getScopedData());
			}
		});

		document.getElementById('openVendorLoginModalBtn').addEventListener('click', openVendorLoginDirectory);
		document.getElementById('saViewAllVendorsModalBtn').addEventListener('click', openVendorLoginDirectory);
		document.getElementById('saVendorModalSearch').addEventListener('input', renderVendorLoginModalList);

		document.getElementById('vfModalVendorLoginBtn').addEventListener('click', function () {
			if (activeFeedbackVendorId !== null) {
				window.redirectToVendorLogin(activeFeedbackVendorId);
			}
		});

		document.getElementById('saVendorScopeFilter').addEventListener('change', function () {
			mapFilter.cities = [];
			mapFilter.sites = [];
			document.getElementById('saMapCitySearch').value = '';
			document.getElementById('saMapSiteSearch').value = '';
			renderDashboard();
		});

		// City multi-select controls
		document.getElementById('saMapCitySearch').addEventListener('input', function () {
			var data = getScopedData();
			var activeSites = data.sites.filter(function (s) { return s.status !== 'Inactive'; });
			renderMapCityDropdown(getAvailableMapCities(activeSites));
		});
		document.getElementById('saMapCitySelectAllBtn').addEventListener('click', function () {
			var data = getScopedData();
			var activeSites = data.sites.filter(function (s) { return s.status !== 'Inactive'; });
			mapFilter.cities = getAvailableMapCities(activeSites).map(function (c) { return c.key; });
			renderActiveSitesMap(data);
		});
		document.getElementById('saMapCityClearBtn').addEventListener('click', function () {
			mapFilter.cities = [];
			renderActiveSitesMap(getScopedData());
		});

		// Site multi-select controls
		document.getElementById('saMapSiteSearch').addEventListener('input', function () {
			var data = getScopedData();
			var activeSites = data.sites.filter(function (s) { return s.status !== 'Inactive'; });
			renderMapSiteDropdown(getCityFilteredSites(activeSites), data.scope);
		});
		document.getElementById('saMapSiteSelectAllBtn').addEventListener('click', function () {
			var data = getScopedData();
			var activeSites = data.sites.filter(function (s) { return s.status !== 'Inactive'; });
			mapFilter.sites = getCityFilteredSites(activeSites).map(function (s) { return String(s.id); });
			renderActiveSitesMap(data);
		});
		document.getElementById('saMapSiteClearBtn').addEventListener('click', function () {
			mapFilter.sites = [];
			renderActiveSitesMap(getScopedData());
		});

		// Clear all city/site map filters
		document.getElementById('saMapClearFiltersBtn').addEventListener('click', function () {
			mapFilter.cities = [];
			mapFilter.sites = [];
			document.getElementById('saMapCitySearch').value = '';
			document.getElementById('saMapSiteSearch').value = '';
			renderActiveSitesMap(getScopedData());
		});

		document.getElementById('saFitMapBtn').addEventListener('click', function () {
			renderActiveSitesMap(getScopedData());
		});
		document.getElementById('saRefreshBtn').addEventListener('click', function () {
			loadRawData();
			populateVendorFilter();
			renderDashboard();
		});

		window.addEventListener('storage', function (e) {
			if (Object.values(KEYS).indexOf(e.key) !== -1) {
				loadRawData();
				populateVendorFilter();
				renderDashboard();
			}
		});
	});
})();
