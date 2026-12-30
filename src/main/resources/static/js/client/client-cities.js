(function () {
	var SUPERADMIN_CITIES_KEY = 'zielotech_cities_v1';
	var PROJECTS_KEY = 'zielotech_projects_v1';
	var CLIENT_CITIES_KEY = 'zielotech_client_cities_v1';
	var VENDORS_KEY = 'zielotech_vendors_v1';
	var MANUAL_OPTION_VALUE = '__MANUAL__';

	var activeVendor = null;
	var vendorProjects = [];
	var clientCities = [];
	var pendingDeleteCityId = null;
	var isManualCityMode = false;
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
		return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate())
			+ ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
	}

	function formatSuperadminDateTime(date) {
		var d = date || new Date();
		var datePart = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
		var timePart = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
		return datePart + ', ' + timePart;
	}

	function showToast(msg) {
		var wrap = document.getElementById('ccToastWrap');
		var label = document.getElementById('ccToastMsg');
		if (!wrap || !label) return;
		label.textContent = msg;
		wrap.classList.remove('d-none');
		clearTimeout(toastTimer);
		toastTimer = setTimeout(function () { wrap.classList.add('d-none'); }, 2800);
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

	function syncCityToSuperadmin(project, cityName, stateVal, districtVal, talukaVal) {
		var superCities = getSuperadminCities();
		var targetId = String(project.id);
		var targetProjName = (project.projectName || '').trim().toLowerCase();
		var lowerCity = cityName.trim().toLowerCase();

		var exists = superCities.some(function (c) {
			var matchProj = (c.projectId !== undefined && c.projectId !== null && String(c.projectId) === targetId)
				|| (c.projectName || '').trim().toLowerCase() === targetProjName;
			var matchCity = (c.cityName || c.name || '').trim().toLowerCase() === lowerCity;
			return matchProj && matchCity;
		});

		if (exists) return false;

		var nowDisplay = formatSuperadminDateTime(new Date());
		superCities.unshift({
			id: Date.now() + 1,
			projectId: project.id,
			projectName: project.projectName,
			state: stateVal || project.state || '',
			district: districtVal || project.district || '',
			taluka: talukaVal || project.taluka || '',
			cityName: cityName.trim(),
			status: 'Active',
			addedBy: activeVendor.companyName || 'Vendor',
			createdAt: nowDisplay,
			updatedAt: nowDisplay,
			lastUpdatedFields: []
		});

		writeList(SUPERADMIN_CITIES_KEY, superCities);
		return true;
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
			return String(c.projectId) === String(projectId)
				&& (c.cityName || '').trim().toLowerCase() === lowerCity;
		});
	}

	function setCityInputMode(manual, shouldFocus) {
		isManualCityMode = Boolean(manual);

		var selectEl = document.getElementById('ccCitySelect');
		var manualWrap = document.getElementById('ccManualCityWrap');
		var manualInput = document.getElementById('ccManualCityName');
		var toggleBtn = document.getElementById('ccToggleManualBtn');
		var fieldLabel = document.getElementById('ccCityFieldLabel');

		selectEl.classList.toggle('d-none', isManualCityMode);
		manualWrap.classList.toggle('d-none', !isManualCityMode);

		if (isManualCityMode) {
			toggleBtn.classList.add('is-manual');
			toggleBtn.innerHTML = '<i class="ti ti-list"></i><span>Select from Dropdown</span>';
			fieldLabel.setAttribute('for', 'ccManualCityName');
			if (shouldFocus) manualInput.focus();
		} else {
			toggleBtn.classList.remove('is-manual');
			toggleBtn.innerHTML = '<i class="ti ti-pencil-plus"></i><span>Type Manually</span>';
			fieldLabel.setAttribute('for', 'ccCitySelect');
			manualInput.value = '';
		}

		selectEl.classList.remove('is-invalid', 'is-valid');
		manualInput.classList.remove('is-invalid', 'is-valid');
		document.getElementById('ccCitySelectErr').classList.add('d-none');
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
		var toggleBtn = document.getElementById('ccToggleManualBtn');
		var p = vendorProjects.find(function (x) { return String(x.id) === String(pid); });

		if (!p) {
			document.getElementById('ccState').value = '';
			document.getElementById('ccDistrict').value = '';
			document.getElementById('ccTaluka').value = '';
			toggleBtn.classList.add('d-none');
			setCityInputMode(false, false);
			citySelect.innerHTML = '<option value="">Select Project first</option>';
			citySelect.disabled = true;
			noCitiesNotice.classList.add('d-none');
			return;
		}

		document.getElementById('ccState').value = p.state || '';
		document.getElementById('ccDistrict').value = p.district || '';
		document.getElementById('ccTaluka').value = p.taluka || '';

		var assignedCities = getSuperadminCitiesForProject(p);
		toggleBtn.classList.remove('d-none');

		var cityOptions = assignedCities.map(function (c) {
			var name = c.cityName || c.name || '';
			var addedTag = isCityAlreadyAdded(p.id, name) ? ' [Added]' : '';
			return '<option value="' + esc(name) + '">' + esc(name) + addedTag + '</option>';
		}).join('');

		citySelect.innerHTML = '<option value="">Select City</option>'
			+ cityOptions
			+ '<option value="' + MANUAL_OPTION_VALUE + '">+ Enter New City Manually...</option>';
		citySelect.disabled = false;

		if (!assignedCities.length) {
			noCitiesNotice.classList.remove('d-none');
			setCityInputMode(true, false);
		} else {
			noCitiesNotice.classList.add('d-none');
			setCityInputMode(false, false);
		}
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
				+ '<small>Select a project and pick or manually enter a city above to add it.</small>'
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
		['ccProject', 'ccCitySelect', 'ccManualCityName'].forEach(function (id) {
			var el = document.getElementById(id);
			if (el) el.classList.remove('is-invalid', 'is-valid');
		});
		document.getElementById('ccCitySelectErr').classList.add('d-none');
	}

	function resetCityForm() {
		document.getElementById('ccCityForm').reset();
		document.getElementById('ccManualCityName').value = '';
		handleProjectSelection();
		clearValidation();
	}

	window.toggleClientCityStatus = function (id, isChecked) {
		var target = clientCities.find(function (x) { return String(x.id) === String(id); });
		if (!target) return;
		var nextStatus = isChecked ? 'Active' : 'Inactive';
		target.status = nextStatus;
		writeList(CLIENT_CITIES_KEY, clientCities);
		renderCitiesTable();
		showToast(target.cityName + ' marked as ' + nextStatus);
	};

	window.openViewCity = function (id) {
		var c = clientCities.find(function (x) { return String(x.id) === String(id); });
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

		bootstrap.Modal.getOrCreateInstance(document.getElementById('viewClientCityModal')).show();
	};

	window.openDeleteCity = function (id) {
		var c = clientCities.find(function (x) { return String(x.id) === String(id); });
		if (!c) return;
		pendingDeleteCityId = id;
		document.getElementById('deleteCityLabel').textContent = c.cityName;
		bootstrap.Modal.getOrCreateInstance(document.getElementById('deleteClientCityModal')).show();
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
			if (this.value === MANUAL_OPTION_VALUE) {
				this.value = '';
				setCityInputMode(true, true);
				return;
			}
			this.classList.remove('is-invalid');
			document.getElementById('ccCitySelectErr').classList.add('d-none');
			syncLocationFromSelectedCity();
		});

		document.getElementById('ccManualCityName').addEventListener('input', function () {
			this.classList.remove('is-invalid');
			document.getElementById('ccCitySelectErr').classList.add('d-none');
		});

		document.getElementById('ccToggleManualBtn').addEventListener('click', function () {
			setCityInputMode(!isManualCityMode, true);
		});

		document.getElementById('ccResetBtn').addEventListener('click', resetCityForm);
		document.getElementById('ccSearchInput').addEventListener('input', renderCitiesTable);
		document.getElementById('ccProjectFilter').addEventListener('change', renderCitiesTable);
		document.getElementById('ccStatusFilter').addEventListener('change', renderCitiesTable);

		window.addEventListener('storage', function (e) {
			if (e.key === PROJECTS_KEY || e.key === SUPERADMIN_CITIES_KEY || e.key === CLIENT_CITIES_KEY) {
				clientCities = readList(CLIENT_CITIES_KEY, []);
				populateProjectDropdowns();
				handleProjectSelection();
				renderCitiesTable();
			}
		});

		document.getElementById('confirmDeleteCityBtn').addEventListener('click', function () {
			if (pendingDeleteCityId !== null) {
				clientCities = clientCities.filter(function (x) { return String(x.id) !== String(pendingDeleteCityId); });
				pendingDeleteCityId = null;
				writeList(CLIENT_CITIES_KEY, clientCities);
				var delModal = bootstrap.Modal.getInstance(document.getElementById('deleteClientCityModal'));
				if (delModal) delModal.hide();
				handleProjectSelection();
				renderCitiesTable();
				showToast('City removed from active list');
			}
		});

		document.getElementById('ccCityForm').addEventListener('submit', function (e) {
			e.preventDefault();
			var projEl = document.getElementById('ccProject');
			var citySelectEl = document.getElementById('ccCitySelect');
			var manualInputEl = document.getElementById('ccManualCityName');
			var cityErrEl = document.getElementById('ccCitySelectErr');

			var pid = projEl.value;
			var p = vendorProjects.find(function (x) { return String(x.id) === String(pid); });
			var ok = true;

			projEl.classList.toggle('is-invalid', !p);
			projEl.classList.toggle('is-valid', Boolean(p));
			if (!p) ok = false;

			var cityName = isManualCityMode
				? manualInputEl.value.trim()
				: (citySelectEl.value === MANUAL_OPTION_VALUE ? '' : citySelectEl.value.trim());

			var alreadyAdded = p && cityName && isCityAlreadyAdded(p.id, cityName);
			var badCity = false;
			var errMsg = '';

			if (isManualCityMode) {
				if (cityName.length < 2) {
					badCity = true;
					errMsg = 'Please enter a valid city name (at least 2 characters).';
				} else if (alreadyAdded) {
					badCity = true;
					errMsg = 'This city is already added for the selected project.';
				}
				manualInputEl.classList.toggle('is-invalid', badCity);
				manualInputEl.classList.toggle('is-valid', !badCity);
			} else {
				if (!cityName) {
					badCity = true;
					errMsg = 'Please select a city or click "Type Manually" to add a new one.';
				} else if (alreadyAdded) {
					badCity = true;
					errMsg = 'This city is already added for the selected project.';
				}
				citySelectEl.classList.toggle('is-invalid', badCity);
				citySelectEl.classList.toggle('is-valid', !badCity);
			}

			cityErrEl.textContent = errMsg;
			cityErrEl.classList.toggle('d-none', !badCity);
			if (badCity) ok = false;

			if (!ok) return;

			var stateVal = document.getElementById('ccState').value || p.state || '';
			var districtVal = document.getElementById('ccDistrict').value || p.district || '';
			var talukaVal = document.getElementById('ccTaluka').value || p.taluka || '';

			// 1. Save to Vendor's mapped cities list
			clientCities.unshift({
				id: Date.now(),
				companyName: activeVendor.companyName,
				projectId: p.id,
				projectName: p.projectName,
				projectCode: p.projectCode || '',
				state: stateVal,
				district: districtVal,
				taluka: talukaVal,
				cityName: cityName,
				status: 'Active',
				createdAt: formatNow()
			});
			writeList(CLIENT_CITIES_KEY, clientCities);

			// 2. Sync to Superadmin master cities list so it reflects in both portals next time
			var addedToSuperadmin = syncCityToSuperadmin(p, cityName, stateVal, districtVal, talukaVal);

			resetCityForm();
			renderCitiesTable();
			showToast(
				addedToSuperadmin
					? '"' + cityName + '" added & synced to Vendor and Superadmin'
					: '"' + cityName + '" added as Active'
			);
		});
	});
})();
