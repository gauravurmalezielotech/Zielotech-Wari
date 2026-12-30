var CP = null;
var SUPERADMIN_CITIES_KEY = 'zielotech_cities_v1';
(function () {
	var PROJECTS_KEY = 'zielotech_projects_v1';
	var CLIENT_CITIES_KEY = 'zielotech_client_cities_v1';
	var SUPERADMIN_CITIES_KEY = 'zielotech_cities_v1';
	var SITES_KEY = 'zielotech_client_sites_v1';
	var VENDORS_KEY = 'zielotech_vendors_v1';

	var activeVendor = null;
	var vendorProjects = [];
	var allSites = [];
	var activeViewSiteId = null;
	var pendingDeleteSiteId = null;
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

	function formatNow() {
		if (window.CLIENT_PORTAL && window.CLIENT_PORTAL.formatSqlDateTime) {
			return window.CLIENT_PORTAL.formatSqlDateTime();
		}
		var d = new Date();
		function p(n) { return String(n).padStart(2, '0'); }
		return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate())
			+ ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
	}

	function showToast(msg) {
		var wrap = document.getElementById('csToastWrap');
		var label = document.getElementById('csToastMsg');
		if (!wrap || !label) return;
		label.textContent = msg;
		wrap.classList.remove('d-none');
		clearTimeout(toastTimer);
		toastTimer = setTimeout(function () { wrap.classList.add('d-none'); }, 2600);
	}

	function isValidHttpUrl(str) {
		return /^https?:\/\/[^\s]+$/i.test((str || '').trim());
	}

	function getActiveVendor() {
		if (window.CLIENT_PORTAL && window.CLIENT_PORTAL.resolveActiveVendor) {
			return window.CLIENT_PORTAL.resolveActiveVendor();
		}
		var vendors = readList(VENDORS_KEY, []);
		return vendors[0] || { id: 1, companyName: 'BrightWave Supplies', clientName: 'Vendor Admin' };
	}

	function getProjectsForVendor(vendor) {
		if (window.CLIENT_PORTAL && window.CLIENT_PORTAL.getVendorProjects) {
			return window.CLIENT_PORTAL.getVendorProjects(vendor);
		}
		var co = (vendor.companyName || '').trim().toLowerCase();
		return readList(PROJECTS_KEY, []).filter(function (p) {
			return (p.clientOrg || '').trim().toLowerCase() === co;
		});
	}

	function getCitiesForProject(project) {
		if (!project) return [];
		var pid = String(project.id);
		var pName = (project.projectName || '').trim().toLowerCase();
		var co = (activeVendor.companyName || '').trim().toLowerCase();

		// Prefer cities mapped in Client Portal; fall back to Superadmin cities for that project
		var clientCities = readList(CLIENT_CITIES_KEY, []).filter(function (c) {
			var matchVendor = !c.companyName || (c.companyName || '').trim().toLowerCase() === co;
			var matchProj = String(c.projectId) === pid || (c.projectName || '').trim().toLowerCase() === pName;
			return matchVendor && matchProj && c.status !== 'Inactive';
		});

		var superStored = readList(SUPERADMIN_CITIES_KEY, null);
		var superList = (superStored && superStored.length) ? superStored : DEFAULT_SUPERADMIN_CITIES;
		var superCities = superList.filter(function (c) {
			return String(c.projectId) === pid || (c.projectName || '').trim().toLowerCase() === pName;
		});

		var combined = clientCities.length ? clientCities : superCities;
		var seen = {};
		var unique = [];
		combined.forEach(function (c) {
			var name = (c.cityName || c.name || '').trim();
			if (name && !seen[name.toLowerCase()]) {
				seen[name.toLowerCase()] = true;
				unique.push(name);
			}
		});
		return unique;
	}

	function getVendorSites() {
		var co = (activeVendor.companyName || '').trim().toLowerCase();
		return allSites.filter(function (s) {
			return !s.companyName || (s.companyName || '').trim().toLowerCase() === co;
		});
	}

	function populateProjectDropdowns() {
		vendorProjects = getProjectsForVendor(activeVendor);
		var projEl = document.getElementById('csProject');
		var filterEl = document.getElementById('csFilterProject');
		var prevForm = projEl.value;
		var prevFilter = filterEl.value || 'ALL';

		var opts = vendorProjects.map(function (p) {
			return '<option value="' + p.id + '">' + esc(p.projectName) + ' (' + esc(p.projectCode || '-') + ')</option>';
		}).join('');

		projEl.innerHTML = '<option value="">Select Project</option>' + opts;
		filterEl.innerHTML = '<option value="ALL">All Projects</option>' + opts;

		if (prevForm && vendorProjects.some(function (p) { return String(p.id) === String(prevForm); })) {
			projEl.value = prevForm;
		}
		if (prevFilter !== 'ALL' && vendorProjects.some(function (p) { return String(p.id) === String(prevFilter); })) {
			filterEl.value = prevFilter;
		}
	}

	function populateCitiesForSelectedProject(selectedCity) {
		var pid = document.getElementById('csProject').value;
		var cityEl = document.getElementById('csCity');
		var notice = document.getElementById('csNoCityNotice');
		var p = vendorProjects.find(function (x) { return String(x.id) === String(pid); });

		if (!p) {
			cityEl.innerHTML = '<option value="">Select Project first</option>';
			cityEl.disabled = true;
			notice.classList.add('d-none');
			return;
		}

		var cities = getCitiesForProject(p);
		if (selectedCity && cities.indexOf(selectedCity) === -1) {
			cities.unshift(selectedCity);
		}

		if (!cities.length) {
			cityEl.innerHTML = '<option value="">No cities available</option>';
			cityEl.disabled = true;
			notice.classList.remove('d-none');
			return;
		}

		notice.classList.add('d-none');
		cityEl.innerHTML = '<option value="">Select City</option>' + cities.map(function (name) {
			return '<option value="' + esc(name) + '">' + esc(name) + '</option>';
		}).join('');
		cityEl.disabled = false;
		if (selectedCity) cityEl.value = selectedCity;
	}

	function updateMapPreviewUI(modeLabel) {
		var url = document.getElementById('csMapUrl').value.trim();
		var previewBtn = document.getElementById('csPreviewMapBtn');
		var badge = document.getElementById('csMapModeBadge');

		if (isValidHttpUrl(url)) {
			previewBtn.href = url;
			previewBtn.classList.remove('d-none');
		} else {
			previewBtn.href = 'javascript:void(0);';
			previewBtn.classList.add('d-none');
		}

		if (modeLabel) {
			document.getElementById('csMapSource').value = modeLabel;
			badge.textContent = modeLabel;
			badge.classList.remove('mode-auto', 'mode-manual');
			badge.classList.add(modeLabel.indexOf('Auto') === 0 ? 'mode-auto' : 'mode-manual');
		} else if (!url) {
			document.getElementById('csMapSource').value = 'Manual';
			badge.textContent = 'Auto / Manual';
			badge.classList.remove('mode-auto', 'mode-manual');
		}
	}

	function detectAutoGpsLocation() {
		var btn = document.getElementById('csAutoGpsBtn');
		var helper = document.getElementById('csMapHelperText');

		if (!navigator.geolocation) {
			showToast('Geolocation is not supported in this browser. Paste URL manually.');
			return;
		}

		btn.disabled = true;
		btn.innerHTML = '<i class="ti ti-loader-2 fs-14"></i><span>Detecting GPS...</span>';

		navigator.geolocation.getCurrentPosition(
			function (pos) {
				var lat = pos.coords.latitude.toFixed(6);
				var lng = pos.coords.longitude.toFixed(6);
				var mapUrl = 'https://www.google.com/maps?q=' + lat + ',' + lng;

				document.getElementById('csLat').value = lat;
				document.getElementById('csLng').value = lng;
				document.getElementById('csMapUrl').value = mapUrl;
				document.getElementById('csMapUrl').classList.remove('is-invalid');
				document.getElementById('csMapUrl').classList.add('is-valid');
				document.getElementById('csMapUrlErr').classList.add('d-none');

				helper.textContent = 'Auto GPS captured: ' + lat + ', ' + lng;
				updateMapPreviewUI('Auto (GPS)');
				btn.disabled = false;
				btn.innerHTML = '<i class="ti ti-current-location fs-14"></i><span>Auto GPS Location</span>';
				showToast('GPS location captured');
			},
			function (err) {
				btn.disabled = false;
				btn.innerHTML = '<i class="ti ti-current-location fs-14"></i><span>Auto GPS Location</span>';
				var msg = err && err.code === 1
					? 'Location permission denied. Allow GPS or paste URL manually.'
					: 'Unable to fetch GPS. Try "Auto from Site & City" or paste URL manually.';
				helper.textContent = msg;
				showToast('Could not detect GPS location');
			},
			{ enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
		);
	}

	function buildAutoMapFromSiteAndCity() {
		var pid = document.getElementById('csProject').value;
		var city = document.getElementById('csCity').value.trim();
		var siteName = document.getElementById('csSiteName').value.trim();
		var p = vendorProjects.find(function (x) { return String(x.id) === String(pid); });

		if (!siteName && !city) {
			showToast('Select City or enter Site Name first');
			return;
		}

		var parts = [];
		if (siteName) parts.push(siteName);
		if (city) parts.push(city);
		if (p && p.taluka) parts.push(p.taluka);
		if (p && p.district) parts.push(p.district);
		if (p && p.state) parts.push(p.state);

		var query = parts.join(', ');
		var mapUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query);

		document.getElementById('csLat').value = '';
		document.getElementById('csLng').value = '';
		document.getElementById('csMapUrl').value = mapUrl;
		document.getElementById('csMapUrl').classList.remove('is-invalid');
		document.getElementById('csMapUrl').classList.add('is-valid');
		document.getElementById('csMapUrlErr').classList.add('d-none');
		document.getElementById('csMapHelperText').textContent = 'Auto map generated for: ' + query;
		updateMapPreviewUI('Auto (Search)');
		showToast('Map URL generated from Site & City');
	}

	function updateKpis(list) {
		var totalQty = list.reduce(function (sum, s) {
			return sum + (Number(s.totalQty !== undefined ? s.totalQty : s.units) || 0);
		}, 0);
		var activeCount = list.filter(function (s) { return s.status !== 'Inactive'; }).length;

		document.getElementById('kpiTotalSites').textContent = list.length;
		document.getElementById('kpiTotalQty').textContent = totalQty.toLocaleString('en-IN');
		document.getElementById('kpiActiveSites').textContent = activeCount;
		document.getElementById('csCount').textContent = list.length;
	}

	function renderSitesTable() {
		var allVendorSites = getVendorSites();
		updateKpis(allVendorSites);

		var q = document.getElementById('csSearchInput').value.trim().toLowerCase();
		var projFilter = document.getElementById('csFilterProject').value;
		var statusFilter = document.getElementById('csFilterStatus').value;

		var filtered = allVendorSites.filter(function (s) {
			var effStatus = s.status === 'Inactive' ? 'Inactive' : 'Active';
			var matchQ = (s.siteName || '').toLowerCase().includes(q)
				|| (s.cityName || '').toLowerCase().includes(q)
				|| (s.projectName || '').toLowerCase().includes(q)
				|| (s.mapUrl || '').toLowerCase().includes(q);
			var matchProj = projFilter === 'ALL' || String(s.projectId) === String(projFilter);
			var matchStatus = statusFilter === 'ALL' || effStatus === statusFilter;
			return matchQ && matchProj && matchStatus;
		});

		var tbody = document.getElementById('csTableBody');
		if (!filtered.length) {
			tbody.innerHTML = '<tr><td colspan="7" class="text-center py-5 text-muted">'
				+ '<i class="ti ti-map-pin-off fs-28 d-block mb-2 opacity-50"></i>'
				+ '<div class="fw-medium">No sites registered yet</div>'
				+ '<small>Select a Project and City above to register your first site.</small>'
				+ '</td></tr>';
			return;
		}

		tbody.innerHTML = filtered.map(function (s, i) {
			var qty = Number(s.totalQty !== undefined ? s.totalQty : s.units) || 0;
			var isActive = s.status !== 'Inactive';
			var mapHtml = isValidHttpUrl(s.mapUrl)
				? '<a href="' + esc(s.mapUrl) + '" target="_blank" rel="noopener noreferrer" class="cs-map-link-pill" title="' + esc(s.mapUrl) + '">'
					+ '<i class="ti ti-map-pin"></i>Open Map</a>'
					+ '<small class="d-block text-muted mt-1" style="font-size: 0.7rem;">' + esc(s.mapSource || 'Manual') + '</small>'
				: '<span class="text-muted small">No URL</span>';

			var toggleHtml = '<label class="cs-status-toggle" title="Toggle Active / Inactive">'
				+ '<input type="checkbox" ' + (isActive ? 'checked' : '') + ' onchange="toggleClientSiteStatus(' + s.id + ', this.checked)">'
				+ '<span class="cs-toggle-slider"></span>'
				+ '<span class="cs-toggle-label ' + (isActive ? 'is-active' : 'is-inactive') + '">' + (isActive ? 'Active' : 'Inactive') + '</span>'
				+ '</label>';

			return '<tr>'
				+ '<td class="text-muted fw-semibold">' + (i + 1) + '</td>'
				+ '<td><div class="d-flex align-items-center gap-2">'
				+ '<span class="cs-site-badge"><i class="ti ti-building-community"></i></span>'
				+ '<div><a href="javascript:void(0);" class="fw-semibold text-dark d-block" onclick="openViewSite(' + s.id + ')">' + esc(s.siteName) + '</a>'
				+ '<small class="text-muted">' + esc(s.createdAt || '') + '</small></div>'
				+ '</div></td>'
				+ '<td><div class="fw-medium text-dark small">' + esc(s.projectName || '-') + '</div>'
				+ '<small class="text-muted"><i class="ti ti-map-pin me-1"></i>' + esc(s.cityName || '-') + '</small></td>'
				+ '<td><span class="cs-qty-pill"><i class="ti ti-box"></i>' + qty + '</span></td>'
				+ '<td>' + mapHtml + '</td>'
				+ '<td>' + toggleHtml + '</td>'
				+ '<td class="text-end"><div class="d-inline-flex align-items-center gap-1">'
				+ '<a href="javascript:void(0);" class="action-btn action-btn-view" title="View Details" onclick="openViewSite(' + s.id + ')"><i class="ti ti-eye"></i></a>'
				+ '<a href="javascript:void(0);" class="action-btn action-btn-edit" title="Edit Site" onclick="editClientSite(' + s.id + ')"><i class="ti ti-edit"></i></a>'
				+ '<a href="javascript:void(0);" class="action-btn action-btn-delete" title="Delete Site" onclick="openDeleteSite(' + s.id + ')"><i class="ti ti-trash"></i></a>'
				+ '</div></td>'
				+ '</tr>';
		}).join('');
	}

	function clearValidation() {
		['csProject', 'csCity', 'csSiteName', 'csTotalQty', 'csMapUrl'].forEach(function (id) {
			var el = document.getElementById(id);
			if (el) el.classList.remove('is-invalid', 'is-valid');
		});
		['csSiteNameErr', 'csTotalQtyErr', 'csMapUrlErr'].forEach(function (id) {
			var el = document.getElementById(id);
			if (el) el.classList.add('d-none');
		});
	}

	function resetSiteForm() {
		document.getElementById('csSiteForm').reset();
		document.getElementById('csEditId').value = '';
		document.getElementById('csMapSource').value = 'Manual';
		document.getElementById('csLat').value = '';
		document.getElementById('csLng').value = '';
		document.getElementById('csFormTitle').textContent = 'Register New Site';
		document.getElementById('csSubmitBtn').innerHTML = '<i class="ti ti-plus fs-16"></i><span>Add Site</span>';
		document.getElementById('csCancelBtn').classList.add('d-none');
		document.getElementById('csMapHelperText').textContent = 'Accepts any Google Maps URL (https://maps.google.com/... or https://maps.app.goo.gl/...)';
		populateCitiesForSelectedProject('');
		updateMapPreviewUI('');
		clearValidation();
	}

	function validateSiteForm() {
		var projEl = document.getElementById('csProject');
		var cityEl = document.getElementById('csCity');
		var nameEl = document.getElementById('csSiteName');
		var qtyEl  = document.getElementById('csTotalQty');
		var mapEl  = document.getElementById('csMapUrl');

		var ok = true;

		var badProj = !projEl.value;
		projEl.classList.toggle('is-invalid', badProj);
		projEl.classList.toggle('is-valid', !badProj);
		if (badProj) ok = false;

		var badCity = !cityEl.value;
		cityEl.classList.toggle('is-invalid', badCity);
		cityEl.classList.toggle('is-valid', !badCity);
		if (badCity) ok = false;

		var badName = nameEl.value.trim().length < 2;
		nameEl.classList.toggle('is-invalid', badName);
		nameEl.classList.toggle('is-valid', !badName);
		document.getElementById('csSiteNameErr').classList.toggle('d-none', !badName);
		if (badName) ok = false;

		var qtyVal = parseInt(qtyEl.value, 10);
		var badQty = isNaN(qtyVal) || qtyVal < 1;
		qtyEl.classList.toggle('is-invalid', badQty);
		qtyEl.classList.toggle('is-valid', !badQty);
		document.getElementById('csTotalQtyErr').classList.toggle('d-none', !badQty);
		if (badQty) ok = false;

		var badMap = !isValidHttpUrl(mapEl.value);
		mapEl.classList.toggle('is-invalid', badMap);
		mapEl.classList.toggle('is-valid', !badMap);
		document.getElementById('csMapUrlErr').classList.toggle('d-none', !badMap);
		if (badMap) ok = false;

		return ok;
	}

	window.toggleClientSiteStatus = function (id, isChecked) {
		var target = allSites.find(function (x) { return x.id === id; });
		if (!target) return;
		var nextStatus = isChecked ? 'Active' : 'Inactive';
		target.status = nextStatus;
		writeList(SITES_KEY, allSites);
		renderSitesTable();
		showToast(target.siteName + ' marked as ' + nextStatus);
	};

	window.openViewSite = function (id) {
		var s = allSites.find(function (x) { return x.id === id; });
		if (!s) return;
		activeViewSiteId = id;

		var qty = Number(s.totalQty !== undefined ? s.totalQty : s.units) || 0;
		var isActive = s.status !== 'Inactive';
		var heroBadgeClass = isActive ? 'bg-success' : 'bg-danger';
		var mapBtn = isValidHttpUrl(s.mapUrl)
			? '<a href="' + esc(s.mapUrl) + '" target="_blank" rel="noopener noreferrer" class="cs-map-link-pill mt-1"><i class="ti ti-external-link"></i>Open in Google Maps</a>'
			: '<span class="text-muted small">Not provided</span>';

		document.getElementById('viewClientSiteBody').innerHTML =
			'<div class="cs-card-header-grad d-flex align-items-center justify-content-between gap-3">'
			+ '<div class="d-flex align-items-center gap-3">'
			+ '<span class="cs-header-icon"><i class="ti ti-building-community"></i></span>'
			+ '<div><h5 class="text-white fw-bold mb-0">' + esc(s.siteName) + '</h5>'
			+ '<p class="mb-0" style="font-size: 0.75rem; color: #cbd5e1;">' + esc(s.projectName || '-') + ' &bull; ' + esc(s.cityName || '-') + '</p></div>'
			+ '</div>'
			+ '<div class="d-flex align-items-center gap-2">'
			+ '<span class="badge ' + heroBadgeClass + ' px-3 py-2 rounded-pill">' + (isActive ? 'Active' : 'Inactive') + '</span>'
			+ '<button type="button" class="cs-modal-close" data-bs-dismiss="modal" aria-label="Close"><i class="ti ti-x"></i></button>'
			+ '</div></div>'
			+ '<div class="p-4"><div class="row g-2">'
			+ '<div class="col-md-6"><div class="cs-detail-tile"><span class="cs-detail-icon"><i class="ti ti-briefcase"></i></span><div><span class="cs-detail-label">Project Name</span><span class="cs-detail-val">' + esc(s.projectName || '-') + '</span></div></div></div>'
			+ '<div class="col-md-6"><div class="cs-detail-tile"><span class="cs-detail-icon"><i class="ti ti-map-pin"></i></span><div><span class="cs-detail-label">City Name</span><span class="cs-detail-val">' + esc(s.cityName || '-') + '</span></div></div></div>'
			+ '<div class="col-md-6"><div class="cs-detail-tile"><span class="cs-detail-icon"><i class="ti ti-building-community"></i></span><div><span class="cs-detail-label">Site Name</span><span class="cs-detail-val">' + esc(s.siteName || '-') + '</span></div></div></div>'
			+ '<div class="col-md-6"><div class="cs-detail-tile"><span class="cs-detail-icon"><i class="ti ti-box"></i></span><div><span class="cs-detail-label">Total Qty</span><span class="cs-detail-val">' + qty + '</span></div></div></div>'
			+ '<div class="col-12"><div class="cs-detail-tile"><span class="cs-detail-icon"><i class="ti ti-map-2"></i></span><div><span class="cs-detail-label">Location Map (' + esc(s.mapSource || 'Manual') + ')</span><span class="cs-detail-val small text-break">' + esc(s.mapUrl || '-') + '</span>' + mapBtn + '</div></div></div>'
			+ '<div class="col-md-6"><div class="cs-detail-tile"><span class="cs-detail-icon"><i class="ti ti-calendar-plus"></i></span><div><span class="cs-detail-label">Created At</span><span class="cs-detail-val">' + esc(s.createdAt || '-') + '</span></div></div></div>'
			+ '<div class="col-md-6"><div class="cs-detail-tile"><span class="cs-detail-icon"><i class="ti ti-activity"></i></span><div><span class="cs-detail-label">Status</span><span class="cs-detail-val">' + (isActive ? 'Active' : 'Inactive') + '</span></div></div></div>'
			+ '</div></div>';

		new bootstrap.Modal(document.getElementById('viewClientSiteModal')).show();
	};

	window.editClientSite = function (id) {
		var s = allSites.find(function (x) { return x.id === id; });
		if (!s) return;

		clearValidation();
		document.getElementById('csEditId').value = s.id;
		document.getElementById('csProject').value = String(s.projectId || '');
		populateCitiesForSelectedProject(s.cityName || '');
		document.getElementById('csSiteName').value = s.siteName || '';
		document.getElementById('csTotalQty').value = s.totalQty !== undefined ? s.totalQty : (s.units || 1);
		document.getElementById('csMapUrl').value = s.mapUrl || '';
		document.getElementById('csLat').value = s.latitude || '';
		document.getElementById('csLng').value = s.longitude || '';
		updateMapPreviewUI(s.mapSource || 'Manual');

		document.getElementById('csFormTitle').textContent = 'Edit Site: ' + s.siteName;
		document.getElementById('csSubmitBtn').innerHTML = '<i class="ti ti-device-floppy fs-16"></i><span>Update Site</span>';
		document.getElementById('csCancelBtn').classList.remove('d-none');
		window.scrollTo({ top: 0, behavior: 'smooth' });
	};

	window.openDeleteSite = function (id) {
		var s = allSites.find(function (x) { return x.id === id; });
		if (!s) return;
		pendingDeleteSiteId = id;
		document.getElementById('deleteSiteLabel').textContent = s.siteName;
		new bootstrap.Modal(document.getElementById('deleteClientSiteModal')).show();
	};

	document.addEventListener('DOMContentLoaded', function () {
		['viewClientSiteModal', 'deleteClientSiteModal', 'csToastWrap'].forEach(function (id) {
			var el = document.getElementById(id);
			if (el) document.body.appendChild(el);
		});

		activeVendor = getActiveVendor();
		document.getElementById('csVendorLabel').textContent = activeVendor.companyName;

		allSites = readList(SITES_KEY, []);
		populateProjectDropdowns();
		populateCitiesForSelectedProject('');
		renderSitesTable();

		document.getElementById('csProject').addEventListener('change', function () {
			this.classList.remove('is-invalid');
			populateCitiesForSelectedProject('');
		});

		document.getElementById('csCity').addEventListener('change', function () {
			this.classList.remove('is-invalid');
		});

		document.getElementById('csMapUrl').addEventListener('input', function () {
			document.getElementById('csLat').value = '';
			document.getElementById('csLng').value = '';
			this.classList.remove('is-invalid');
			document.getElementById('csMapUrlErr').classList.add('d-none');
			updateMapPreviewUI(this.value.trim() ? 'Manual' : '');
		});

		document.getElementById('csAutoGpsBtn').addEventListener('click', detectAutoGpsLocation);
		document.getElementById('csAutoSiteMapBtn').addEventListener('click', buildAutoMapFromSiteAndCity);
		document.getElementById('csCancelBtn').addEventListener('click', resetSiteForm);
		document.getElementById('csResetBtn').addEventListener('click', resetSiteForm);
		document.getElementById('csSearchInput').addEventListener('input', renderSitesTable);
		document.getElementById('csFilterProject').addEventListener('change', renderSitesTable);
		document.getElementById('csFilterStatus').addEventListener('change', renderSitesTable);

		window.addEventListener('storage', function (e) {
			if (e.key === PROJECTS_KEY || e.key === CLIENT_CITIES_KEY || e.key === SUPERADMIN_CITIES_KEY) {
				populateProjectDropdowns();
				populateCitiesForSelectedProject(document.getElementById('csCity').value);
				renderSitesTable();
			}
		});

		document.getElementById('viewToEditSiteBtn').addEventListener('click', function () {
			if (activeViewSiteId === null) return;
			var inst = bootstrap.Modal.getInstance(document.getElementById('viewClientSiteModal'));
			if (inst) inst.hide();
			setTimeout(function () { window.editClientSite(activeViewSiteId); }, 180);
		});

		document.getElementById('confirmDeleteSiteBtn').addEventListener('click', function () {
			if (pendingDeleteSiteId !== null) {
				allSites = allSites.filter(function (x) { return x.id !== pendingDeleteSiteId; });
				pendingDeleteSiteId = null;
				writeList(SITES_KEY, allSites);
				bootstrap.Modal.getInstance(document.getElementById('deleteClientSiteModal')).hide();
				renderSitesTable();
				showToast('Site deleted');
			}
		});

		document.getElementById('csSiteForm').addEventListener('submit', function (e) {
			e.preventDefault();
			if (!validateSiteForm()) return;

			var pid = document.getElementById('csProject').value;
			var p = vendorProjects.find(function (x) { return String(x.id) === String(pid); });
			if (!p) return;

			var cityName = document.getElementById('csCity').value;
			var siteName = document.getElementById('csSiteName').value.trim();
			var totalQty = parseInt(document.getElementById('csTotalQty').value, 10) || 1;
			var mapUrl = document.getElementById('csMapUrl').value.trim();
			var mapSource = document.getElementById('csMapSource').value || 'Manual';
			var lat = document.getElementById('csLat').value;
			var lng = document.getElementById('csLng').value;
			var editId = document.getElementById('csEditId').value;

			if (editId) {
				var target = allSites.find(function (x) { return String(x.id) === String(editId); });
				if (target) {
					target.projectId = p.id;
					target.projectName = p.projectName;
					target.cityName = cityName;
					target.siteName = siteName;
					target.totalQty = totalQty;
					target.units = totalQty;
					target.mapUrl = mapUrl;
					target.mapSource = mapSource;
					target.latitude = lat;
					target.longitude = lng;
					target.updatedAt = formatNow();
				}
				showToast('Site updated successfully');
			} else {
				var siteNum = String(allSites.length + 1).padStart(3, '0');
				allSites.unshift({
					id: Date.now(),
					companyName: activeVendor.companyName,
					projectId: p.id,
					projectName: p.projectName,
					cityName: cityName,
					siteCode: 'SITE-' + siteNum,
					siteName: siteName,
					totalQty: totalQty,
					units: totalQty,
					mapUrl: mapUrl,
					mapSource: mapSource,
					latitude: lat,
					longitude: lng,
					service: (p.services && p.services.length) ? p.services.join(', ') : 'General',
					incharge: p.supervisorName || '-',
					contactNo: p.supervisorContact || '-',
					status: 'Active',
					createdAt: formatNow()
				});
				showToast('Site "' + siteName + '" added');
			}

			writeList(SITES_KEY, allSites);
			resetSiteForm();
			renderSitesTable();
		});
	});
})();

(function () {
		var SUPERADMIN_CITIES_KEY = 'zielotech_cities_v1';
		var PROJECTS_KEY = 'zielotech_projects_v1';
		var CLIENT_CITIES_KEY = 'zielotech_client_cities_v1';
		var VENDORS_KEY = 'zielotech_vendors_v1';

		var activeVendor = null;
		var vendorProjects = [];
		var clientCities = [];
		var pendingDeleteCityId = null;
		var toastTimer = null;

		var DEFAULT_SUPERADMIN_CITIES = [
			{ id: 1, projectId: 1, projectName: 'Bhima Koregaon Core Zone Sanitation', cityName: 'Koregaon Bhima', state: 'Maharashtra', district: 'Pune', taluka: 'Shirur', status: 'Active' },
			{ id: 2, projectId: 2, projectName: 'Alandi Palkhi Route Units',           cityName: 'Alandi',         state: 'Maharashtra', district: 'Pune', taluka: 'Khed',   status: 'Active' },
			{ id: 3, projectId: 3, projectName: 'Haveli Block School & Office Audit',  cityName: 'Wagholi',        state: 'Maharashtra', district: 'Pune', taluka: 'Haveli', status: 'Inactive' }
		];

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

		function writeList(key, list) {
			try { localStorage.setItem(key, JSON.stringify(list)); } catch (e) { /* ignore */ }
		}

		function formatNow() {
			if (window.CLIENT_PORTAL && window.CLIENT_PORTAL.formatSqlDateTime) {
				return window.CLIENT_PORTAL.formatSqlDateTime();
			}
			var d = new Date();
			function p(n) { return String(n).padStart(2, '0'); }
			return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
		}

		function showToast(msg) {
			var wrap = document.getElementById('ccToastWrap');
			var label = document.getElementById('ccToastMsg');
			if (!wrap || !label) return;
			label.textContent = msg;
			wrap.classList.remove('d-none');
			clearTimeout(toastTimer);
			toastTimer = setTimeout(function () { wrap.classList.add('d-none'); }, 2600);
		}

		function getActiveVendor() {
			if (window.CLIENT_PORTAL && window.CLIENT_PORTAL.resolveActiveVendor) {
				return window.CLIENT_PORTAL.resolveActiveVendor();
			}
			var vendors = readList(VENDORS_KEY, []);
			return vendors[0] || { id: 1, companyName: 'BrightWave Supplies', clientName: 'Vendor Admin' };
		}

		function getProjectsForVendor(vendor) {
			if (window.CLIENT_PORTAL && window.CLIENT_PORTAL.getVendorProjects) {
				return window.CLIENT_PORTAL.getVendorProjects(vendor);
			}
			var co = (vendor.companyName || '').trim().toLowerCase();
			return readList(PROJECTS_KEY, []).filter(function (p) {
				return (p.clientOrg || '').trim().toLowerCase() === co;
			});
		}

		function getSuperadminCities() {
			var stored = readList(SUPERADMIN_CITIES_KEY, null);
			return (stored && stored.length) ? stored : DEFAULT_SUPERADMIN_CITIES.slice();
		}

		function getSuperadminCitiesForProject(project) {
			if (!project) return [];
			var allSuperCities = getSuperadminCities();
			var targetId = String(project.id);
			var targetName = (project.projectName || '').trim().toLowerCase();

			return allSuperCities.filter(function (c) {
				var matchId = c.projectId !== undefined && c.projectId !== null && String(c.projectId) === targetId;
				var matchName = (c.projectName || '').trim().toLowerCase() === targetName;
				return matchId || matchName;
			});
		}

		function getVendorMappedCities() {
			var co = (activeVendor.companyName || '').trim().toLowerCase();
			return clientCities.filter(function (c) {
				return (c.companyName || '').trim().toLowerCase() === co;
			});
		}

		function isCityAlreadyAdded(projectId, cityName) {
			var lowerCity = (cityName || '').trim().toLowerCase();
			return getVendorMappedCities().some(function (c) {
				return String(c.projectId) === String(projectId) && (c.cityName || '').trim().toLowerCase() === lowerCity;
			});
		}

		function populateProjectDropdowns() {
			vendorProjects = getProjectsForVendor(activeVendor);
			var projEl = document.getElementById('ccProject');
			var filterEl = document.getElementById('ccProjectFilter');
			var noProjNotice = document.getElementById('ccNoProjectsNotice');

			var prevFormVal = projEl.value;
			var prevFilterVal = filterEl.value || 'ALL';

			noProjNotice.classList.toggle('d-none', vendorProjects.length > 0);

			var optionsHtml = vendorProjects.map(function (p) {
				return '<option value="' + p.id + '">' + esc(p.projectName) + ' (' + esc(p.projectCode || '-') + ')</option>';
			}).join('');

			projEl.innerHTML = '<option value="">Select Assigned Project</option>' + optionsHtml;
			filterEl.innerHTML = '<option value="ALL">All Projects</option>' + optionsHtml;

			if (prevFormVal && vendorProjects.some(function (p) { return String(p.id) === String(prevFormVal); })) {
				projEl.value = prevFormVal;
			}
			if (prevFilterVal !== 'ALL' && vendorProjects.some(function (p) { return String(p.id) === String(prevFilterVal); })) {
				filterEl.value = prevFilterVal;
			}
		}

		function handleProjectSelection() {
			var pid = document.getElementById('ccProject').value;
			var citySelect = document.getElementById('ccCitySelect');
			var noCitiesNotice = document.getElementById('ccNoCitiesNotice');
			var p = vendorProjects.find(function (x) { return String(x.id) === String(pid); });

			if (!p) {
				document.getElementById('ccState').value = '';
				document.getElementById('ccDistrict').value = '';
				document.getElementById('ccTaluka').value = '';
				citySelect.innerHTML = '<option value="">Select Project first</option>';
				citySelect.disabled = true;
				noCitiesNotice.classList.add('d-none');
				return;
			}

			document.getElementById('ccState').value = p.state || '';
			document.getElementById('ccDistrict').value = p.district || '';
			document.getElementById('ccTaluka').value = p.taluka || '';

			var assignedCities = getSuperadminCitiesForProject(p);
			if (!assignedCities.length) {
				citySelect.innerHTML = '<option value="">No cities assigned by Superadmin</option>';
				citySelect.disabled = true;
				noCitiesNotice.classList.remove('d-none');
				return;
			}

			noCitiesNotice.classList.add('d-none');
			citySelect.innerHTML = '<option value="">Select Assigned City</option>' + assignedCities.map(function (c) {
				var name = c.cityName || c.name || '';
				var addedTag = isCityAlreadyAdded(p.id, name) ? ' [Added]' : '';
				return '<option value="' + esc(name) + '">' + esc(name) + addedTag + '</option>';
			}).join('');
			citySelect.disabled = false;
		}

		function syncLocationFromSelectedCity() {
			var pid = document.getElementById('ccProject').value;
			var cityName = document.getElementById('ccCitySelect').value;
			var p = vendorProjects.find(function (x) { return String(x.id) === String(pid); });
			if (!p) return;

			var superCity = getSuperadminCitiesForProject(p).find(function (c) {
				return ((c.cityName || c.name || '').trim().toLowerCase()) === cityName.trim().toLowerCase();
			});

			document.getElementById('ccState').value = (superCity && superCity.state) || p.state || '';
			document.getElementById('ccDistrict').value = (superCity && superCity.district) || p.district || '';
			document.getElementById('ccTaluka').value = (superCity && superCity.taluka) || p.taluka || '';
		}

		function updateKpis() {
			var totalSuperCities = 0;
			vendorProjects.forEach(function (p) {
				totalSuperCities += getSuperadminCitiesForProject(p).length;
			});

			var mapped = getVendorMappedCities();
			var activeCount = mapped.filter(function (c) { return c.status !== 'Inactive'; }).length;
			var coveredProjects = new Set(mapped.map(function (c) { return String(c.projectId); })).size;

			document.getElementById('kpiSuperadminCities').textContent = totalSuperCities;
			document.getElementById('kpiActiveCities').textContent = activeCount;
			document.getElementById('kpiProjectsCovered').textContent = coveredProjects;
			document.getElementById('ccCount').textContent = mapped.length;
		}

		function renderCitiesTable() {
			updateKpis();

			var q = document.getElementById('ccSearchInput').value.trim().toLowerCase();
			var projFilter = document.getElementById('ccProjectFilter').value;
			var statusFilter = document.getElementById('ccStatusFilter').value;

			var filtered = getVendorMappedCities().filter(function (c) {
				var effStatus = c.status === 'Inactive' ? 'Inactive' : 'Active';
				var matchQ = (c.cityName || '').toLowerCase().includes(q)
					|| (c.projectName || '').toLowerCase().includes(q)
					|| (c.projectCode || '').toLowerCase().includes(q)
					|| (c.state || '').toLowerCase().includes(q)
					|| (c.district || '').toLowerCase().includes(q)
					|| (c.taluka || '').toLowerCase().includes(q);
				var matchProj = projFilter === 'ALL' || String(c.projectId) === String(projFilter);
				var matchStatus = statusFilter === 'ALL' || effStatus === statusFilter;
				return matchQ && matchProj && matchStatus;
			});

			var tbody = document.getElementById('ccTableBody');
			if (!filtered.length) {
				tbody.innerHTML = '<tr><td colspan="6" class="text-center py-5 text-muted">'
					+ '<i class="ti ti-map-pin-off fs-28 d-block mb-2 opacity-50"></i>'
					+ '<div class="fw-medium">No mapped cities found</div>'
					+ '<small>Select a Superadmin-assigned project and city above to add it.</small>'
					+ '</td></tr>';
				return;
			}

			tbody.innerHTML = filtered.map(function (c, i) {
				var isActive = c.status !== 'Inactive';
				var toggleHtml = '<label class="cc-status-toggle" title="Toggle Active / Inactive">'
					+ '<input type="checkbox" ' + (isActive ? 'checked' : '') + ' onchange="toggleClientCityStatus(' + c.id + ', this.checked)">'
					+ '<span class="cc-toggle-slider"></span>'
					+ '<span class="cc-toggle-label ' + (isActive ? 'is-active' : 'is-inactive') + '">' + (isActive ? 'Active' : 'Inactive') + '</span>'
					+ '</label>';

				return '<tr>'
					+ '<td class="text-muted fw-semibold">' + (i + 1) + '</td>'
					+ '<td><div class="d-flex align-items-center gap-2">'
					+ '<span class="cc-city-badge"><i class="ti ti-map-pin"></i></span>'
					+ '<a href="javascript:void(0);" class="fw-semibold text-dark" onclick="openViewCity(' + c.id + ')">' + esc(c.cityName) + '</a>'
					+ '</div></td>'
					+ '<td><div class="fw-medium text-dark small">' + esc(c.projectName || '-') + '</div>'
					+ (c.projectCode ? '<span class="cc-code-tag">' + esc(c.projectCode) + '</span>' : '') + '</td>'
					+ '<td><div class="fw-medium small text-dark">' + esc(c.taluka || '-') + ', ' + esc(c.district || '-') + '</div>'
					+ '<small class="text-muted">' + esc(c.state || '-') + '</small></td>'
					+ '<td>' + toggleHtml + '</td>'
					+ '<td class="text-end"><div class="d-inline-flex align-items-center gap-1">'
					+ '<a href="javascript:void(0);" class="action-btn action-btn-view" title="View Details" onclick="openViewCity(' + c.id + ')"><i class="ti ti-eye"></i></a>'
					+ '<a href="javascript:void(0);" class="action-btn action-btn-delete" title="Remove City" onclick="openDeleteCity(' + c.id + ')"><i class="ti ti-trash"></i></a>'
					+ '</div></td>'
					+ '</tr>';
			}).join('');
		}

		function clearValidation() {
			['ccProject', 'ccCitySelect'].forEach(function (id) {
				var el = document.getElementById(id);
				if (el) el.classList.remove('is-invalid', 'is-valid');
			});
		}

		function resetCityForm() {
			document.getElementById('ccCityForm').reset();
			handleProjectSelection();
			clearValidation();
		}

		window.toggleClientCityStatus = function (id, isChecked) {
			var target = clientCities.find(function (x) { return x.id === id; });
			if (!target) return;
			var nextStatus = isChecked ? 'Active' : 'Inactive';
			target.status = nextStatus;
			writeList(CLIENT_CITIES_KEY, clientCities);
			renderCitiesTable();
			showToast(target.cityName + ' marked as ' + nextStatus);
		};

		window.openViewCity = function (id) {
			var c = clientCities.find(function (x) { return x.id === id; });
			if (!c) return;
			var isActive = c.status !== 'Inactive';
			var heroBadgeClass = isActive ? 'bg-success' : 'bg-danger';
			var statusPill = isActive
				? '<span class="badge badge-success">Active</span>'
				: '<span class="badge badge-danger">Inactive</span>';

			document.getElementById('viewClientCityBody').innerHTML =
				'<div class="cc-card-header-grad d-flex align-items-center justify-content-between gap-3">'
				+ '<div class="d-flex align-items-center gap-3">'
				+ '<span class="cc-header-icon"><i class="ti ti-map-pin"></i></span>'
				+ '<div><h5 class="text-white fw-bold mb-0">' + esc(c.cityName) + '</h5>'
				+ '<p class="mb-0" style="font-size: 0.75rem; color: #cbd5e1;">' + esc(c.projectName || '-') + '</p></div>'
				+ '</div>'
				+ '<div class="d-flex align-items-center gap-2">'
				+ '<span class="badge ' + heroBadgeClass + ' px-3 py-2 rounded-pill">' + (isActive ? 'Active' : 'Inactive') + '</span>'
				+ '<button type="button" class="cc-modal-close" data-bs-dismiss="modal" aria-label="Close"><i class="ti ti-x"></i></button>'
				+ '</div></div>'
				+ '<div class="p-4"><div class="row g-2">'
				+ '<div class="col-12"><div class="cc-detail-tile"><span class="cc-detail-icon"><i class="ti ti-briefcase"></i></span><div><span class="cc-detail-label">Project Name</span><span class="cc-detail-val">' + esc(c.projectName || '-') + (c.projectCode ? ' (' + esc(c.projectCode) + ')' : '') + '</span></div></div></div>'
				+ '<div class="col-4"><div class="cc-detail-tile"><span class="cc-detail-icon"><i class="ti ti-flag"></i></span><div><span class="cc-detail-label">State</span><span class="cc-detail-val">' + esc(c.state || '-') + '</span></div></div></div>'
				+ '<div class="col-4"><div class="cc-detail-tile"><span class="cc-detail-icon"><i class="ti ti-map-2"></i></span><div><span class="cc-detail-label">District</span><span class="cc-detail-val">' + esc(c.district || '-') + '</span></div></div></div>'
				+ '<div class="col-4"><div class="cc-detail-tile"><span class="cc-detail-icon"><i class="ti ti-compass"></i></span><div><span class="cc-detail-label">Taluka</span><span class="cc-detail-val">' + esc(c.taluka || '-') + '</span></div></div></div>'
				+ '<div class="col-6"><div class="cc-detail-tile"><span class="cc-detail-icon"><i class="ti ti-calendar-plus"></i></span><div><span class="cc-detail-label">Mapped On</span><span class="cc-detail-val">' + esc(c.createdAt || '-') + '</span></div></div></div>'
				+ '<div class="col-6"><div class="cc-detail-tile"><span class="cc-detail-icon"><i class="ti ti-activity"></i></span><div><span class="cc-detail-label">Status</span><span class="cc-detail-val">' + statusPill + '</span></div></div></div>'
				+ '</div></div>';

			new bootstrap.Modal(document.getElementById('viewClientCityModal')).show();
		};

		window.openDeleteCity = function (id) {
			var c = clientCities.find(function (x) { return x.id === id; });
			if (!c) return;
			pendingDeleteCityId = id;
			document.getElementById('deleteCityLabel').textContent = c.cityName;
			new bootstrap.Modal(document.getElementById('deleteClientCityModal')).show();
		};

		document.addEventListener('DOMContentLoaded', function () {
			['viewClientCityModal', 'deleteClientCityModal', 'ccToastWrap'].forEach(function (id) {
				var el = document.getElementById(id);
				if (el) document.body.appendChild(el);
			});

			activeVendor = getActiveVendor();
			document.getElementById('ccVendorLabel').textContent = activeVendor.companyName;

			clientCities = readList(CLIENT_CITIES_KEY, []);
			populateProjectDropdowns();
			handleProjectSelection();
			renderCitiesTable();

			document.getElementById('ccProject').addEventListener('change', function () {
				clearValidation();
				handleProjectSelection();
			});

			document.getElementById('ccCitySelect').addEventListener('change', function () {
				this.classList.remove('is-invalid');
				syncLocationFromSelectedCity();
			});

			document.getElementById('ccResetBtn').addEventListener('click', resetCityForm);
			document.getElementById('ccSearchInput').addEventListener('input', renderCitiesTable);
			document.getElementById('ccProjectFilter').addEventListener('change', renderCitiesTable);
			document.getElementById('ccStatusFilter').addEventListener('change', renderCitiesTable);

			window.addEventListener('storage', function (e) {
				if (e.key === PROJECTS_KEY || e.key === SUPERADMIN_CITIES_KEY) {
					populateProjectDropdowns();
					handleProjectSelection();
					renderCitiesTable();
				}
			});

			document.getElementById('confirmDeleteCityBtn').addEventListener('click', function () {
				if (pendingDeleteCityId !== null) {
					clientCities = clientCities.filter(function (x) { return x.id !== pendingDeleteCityId; });
					pendingDeleteCityId = null;
					writeList(CLIENT_CITIES_KEY, clientCities);
					bootstrap.Modal.getInstance(document.getElementById('deleteClientCityModal')).hide();
					handleProjectSelection();
					renderCitiesTable();
					showToast('City removed from active list');
				}
			});

			document.getElementById('ccCityForm').addEventListener('submit', function (e) {
				e.preventDefault();
				var projEl = document.getElementById('ccProject');
				var cityEl = document.getElementById('ccCitySelect');
				var pid = projEl.value;
				var cityName = cityEl.value.trim();

				var p = vendorProjects.find(function (x) { return String(x.id) === String(pid); });
				var ok = true;

				projEl.classList.toggle('is-invalid', !p);
				projEl.classList.toggle('is-valid', Boolean(p));
				if (!p) ok = false;

				var alreadyAdded = p && cityName && isCityAlreadyAdded(p.id, cityName);
				document.getElementById('ccCitySelectErr').textContent = alreadyAdded
					? 'This city is already added for the selected project.'
					: 'Please select a city assigned by Superadmin.';
				var badCity = !cityName || alreadyAdded;
				cityEl.classList.toggle('is-invalid', badCity);
				cityEl.classList.toggle('is-valid', !badCity);
				if (badCity) ok = false;

				if (!ok) return;

				clientCities.unshift({
					id: Date.now(),
					companyName: activeVendor.companyName,
					projectId: p.id,
					projectName: p.projectName,
					projectCode: p.projectCode || '',
					state: document.getElementById('ccState').value || p.state || '',
					district: document.getElementById('ccDistrict').value || p.district || '',
					taluka: document.getElementById('ccTaluka').value || p.taluka || '',
					cityName: cityName,
					status: 'Active',
					createdAt: formatNow()
				});

				writeList(CLIENT_CITIES_KEY, clientCities);
				resetCityForm();
				renderCitiesTable();
				showToast('"' + cityName + '" added as Active');
			});
		});
	})();