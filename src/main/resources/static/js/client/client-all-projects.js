(function () {
	var PROJECTS_KEY = 'zielotech_projects_v1';
	var CLIENT_CITIES_KEY = 'zielotech_client_cities_v1';
	var SUPERADMIN_CITIES_KEY = 'zielotech_cities_v1';
	var SITES_KEY = 'zielotech_client_sites_v1';
	var VENDORS_KEY = 'zielotech_vendors_v1';

	var PAGE_SIZE = 10;
	var currentPage = 1;
	var currentViewMode = 'TABLE';

	var activeVendor = null;
	var projects = [];
	var clientCities = [];
	var superadminCities = [];
	var sites = [];

	var activeSitesModalProject = null;
	var activeCitiesModalProject = null;
	var sitesOpenedFromCities = false;
	var lastFiltered = [];
	var toastTimer = null;

	var DEFAULT_SUPERADMIN_CITIES = [
		{ id: 1, projectId: 1, projectName: 'Bhima Koregaon Core Zone Sanitation', cityName: 'Koregaon Bhima', state: 'Maharashtra', district: 'Pune', taluka: 'Shirur', status: 'Active' },
		{ id: 2, projectId: 2, projectName: 'Alandi Palkhi Route Units',           cityName: 'Alandi',         state: 'Maharashtra', district: 'Pune', taluka: 'Khed',   status: 'Active' },
		{ id: 3, projectId: 3, projectName: 'Haveli Block School & Office Audit',  cityName: 'Wagholi',        state: 'Maharashtra', district: 'Pune', taluka: 'Haveli', status: 'Active' }
	];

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
				if (Array.isArray(parsed)) return parsed;
			}
		} catch (e) { /* ignore */ }
		return fallback ? fallback.slice() : [];
	}

	function writeList(key, list) {
		try { localStorage.setItem(key, JSON.stringify(list)); } catch (e) { /* ignore */ }
	}

	function showToast(msg) {
		var wrap = document.getElementById('apToastWrap');
		var label = document.getElementById('apToastMsg');
		if (!wrap || !label) return;
		label.textContent = msg;
		wrap.classList.remove('d-none');
		clearTimeout(toastTimer);
		toastTimer = setTimeout(function () { wrap.classList.add('d-none'); }, 2600);
	}

	function getInitials(name) {
		var parts = String(name || 'NA').trim().split(/\s+/).filter(Boolean);
		if (!parts.length) return 'NA';
		if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
		return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
	}

	function normalizeStatus(status) {
		return status === 'Inactive' ? 'Inactive' : 'Active';
	}

	function getSiteQty(s) {
		return Number(s.totalQty !== undefined ? s.totalQty : s.units) || 0;
	}

	function isValidUrl(str) {
		return /^https?:\/\/[^\s]+$/i.test((str || '').trim());
	}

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

	function getActiveVendor() {
		if (window.CLIENT_PORTAL && window.CLIENT_PORTAL.resolveActiveVendor) {
			return window.CLIENT_PORTAL.resolveActiveVendor();
		}
		var vendors = readList(VENDORS_KEY, []);
		return vendors[0] || { id: 1, companyName: 'BrightWave Supplies', clientName: 'Vendor Admin' };
	}

	function loadAllData() {
		activeVendor = getActiveVendor();
		document.getElementById('apVendorLabel').textContent = activeVendor.companyName || 'your organization';

		if (window.CLIENT_PORTAL && window.CLIENT_PORTAL.getVendorProjects) {
			projects = window.CLIENT_PORTAL.getVendorProjects(activeVendor);
		} else {
			var co = (activeVendor.companyName || '').trim().toLowerCase();
			projects = readList(PROJECTS_KEY, []).filter(function (p) {
				return (p.clientOrg || '').trim().toLowerCase() === co;
			});
		}

		var companyLower = (activeVendor.companyName || '').trim().toLowerCase();
		clientCities = readList(CLIENT_CITIES_KEY, []).filter(function (c) {
			return !c.companyName || (c.companyName || '').trim().toLowerCase() === companyLower;
		});

		var storedSuper = readList(SUPERADMIN_CITIES_KEY, null);
		superadminCities = (storedSuper && storedSuper.length) ? storedSuper : DEFAULT_SUPERADMIN_CITIES.slice();

		sites = readList(SITES_KEY, []).filter(function (s) {
			return !s.companyName || (s.companyName || '').trim().toLowerCase() === companyLower;
		});
	}

	function getCitiesForProject(p) {
		var pid = String(p.id);
		var pName = (p.projectName || '').trim().toLowerCase();

		var mapped = clientCities.filter(function (c) {
			return String(c.projectId) === pid || (c.projectName || '').trim().toLowerCase() === pName;
		});
		if (mapped.length) {
			return mapped.map(function (c) { return Object.assign({}, c, { _source: 'client' }); });
		}

		return superadminCities.filter(function (c) {
			return String(c.projectId) === pid || (c.projectName || '').trim().toLowerCase() === pName;
		}).map(function (c) { return Object.assign({}, c, { _source: 'superadmin' }); });
	}

	function getSitesForProject(p) {
		var pid = String(p.id);
		var pName = (p.projectName || '').trim().toLowerCase();
		return sites.filter(function (s) {
			return String(s.projectId) === pid || (s.projectName || '').trim().toLowerCase() === pName;
		});
	}

	function updateKpis() {
		var totalCitiesCount = 0;
		projects.forEach(function (p) { totalCitiesCount += getCitiesForProject(p).length; });
		var totalUnits = sites.reduce(function (sum, s) { return sum + getSiteQty(s); }, 0);

		document.getElementById('apTotal').textContent = projects.length;
		document.getElementById('apActive').textContent = projects.filter(function (p) { return normalizeStatus(p.status) === 'Active'; }).length;
		document.getElementById('apCities').textContent = totalCitiesCount;
		document.getElementById('apSites').textContent = sites.length;
		document.getElementById('apUnitsSub').textContent = totalUnits.toLocaleString('en-IN') + ' qty';
	}

	function renderToggleSwitch(isActive, handlerCall) {
		return '<label class="ap-status-toggle" title="Toggle Active / Inactive">'
			+ '<input type="checkbox" ' + (isActive ? 'checked' : '') + ' onchange="' + handlerCall + '">'
			+ '<span class="ap-toggle-slider"></span>'
			+ '<span class="ap-toggle-label ' + (isActive ? 'is-active' : 'is-inactive') + '">' + (isActive ? 'Active' : 'Inactive') + '</span>'
			+ '</label>';
	}

	function renderTableView(pageItems, startIdx) {
		if (!pageItems.length) {
			document.getElementById('apTableBody').innerHTML =
				'<tr><td colspan="6" class="text-center py-5 text-muted">'
				+ '<i class="ti ti-folders-off fs-28 d-block mb-2 opacity-50"></i>'
				+ '<div class="fw-medium">No projects found</div>'
				+ '<small>Try adjusting your search or status filter.</small>'
				+ '</td></tr>';
			return;
		}

		document.getElementById('apTableBody').innerHTML = pageItems.map(function (p, idx) {
			var serial = startIdx + idx + 1;
			var isActive = normalizeStatus(p.status) === 'Active';
			var pSites = getSitesForProject(p);
			var pCities = getCitiesForProject(p);

			var supHtml = p.supervisorName
				? '<div class="d-flex align-items-center gap-2">'
					+ '<span class="ap-sup-avatar">' + esc(getInitials(p.supervisorName)) + '</span>'
					+ '<div><div class="fw-bold text-dark small">' + esc(p.supervisorName) + '</div>'
					+ '<small class="text-muted"><i class="ti ti-phone me-1"></i>' + esc(p.supervisorContact || '-') + '</small></div>'
					+ '</div>'
				: '<span class="text-muted small">Not assigned</span>';

			return '<tr>'
				+ '<td class="fw-bold text-muted">' + serial + '</td>'
				+ '<td><div class="d-flex align-items-center gap-2">'
				+ '<span class="ap-prj-badge"><i class="ti ti-briefcase"></i></span>'
				+ '<div><div class="fw-bold text-dark small">' + esc(p.projectName) + '</div>'
				+ (p.projectCode ? '<span class="ap-code-tag">' + esc(p.projectCode) + '</span>' : '') + '</div>'
				+ '</div></td>'
				+ '<td>' + supHtml + '</td>'
				+ '<td class="small text-muted fw-medium">' + esc(p.createdAt || '-') + '</td>'
				+ '<td>' + renderToggleSwitch(isActive, 'toggleAllProjectStatus(' + p.id + ', this.checked)') + '</td>'
				+ '<td><div class="d-inline-flex align-items-center gap-2">'
				+ '<button type="button" class="btn-view-sites" onclick="openViewSitesModal(' + p.id + ')">'
				+ '<i class="ti ti-eye fs-14"></i><span>View Sites</span><span class="btn-badge-count">' + pSites.length + '</span>'
				+ '</button>'
				+ '<button type="button" class="btn-view-cities" onclick="openViewCitiesModal(' + p.id + ')">'
				+ '<i class="ti ti-map-2 fs-14"></i><span>View Cities</span><span class="btn-badge-count">' + pCities.length + '</span>'
				+ '</button>'
				+ '</div></td>'
				+ '</tr>';
		}).join('');
	}

	function renderGridView(pageItems) {
		var grid = document.getElementById('apGridBody');
		if (!pageItems.length) {
			grid.innerHTML = '<div class="col-12 text-center py-5 text-muted">'
				+ '<i class="ti ti-folders-off fs-28 d-block mb-2 opacity-50"></i>'
				+ '<div class="fw-medium">No projects found</div></div>';
			return;
		}

		grid.innerHTML = pageItems.map(function (p) {
			var isActive = normalizeStatus(p.status) === 'Active';
			var pSites = getSitesForProject(p);
			var pCities = getCitiesForProject(p);

			return '<div class="col-xl-4 col-md-6">'
				+ '<div class="ap-grid-card">'
				+ '<div class="d-flex align-items-start justify-content-between gap-2 mb-3">'
				+ '<div class="d-flex align-items-center gap-2 overflow-hidden">'
				+ '<span class="ap-prj-badge"><i class="ti ti-briefcase"></i></span>'
				+ '<div class="overflow-hidden">'
				+ '<div class="fw-bold text-dark text-truncate" title="' + esc(p.projectName) + '">' + esc(p.projectName) + '</div>'
				+ (p.projectCode ? '<span class="ap-code-tag">' + esc(p.projectCode) + '</span>' : '')
				+ '</div></div>'
				+ renderToggleSwitch(isActive, 'toggleAllProjectStatus(' + p.id + ', this.checked)')
				+ '</div>'

				+ '<div class="ap-grid-meta mb-3 small">'
				+ '<div class="d-flex justify-content-between mb-1"><span class="text-muted">Supervisor</span><strong class="text-dark">' + esc(p.supervisorName || 'Not assigned') + '</strong></div>'
				+ '<div class="d-flex justify-content-between mb-1"><span class="text-muted">Contact</span><strong class="text-dark">' + esc(p.supervisorContact || '-') + '</strong></div>'
				+ '<div class="d-flex justify-content-between"><span class="text-muted">Created At</span><span class="text-muted">' + esc(p.createdAt || '-') + '</span></div>'
				+ '</div>'

				+ '<div class="mt-auto d-flex align-items-center gap-2">'
				+ '<button type="button" class="btn-view-sites flex-fill justify-content-center" onclick="openViewSitesModal(' + p.id + ')">'
				+ '<i class="ti ti-eye fs-14"></i><span>View Sites</span><span class="btn-badge-count">' + pSites.length + '</span>'
				+ '</button>'
				+ '<button type="button" class="btn-view-cities flex-fill justify-content-center" onclick="openViewCitiesModal(' + p.id + ')">'
				+ '<i class="ti ti-map-2 fs-14"></i><span>View Cities</span><span class="btn-badge-count">' + pCities.length + '</span>'
				+ '</button>'
				+ '</div>'
				+ '</div></div>';
		}).join('');
	}

	function renderProjects() {
		updateKpis();

		var q = document.getElementById('apSearch').value.trim().toLowerCase();
		var statusFilter = document.getElementById('apStatus').value;

		lastFiltered = projects.filter(function (p) {
			var effStatus = normalizeStatus(p.status);
			var matchQ = (p.projectName || '').toLowerCase().includes(q)
				|| (p.projectCode || '').toLowerCase().includes(q)
				|| (p.supervisorName || '').toLowerCase().includes(q)
				|| (p.supervisorContact || '').toLowerCase().includes(q)
				|| (p.eventName || '').toLowerCase().includes(q);
			var matchStatus = statusFilter === 'ALL' || effStatus === statusFilter;
			return matchQ && matchStatus;
		});

		document.getElementById('apFilteredCount').textContent = lastFiltered.length;

		var totalPages = Math.max(1, Math.ceil(lastFiltered.length / PAGE_SIZE));
		if (currentPage > totalPages) currentPage = totalPages;
		var startIdx = (currentPage - 1) * PAGE_SIZE;
		var pageItems = lastFiltered.slice(startIdx, startIdx + PAGE_SIZE);

		document.getElementById('apPageLabel').textContent = 'Page ' + currentPage + ' of ' + totalPages;
		document.getElementById('apPrevPageBtn').disabled = currentPage <= 1;
		document.getElementById('apNextPageBtn').disabled = currentPage >= totalPages;

		if (!lastFiltered.length) {
			document.getElementById('apShowingText').textContent = 'Showing 0 projects';
		} else {
			var endNum = Math.min(startIdx + pageItems.length, lastFiltered.length);
			document.getElementById('apShowingText').textContent = 'Showing ' + (startIdx + 1) + ' to ' + endNum + ' of ' + lastFiltered.length + ' projects';
		}

		if (currentViewMode === 'GRID') {
			document.getElementById('apTableContainer').classList.add('d-none');
			document.getElementById('apGridContainer').classList.remove('d-none');
			renderGridView(pageItems);
		} else {
			document.getElementById('apGridContainer').classList.add('d-none');
			document.getElementById('apTableContainer').classList.remove('d-none');
			renderTableView(pageItems, startIdx);
		}
	}

	// ==================== VIEW SITES MODAL (SUPPORTS CITY DRILL-DOWN) ====================

	function populateSitesModalCityDropdown(project, selectedCity) {
		var citySelect = document.getElementById('vsCityFilter');
		var seen = {};
		var names = [];

		getCitiesForProject(project).forEach(function (c) {
			var n = (c.cityName || c.name || '').trim();
			if (n && !seen[n.toLowerCase()]) {
				seen[n.toLowerCase()] = true;
				names.push(n);
			}
		});
		getSitesForProject(project).forEach(function (s) {
			var n = (s.cityName || '').trim();
			if (n && !seen[n.toLowerCase()]) {
				seen[n.toLowerCase()] = true;
				names.push(n);
			}
		});
		if (selectedCity && selectedCity !== 'ALL' && !seen[selectedCity.toLowerCase()]) {
			names.unshift(selectedCity);
		}
		names.sort();

		citySelect.innerHTML = '<option value="ALL">All Cities</option>' + names.map(function (n) {
			return '<option value="' + esc(n) + '">' + esc(n) + '</option>';
		}).join('');

		if (selectedCity && selectedCity !== 'ALL') {
			var exact = names.find(function (n) { return n.toLowerCase() === selectedCity.toLowerCase(); });
			citySelect.value = exact || 'ALL';
		} else {
			citySelect.value = 'ALL';
		}
	}

	function renderViewSitesModalBody() {
		if (!activeSitesModalProject) return;
		var p = activeSitesModalProject;
		var q = document.getElementById('vsSearchInput').value.trim().toLowerCase();
		var cityFilter = document.getElementById('vsCityFilter').value || 'ALL';
		var statusFilter = document.getElementById('vsStatusFilter').value;

		var allProjSites = getSitesForProject(p);
		var cityScopedSites = cityFilter === 'ALL'
			? allProjSites
			: allProjSites.filter(function (s) {
				return (s.cityName || '').trim().toLowerCase() === cityFilter.trim().toLowerCase();
			});

		var totalQty = cityScopedSites.reduce(function (sum, s) { return sum + getSiteQty(s); }, 0);
		var activeCount = cityScopedSites.filter(function (s) { return normalizeStatus(s.status) === 'Active'; }).length;

		document.getElementById('vsModalTitle').textContent = cityFilter === 'ALL'
			? (p.projectName + ' — Sites List')
			: (p.projectName + ' — ' + cityFilter + ' Sites');
		document.getElementById('vsModalSub').textContent =
			(cityFilter !== 'ALL' ? ('City: ' + cityFilter + ' • ') : '')
			+ (p.projectCode || '')
			+ (p.eventName ? ' • ' + p.eventName : '');
		document.getElementById('vsTotalSites').textContent = cityScopedSites.length;
		document.getElementById('vsTotalQty').textContent = totalQty.toLocaleString('en-IN');
		document.getElementById('vsActiveSites').textContent = activeCount;

		var filtered = cityScopedSites.filter(function (s) {
			var effStatus = normalizeStatus(s.status);
			var matchQ = (s.siteName || '').toLowerCase().includes(q)
				|| (s.cityName || '').toLowerCase().includes(q)
				|| (s.mapUrl || '').toLowerCase().includes(q);
			var matchSt = statusFilter === 'ALL' || effStatus === statusFilter;
			return matchQ && matchSt;
		});

		var tbody = document.getElementById('vsTableBody');
		if (!filtered.length) {
			var emptyMsg = cityFilter !== 'ALL'
				? ('No sites registered under <strong>' + esc(cityFilter) + '</strong> yet.')
				: 'No sites found for this project.';
			tbody.innerHTML = '<tr><td colspan="6" class="text-center py-5 text-muted">'
				+ '<i class="ti ti-map-pin-off fs-28 d-block mb-2 opacity-50"></i>'
				+ '<div class="fw-medium mb-2">' + emptyMsg + '</div>'
				+ '<a href="/client/sites" class="btn btn-view-sites btn-sm"><i class="ti ti-plus fs-14"></i><span>Add Site Details</span></a>'
				+ '</td></tr>';
			return;
		}

		tbody.innerHTML = filtered.map(function (s, idx) {
			var isActive = normalizeStatus(s.status) === 'Active';
			var mapHtml = isValidUrl(s.mapUrl)
				? '<a href="' + esc(s.mapUrl) + '" target="_blank" rel="noopener noreferrer" class="ap-map-link"><i class="ti ti-map-pin"></i>Open Map</a>'
				: '<span class="text-muted small">Not added</span>';

			return '<tr>'
				+ '<td class="fw-bold text-muted">' + (idx + 1) + '</td>'
				+ '<td><div class="d-flex align-items-center gap-2">'
				+ '<span class="ap-row-icon-site"><i class="ti ti-building-community"></i></span>'
				+ '<div><div class="fw-bold text-dark small">' + esc(s.siteName) + '</div>'
				+ (s.createdAt ? '<small class="text-muted">' + esc(s.createdAt) + '</small>' : '') + '</div>'
				+ '</div></td>'
				+ '<td><span class="ap-city-chip"><i class="ti ti-map-pin"></i>' + esc(s.cityName || '-') + '</span></td>'
				+ '<td><span class="ap-qty-pill"><i class="ti ti-box"></i>' + getSiteQty(s) + '</span></td>'
				+ '<td>' + mapHtml + '</td>'
				+ '<td>' + renderToggleSwitch(isActive, 'toggleModalSiteStatus(' + s.id + ', this.checked)') + '</td>'
				+ '</tr>';
		}).join('');
	}

	window.openViewSitesModal = function (projectId, cityName, fromCities) {
		var p = projects.find(function (x) { return String(x.id) === String(projectId); });
		if (!p) return;
		activeSitesModalProject = p;
		sitesOpenedFromCities = Boolean(fromCities);

		document.getElementById('vsSearchInput').value = '';
		document.getElementById('vsStatusFilter').value = 'ALL';
		populateSitesModalCityDropdown(p, cityName || 'ALL');

		var backBtn = document.getElementById('vsBackToCitiesBtn');
		backBtn.classList.toggle('d-none', !sitesOpenedFromCities);
		backBtn.classList.toggle('d-inline-flex', sitesOpenedFromCities);

		renderViewSitesModalBody();
		bootstrap.Modal.getOrCreateInstance(document.getElementById('viewSitesModal')).show();
	};

	window.openCitySitesFromModal = function (projectId, cityName) {
		var citiesInst = bootstrap.Modal.getInstance(document.getElementById('viewCitiesModal'));
		if (citiesInst) {
			citiesInst.hide();
		}
		window.openViewSitesModal(projectId, cityName, true);
	};

	window.toggleModalSiteStatus = function (siteId, isChecked) {
		var nextStatus = isChecked ? 'Active' : 'Inactive';
		var allStoredSites = readList(SITES_KEY, []);
		var storedTarget = allStoredSites.find(function (x) { return String(x.id) === String(siteId); });
		if (storedTarget) {
			storedTarget.status = nextStatus;
			writeList(SITES_KEY, allStoredSites);
		}
		var localTarget = sites.find(function (x) { return String(x.id) === String(siteId); });
		if (localTarget) {
			localTarget.status = nextStatus;
		}
		renderViewSitesModalBody();
		renderProjects();
		showToast((localTarget ? localTarget.siteName : 'Site') + ' marked as ' + nextStatus);
	};

	// ==================== VIEW CITIES MODAL ====================

	function renderViewCitiesModalBody() {
		if (!activeCitiesModalProject) return;
		var p = activeCitiesModalProject;
		var q = document.getElementById('vcSearchInput').value.trim().toLowerCase();
		var statusFilter = document.getElementById('vcStatusFilter').value;
		var allProjCities = getCitiesForProject(p);
		var allProjSites = getSitesForProject(p);

		var activeCount = allProjCities.filter(function (c) { return normalizeStatus(c.status) === 'Active'; }).length;

		document.getElementById('vcModalTitle').textContent = p.projectName + ' — Cities List';
		document.getElementById('vcModalSub').textContent = (p.projectCode || '') + (p.eventName ? ' • ' + p.eventName : '') + ' • Click Sites pill to view site details';
		document.getElementById('vcTotalCities').textContent = allProjCities.length;
		document.getElementById('vcActiveCities').textContent = activeCount;
		document.getElementById('vcLinkedSites').textContent = allProjSites.length;

		var filtered = allProjCities.filter(function (c) {
			var effStatus = normalizeStatus(c.status);
			var name = (c.cityName || c.name || '').toLowerCase();
			var matchQ = name.includes(q)
				|| (c.taluka || '').toLowerCase().includes(q)
				|| (c.district || '').toLowerCase().includes(q)
				|| (c.state || '').toLowerCase().includes(q);
			var matchSt = statusFilter === 'ALL' || effStatus === statusFilter;
			return matchQ && matchSt;
		});

		var tbody = document.getElementById('vcTableBody');
		if (!filtered.length) {
			tbody.innerHTML = '<tr><td colspan="6" class="text-center py-5 text-muted">'
				+ '<i class="ti ti-map-off fs-28 d-block mb-2 opacity-50"></i>'
				+ '<div class="fw-medium">No cities found for this project</div>'
				+ '<small>Try clearing the search or status filter.</small>'
				+ '</td></tr>';
			return;
		}

		tbody.innerHTML = filtered.map(function (c, idx) {
			var cityName = c.cityName || c.name || '-';
			var isActive = normalizeStatus(c.status) === 'Active';
			var source = c._source || 'client';
			var citySitesCount = allProjSites.filter(function (s) {
				return (s.cityName || '').trim().toLowerCase() === cityName.trim().toLowerCase();
			}).length;

			var drillBtnClass = 'ap-sites-drill-btn' + (citySitesCount === 0 ? ' is-empty' : '');

			return '<tr>'
				+ '<td class="fw-bold text-muted">' + (idx + 1) + '</td>'
				+ '<td><div class="d-flex align-items-center gap-2">'
				+ '<span class="ap-row-icon-city"><i class="ti ti-map-pin"></i></span>'
				+ '<a href="javascript:void(0);" class="fw-bold text-dark small" onclick="openCitySitesFromModal(' + p.id + ', \'' + escJs(cityName) + '\')" title="View sites in ' + esc(cityName) + '">' + esc(cityName) + '</a>'
				+ '</div></td>'
				+ '<td class="fw-semibold text-dark small">' + esc((c.taluka || p.taluka || '-') + ', ' + (c.district || p.district || '-')) + '</td>'
				+ '<td class="text-muted small">' + esc(c.state || p.state || '-') + '</td>'
				+ '<td>'
				+ '<button type="button" class="' + drillBtnClass + '" onclick="openCitySitesFromModal(' + p.id + ', \'' + escJs(cityName) + '\')" title="Click to view site details for ' + esc(cityName) + '">'
				+ '<i class="ti ti-building-community"></i>'
				+ '<span>' + citySitesCount + (citySitesCount === 1 ? ' Site' : ' Sites') + '</span>'
				+ '<i class="ti ti-chevron-right fs-13"></i>'
				+ '</button>'
				+ '</td>'
				+ '<td>' + renderToggleSwitch(isActive, 'toggleModalCityStatus(' + c.id + ', \'' + source + '\', this.checked)') + '</td>'
				+ '</tr>';
		}).join('');
	}

	window.openViewCitiesModal = function (projectId) {
		var p = projects.find(function (x) { return String(x.id) === String(projectId); });
		if (!p) return;
		activeCitiesModalProject = p;
		document.getElementById('vcSearchInput').value = '';
		document.getElementById('vcStatusFilter').value = 'ALL';
		renderViewCitiesModalBody();
		bootstrap.Modal.getOrCreateInstance(document.getElementById('viewCitiesModal')).show();
	};

	window.toggleModalCityStatus = function (cityId, source, isChecked) {
		var nextStatus = isChecked ? 'Active' : 'Inactive';
		var updatedName = 'City';

		if (source === 'superadmin') {
			var storedSuper = readList(SUPERADMIN_CITIES_KEY, DEFAULT_SUPERADMIN_CITIES);
			var superTarget = storedSuper.find(function (x) { return String(x.id) === String(cityId); });
			if (superTarget) {
				superTarget.status = nextStatus;
				updatedName = superTarget.cityName || superTarget.name || 'City';
				writeList(SUPERADMIN_CITIES_KEY, storedSuper);
			}
			var localSuper = superadminCities.find(function (x) { return String(x.id) === String(cityId); });
			if (localSuper) {
				localSuper.status = nextStatus;
				updatedName = localSuper.cityName || localSuper.name || updatedName;
			}
		} else {
			var storedClient = readList(CLIENT_CITIES_KEY, []);
			var clientTarget = storedClient.find(function (x) { return String(x.id) === String(cityId); });
			if (clientTarget) {
				clientTarget.status = nextStatus;
				updatedName = clientTarget.cityName || clientTarget.name || 'City';
				writeList(CLIENT_CITIES_KEY, storedClient);
			}
			var localClient = clientCities.find(function (x) { return String(x.id) === String(cityId); });
			if (localClient) {
				localClient.status = nextStatus;
				updatedName = localClient.cityName || localClient.name || updatedName;
			}
		}

		renderViewCitiesModalBody();
		renderProjects();
		showToast(updatedName + ' marked as ' + nextStatus);
	};

	// ==================== PROJECT STATUS TOGGLE ====================

	window.toggleAllProjectStatus = function (projectId, isChecked) {
		var nextStatus = isChecked ? 'Active' : 'Inactive';
		var allStored = readList(PROJECTS_KEY, []);
		var storedTarget = allStored.find(function (x) { return String(x.id) === String(projectId); });
		if (storedTarget) {
			storedTarget.status = nextStatus;
			writeList(PROJECTS_KEY, allStored);
		}
		var localTarget = projects.find(function (x) { return String(x.id) === String(projectId); });
		if (localTarget) {
			localTarget.status = nextStatus;
		}
		if (window.CLIENT_PORTAL && window.CLIENT_PORTAL.refreshAreaWiseSidebar) {
			window.CLIENT_PORTAL.refreshAreaWiseSidebar();
		}
		renderProjects();
		showToast((localTarget ? localTarget.projectName : 'Project') + ' marked as ' + nextStatus);
	};

	// ==================== INIT ====================

	document.addEventListener('DOMContentLoaded', function () {
		['viewSitesModal', 'viewCitiesModal', 'apToastWrap'].forEach(function (id) {
			var el = document.getElementById(id);
			if (el) document.body.appendChild(el);
		});

		loadAllData();
		renderProjects();

		document.getElementById('apSearch').addEventListener('input', function () {
			currentPage = 1;
			renderProjects();
		});
		document.getElementById('apStatus').addEventListener('change', function () {
			currentPage = 1;
			renderProjects();
		});

		document.getElementById('apTableViewBtn').addEventListener('click', function () {
			currentViewMode = 'TABLE';
			this.classList.add('active');
			document.getElementById('apGridViewBtn').classList.remove('active');
			renderProjects();
		});
		document.getElementById('apGridViewBtn').addEventListener('click', function () {
			currentViewMode = 'GRID';
			this.classList.add('active');
			document.getElementById('apTableViewBtn').classList.remove('active');
			renderProjects();
		});

		document.getElementById('apPrevPageBtn').addEventListener('click', function () {
			if (currentPage > 1) { currentPage--; renderProjects(); }
		});
		document.getElementById('apNextPageBtn').addEventListener('click', function () {
			currentPage++;
			renderProjects();
		});

		document.getElementById('vsSearchInput').addEventListener('input', renderViewSitesModalBody);
		document.getElementById('vsCityFilter').addEventListener('change', renderViewSitesModalBody);
		document.getElementById('vsStatusFilter').addEventListener('change', renderViewSitesModalBody);
		document.getElementById('vcSearchInput').addEventListener('input', renderViewCitiesModalBody);
		document.getElementById('vcStatusFilter').addEventListener('change', renderViewCitiesModalBody);

		// Instant Back to Cities handoff (no fade flash)
		document.getElementById('vsBackToCitiesBtn').addEventListener('click', function () {
			var projId = activeSitesModalProject ? activeSitesModalProject.id : null;
			var sitesInst = bootstrap.Modal.getInstance(document.getElementById('viewSitesModal'));
			if (sitesInst) {
				sitesInst.hide();
			}
			if (projId !== null) {
				window.openViewCitiesModal(projId);
			}
		});

		document.getElementById('vsExportBtn').addEventListener('click', function () {
			if (!activeSitesModalProject) return;
			var cityFilter = document.getElementById('vsCityFilter').value || 'ALL';
			var list = getSitesForProject(activeSitesModalProject).filter(function (s) {
				return cityFilter === 'ALL' || (s.cityName || '').trim().toLowerCase() === cityFilter.trim().toLowerCase();
			});
			var rows = list.map(function (s, i) {
				return [i + 1, activeSitesModalProject.projectName, s.siteName, s.cityName || '-', getSiteQty(s), s.mapUrl || '-', normalizeStatus(s.status)];
			});
			var suffix = cityFilter === 'ALL' ? 'sites' : (cityFilter.toLowerCase().replace(/\s+/g, '-') + '-sites');
			exportCsv((activeSitesModalProject.projectCode || 'project') + '-' + suffix + '.csv', ['S.No', 'Project', 'Site Name', 'City', 'Total Qty', 'Location Map', 'Status'], rows);
			showToast('Exported sites CSV');
		});

		document.getElementById('vcExportBtn').addEventListener('click', function () {
			if (!activeCitiesModalProject) return;
			var p = activeCitiesModalProject;
			var list = getCitiesForProject(p);
			var rows = list.map(function (c, i) {
				return [i + 1, p.projectName, c.cityName || c.name || '-', c.taluka || p.taluka || '-', c.district || p.district || '-', c.state || p.state || '-', normalizeStatus(c.status)];
			});
			exportCsv((p.projectCode || 'project') + '-cities.csv', ['S.No', 'Project', 'City Name', 'Taluka', 'District', 'State', 'Status'], rows);
			showToast('Exported cities CSV');
		});

		document.getElementById('apExportCsvBtn').addEventListener('click', function () {
			var rows = lastFiltered.map(function (p, i) {
				return [i + 1, p.projectName, p.projectCode || '-', p.supervisorName || '-', p.supervisorContact || '-', p.createdAt || '-', normalizeStatus(p.status), getSitesForProject(p).length, getCitiesForProject(p).length];
			});
			exportCsv('project-overview.csv', ['S.No', 'Project Name', 'Code', 'Supervisor', 'Contact', 'Created At', 'Status', 'Sites Count', 'Cities Count'], rows);
			showToast('Exported Project Overview CSV');
		});

		window.addEventListener('storage', function (e) {
			if (e.key === PROJECTS_KEY || e.key === CLIENT_CITIES_KEY || e.key === SUPERADMIN_CITIES_KEY || e.key === SITES_KEY) {
				loadAllData();
				renderProjects();
				if (activeSitesModalProject) renderViewSitesModalBody();
				if (activeCitiesModalProject) renderViewCitiesModalBody();
			}
		});
	});
})();
