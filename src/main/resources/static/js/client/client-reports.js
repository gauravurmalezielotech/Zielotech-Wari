(function () {
	var KEYS = {
		VENDORS:      'zielotech_vendors_v1',
		PROJECTS:     'zielotech_projects_v1',
		SUPER_CITIES: 'zielotech_cities_v1',
		CITIES:       'zielotech_client_cities_v1',
		SITES:        'zielotech_client_sites_v1',
		ADMINS:       'zielotech_client_admins_v1',
		WORK_REPORTS: 'zielotech_work_reports_v1'
	};

	var SERVICE_META = {
		'Toilets Services':       { icon: 'ti-droplet',       cls: 'svc-sky' },
		'German Hanger Services': { icon: 'ti-tent',          cls: 'svc-violet' },
		'Medical Services':       { icon: 'ti-first-aid-kit', cls: 'svc-rose' },
		'Security Services':      { icon: 'ti-shield-check',  cls: 'svc-indigo' },
		'Foot Care Services':     { icon: 'ti-walk',          cls: 'svc-amber' },
		'Hospitality Services':   { icon: 'ti-coffee',        cls: 'svc-emerald' }
	};

	var TAB_THEMES = {
		work: {
			cls: 'theme-work',
			icon: 'ti-file-report',
			title: 'Daily Work Reports',
			sub: 'Field photo submissions, captured timestamps, and live GPS map links'
		},
		projects: {
			cls: 'theme-projects',
			icon: 'ti-briefcase',
			title: 'Project Report',
			sub: 'Assigned projects, city & site coverage, supervisors, and Wari services'
		},
		sites: {
			cls: 'theme-sites',
			icon: 'ti-map-pin',
			title: 'Site Allocation Report',
			sub: 'Registered field sites, total quantities, map coordinates, and active status'
		},
		admins: {
			cls: 'theme-admins',
			icon: 'ti-user-shield',
			title: 'Admin Username Report',
			sub: 'Portal admin accounts, usernames, creation dates, and password audit trail'
		}
	};

	var PAGE_SIZE = 10;
	var currentPage = 1;
	var currentTab = 'work';
	var viewMode = 'TABLE';

	var activeVendor = null;
	var projects = [];
	var clientCities = [];
	var superadminCities = [];
	var sites = [];
	var admins = [];
	var workReports = [];

	var filteredWorkCache = [];
	var activePhotoIndex = -1;
	var lastExport = { name: 'report.csv', headers: [], rows: [] };
	var toastTimer = null;

	function esc(str) {
		return String(str === undefined || str === null ? '' : str)
			.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
	}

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

	function showToast(msg) {
		var wrap = document.getElementById('rpToastWrap');
		var label = document.getElementById('rpToastMsg');
		if (!wrap || !label) return;
		label.textContent = msg;
		wrap.classList.remove('d-none');
		clearTimeout(toastTimer);
		toastTimer = setTimeout(function () { wrap.classList.add('d-none'); }, 2600);
	}

	function getInitials(name) {
		var parts = String(name || 'AD').trim().split(/\s+/).filter(Boolean);
		if (!parts.length) return 'AD';
		if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
		return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
	}

	function getSiteQty(s) {
		return Number(s.totalQty !== undefined ? s.totalQty : s.units) || 0;
	}

	function isValidUrl(str) {
		return /^https?:\/\/[^\s]+$/i.test((str || '').trim());
	}

	function isValidPhotoUrl(str) {
		return /^(https?:\/\/|data:image\/)/i.test((str || '').trim());
	}

	function renderStatusBadge(status) {
		if (window.CLIENT_PORTAL && window.CLIENT_PORTAL.renderStatusBadge) {
			return window.CLIENT_PORTAL.renderStatusBadge(status);
		}
		if (status === 'Active')    return '<span class="badge badge-success badge-xs">Active</span>';
		if (status === 'Planned')   return '<span class="badge bg-info text-white badge-xs">Planned</span>';
		if (status === 'On Hold')   return '<span class="badge bg-warning text-dark badge-xs">On Hold</span>';
		if (status === 'Completed') return '<span class="badge bg-secondary badge-xs">Completed</span>';
		return '<span class="badge badge-danger badge-xs">' + esc(status || 'Inactive') + '</span>';
	}

	function renderServicePills(services) {
		var list = Array.isArray(services) ? services.filter(Boolean) : [];
		if (!list.length) return '<span class="text-muted small">Not specified</span>';
		var fallbackClasses = ['svc-sky', 'svc-violet', 'svc-rose', 'svc-indigo', 'svc-amber', 'svc-emerald'];
		return list.map(function (svc, idx) {
			var meta = SERVICE_META[svc] || { icon: 'ti-check', cls: fallbackClasses[idx % fallbackClasses.length] };
			return '<span class="rp-svc-pill ' + meta.cls + '"><i class="ti ' + meta.icon + '"></i>' + esc(svc) + '</span>';
		}).join('');
	}

	function todayIsoDate() {
		var d = new Date();
		function p(n) { return String(n).padStart(2, '0'); }
		return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
	}

	function buildDemoGeoPhotoSvg(report) {
		var siteTxt = String(report.siteName || 'Field Site').slice(0, 42);
		var cityTxt = String(report.cityName || 'City') + ' • ' + String(report.projectName || 'Project').slice(0, 34);
		var coordTxt = 'GPS: ' + (report.latitude || '18.6512') + ', ' + (report.longitude || '74.0604');
		var timeTxt = (report.captureDate || '') + ' ' + (report.captureTime || '');
		var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="840" height="520" viewBox="0 0 840 520">'
			+ '<defs>'
			+ '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">'
			+ '<stop offset="0%" stop-color="#0b1f3a"/>'
			+ '<stop offset="55%" stop-color="#1e3a8a"/>'
			+ '<stop offset="100%" stop-color="#4f46e5"/>'
			+ '</linearGradient>'
			+ '</defs>'
			+ '<rect width="840" height="520" fill="url(#bg)"/>'
			+ '<circle cx="720" cy="95" r="130" fill="rgba(255,255,255,0.06)"/>'
			+ '<circle cx="120" cy="360" r="150" fill="rgba(16,185,129,0.12)"/>'
			+ '<rect x="36" y="34" width="150" height="36" rx="18" fill="rgba(16,185,129,0.28)" stroke="#34d399"/>'
			+ '<text x="111" y="57" fill="#ecfdf5" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="700" text-anchor="middle">WORK #' + esc(report.workId) + '</text>'
			+ '<rect x="652" y="34" width="152" height="36" rx="18" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.28)"/>'
			+ '<text x="728" y="57" fill="#f8fafc" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="600" text-anchor="middle">GEO-TAGGED</text>'
			+ '<g transform="translate(362,150)">'
			+ '<rect x="0" y="0" width="116" height="116" rx="28" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.3)" stroke-width="2"/>'
			+ '<circle cx="58" cy="58" r="24" fill="none" stroke="#ffffff" stroke-width="5"/>'
			+ '<circle cx="58" cy="58" r="9" fill="#34d399"/>'
			+ '</g>'
			+ '<text x="420" y="308" fill="#e0e7ff" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="600" text-anchor="middle">Field Inspection Photo Capture Preview</text>'
			+ '<rect x="28" y="366" width="784" height="126" rx="16" fill="rgba(7,17,34,0.84)" stroke="rgba(255,255,255,0.2)"/>'
			+ '<text x="52" y="402" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700">' + esc(siteTxt) + '</text>'
			+ '<text x="52" y="432" fill="#a5b4fc" font-family="Segoe UI, Arial, sans-serif" font-size="15" font-weight="600">' + esc(cityTxt) + '</text>'
			+ '<text x="52" y="466" fill="#34d399" font-family="Consolas, monospace" font-size="14" font-weight="700">' + esc(coordTxt) + '</text>'
			+ '<text x="788" y="466" fill="#e2e8f0" font-family="Consolas, monospace" font-size="14" text-anchor="end">' + esc(timeTxt) + '</text>'
			+ '</svg>';
		return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
	}

	function getActiveVendor() {
		if (window.CLIENT_PORTAL && window.CLIENT_PORTAL.resolveActiveVendor) {
			return window.CLIENT_PORTAL.resolveActiveVendor();
		}
		var vendors = readList(KEYS.VENDORS, []);
		return vendors[0] || { id: 1, companyName: 'BrightWave Supplies', clientName: 'Vendor Admin' };
	}

	function buildSampleWorkReports() {
		var today = todayIsoDate();
		var seedSites = sites.length ? sites : [
			{
				projectId: projects[0] ? projects[0].id : 1,
				projectName: projects[0] ? projects[0].projectName : 'Bhima Koregaon Core Zone Sanitation',
				cityName: 'Koregaon Bhima',
				siteName: 'Vijay Stambh Main Gate Zone A',
				latitude: '18.6518',
				longitude: '74.0609',
				mapUrl: 'https://www.google.com/maps?q=18.6518,74.0609'
			},
			{
				projectId: projects[0] ? projects[0].id : 1,
				projectName: projects[0] ? projects[0].projectName : 'Bhima Koregaon Core Zone Sanitation',
				cityName: 'Perne Phata',
				siteName: 'Perne Phata Parking Hub',
				latitude: '18.6226',
				longitude: '74.0419',
				mapUrl: 'https://www.google.com/maps?q=18.6226,74.0419'
			}
		];

		var times = [
			{ cap: '16:16:00', sub: '10:46:55' },
			{ cap: '16:15:30', sub: '10:46:27' },
			{ cap: '16:15:00', sub: '10:46:01' },
			{ cap: '16:14:20', sub: '10:45:37' },
			{ cap: '15:40:00', sub: '10:15:13' },
			{ cap: '15:06:00', sub: '09:36:38' }
		];

		var baseWorkId = 12078;
		return times.map(function (t, idx) {
			var s = seedSites[idx % seedSites.length];
			var lat = s.latitude || '18.6518';
			var lng = s.longitude || '74.0609';
			var mapUrl = isValidUrl(s.mapUrl)
				? s.mapUrl
				: ('https://www.google.com/maps?q=' + lat + ',' + lng);

			return {
				workId: baseWorkId - idx,
				companyName: activeVendor.companyName,
				projectId: s.projectId,
				projectName: s.projectName || '-',
				cityName: s.cityName || '-',
				siteName: s.siteName || 'Field Site',
				latitude: lat,
				longitude: lng,
				mapUrl: mapUrl,
				photoUrl: '',
				captureDate: today,
				captureTime: t.cap,
				submittedAt: today + ' ' + t.sub
			};
		});
	}

	function loadData() {
		activeVendor = getActiveVendor();
		document.getElementById('rpVendorLabel').textContent = activeVendor.companyName || 'your organization';
		var co = (activeVendor.companyName || '').trim().toLowerCase();

		if (window.CLIENT_PORTAL && window.CLIENT_PORTAL.getVendorProjects) {
			projects = window.CLIENT_PORTAL.getVendorProjects(activeVendor);
		} else {
			projects = readList(KEYS.PROJECTS, []).filter(function (p) {
				return (p.clientOrg || '').trim().toLowerCase() === co;
			});
		}

		clientCities = readList(KEYS.CITIES, []).filter(function (c) {
			return !c.companyName || (c.companyName || '').trim().toLowerCase() === co;
		});
		superadminCities = readList(KEYS.SUPER_CITIES, []);

		sites = readList(KEYS.SITES, []).filter(function (s) {
			return !s.companyName || (s.companyName || '').trim().toLowerCase() === co;
		});

		admins = readList(KEYS.ADMINS, []).filter(function (a) {
			return !a.companyName || (a.companyName || '').trim().toLowerCase() === co;
		});

		var storedWork = readList(KEYS.WORK_REPORTS, []).filter(function (r) {
			return !r.companyName || (r.companyName || '').trim().toLowerCase() === co;
		});
		workReports = storedWork.length ? storedWork : buildSampleWorkReports();
	}

	function getCitiesCountForProject(p) {
		var pid = String(p.id);
		var pName = (p.projectName || '').trim().toLowerCase();
		var mapped = clientCities.filter(function (c) {
			return String(c.projectId) === pid || (c.projectName || '').trim().toLowerCase() === pName;
		});
		if (mapped.length) return mapped.length;
		return superadminCities.filter(function (c) {
			return String(c.projectId) === pid || (c.projectName || '').trim().toLowerCase() === pName;
		}).length;
	}

	function getSitesForProject(p) {
		var pid = String(p.id);
		var pName = (p.projectName || '').trim().toLowerCase();
		return sites.filter(function (s) {
			return String(s.projectId) === pid || (s.projectName || '').trim().toLowerCase() === pName;
		});
	}

	function populateProjectFilter() {
		var el = document.getElementById('repProjectFilter');
		var prev = el.value || 'ALL';
		var opts = projects.map(function (p) {
			return '<option value="' + p.id + '">' + esc(p.projectName) + '</option>';
		}).join('');
		el.innerHTML = '<option value="ALL">All Projects</option>' + opts;
		if (prev !== 'ALL' && projects.some(function (p) { return String(p.id) === String(prev); })) {
			el.value = prev;
		}
	}

	function populateCityFilter() {
		var el = document.getElementById('repCityFilter');
		var prev = el.value || 'ALL';
		var pid = document.getElementById('repProjectFilter').value;

		var sourceList = currentTab === 'work' ? workReports : sites;
		var citySet = {};
		sourceList.forEach(function (item) {
			if (pid !== 'ALL' && String(item.projectId) !== String(pid)) return;
			var name = (item.cityName || '').trim();
			if (name) citySet[name.toLowerCase()] = name;
		});

		var names = Object.keys(citySet).map(function (k) { return citySet[k]; }).sort();
		el.innerHTML = '<option value="ALL">All Cities</option>' + names.map(function (n) {
			return '<option value="' + esc(n) + '">' + esc(n) + '</option>';
		}).join('');
		el.value = names.indexOf(prev) !== -1 ? prev : 'ALL';
	}

	function updateKpisAndBadges() {
		var today = todayIsoDate();
		var todayCount = workReports.filter(function (r) { return (r.captureDate || '') === today; }).length;
		var totalUnits = sites.reduce(function (sum, s) { return sum + getSiteQty(s); }, 0);

		document.getElementById('kpiTotalReports').textContent = workReports.length;
		document.getElementById('kpiTodayReports').textContent = todayCount + ' today';
		document.getElementById('kpiTotalPhotos').textContent = workReports.length;
		document.getElementById('kpiTotalSites').textContent = sites.length;
		document.getElementById('kpiTotalUnits').textContent = totalUnits.toLocaleString('en-IN') + ' qty';
		document.getElementById('kpiTotalProjects').textContent = projects.length;
		document.getElementById('kpiTotalAdmins').textContent = admins.length + (admins.length === 1 ? ' admin' : ' admins');

		document.getElementById('tabBadgeWork').textContent = workReports.length;
		document.getElementById('tabBadgeProjects').textContent = projects.length;
		document.getElementById('tabBadgeSites').textContent = sites.length;
		document.getElementById('tabBadgeAdmins').textContent = admins.length;
	}

	function applyTabThemeBanner() {
		var theme = TAB_THEMES[currentTab] || TAB_THEMES.work;
		var banner = document.getElementById('repCardBanner');
		banner.classList.remove('theme-work', 'theme-projects', 'theme-sites', 'theme-admins');
		banner.classList.add(theme.cls);
		document.getElementById('repHeaderIcon').innerHTML = '<i class="ti ' + theme.icon + '"></i>';
		document.getElementById('repTitle').textContent = theme.title;
		document.getElementById('repSubtitle').textContent = theme.sub;
	}

	function updateFilterVisibility() {
		var searchInput = document.getElementById('repSearchInput');
		var projFilter = document.getElementById('repProjectFilter');
		var cityFilter = document.getElementById('repCityFilter');
		var dateFilter = document.getElementById('repDateFilter');
		var viewToggle = document.getElementById('repViewToggle');
		var gridBtn = document.getElementById('repGridViewBtn');
		var clearBtn = document.getElementById('repClearFilterBtn');

		var placeholders = {
			work:     'Search Work ID, site, city...',
			projects: 'Search project, code, event, supervisor...',
			sites:    'Search site name, city, project...',
			admins:   'Search admin name or username...'
		};
		searchInput.placeholder = placeholders[currentTab] || 'Search...';

		projFilter.classList.toggle('d-none', currentTab === 'admins');
		cityFilter.classList.toggle('d-none', currentTab === 'projects' || currentTab === 'admins');
		dateFilter.classList.toggle('d-none', currentTab !== 'work');

		var supportsCards = currentTab === 'work' || currentTab === 'projects';
		viewToggle.classList.toggle('d-none', !supportsCards);
		if (currentTab === 'projects') {
			gridBtn.innerHTML = '<i class="ti ti-layout-grid"></i><span>Cards</span>';
			gridBtn.title = 'Card View';
		} else {
			gridBtn.innerHTML = '<i class="ti ti-photo"></i><span>Gallery</span>';
			gridBtn.title = 'Photo Gallery View';
		}

		var hasFilter = Boolean(searchInput.value.trim())
			|| projFilter.value !== 'ALL'
			|| cityFilter.value !== 'ALL'
			|| Boolean(dateFilter.value);
		clearBtn.classList.toggle('d-none', !hasFilter);
		clearBtn.classList.toggle('d-inline-flex', hasFilter);
	}

	function resetTableScroll() {
		var resp = document.querySelector('#repTableWrap .table-responsive');
		if (resp) resp.scrollLeft = 0;
	}

	function updatePagination(totalItems) {
		var totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
		if (currentPage > totalPages) currentPage = totalPages;
		var startIdx = (currentPage - 1) * PAGE_SIZE;
		var endNum = Math.min(startIdx + PAGE_SIZE, totalItems);

		document.getElementById('repFilteredCount').textContent = totalItems;
		document.getElementById('repPageLabel').textContent = 'Page ' + currentPage + ' of ' + totalPages;
		document.getElementById('repPrevPageBtn').disabled = currentPage <= 1;
		document.getElementById('repNextPageBtn').disabled = currentPage >= totalPages;
		document.getElementById('repShowingText').textContent = totalItems
			? ('Showing ' + (startIdx + 1) + ' to ' + endNum + ' of ' + totalItems + ' records')
			: 'Showing 0 records';

		return { startIdx: startIdx, endIdx: startIdx + PAGE_SIZE };
	}

	// ==================== TAB RENDERERS ====================

	function renderDailyWorkTab() {
		var q = document.getElementById('repSearchInput').value.trim().toLowerCase();
		var pid = document.getElementById('repProjectFilter').value;
		var city = document.getElementById('repCityFilter').value;
		var dateVal = document.getElementById('repDateFilter').value;

		filteredWorkCache = workReports.filter(function (r) {
			var matchQ = String(r.workId).toLowerCase().includes(q)
				|| ('#' + r.workId).toLowerCase().includes(q)
				|| (r.projectName || '').toLowerCase().includes(q)
				|| (r.cityName || '').toLowerCase().includes(q)
				|| (r.siteName || '').toLowerCase().includes(q)
				|| (r.submittedAt || '').toLowerCase().includes(q);
			var matchProj = pid === 'ALL' || String(r.projectId) === String(pid);
			var matchCity = city === 'ALL' || (r.cityName || '').toLowerCase() === city.toLowerCase();
			var matchDate = !dateVal || (r.captureDate || '') === dateVal;
			return matchQ && matchProj && matchCity && matchDate;
		});

		lastExport = {
			name: 'daily-work-reports.csv',
			headers: ['Work ID', 'Project', 'City', 'Site', 'Map URL', 'Date', 'Time', 'Submitted At'],
			rows: filteredWorkCache.map(function (r) {
				return ['#' + r.workId, r.projectName, r.cityName, r.siteName, r.mapUrl || '-', r.captureDate || '-', r.captureTime || '-', r.submittedAt || '-'];
			})
		};

		var pageRange = updatePagination(filteredWorkCache.length);
		var pageItems = filteredWorkCache.slice(pageRange.startIdx, pageRange.endIdx);

		var tableWrap = document.getElementById('repTableWrap');
		var galleryWrap = document.getElementById('repGalleryWrap');

		if (viewMode === 'GALLERY') {
			tableWrap.classList.add('d-none');
			galleryWrap.classList.remove('d-none');
			var galleryBody = document.getElementById('repGalleryBody');

			if (!pageItems.length) {
				galleryBody.innerHTML = '<div class="col-12 text-center py-5 text-muted">'
					+ '<i class="ti ti-photo-off fs-28 d-block mb-2 opacity-50"></i>'
					+ '<div class="fw-medium">No daily work photos match your filter</div></div>';
				return;
			}

			galleryBody.innerHTML = pageItems.map(function (r, idx) {
				var globalIdx = pageRange.startIdx + idx;
				var thumbSrc = isValidPhotoUrl(r.photoUrl) ? r.photoUrl : buildDemoGeoPhotoSvg(r);
				var mapBtn = isValidUrl(r.mapUrl)
					? '<a href="' + esc(r.mapUrl) + '" target="_blank" rel="noopener noreferrer" class="rp-map-link py-1 px-2"><i class="ti ti-map-pin-filled"></i>Map</a>'
					: '';

				return '<div class="col-xl-3 col-lg-4 col-md-6">'
					+ '<div class="rp-gallery-card">'
					+ '<div class="rp-gallery-thumb" onclick="openWorkPhotoModal(' + globalIdx + ')">'
					+ '<img src="' + thumbSrc + '" alt="Work #' + esc(r.workId) + '">'
					+ '<span class="rp-gallery-id-float">#' + esc(r.workId) + '</span>'
					+ '<span class="rp-gallery-time-float">' + esc(r.captureDate || '') + ' ' + esc(r.captureTime || '') + '</span>'
					+ '</div>'
					+ '<div class="p-3 d-flex flex-column flex-fill">'
					+ '<div class="fw-bold text-dark small text-truncate mb-1" title="' + esc(r.siteName) + '">' + esc(r.siteName) + '</div>'
					+ '<div class="text-muted text-truncate mb-2" style="font-size: 0.74rem;">' + esc(r.projectName) + '</div>'
					+ '<div class="mt-auto d-flex align-items-center justify-content-between gap-2 pt-2 border-top">'
					+ '<span class="rp-city-chip text-truncate" style="max-width: 130px;"><i class="ti ti-map-pin"></i>' + esc(r.cityName) + '</span>'
					+ mapBtn
					+ '</div></div></div></div>';
			}).join('');
			return;
		}

		galleryWrap.classList.add('d-none');
		tableWrap.classList.remove('d-none');

		document.getElementById('repTableHead').innerHTML =
			'<tr>'
			+ '<th style="width: 105px;">Work ID</th>'
			+ '<th>Project</th>'
			+ '<th>City</th>'
			+ '<th>Site</th>'
			+ '<th style="width: 105px;">Photo</th>'
			+ '<th style="width: 105px;">Location</th>'
			+ '<th style="width: 130px;">Date &amp; Time</th>'
			+ '<th style="width: 145px;">Submitted At</th>'
			+ '</tr>';

		var tbody = document.getElementById('repTableBody');
		if (!pageItems.length) {
			tbody.innerHTML = '<tr><td colspan="8" class="text-center py-5 text-muted">'
				+ '<i class="ti ti-clipboard-off fs-28 d-block mb-2 opacity-50"></i>'
				+ '<div class="fw-medium">No daily work reports found</div>'
				+ '<small>Try clearing your search, project, city, or date filter.</small>'
				+ '</td></tr>';
			return;
		}

		tbody.innerHTML = pageItems.map(function (r, idx) {
			var globalIdx = pageRange.startIdx + idx;
			var mapHtml = isValidUrl(r.mapUrl)
				? '<a href="' + esc(r.mapUrl) + '" target="_blank" rel="noopener noreferrer" class="rp-map-link"><i class="ti ti-map-pin-filled"></i>Map</a>'
				: '<span class="text-muted small">-</span>';

			return '<tr>'
				+ '<td><span class="rp-work-id">#' + esc(r.workId) + '</span></td>'
				+ '<td class="fw-semibold text-dark small">' + esc(r.projectName || '-') + '</td>'
				+ '<td><span class="rp-city-chip"><i class="ti ti-map-pin"></i>' + esc(r.cityName || '-') + '</span></td>'
				+ '<td class="fw-semibold text-dark small">' + esc(r.siteName || '-') + '</td>'
				+ '<td><button type="button" class="rp-photo-btn" onclick="openWorkPhotoModal(' + globalIdx + ')"><i class="ti ti-photo fs-14"></i>View</button></td>'
				+ '<td>' + mapHtml + '</td>'
				+ '<td><div class="fw-semibold text-dark small">' + esc(r.captureDate || '-') + '</div>'
				+ '<small class="text-primary fw-semibold">' + esc(r.captureTime || '') + '</small></td>'
				+ '<td class="small text-muted fw-medium">' + esc(r.submittedAt || '-') + '</td>'
				+ '</tr>';
		}).join('');
	}

	function renderProjectsTab() {
		var q = document.getElementById('repSearchInput').value.trim().toLowerCase();
		var pid = document.getElementById('repProjectFilter').value;

		var list = projects.filter(function (p) {
			var svcs = Array.isArray(p.services) ? p.services : [];
			var matchQ = (p.projectName || '').toLowerCase().includes(q)
				|| (p.projectCode || '').toLowerCase().includes(q)
				|| (p.eventName || '').toLowerCase().includes(q)
				|| (p.supervisorName || '').toLowerCase().includes(q)
				|| (p.taluka || '').toLowerCase().includes(q)
				|| (p.district || '').toLowerCase().includes(q)
				|| svcs.some(function (s) { return s.toLowerCase().includes(q); });
			return matchQ && (pid === 'ALL' || String(p.id) === String(pid));
		});

		lastExport = {
			name: 'project-report.csv',
			headers: ['Code', 'Project Name', 'Event', 'State', 'District', 'Taluka', 'Supervisor', 'Contact', 'Cities', 'Sites', 'Total Qty', 'Services', 'Status'],
			rows: list.map(function (p) {
				var pSites = getSitesForProject(p);
				var pQty = pSites.reduce(function (sum, s) { return sum + getSiteQty(s); }, 0);
				return [
					p.projectCode || '-', p.projectName, p.eventName || '-',
					p.state || '-', p.district || '-', p.taluka || '-',
					p.supervisorName || '-', p.supervisorContact || '-',
					getCitiesCountForProject(p), pSites.length, pQty,
					(p.services || []).join(' | '), p.status || 'Active'
				];
			})
		};

		var pageRange = updatePagination(list.length);
		var pageItems = list.slice(pageRange.startIdx, pageRange.endIdx);

		var tableWrap = document.getElementById('repTableWrap');
		var galleryWrap = document.getElementById('repGalleryWrap');

		// Cards View for Project Report
		if (viewMode === 'GALLERY') {
			tableWrap.classList.add('d-none');
			galleryWrap.classList.remove('d-none');
			var gridBody = document.getElementById('repGalleryBody');

			if (!pageItems.length) {
				gridBody.innerHTML = '<div class="col-12 text-center py-5 text-muted">'
					+ '<i class="ti ti-folders-off fs-28 d-block mb-2 opacity-50"></i>'
					+ '<div class="fw-medium">No projects found</div></div>';
				return;
			}

			gridBody.innerHTML = pageItems.map(function (p) {
				var cityCount = getCitiesCountForProject(p);
				var pSites = getSitesForProject(p);
				var pQty = pSites.reduce(function (sum, s) { return sum + getSiteQty(s); }, 0);

				return '<div class="col-xl-6 col-12">'
					+ '<div class="rp-prj-card">'
					+ '<div class="d-flex align-items-start justify-content-between gap-2 mb-3">'
					+ '<div class="d-flex align-items-center gap-3 overflow-hidden">'
					+ '<span class="rp-prj-icon"><i class="ti ti-briefcase"></i></span>'
					+ '<div class="overflow-hidden">'
					+ '<div class="fw-bold text-dark">' + esc(p.projectName) + '</div>'
					+ '<div class="d-flex align-items-center flex-wrap gap-1 mt-1">'
					+ (p.projectCode ? '<span class="rp-code-tag">' + esc(p.projectCode) + '</span>' : '')
					+ (p.eventName ? '<span class="rp-event-pill"><i class="ti ti-calendar-event"></i>' + esc(p.eventName) + '</span>' : '')
					+ '</div></div></div>'
					+ '<div class="flex-shrink-0">' + renderStatusBadge(p.status) + '</div>'
					+ '</div>'

					+ '<div class="row g-2 mb-3">'
					+ '<div class="col-4"><div class="rp-prj-stat-box stat-cities"><strong>' + cityCount + '</strong><small>Cities</small></div></div>'
					+ '<div class="col-4"><div class="rp-prj-stat-box stat-sites"><strong>' + pSites.length + '</strong><small>Sites</small></div></div>'
					+ '<div class="col-4"><div class="rp-prj-stat-box stat-qty"><strong>' + pQty + '</strong><small>Units Qty</small></div></div>'
					+ '</div>'

					+ '<div class="small text-dark fw-medium mb-2"><i class="ti ti-map-pin text-primary me-1"></i>'
					+ esc((p.taluka || '-') + ', ' + (p.district || '-') + (p.state ? ', ' + p.state : '')) + '</div>'

					+ '<div class="d-flex flex-wrap gap-1 mb-3">' + renderServicePills(p.services) + '</div>'

					+ '<div class="mt-auto pt-3 border-top d-flex align-items-center justify-content-between flex-wrap gap-2">'
					+ '<div class="d-flex align-items-center gap-2">'
					+ '<span class="rp-avatar-badge" style="width:32px;height:32px;font-size:0.72rem;">' + esc(getInitials(p.supervisorName || 'NA')) + '</span>'
					+ '<div><div class="fw-bold text-dark small" style="line-height:1.15;">' + esc(p.supervisorName || 'Unassigned') + '</div>'
					+ (p.supervisorContact ? '<small class="text-muted" style="font-size:0.72rem;">' + esc(p.supervisorContact) + '</small>' : '') + '</div>'
					+ '</div>'
					+ '<a href="/client/area-report?projectId=' + encodeURIComponent(p.id) + '" class="rp-report-link">'
					+ '<i class="ti ti-file-analytics"></i>Area Report</a>'
					+ '</div>'
					+ '</div></div>';
			}).join('');
			return;
		}

		// Vibrant Zero-Overflow Table View for Project Report
		galleryWrap.classList.add('d-none');
		tableWrap.classList.remove('d-none');

		document.getElementById('repTableHead').innerHTML =
			'<tr>'
			+ '<th style="width: 27%;">Project &amp; Event</th>'
			+ '<th style="width: 13%;">Location</th>'
			+ '<th style="width: 15%;">Coverage</th>'
			+ '<th style="width: 14%;">Supervisor</th>'
			+ '<th style="width: 21%;">Services</th>'
			+ '<th class="text-end" style="width: 10%;">Status</th>'
			+ '</tr>';

		document.getElementById('repTableBody').innerHTML = pageItems.length ? pageItems.map(function (p) {
			var cityCount = getCitiesCountForProject(p);
			var pSites = getSitesForProject(p);
			var pQty = pSites.reduce(function (sum, s) { return sum + getSiteQty(s); }, 0);

			var supHtml = p.supervisorName
				? '<div class="d-flex align-items-center gap-2">'
					+ '<span class="rp-avatar-badge" style="width:32px;height:32px;font-size:0.72rem;">' + esc(getInitials(p.supervisorName)) + '</span>'
					+ '<div><div class="fw-bold text-dark small">' + esc(p.supervisorName) + '</div>'
					+ (p.supervisorContact ? '<small class="text-muted" style="font-size:0.72rem;">' + esc(p.supervisorContact) + '</small>' : '') + '</div>'
					+ '</div>'
				: '<span class="text-muted small">Unassigned</span>';

			return '<tr>'
				+ '<td><div class="d-flex align-items-start gap-2">'
				+ '<span class="rp-prj-icon mt-1"><i class="ti ti-briefcase"></i></span>'
				+ '<div>'
				+ '<div class="fw-bold text-dark small">' + esc(p.projectName) + '</div>'
				+ '<div class="d-flex flex-wrap align-items-center gap-1 mt-1">'
				+ (p.projectCode ? '<span class="rp-code-tag">' + esc(p.projectCode) + '</span>' : '')
				+ (p.eventName ? '<span class="rp-event-pill"><i class="ti ti-calendar-event"></i>' + esc(p.eventName) + '</span>' : '')
				+ '</div></div></div></td>'
				+ '<td><div class="fw-bold text-dark small">' + esc((p.taluka || '-') + ', ' + (p.district || '-')) + '</div>'
				+ '<small class="text-muted">' + esc(p.state || '-') + '</small></td>'
				+ '<td><div class="d-flex flex-wrap gap-1">'
				+ '<span class="rp-metric-chip chip-cities"><i class="ti ti-map-2"></i>' + cityCount + ' ' + (cityCount === 1 ? 'City' : 'Cities') + '</span>'
				+ '<span class="rp-metric-chip chip-sites"><i class="ti ti-map-pin"></i>' + pSites.length + ' ' + (pSites.length === 1 ? 'Site' : 'Sites') + '</span>'
				+ '<span class="rp-metric-chip chip-qty"><i class="ti ti-box"></i>' + pQty + ' Qty</span>'
				+ '</div></td>'
				+ '<td>' + supHtml + '</td>'
				+ '<td><div class="d-flex flex-wrap gap-1">' + renderServicePills(p.services) + '</div></td>'
				+ '<td class="text-end">'
				+ '<div class="mb-2">' + renderStatusBadge(p.status) + '</div>'
				+ '<a href="/client/area-report?projectId=' + encodeURIComponent(p.id) + '" class="rp-report-link"><i class="ti ti-file-analytics"></i>Report</a>'
				+ '</td>'
				+ '</tr>';
		}).join('') : '<tr><td colspan="6" class="text-center py-5 text-muted">No projects found.</td></tr>';
	}

	function renderSitesTab() {
		document.getElementById('repGalleryWrap').classList.add('d-none');
		document.getElementById('repTableWrap').classList.remove('d-none');

		var q = document.getElementById('repSearchInput').value.trim().toLowerCase();
		var pid = document.getElementById('repProjectFilter').value;
		var city = document.getElementById('repCityFilter').value;

		var list = sites.filter(function (s) {
			var matchQ = (s.siteName || '').toLowerCase().includes(q)
				|| (s.siteCode || '').toLowerCase().includes(q)
				|| (s.projectName || '').toLowerCase().includes(q)
				|| (s.cityName || '').toLowerCase().includes(q);
			var matchProj = pid === 'ALL' || String(s.projectId) === String(pid);
			var matchCity = city === 'ALL' || (s.cityName || '').toLowerCase() === city.toLowerCase();
			return matchQ && matchProj && matchCity;
		});

		lastExport = {
			name: 'site-allocation-report.csv',
			headers: ['Site Code', 'Site Name', 'Project', 'City', 'Total Qty', 'Map URL', 'Status'],
			rows: list.map(function (s) {
				return [s.siteCode || '-', s.siteName, s.projectName || '-', s.cityName || '-', getSiteQty(s), s.mapUrl || '-', s.status || 'Active'];
			})
		};

		var pageRange = updatePagination(list.length);
		var pageItems = list.slice(pageRange.startIdx, pageRange.endIdx);

		document.getElementById('repTableHead').innerHTML =
			'<tr><th style="width: 55px;">#</th><th>Site Name</th><th>Project</th><th>City</th><th>Total Qty</th><th>Location</th><th>Status</th></tr>';

		document.getElementById('repTableBody').innerHTML = pageItems.length ? pageItems.map(function (s, idx) {
			var mapHtml = isValidUrl(s.mapUrl)
				? '<a href="' + esc(s.mapUrl) + '" target="_blank" rel="noopener noreferrer" class="rp-map-link"><i class="ti ti-map-pin-filled"></i>Map</a>'
				: '<span class="text-muted small">-</span>';

			return '<tr>'
				+ '<td class="text-muted fw-bold">' + (pageRange.startIdx + idx + 1) + '</td>'
				+ '<td><div class="d-flex align-items-center gap-2">'
				+ '<span class="rp-site-icon"><i class="ti ti-building-community"></i></span>'
				+ '<div><div class="fw-bold text-dark small">' + esc(s.siteName) + '</div>'
				+ (s.siteCode ? '<span class="rp-code-tag">' + esc(s.siteCode) + '</span>' : '') + '</div>'
				+ '</div></td>'
				+ '<td class="small fw-medium text-dark">' + esc(s.projectName || '-') + '</td>'
				+ '<td><span class="rp-city-chip"><i class="ti ti-map-pin"></i>' + esc(s.cityName || '-') + '</span></td>'
				+ '<td><span class="rp-qty-pill"><i class="ti ti-box"></i>' + getSiteQty(s) + '</span></td>'
				+ '<td>' + mapHtml + '</td>'
				+ '<td>' + renderStatusBadge(s.status || 'Active') + '</td>'
				+ '</tr>';
		}).join('') : '<tr><td colspan="7" class="text-center py-5 text-muted">No sites found.</td></tr>';
	}

	function renderAdminsTab() {
		document.getElementById('repGalleryWrap').classList.add('d-none');
		document.getElementById('repTableWrap').classList.remove('d-none');

		var q = document.getElementById('repSearchInput').value.trim().toLowerCase();
		var list = admins.filter(function (a) {
			return (a.name || '').toLowerCase().includes(q)
				|| (a.username || '').toLowerCase().includes(q);
		});

		lastExport = {
			name: 'admin-username-report.csv',
			headers: ['S.No', 'Admin Name', 'Username', 'Created At', 'Password Updated'],
			rows: list.map(function (a, i) {
				return [i + 1, a.name, a.username, a.createdAt || '-', a.passwordUpdatedAt || '-'];
			})
		};

		var pageRange = updatePagination(list.length);
		var pageItems = list.slice(pageRange.startIdx, pageRange.endIdx);

		document.getElementById('repTableHead').innerHTML =
			'<tr><th style="width: 60px;">#</th><th>Admin Name</th><th>Username</th><th>Created At</th><th>Password Updated</th></tr>';

		document.getElementById('repTableBody').innerHTML = pageItems.length ? pageItems.map(function (a, idx) {
			return '<tr>'
				+ '<td class="text-muted fw-bold">' + (pageRange.startIdx + idx + 1) + '</td>'
				+ '<td><div class="d-flex align-items-center gap-2">'
				+ '<span class="rp-avatar-badge rp-avatar-amber">' + esc(getInitials(a.name)) + '</span>'
				+ '<span class="fw-bold text-dark small">' + esc(a.name) + '</span>'
				+ '</div></td>'
				+ '<td><span class="rp-work-id">' + esc(a.username) + '</span></td>'
				+ '<td class="small text-dark fw-medium">' + esc(a.createdAt || '-') + '</td>'
				+ '<td class="small text-muted">' + esc(a.passwordUpdatedAt || '-') + '</td>'
				+ '</tr>';
		}).join('') : '<tr><td colspan="5" class="text-center py-5 text-muted">No admin accounts found.</td></tr>';
	}

	function render() {
		updateKpisAndBadges();
		applyTabThemeBanner();
		updateFilterVisibility();
		resetTableScroll();

		if (currentTab === 'work') {
			renderDailyWorkTab();
		} else if (currentTab === 'projects') {
			renderProjectsTab();
		} else if (currentTab === 'sites') {
			renderSitesTab();
		} else {
			renderAdminsTab();
		}
	}

	// ==================== PHOTO LIGHTBOX MODAL ====================

	function populateWorkPhotoModal(idx) {
		var r = filteredWorkCache[idx];
		if (!r) return;
		activePhotoIndex = idx;

		var imgSrc = isValidPhotoUrl(r.photoUrl) ? r.photoUrl : buildDemoGeoPhotoSvg(r);
		document.getElementById('wpModalTitle').textContent = r.siteName || 'Work Report Photo';
		document.getElementById('wpModalSub').textContent = (r.projectName || '-') + ' • ' + (r.cityName || '-');
		document.getElementById('wpModalWorkId').textContent = '#' + r.workId;
		document.getElementById('wpModalImage').src = imgSrc;
		document.getElementById('wpModalProject').textContent = r.projectName || '-';
		document.getElementById('wpModalCity').textContent = r.cityName || '-';
		document.getElementById('wpModalSite').textContent = r.siteName || '-';
		document.getElementById('wpModalCoords').textContent = (r.latitude && r.longitude) ? (r.latitude + ', ' + r.longitude) : '-';
		document.getElementById('wpModalCaptured').textContent = (r.captureDate || '-') + ' ' + (r.captureTime || '');
		document.getElementById('wpModalSubmitted').textContent = r.submittedAt || '-';

		var mapBtn = document.getElementById('wpOpenMapBtn');
		if (isValidUrl(r.mapUrl)) {
			mapBtn.href = r.mapUrl;
			mapBtn.classList.remove('d-none');
		} else {
			mapBtn.classList.add('d-none');
		}

		var dlBtn = document.getElementById('wpDownloadPhotoBtn');
		dlBtn.href = imgSrc;
		var dlExt = '.svg';
		if (/^data:image\/png/i.test(imgSrc)) {
			dlExt = '.png';
		} else if (/^data:image\/jpe?g/i.test(imgSrc) || /^https?:\/\//i.test(imgSrc)) {
			dlExt = '.jpg';
		}
		dlBtn.download = 'work-' + r.workId + '-photo' + dlExt;

		document.getElementById('wpPrevPhotoBtn').disabled = idx <= 0;
		document.getElementById('wpNextPhotoBtn').disabled = idx >= filteredWorkCache.length - 1;
	}

	window.openWorkPhotoModal = function (idx) {
		populateWorkPhotoModal(idx);
		bootstrap.Modal.getOrCreateInstance(document.getElementById('workPhotoModal')).show();
	};

	function exportCsv(filename, headers, rows) {
		if (window.CLIENT_PORTAL && window.CLIENT_PORTAL.exportToCsv) {
			window.CLIENT_PORTAL.exportToCsv(filename, headers, rows);
			return;
		}
		function cell(v) { return '"' + String(v === undefined || v === null ? '' : v).replace(/"/g, '""') + '"'; }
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

	// ==================== INIT ====================

	document.addEventListener('DOMContentLoaded', function () {
		['workPhotoModal', 'rpToastWrap'].forEach(function (id) {
			var el = document.getElementById(id);
			if (el) document.body.appendChild(el);
		});

		loadData();
		populateProjectFilter();
		populateCityFilter();
		render();

		document.querySelectorAll('[data-tab]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				document.querySelectorAll('[data-tab]').forEach(function (b) { b.classList.remove('active'); });
				this.classList.add('active');
				currentTab = this.getAttribute('data-tab');
				currentPage = 1;
				populateCityFilter();
				render();
			});
		});

		document.getElementById('repSearchInput').addEventListener('input', function () {
			currentPage = 1;
			render();
		});
		document.getElementById('repProjectFilter').addEventListener('change', function () {
			currentPage = 1;
			populateCityFilter();
			render();
		});
		document.getElementById('repCityFilter').addEventListener('change', function () {
			currentPage = 1;
			render();
		});
		document.getElementById('repDateFilter').addEventListener('change', function () {
			currentPage = 1;
			render();
		});
		document.getElementById('repClearFilterBtn').addEventListener('click', function () {
			document.getElementById('repSearchInput').value = '';
			document.getElementById('repProjectFilter').value = 'ALL';
			document.getElementById('repDateFilter').value = '';
			populateCityFilter();
			document.getElementById('repCityFilter').value = 'ALL';
			currentPage = 1;
			render();
		});

		document.getElementById('repTableViewBtn').addEventListener('click', function () {
			viewMode = 'TABLE';
			this.classList.add('active');
			document.getElementById('repGridViewBtn').classList.remove('active');
			render();
		});
		document.getElementById('repGridViewBtn').addEventListener('click', function () {
			viewMode = 'GALLERY';
			this.classList.add('active');
			document.getElementById('repTableViewBtn').classList.remove('active');
			render();
		});

		document.getElementById('repPrevPageBtn').addEventListener('click', function () {
			if (currentPage > 1) { currentPage--; render(); }
		});
		document.getElementById('repNextPageBtn').addEventListener('click', function () {
			currentPage++;
			render();
		});

		document.getElementById('wpPrevPhotoBtn').addEventListener('click', function () {
			if (activePhotoIndex > 0) populateWorkPhotoModal(activePhotoIndex - 1);
		});
		document.getElementById('wpNextPhotoBtn').addEventListener('click', function () {
			if (activePhotoIndex < filteredWorkCache.length - 1) populateWorkPhotoModal(activePhotoIndex + 1);
		});

		document.getElementById('repExportCsvBtn').addEventListener('click', function () {
			exportCsv(lastExport.name, lastExport.headers, lastExport.rows);
			showToast('Exported ' + lastExport.name);
		});

		window.addEventListener('storage', function (e) {
			if (Object.values(KEYS).indexOf(e.key) !== -1) {
				loadData();
				populateProjectFilter();
				populateCityFilter();
				render();
			}
		});
	});
})();
