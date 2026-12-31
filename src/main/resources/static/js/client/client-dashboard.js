(function () {
	var KEYS = {
		VENDORS:  'zielotech_vendors_v1',
		PROJECTS: 'zielotech_projects_v1',
		SITES:    'zielotech_client_sites_v1',
		FEEDBACK: 'zielotech_vendor_feedback_v1'
	};

	var PROJECT_COLORS = ['#4338ca', '#059669', '#ea580c', '#0284c7', '#9333ea', '#dc2626', '#0d9488'];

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
		},
		{
			id: 3,
			companyName: 'UrbanPulse Vendors',
			clientName: 'Amit Deshmukh',
			contactNo: '+91 9823099001',
			emailId: 'ops@urbanpulse.in',
			address: 'Hinjawadi Phase 1, Pune',
			status: 'Active',
			photos: ['/assets/img/company/company-05.svg']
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
			status: 'Completed'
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

	var activeVendor = null;
	var vendorProjects = [];
	var vendorSites = [];
	var vendorFeedback = [];

	var mapFilter = {
		projectId: 'ALL',
		cities: [],
		sites: []
	};

	var mapInstance = null;
	var markersLayer = null;
	var projectColorMap = {};

	function esc(str) {
		return String(str === undefined || str === null ? '' : str)
			.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
	}

	function escJs(str) {
		return esc(str).replace(/'/g, "\\'");
	}

	function getSiteQty(s) {
		return Number(s.totalQty !== undefined ? s.totalQty : s.units) || 0;
	}

	function getStoredList(key, fallback) {
		try {
			var raw = localStorage.getItem(key);
			if (raw) {
				var parsed = JSON.parse(raw);
				if (Array.isArray(parsed) && parsed.length) return parsed;
			}
		} catch (e) { /* ignore storage errors */ }
		return fallback ? fallback.slice() : [];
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

	function assignProjectColors() {
		projectColorMap = {};
		vendorProjects.forEach(function (p, idx) {
			var color = PROJECT_COLORS[idx % PROJECT_COLORS.length];
			projectColorMap[String(p.id)] = color;
			if (p.projectName) {
				projectColorMap[p.projectName.trim().toLowerCase()] = color;
			}
		});
	}

	function getProjectColor(projectId, projectName) {
		if (projectId !== undefined && projectId !== null && projectColorMap[String(projectId)]) {
			return projectColorMap[String(projectId)];
		}
		var key = (projectName || '').trim().toLowerCase();
		return projectColorMap[key] || '#4338ca';
	}

	// ==================== RESOLVE ACTIVE VENDOR & SCOPED DATA ====================

	function resolveActiveVendor() {
		if (window.CLIENT_PORTAL && window.CLIENT_PORTAL.resolveActiveVendor) {
			var resolved = window.CLIENT_PORTAL.resolveActiveVendor();
			if (resolved) return resolved;
		}
		var vendors = getStoredList(KEYS.VENDORS, FALLBACK_VENDORS);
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

	function loadVendorData() {
		activeVendor = resolveActiveVendor();
		var companyLower = (activeVendor.companyName || '').trim().toLowerCase();

		var allProjects = getStoredList(KEYS.PROJECTS, FALLBACK_PROJECTS);
		vendorProjects = allProjects.filter(function (p) {
			return (p.clientOrg || '').trim().toLowerCase() === companyLower;
		});

		var projIds = new Set(vendorProjects.map(function (p) { return String(p.id); }));
		var projNames = new Set(vendorProjects.map(function (p) { return (p.projectName || '').trim().toLowerCase(); }));

		var storedSites = getStoredList(KEYS.SITES, []);
		var sourceSites = storedSites.length ? storedSites : FALLBACK_SITES;
		vendorSites = sourceSites.filter(function (s) {
			var matchVendor = (s.companyName || '').trim().toLowerCase() === companyLower;
			var matchProj = (s.projectId !== undefined && projIds.has(String(s.projectId)))
				|| projNames.has((s.projectName || '').trim().toLowerCase());
			return matchVendor || matchProj;
		});

		var allFeedback = getStoredList(KEYS.FEEDBACK, FALLBACK_FEEDBACK);
		vendorFeedback = allFeedback.filter(function (f) {
			return (f.companyName || '').trim().toLowerCase() === companyLower;
		});

		assignProjectColors();
	}

	// ==================== HEADER & ROW 1 KPIs ====================

	function renderVendorHeader(v) {
		var logo = (v.photos && v.photos.length) ? v.photos[0] : '/assets/img/company/company-01.svg';
		document.getElementById('vendorLogoImg').src = logo;
		document.getElementById('vendorCompanyTitle').textContent = v.companyName || 'Vendor Portal';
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
		var activeSitesCount = vendorSites.filter(function (s) { return s.status !== 'Inactive'; }).length;
		var fbStats = computeFeedbackStats(vendorFeedback);

		document.getElementById('kpiTotalProjects').textContent = totalProjects;
		document.getElementById('kpiActiveProjects').textContent = activeOrPlanned;
		document.getElementById('kpiActiveSitesCount').textContent = activeSitesCount;
		document.getElementById('kpiClientRating').textContent = fbStats.avg.toFixed(1);
		document.getElementById('kpiClientReviewsSub').textContent =
			'Feedback Rating (' + fbStats.count + (fbStats.count === 1 ? ' review)' : ' reviews)');
	}

	// ==================== ACTIVE SITE LOCATIONS MAP ====================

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
			var proj = vendorProjects.find(function (p) {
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

	function ensureMapInitialized() {
		if (mapInstance || typeof L === 'undefined') return;
		var container = document.getElementById('clientActiveSitesMap');
		if (!container) return;

		mapInstance = L.map('clientActiveSitesMap', {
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

	function createPinIcon(color) {
		return L.divIcon({
			className: 'cd-custom-pin-wrap',
			html: '<div style="position:relative;">'
				+ '<span class="cd-map-pin-pulse" style="background:' + color + ';"></span>'
				+ '<div class="cd-map-pin" style="background:' + color + ';">'
				+ '<i class="ti ti-map-pin-filled"></i>'
				+ '</div></div>',
			iconSize: [34, 42],
			iconAnchor: [17, 38],
			popupAnchor: [0, -34],
			tooltipAnchor: [0, 4]
		});
	}

	function getActiveSitesForProjectScope() {
		var active = vendorSites.filter(function (s) { return s.status !== 'Inactive'; });
		if (mapFilter.projectId === 'ALL') return active;

		var proj = vendorProjects.find(function (p) { return String(p.id) === String(mapFilter.projectId); });
		var projNameLower = proj ? (proj.projectName || '').trim().toLowerCase() : '';
		return active.filter(function (s) {
			return String(s.projectId) === String(mapFilter.projectId)
				|| (projNameLower && (s.projectName || '').trim().toLowerCase() === projNameLower);
		});
	}

	function getAvailableMapCities(scopedSites) {
		var cityMap = {};
		scopedSites.forEach(function (s) {
			var raw = (s.cityName || '').trim();
			if (!raw) return;
			var key = raw.toLowerCase();
			if (!cityMap[key]) cityMap[key] = { key: key, name: raw, count: 0 };
			cityMap[key].count++;
		});
		return Object.keys(cityMap).map(function (k) { return cityMap[k]; })
			.sort(function (a, b) { return a.name.localeCompare(b.name); });
	}

	function getCityFilteredSites(scopedSites) {
		if (!mapFilter.cities.length) return scopedSites;
		return scopedSites.filter(function (s) {
			return mapFilter.cities.indexOf((s.cityName || '').trim().toLowerCase()) !== -1;
		});
	}

	function renderMapProjectChips() {
		var container = document.getElementById('cdMapProjectChips');
		if (!container) return;

		var totalActive = vendorSites.filter(function (s) { return s.status !== 'Inactive'; }).length;
		var allSel = mapFilter.projectId === 'ALL';
		var html = '<button type="button" class="cd-project-chip ' + (allSel ? 'is-selected' : '') + '" onclick="selectClientMapProject(\'ALL\')">'
			+ '<i class="ti ti-folders text-primary"></i><span>All Projects</span>'
			+ '<span class="badge bg-light text-dark border rounded-pill">' + totalActive + '</span>'
			+ '</button>';

		vendorProjects.forEach(function (p) {
			var color = getProjectColor(p.id, p.projectName);
			var pNameLower = (p.projectName || '').trim().toLowerCase();
			var count = vendorSites.filter(function (s) {
				return s.status !== 'Inactive'
					&& (String(s.projectId) === String(p.id) || (s.projectName || '').trim().toLowerCase() === pNameLower);
			}).length;
			var isSel = String(mapFilter.projectId) === String(p.id);

			html += '<button type="button" class="cd-project-chip ' + (isSel ? 'is-selected' : '') + '" onclick="selectClientMapProject(\'' + escJs(String(p.id)) + '\')">'
				+ '<span class="cd-pin-dot" style="background:' + color + ';"></span>'
				+ '<span>' + esc(p.projectName) + '</span>'
				+ '<span class="badge bg-light text-dark border rounded-pill">' + count + '</span>'
				+ '</button>';
		});

		container.innerHTML = html;
	}

	window.selectClientMapProject = function (pid) {
		mapFilter.projectId = pid || 'ALL';
		mapFilter.cities = [];
		mapFilter.sites = [];
		document.getElementById('cdMapCitySearch').value = '';
		document.getElementById('cdMapSiteSearch').value = '';
		renderActiveSitesMap();
	};

	function renderMapCityDropdown(availableCities) {
		var q = (document.getElementById('cdMapCitySearch').value || '').trim().toLowerCase();
		var listEl = document.getElementById('cdMapCityList');
		var filtered = availableCities.filter(function (c) { return c.name.toLowerCase().includes(q); });

		listEl.innerHTML = filtered.length ? filtered.map(function (c) {
			var checked = mapFilter.cities.indexOf(c.key) !== -1;
			return '<label class="cd-ms-option">'
				+ '<span class="d-inline-flex align-items-center gap-2 overflow-hidden">'
				+ '<input type="checkbox" ' + (checked ? 'checked' : '') + ' onchange="toggleClientMapCity(\'' + escJs(c.key) + '\', this.checked)">'
				+ '<span class="text-truncate fw-medium">' + esc(c.name) + '</span>'
				+ '</span>'
				+ '<span class="badge bg-light text-dark border rounded-pill">' + c.count + '</span>'
				+ '</label>';
		}).join('') : '<div class="text-center text-muted py-3 small">No matching cities</div>';

		var btn = document.getElementById('cdMapCityBtn');
		var lbl = document.getElementById('cdMapCityBtnLabel');
		if (!availableCities.length) {
			lbl.textContent = 'No Cities';
			btn.classList.remove('has-selection');
		} else if (!mapFilter.cities.length) {
			lbl.textContent = 'All Cities (' + availableCities.length + ')';
			btn.classList.remove('has-selection');
		} else if (mapFilter.cities.length === 1) {
			var found = availableCities.find(function (c) { return c.key === mapFilter.cities[0]; });
			lbl.textContent = 'City: ' + (found ? found.name : mapFilter.cities[0]);
			btn.classList.add('has-selection');
		} else {
			lbl.textContent = 'Cities: ' + mapFilter.cities.length + ' selected';
			btn.classList.add('has-selection');
		}
	}

	function renderMapSiteDropdown(cityMatchedSites) {
		var q = (document.getElementById('cdMapSiteSearch').value || '').trim().toLowerCase();
		var listEl = document.getElementById('cdMapSiteList');
		var filtered = cityMatchedSites.filter(function (s) {
			return (s.siteName || '').toLowerCase().includes(q)
				|| (s.cityName || '').toLowerCase().includes(q);
		});

		listEl.innerHTML = filtered.length ? filtered.map(function (s) {
			var sid = String(s.id);
			var checked = mapFilter.sites.indexOf(sid) !== -1;
			var color = getProjectColor(s.projectId, s.projectName);
			return '<label class="cd-ms-option">'
				+ '<span class="d-inline-flex align-items-center gap-2 overflow-hidden">'
				+ '<input type="checkbox" ' + (checked ? 'checked' : '') + ' onchange="toggleClientMapSite(\'' + escJs(sid) + '\', this.checked)">'
				+ '<span class="overflow-hidden">'
				+ '<span class="d-block text-truncate fw-medium">' + esc(s.siteName || 'Active Site') + '</span>'
				+ '<small class="text-muted d-block text-truncate" style="font-size:0.69rem;">'
				+ '<span class="cd-pin-dot me-1" style="background:' + color + ';width:6px;height:6px;"></span>'
				+ esc(s.cityName || '-') + '</small>'
				+ '</span></span>'
				+ '<span class="badge bg-light text-dark border rounded-pill">' + getSiteQty(s) + '</span>'
				+ '</label>';
		}).join('') : '<div class="text-center text-muted py-3 small">No matching sites</div>';

		var btn = document.getElementById('cdMapSiteBtn');
		var lbl = document.getElementById('cdMapSiteBtnLabel');
		if (!cityMatchedSites.length) {
			lbl.textContent = 'No Sites';
			btn.classList.remove('has-selection');
		} else if (!mapFilter.sites.length) {
			lbl.textContent = 'All Sites (' + cityMatchedSites.length + ')';
			btn.classList.remove('has-selection');
		} else if (mapFilter.sites.length === 1) {
			var found = cityMatchedSites.find(function (s) { return String(s.id) === mapFilter.sites[0]; });
			lbl.textContent = 'Site: ' + (found ? found.siteName : '1 selected');
			btn.classList.add('has-selection');
		} else {
			lbl.textContent = 'Sites: ' + mapFilter.sites.length + ' selected';
			btn.classList.add('has-selection');
		}
	}

	function renderMapActiveTags(availableCities, cityMatchedSites) {
		var tagsEl = document.getElementById('cdMapActiveTags');
		var clearBtn = document.getElementById('cdMapClearFiltersBtn');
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
			pills.push('<span class="cd-filter-tag"><i class="ti ti-map-2 fs-12"></i>' + esc(cObj ? cObj.name : cKey)
				+ '<button type="button" class="cd-filter-tag-remove" onclick="toggleClientMapCity(\'' + escJs(cKey) + '\', false)">&times;</button></span>');
		});
		mapFilter.sites.forEach(function (sid) {
			var sObj = cityMatchedSites.find(function (x) { return String(x.id) === sid; });
			pills.push('<span class="cd-filter-tag tag-site"><i class="ti ti-map-pin fs-12"></i>' + esc(sObj ? sObj.siteName : sid)
				+ '<button type="button" class="cd-filter-tag-remove" onclick="toggleClientMapSite(\'' + escJs(sid) + '\', false)">&times;</button></span>');
		});

		tagsEl.innerHTML = pills.join('');
		tagsEl.classList.remove('d-none');
		tagsEl.classList.add('d-flex');
	}

	function renderActiveSitesMap() {
		renderMapProjectChips();

		var scopePill = document.getElementById('cdMapScopePill');
		var scopeLabel = 'All Projects';
		if (mapFilter.projectId !== 'ALL') {
			var selProj = vendorProjects.find(function (p) { return String(p.id) === String(mapFilter.projectId); });
			scopeLabel = selProj ? selProj.projectName : 'Selected Project';
			var pCol = getProjectColor(mapFilter.projectId, scopeLabel);
			scopePill.innerHTML = '<span class="cd-pin-dot" style="background:' + pCol + ';width:8px;height:8px;"></span><span>' + esc(scopeLabel) + '</span>';
		} else {
			scopePill.innerHTML = '<i class="ti ti-filter"></i><span>All Projects</span>';
		}

		var scopedSites = getActiveSitesForProjectScope();
		var availableCities = getAvailableMapCities(scopedSites);
		var validCityKeys = availableCities.map(function (c) { return c.key; });
		mapFilter.cities = mapFilter.cities.filter(function (k) { return validCityKeys.indexOf(k) !== -1; });

		var cityMatchedSites = getCityFilteredSites(scopedSites);
		var validSiteIds = cityMatchedSites.map(function (s) { return String(s.id); });
		mapFilter.sites = mapFilter.sites.filter(function (id) { return validSiteIds.indexOf(id) !== -1; });

		renderMapCityDropdown(availableCities);
		renderMapSiteDropdown(cityMatchedSites);
		renderMapActiveTags(availableCities, cityMatchedSites);

		var finalSites = mapFilter.sites.length
			? cityMatchedSites.filter(function (s) { return mapFilter.sites.indexOf(String(s.id)) !== -1; })
			: cityMatchedSites;

		document.getElementById('cdMapActiveCountPill').textContent =
			finalSites.length + (finalSites.length === 1 ? ' Active Pin' : ' Active Pins');
		document.getElementById('cdMapFooterInfo').textContent =
			'Showing ' + finalSites.length + ' active site' + (finalSites.length === 1 ? '' : 's') + ' for ' + scopeLabel;

		ensureMapInitialized();
		if (!mapInstance || !markersLayer) return;

		markersLayer.clearLayers();
		var bounds = [];

		finalSites.forEach(function (site, idx) {
			var coords = resolveSiteCoords(site, idx);
			var color = getProjectColor(site.projectId, site.projectName);
			var siteFb = getFeedbackStatsForSite(site.siteName);
			var gmapsUrl = (site.mapUrl && /^https?:\/\//i.test(site.mapUrl))
				? site.mapUrl
				: ('https://www.google.com/maps?q=' + coords[0] + ',' + coords[1]);

			var popupHtml =
				'<div class="cd-popup-head" style="background:' + color + ';">'
				+ '<div class="fw-bold" style="font-size: 0.86rem;">' + esc(site.siteName) + '</div>'
				+ '<div style="font-size: 0.72rem; opacity: 0.92;"><i class="ti ti-briefcase me-1"></i>' + esc(site.projectName || '-') + '</div>'
				+ '</div>'
				+ '<div class="cd-popup-body">'
				+ '<div class="mb-1"><strong>City:</strong> ' + esc(site.cityName || '-') + ' &bull; <strong>Qty:</strong> ' + getSiteQty(site) + ' units</div>'
				+ '<div class="mb-2 d-flex align-items-center gap-1"><strong>Site Rating:</strong> '
				+ '<span class="text-warning fw-bold">' + (siteFb.count ? siteFb.avg.toFixed(1) + ' \u2605' : 'No ratings yet') + '</span>'
				+ (siteFb.count ? '<span class="text-muted">(' + siteFb.count + ')</span>' : '')
				+ '</div>'
				+ '<div class="pt-2 border-top d-flex gap-2">'
				+ '<a href="' + esc(gmapsUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-primary py-1 px-2 flex-fill" style="font-size:0.74rem;">'
				+ '<i class="ti ti-external-link me-1"></i>Open in Google Maps</a>'
				+ '</div>'
				+ '</div>';

			var labelHtml = '<span class="cd-map-label-inner" title="' + esc(site.siteName || 'Active Site') + '">'
				+ '<span class="cd-pin-dot" style="background:' + color + ';width:7px;height:7px;"></span>'
				+ '<span class="cd-map-label-text">' + esc(site.siteName || 'Active Site') + '</span>'
				+ '</span>';

			var marker = L.marker(coords, { icon: createPinIcon(color) })
				.bindTooltip(labelHtml, {
					permanent: true,
					direction: 'bottom',
					offset: [0, 4],
					interactive: true,
					className: 'cd-site-map-label'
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

	window.toggleClientMapCity = function (cityKey, checked) {
		var idx = mapFilter.cities.indexOf(cityKey);
		if (checked && idx === -1) mapFilter.cities.push(cityKey);
		if (!checked && idx !== -1) mapFilter.cities.splice(idx, 1);
		renderActiveSitesMap();
	};

	window.toggleClientMapSite = function (siteId, checked) {
		var idx = mapFilter.sites.indexOf(siteId);
		if (checked && idx === -1) mapFilter.sites.push(siteId);
		if (!checked && idx !== -1) mapFilter.sites.splice(idx, 1);
		renderActiveSitesMap();
	};

	// ==================== CLIENT FEEDBACK & RATINGS PANEL ====================

	function computeFeedbackStats(items) {
		var total = items.length;
		var breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
		if (!total) {
			return { avg: 0, count: 0, positivePct: 0, breakdown: breakdown, items: [] };
		}
		var sum = 0;
		var positive = 0;
		items.forEach(function (f) {
			var r = Math.min(5, Math.max(1, Math.round(Number(f.rating) || 0)));
			sum += r;
			if (r >= 4) positive++;
			breakdown[r]++;
		});
		return {
			avg: sum / total,
			count: total,
			positivePct: Math.round((positive / total) * 100),
			breakdown: breakdown,
			items: items
		};
	}

	function getFeedbackStatsForSite(siteName) {
		var lower = (siteName || '').trim().toLowerCase();
		var matched = vendorFeedback.filter(function (f) {
			return (f.siteName || '').trim().toLowerCase() === lower;
		});
		return computeFeedbackStats(matched);
	}

	function renderStarBreakdown(containerEl, breakdown, total) {
		var html = '';
		for (var star = 5; star >= 1; star--) {
			var count = breakdown[star] || 0;
			var pct = total > 0 ? Math.round((count / total) * 100) : 0;
			html += '<div class="cd-star-row">'
				+ '<span class="fw-semibold text-dark" style="width: 28px;">' + star + ' <i class="ti ti-star-filled text-warning"></i></span>'
				+ '<div class="cd-star-track"><div class="cd-star-fill" style="width:' + pct + '%;"></div></div>'
				+ '<span class="text-muted text-end" style="width: 48px;">' + count + ' (' + pct + '%)</span>'
				+ '</div>';
		}
		containerEl.innerHTML = html;
	}

	function renderClientFeedbackPanel() {
		document.getElementById('cdFeedbackVendorSub').textContent = 'Ratings received for ' + (activeVendor.companyName || 'this organization');

		var overall = computeFeedbackStats(vendorFeedback);
		document.getElementById('cdOverallRatingScore').textContent = overall.avg.toFixed(1);
		document.getElementById('cdOverallStars').innerHTML = renderStarsHtml(overall.avg);
		document.getElementById('cdOverallReviewCount').textContent =
			overall.count + (overall.count === 1 ? ' feedback rating' : ' feedback ratings');
		document.getElementById('cdPositivePct').textContent = overall.positivePct + '%';

		renderStarBreakdown(document.getElementById('cdStarBreakdownList'), overall.breakdown, overall.count);

		var siteNamesMap = {};
		vendorSites.forEach(function (s) {
			if (s.siteName) siteNamesMap[s.siteName.trim().toLowerCase()] = { name: s.siteName.trim(), city: s.cityName || '', projectId: s.projectId, projectName: s.projectName };
		});
		vendorFeedback.forEach(function (f) {
			if (f.siteName) {
				var k = f.siteName.trim().toLowerCase();
				if (!siteNamesMap[k]) siteNamesMap[k] = { name: f.siteName.trim(), city: '', projectId: null, projectName: '' };
			}
		});

		var siteEntries = Object.keys(siteNamesMap).map(function (k) {
			var info = siteNamesMap[k];
			var stats = getFeedbackStatsForSite(info.name);
			return Object.assign({}, info, { stats: stats });
		}).sort(function (a, b) { return b.stats.count - a.stats.count || b.stats.avg - a.stats.avg; });

		var listEl = document.getElementById('cdSiteRatingsList');
		if (!siteEntries.length) {
			listEl.innerHTML = '<div class="text-center text-muted py-3 small">No site feedback recorded yet.</div>';
			return;
		}

		listEl.innerHTML = siteEntries.slice(0, 4).map(function (entry) {
			var color = getProjectColor(entry.projectId, entry.projectName);
			return '<div class="cd-site-rating-card" onclick="openClientFeedbackModal(\'' + escJs(entry.name) + '\')">'
				+ '<div class="d-flex align-items-center justify-content-between gap-2">'
				+ '<div class="d-flex align-items-center gap-2 overflow-hidden">'
				+ '<span class="cd-pin-dot" style="background:' + color + ';width:10px;height:10px;"></span>'
				+ '<div class="overflow-hidden">'
				+ '<div class="fw-bold text-dark small text-truncate">' + esc(entry.name) + '</div>'
				+ '<small class="text-muted" style="font-size:0.71rem;">'
				+ entry.stats.count + ' feedback' + (entry.stats.count === 1 ? '' : 's')
				+ (entry.city ? ' &bull; ' + esc(entry.city) : '')
				+ '</small></div></div>'
				+ '<div class="text-end flex-shrink-0">'
				+ '<span class="cd-rating-badge"><i class="ti ti-star-filled text-warning"></i>' + entry.stats.avg.toFixed(1) + '</span>'
				+ '<div class="text-warning" style="font-size: 0.68rem; margin-top: 2px;">' + renderStarsHtml(entry.stats.avg) + '</div>'
				+ '</div></div></div>';
		}).join('');
	}

	window.openClientFeedbackModal = function (siteNameFilter) {
		var items = siteNameFilter
			? vendorFeedback.filter(function (f) { return (f.siteName || '').trim().toLowerCase() === siteNameFilter.trim().toLowerCase(); })
			: vendorFeedback.slice();
		var stats = computeFeedbackStats(items);

		document.getElementById('cfModalTitle').textContent = siteNameFilter
			? (siteNameFilter + ' — Site Ratings')
			: ((activeVendor.companyName || 'Vendor') + ' — All Feedback Ratings');
		document.getElementById('cfModalSub').textContent =
			(activeVendor.companyName || '') + ' • ' + stats.positivePct + '% positive ratings';
		document.getElementById('cfModalScore').textContent = stats.avg.toFixed(1);
		document.getElementById('cfModalStars').innerHTML = renderStarsHtml(stats.avg);
		document.getElementById('cfModalCount').textContent = stats.count + (stats.count === 1 ? ' rating received' : ' ratings received');

		renderStarBreakdown(document.getElementById('cfModalBreakdown'), stats.breakdown, stats.count);

		var reviewsEl = document.getElementById('cfModalReviewsList');
		reviewsEl.innerHTML = items.length ? items.map(function (f) {
			return '<div class="cd-review-card">'
				+ '<div class="d-flex align-items-center justify-content-between gap-2 mb-1">'
				+ '<div class="fw-semibold text-dark small"><i class="ti ti-map-pin text-primary me-1"></i>' + esc(f.siteName || 'Field Site') + '</div>'
				+ '<span class="cd-rating-badge"><i class="ti ti-star-filled text-warning"></i>' + Number(f.rating).toFixed(1) + '</span>'
				+ '</div>'
				+ '<p class="mb-1 small text-muted">' + esc(f.comment || 'No remarks provided.') + '</p>'
				+ '<div class="d-flex justify-content-between align-items-center" style="font-size:0.72rem;">'
				+ '<span class="text-dark fw-medium"><i class="ti ti-user me-1 text-muted"></i>' + esc(f.reviewer || 'Field Reviewer') + '</span>'
				+ '<span class="text-muted">' + esc(f.date || '-') + '</span>'
				+ '</div></div>';
		}).join('') : '<div class="text-center text-muted py-4 small">No feedback entries recorded yet.</div>';

		bootstrap.Modal.getOrCreateInstance(document.getElementById('clientFeedbackModal')).show();
	};

	// ==================== ORCHESTRATE & INIT ====================

	function renderAll() {
		renderVendorHeader(activeVendor);
		updateKpis();
		renderActiveSitesMap();
		renderClientFeedbackPanel();
	}

	document.addEventListener('DOMContentLoaded', function () {
		var fbModal = document.getElementById('clientFeedbackModal');
		if (fbModal) document.body.appendChild(fbModal);

		loadVendorData();
		renderAll();

		if (typeof feather !== 'undefined') {
			feather.replace();
		}

		window.addEventListener('load', function () {
			if (!mapInstance) renderActiveSitesMap();
		});

		document.getElementById('cdMapCitySearch').addEventListener('input', function () {
			renderMapCityDropdown(getAvailableMapCities(getActiveSitesForProjectScope()));
		});
		document.getElementById('cdCitySelectAllBtn').addEventListener('click', function () {
			mapFilter.cities = getAvailableMapCities(getActiveSitesForProjectScope()).map(function (c) { return c.key; });
			renderActiveSitesMap();
		});
		document.getElementById('cdCityClearBtn').addEventListener('click', function () {
			mapFilter.cities = [];
			renderActiveSitesMap();
		});

		document.getElementById('cdMapSiteSearch').addEventListener('input', function () {
			renderMapSiteDropdown(getCityFilteredSites(getActiveSitesForProjectScope()));
		});
		document.getElementById('cdSiteSelectAllBtn').addEventListener('click', function () {
			mapFilter.sites = getCityFilteredSites(getActiveSitesForProjectScope()).map(function (s) { return String(s.id); });
			renderActiveSitesMap();
		});
		document.getElementById('cdSiteClearBtn').addEventListener('click', function () {
			mapFilter.sites = [];
			renderActiveSitesMap();
		});

		document.getElementById('cdMapClearFiltersBtn').addEventListener('click', function () {
			mapFilter.cities = [];
			mapFilter.sites = [];
			document.getElementById('cdMapCitySearch').value = '';
			document.getElementById('cdMapSiteSearch').value = '';
			renderActiveSitesMap();
		});
		document.getElementById('cdFitMapBtn').addEventListener('click', renderActiveSitesMap);

		document.getElementById('cdViewAllReviewsBtn').addEventListener('click', function () {
			window.openClientFeedbackModal('');
		});

		window.addEventListener('storage', function (e) {
			if (Object.values(KEYS).indexOf(e.key) !== -1) {
				loadVendorData();
				renderAll();
			}
		});
	});
})();
