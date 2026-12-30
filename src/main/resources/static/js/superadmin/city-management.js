// Shared storage keys (replace with fetch('/api/v1/projects') & fetch('/api/v1/cities') in backend phase)
var PROJECTS_STORAGE_KEY = 'zielotech_projects_v1';
var CITIES_STORAGE_KEY = 'zielotech_cities_v1';

var DEFAULT_PROJECTS = [
	{
		id: 1,
		projectName: 'Bhima Koregaon Core Zone Sanitation',
		projectCode: 'PRJ-2027-001',
		state: 'Maharashtra',
		district: 'Pune',
		taluka: 'Shirur'
	},
	{
		id: 2,
		projectName: 'Alandi Palkhi Route Units',
		projectCode: 'PRJ-2026-012',
		state: 'Maharashtra',
		district: 'Pune',
		taluka: 'Khed'
	},
	{
		id: 3,
		projectName: 'Haveli Block School & Office Audit',
		projectCode: 'PRJ-2026-018',
		state: 'Maharashtra',
		district: 'Pune',
		taluka: 'Haveli'
	}
];

// Mock Cities data (replace with fetch('/api/v1/cities') in backend phase)
var citiesList = [
	{
		id: 1,
		projectId: 1,
		cityName: 'Koregaon Bhima',
		projectName: 'Bhima Koregaon Core Zone Sanitation',
		state: 'Maharashtra',
		district: 'Pune',
		taluka: 'Shirur',
		status: 'Active',
		createdAt: '17 Dec 2026, 10:15 AM',
		updatedAt: '23 Dec 2026, 02:10 PM',
		lastUpdatedFields: ['City Name']
	},
	{
		id: 2,
		projectId: 2,
		cityName: 'Alandi',
		projectName: 'Alandi Palkhi Route Units',
		state: 'Maharashtra',
		district: 'Pune',
		taluka: 'Khed',
		status: 'Active',
		createdAt: '14 Nov 2026, 11:00 AM',
		updatedAt: '14 Nov 2026, 11:00 AM',
		lastUpdatedFields: []
	},
	{
		id: 3,
		projectId: 3,
		cityName: 'Wagholi',
		projectName: 'Haveli Block School & Office Audit',
		state: 'Maharashtra',
		district: 'Pune',
		taluka: 'Haveli',
		status: 'Inactive',
		createdAt: '20 Dec 2026, 03:25 PM',
		updatedAt: '22 Dec 2026, 05:00 PM',
		lastUpdatedFields: ['Status']
	}
];

var pendingDeleteCityId = null;
var activeDetailCityId = null;
var ctyToastTimer = null;

function showCityToast(msg) {
	var wrap = document.getElementById('ctyToastWrap');
	var label = document.getElementById('ctyToastMsg');
	if (!wrap || !label) return;
	label.textContent = msg;
	wrap.classList.remove('d-none');
	clearTimeout(ctyToastTimer);
	ctyToastTimer = setTimeout(function () {
		wrap.classList.add('d-none');
	}, 2600);
}

function loadCitiesFromStorage() {
	try {
		var saved = localStorage.getItem(CITIES_STORAGE_KEY);
		if (saved) {
			var parsed = JSON.parse(saved);
			if (Array.isArray(parsed)) {
				citiesList = parsed.map(function (c) {
					if ((c.projectId === undefined || c.projectId === null) && c.projectName) {
						var matchedProj = findProjectByName(c.projectName);
						if (matchedProj && matchedProj.id !== undefined) {
							c.projectId = matchedProj.id;
						}
					}
					return c;
				});
				saveCitiesToStorage();
				return;
			}
		}
		saveCitiesToStorage();
	} catch (e) { /* ignore storage errors */ }
}

function saveCitiesToStorage() {
	try {
		localStorage.setItem(CITIES_STORAGE_KEY, JSON.stringify(citiesList));
	} catch (e) { /* ignore storage errors */ }
}

function formatDateTime(date) {
	var d = date || new Date();
	var datePart = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
	var timePart = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
	return datePart + ', ' + timePart;
}

function renderUpdatedFieldBadges(fields) {
	if (!fields || !fields.length) {
		return '<span class="text-muted fw-normal">No updates yet</span>';
	}
	return fields.map(function (field) {
		return '<span class="badge bg-primary-transparent text-primary me-1 mb-1">' + escapeHtml(field) + '</span>';
	}).join('');
}

// ==================== PROJECT LOOKUP & AUTO-FILL LOCATION ====================

function getMasterProjects() {
	var projects = [];
	try {
		var saved = localStorage.getItem(PROJECTS_STORAGE_KEY);
		if (saved) {
			var parsed = JSON.parse(saved);
			if (Array.isArray(parsed) && parsed.length) {
				projects = parsed.filter(function (p) { return p && p.projectName; });
			}
		}
	} catch (e) { /* ignore storage errors */ }

	if (!projects.length) {
		projects = DEFAULT_PROJECTS.slice();
	}
	return projects;
}

function findProjectByName(projectName) {
	var projects = getMasterProjects();
	return projects.find(function (p) { return p.projectName === projectName; }) || null;
}

function populateProjectDropdowns() {
	var projects = getMasterProjects();
	var names = projects.map(function (p) { return p.projectName; });

	citiesList.forEach(function (c) {
		if (c.projectName && names.indexOf(c.projectName) === -1) {
			names.push(c.projectName);
		}
	});

	var filterSelect = document.getElementById('projectFilter');
	var currentFilter = filterSelect.value || 'ALL';
	filterSelect.innerHTML = '<option value="ALL">All Projects</option>' + names.map(function (name) {
		return '<option value="' + escapeHtml(name) + '">' + escapeHtml(name) + '</option>';
	}).join('');
	filterSelect.value = names.indexOf(currentFilter) !== -1 ? currentFilter : 'ALL';

	['addCityProject', 'editCityProject'].forEach(function (selectId) {
		var el = document.getElementById(selectId);
		if (!el) return;
		var prev = el.value;
		el.innerHTML = '<option value="">Select Project</option>' + names.map(function (name) {
			return '<option value="' + escapeHtml(name) + '">' + escapeHtml(name) + '</option>';
		}).join('');
		if (prev && names.indexOf(prev) !== -1) {
			el.value = prev;
		}
	});
}

function autoFillLocationFromProject(prefix, fallbackCity) {
	var selectedProject = document.getElementById(prefix + 'CityProject').value;
	var stateInput = document.getElementById(prefix + 'CityState');
	var districtInput = document.getElementById(prefix + 'CityDistrict');
	var talukaInput = document.getElementById(prefix + 'CityTaluka');

	if (!selectedProject) {
		stateInput.value = '';
		districtInput.value = '';
		talukaInput.value = '';
		return;
	}

	var proj = findProjectByName(selectedProject);
	if (proj) {
		stateInput.value = proj.state || '';
		districtInput.value = proj.district || '';
		talukaInput.value = proj.taluka || '';
	} else if (fallbackCity) {
		stateInput.value = fallbackCity.state || '';
		districtInput.value = fallbackCity.district || '';
		talukaInput.value = fallbackCity.taluka || '';
	} else {
		stateInput.value = '';
		districtInput.value = '';
		talukaInput.value = '';
	}
}

function populateStateFilter() {
	var select = document.getElementById('stateFilter');
	if (!select) return;
	var current = select.value || 'ALL';
	var states = Array.from(new Set(citiesList.map(function (c) { return c.state; }).filter(Boolean))).sort();
	select.innerHTML = '<option value="ALL">All States</option>' + states.map(function (s) {
		return '<option value="' + escapeHtml(s) + '">' + escapeHtml(s) + '</option>';
	}).join('');
	select.value = states.indexOf(current) !== -1 ? current : 'ALL';
}

// ==================== INIT ====================

document.addEventListener('DOMContentLoaded', function () {
	['add-city', 'edit-city', 'view-city', 'delete-modal', 'ctyToastWrap'].forEach(function (id) {
		var el = document.getElementById(id);
		if (el) document.body.appendChild(el);
	});

	loadCitiesFromStorage();
	populateProjectDropdowns();
	populateStateFilter();
	renderCitiesTable();

	bindCityFormValidation('add');
	bindCityFormValidation('edit');

	window.addEventListener('storage', function (e) {
		if (e.key === PROJECTS_STORAGE_KEY) {
			populateProjectDropdowns();
		} else if (e.key === CITIES_STORAGE_KEY) {
			loadCitiesFromStorage();
			populateStateFilter();
			renderCitiesTable();
		}
	});

	document.getElementById('add-city').addEventListener('show.bs.modal', function () {
		populateProjectDropdowns();
	});

	document.getElementById('add-city').addEventListener('hidden.bs.modal', function () {
		document.getElementById('addCityForm').reset();
		document.getElementById('addCityState').value = '';
		document.getElementById('addCityDistrict').value = '';
		document.getElementById('addCityTaluka').value = '';
		clearCityValidationState('add');
	});

	document.getElementById('detailToEditCityBtn').addEventListener('click', function () {
		if (activeDetailCityId === null) return;
		var instance = bootstrap.Modal.getInstance(document.getElementById('view-city'));
		if (instance) instance.hide();
		setTimeout(function () {
			openEditCity(activeDetailCityId);
		}, 180);
	});

	document.getElementById('citySearchInput').addEventListener('input', renderCitiesTable);
	document.getElementById('projectFilter').addEventListener('change', renderCitiesTable);
	document.getElementById('stateFilter').addEventListener('change', renderCitiesTable);
	document.getElementById('statusFilter').addEventListener('change', renderCitiesTable);
	document.getElementById('sortFilter').addEventListener('change', renderCitiesTable);

	document.getElementById('select-all').addEventListener('change', function () {
		var checked = this.checked;
		document.querySelectorAll('#citiesTableBody .row-check').forEach(function (cb) {
			cb.checked = checked;
		});
	});

	// Add City Submit
	document.getElementById('addCityForm').addEventListener('submit', function (e) {
		e.preventDefault();
		if (!validateCityForm('add', null)) return;

		var selectedProjectName = document.getElementById('addCityProject').value;
		var matchedProj = findProjectByName(selectedProjectName);
		var nowFormatted = formatDateTime(new Date());

		var newCity = {
			id: Date.now(),
			projectId: matchedProj && matchedProj.id !== undefined ? matchedProj.id : null,
			projectName: selectedProjectName,
			state: document.getElementById('addCityState').value.trim(),
			district: document.getElementById('addCityDistrict').value.trim(),
			taluka: document.getElementById('addCityTaluka').value.trim(),
			cityName: document.getElementById('addCityName').value.trim(),
			status: document.getElementById('addCityStatus').value,
			createdAt: nowFormatted,
			updatedAt: nowFormatted,
			lastUpdatedFields: []
		};

		citiesList.unshift(newCity);
		saveCitiesToStorage();
		bootstrap.Modal.getInstance(document.getElementById('add-city')).hide();
		populateProjectDropdowns();
		populateStateFilter();
		renderCitiesTable();
		showCityToast('"' + newCity.cityName + '" added successfully');
	});

	// Edit City Submit
	document.getElementById('editCityForm').addEventListener('submit', function (e) {
		e.preventDefault();
		var id = Number(document.getElementById('editCityId').value);
		if (!validateCityForm('edit', id)) return;

		var cty = citiesList.find(function (item) { return String(item.id) === String(id); });
		if (cty) {
			var nextProject  = document.getElementById('editCityProject').value;
			var matchedProj  = findProjectByName(nextProject);
			var nextState    = document.getElementById('editCityState').value.trim();
			var nextDistrict = document.getElementById('editCityDistrict').value.trim();
			var nextTaluka   = document.getElementById('editCityTaluka').value.trim();
			var nextCityName = document.getElementById('editCityName').value.trim();
			var nextStatus   = document.getElementById('editCityStatus').value;

			var changedFields = [];
			if ((cty.projectName || '') !== nextProject)  changedFields.push('Linked Project');
			if ((cty.state || '') !== nextState)          changedFields.push('State');
			if ((cty.district || '') !== nextDistrict)    changedFields.push('District');
			if ((cty.taluka || '') !== nextTaluka)        changedFields.push('Taluka');
			if ((cty.cityName || '') !== nextCityName)    changedFields.push('City Name');
			if ((cty.status || '') !== nextStatus)        changedFields.push('Status');

			cty.projectId   = matchedProj && matchedProj.id !== undefined ? matchedProj.id : cty.projectId;
			cty.projectName = nextProject;
			cty.state       = nextState;
			cty.district    = nextDistrict;
			cty.taluka      = nextTaluka;
			cty.cityName    = nextCityName;
			cty.status      = nextStatus;

			if (changedFields.length > 0) {
				cty.updatedAt = formatDateTime(new Date());
				cty.lastUpdatedFields = changedFields;
			}
			saveCitiesToStorage();
		}

		bootstrap.Modal.getInstance(document.getElementById('edit-city')).hide();
		populateProjectDropdowns();
		populateStateFilter();
		renderCitiesTable();
		showCityToast('City details updated');
	});

	// Delete Confirm
	document.getElementById('confirmDeleteCityBtn').addEventListener('click', function () {
		if (pendingDeleteCityId !== null) {
			citiesList = citiesList.filter(function (item) { return String(item.id) !== String(pendingDeleteCityId); });
			pendingDeleteCityId = null;
			saveCitiesToStorage();
			bootstrap.Modal.getInstance(document.getElementById('delete-modal')).hide();
			populateStateFilter();
			renderCitiesTable();
			showCityToast('City deleted');
		}
	});
});

// ==================== VALIDATION ====================

function bindCityFormValidation(prefix) {
	var projectSelect = document.getElementById(prefix + 'CityProject');
	var cityInput     = document.getElementById(prefix + 'CityName');

	projectSelect.addEventListener('change', function () {
		setFieldValidity(projectSelect, prefix + 'CityProjectError', projectSelect.value.length > 0, 'Please select a project.');
		autoFillLocationFromProject(prefix, null);

		if (cityInput.value.trim().length > 0) {
			var excludeId = prefix === 'edit' ? Number(document.getElementById('editCityId').value) : null;
			validateCityName(prefix, excludeId);
		}
	});

	cityInput.addEventListener('input', function () {
		var excludeId = prefix === 'edit' ? Number(document.getElementById('editCityId').value) : null;
		validateCityName(prefix, excludeId);
	});
}

function setFieldValidity(inputEl, errorElId, isValid, message) {
	var errorEl = document.getElementById(errorElId);
	if (isValid) {
		inputEl.classList.remove('is-invalid');
		inputEl.classList.add('is-valid');
	} else {
		inputEl.classList.remove('is-valid');
		inputEl.classList.add('is-invalid');
		if (errorEl && message) errorEl.textContent = message;
	}
	return isValid;
}

function validateCityName(prefix, excludeId) {
	var inputEl = document.getElementById(prefix + 'CityName');
	var projectName = document.getElementById(prefix + 'CityProject').value;
	var val = inputEl.value.trim();

	if (val.length < 2) {
		return setFieldValidity(inputEl, prefix + 'CityNameError', false, 'City Name must be at least 2 characters.');
	}

	var duplicate = citiesList.some(function (c) {
		return c.cityName.toLowerCase() === val.toLowerCase()
			&& c.projectName === projectName
			&& String(c.id) !== String(excludeId);
	});
	if (duplicate) {
		return setFieldValidity(inputEl, prefix + 'CityNameError', false, 'This city already exists under the selected project.');
	}

	return setFieldValidity(inputEl, prefix + 'CityNameError', true, '');
}

function validateCityForm(prefix, excludeId) {
	var projectSelect = document.getElementById(prefix + 'CityProject');
	var okProject = setFieldValidity(projectSelect, prefix + 'CityProjectError', projectSelect.value.length > 0, 'Please select a project.');
	var okCity = validateCityName(prefix, excludeId);
	return okProject && okCity;
}

function clearCityValidationState(prefix) {
	['CityProject', 'CityName'].forEach(function (field) {
		var el = document.getElementById(prefix + field);
		if (el) el.classList.remove('is-valid', 'is-invalid');
	});
}

// ==================== TABLE, STATUS TOGGLE & MODALS ====================

window.toggleCityStatus = function (id, isChecked) {
	var c = citiesList.find(function (item) { return String(item.id) === String(id); });
	if (!c) return;

	var nextStatus = isChecked ? 'Active' : 'Inactive';
	c.status = nextStatus;
	c.updatedAt = formatDateTime(new Date());
	c.lastUpdatedFields = ['Status'];

	saveCitiesToStorage();
	renderCitiesTable();
	showCityToast(c.cityName + ' marked as ' + nextStatus);
};

function updateCityStats() {
	var total = citiesList.length;
	var active = citiesList.filter(function (c) { return c.status === 'Active'; }).length;
	var inactive = total - active;
	var projectsCovered = new Set(citiesList.map(function (c) { return c.projectName; }).filter(Boolean)).size;

	document.getElementById('statTotalCities').textContent     = total;
	document.getElementById('statActiveCities').textContent    = active;
	document.getElementById('statInactiveCities').textContent  = inactive;
	document.getElementById('statProjectsCovered').textContent = projectsCovered;
}

function renderCitiesTable() {
	updateCityStats();

	var query      = document.getElementById('citySearchInput').value.trim().toLowerCase();
	var projectVal = document.getElementById('projectFilter').value;
	var stateVal   = document.getElementById('stateFilter').value;
	var status     = document.getElementById('statusFilter').value;
	var sortBy     = document.getElementById('sortFilter').value;

	var filtered = citiesList.filter(function (c) {
		var matchesSearch = c.cityName.toLowerCase().includes(query)
			|| (c.projectName || '').toLowerCase().includes(query)
			|| (c.state || '').toLowerCase().includes(query)
			|| (c.district || '').toLowerCase().includes(query)
			|| (c.taluka || '').toLowerCase().includes(query);
		var matchesProject = projectVal === 'ALL' || c.projectName === projectVal;
		var matchesState   = stateVal === 'ALL' || c.state === stateVal;
		var matchesStatus  = status === 'ALL' || c.status === status;
		return matchesSearch && matchesProject && matchesState && matchesStatus;
	});

	if (sortBy === 'ASC') {
		filtered.sort(function (a, b) { return a.cityName.localeCompare(b.cityName); });
	} else if (sortBy === 'DESC') {
		filtered.sort(function (a, b) { return b.cityName.localeCompare(a.cityName); });
	}

	var tbody = document.getElementById('citiesTableBody');
	if (!filtered.length) {
		tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">No cities found.</td></tr>';
		return;
	}

	tbody.innerHTML = filtered.map(function (c) {
		var isActive = c.status === 'Active';
		var statusToggle = '<label class="cty-status-toggle" title="Toggle Active / Inactive">'
			+ '<input type="checkbox" ' + (isActive ? 'checked' : '') + ' onchange="toggleCityStatus(' + c.id + ', this.checked)">'
			+ '<span class="cty-toggle-slider"></span>'
			+ '<span class="cty-toggle-label ' + (isActive ? 'is-active' : 'is-inactive') + '">' + (isActive ? 'Active' : 'Inactive') + '</span>'
			+ '</label>';

		return '<tr>'
			+ '<td><div class="form-check form-check-md"><input class="form-check-input row-check" type="checkbox"></div></td>'
			+ '<td><div class="d-flex align-items-center gap-2">'
			+ '<span class="cty-icon-badge"><i class="ti ti-map-pin"></i></span>'
			+ '<a href="javascript:void(0);" class="fw-semibold text-dark" onclick="openViewCity(' + c.id + ')">' + escapeHtml(c.cityName) + '</a>'
			+ '</div></td>'
			+ '<td><span class="project-link-pill"><i class="ti ti-briefcase"></i>' + escapeHtml(c.projectName) + '</span></td>'
			+ '<td><div class="fw-medium">' + escapeHtml(c.taluka || '-') + ', ' + escapeHtml(c.district || '-') + '</div>'
			+ '<small class="text-muted">' + escapeHtml(c.state || '-') + '</small></td>'
			+ '<td>' + statusToggle + '</td>'
			+ '<td class="text-end"><div class="d-inline-flex align-items-center gap-1">'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-view" title="View Details" onclick="openViewCity(' + c.id + ')"><i class="ti ti-eye"></i></a>'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-edit" title="Edit City" onclick="openEditCity(' + c.id + ')"><i class="ti ti-edit"></i></a>'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-delete" title="Delete City" onclick="openDeleteCity(' + c.id + ')"><i class="ti ti-trash"></i></a>'
			+ '</div></td>'
			+ '</tr>';
	}).join('');
}

function openViewCity(id) {
	var c = citiesList.find(function (item) { return String(item.id) === String(id); });
	if (!c) return;

	activeDetailCityId = id;

	var statusBadge = c.status === 'Active'
		? '<span class="badge bg-success px-3 py-2 rounded-pill"><i class="ti ti-circle-check me-1"></i>Active</span>'
		: '<span class="badge bg-danger px-3 py-2 rounded-pill"><i class="ti ti-circle-x me-1"></i>Inactive</span>';

	document.getElementById('viewCityBody').innerHTML =
		'<div class="cty-detail-hero d-flex align-items-center justify-content-between flex-wrap gap-3">'
		+ '<div class="d-flex align-items-center gap-3">'
		+ '<div class="cty-detail-avatar"><i class="ti ti-map-pin"></i></div>'
		+ '<div>'
		+ '<h4 class="text-white fw-bold mb-1" style="font-size: 1.18rem;">' + escapeHtml(c.cityName) + '</h4>'
		+ '<div class="small" style="color: #cbd5e1;"><i class="ti ti-briefcase me-1"></i>' + escapeHtml(c.projectName) + '</div>'
		+ '</div>'
		+ '</div>'
		+ '<div class="d-flex align-items-center gap-2">'
		+ statusBadge
		+ '<button type="button" class="cty-close-btn" data-bs-dismiss="modal" aria-label="Close"><i class="ti ti-x"></i></button>'
		+ '</div>'
		+ '</div>'

		+ '<div class="p-3 px-4">'
		+ '<div class="row g-2">'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-map-pin"></i></span><div><span class="detail-tile-label">City Name</span><span class="detail-tile-val">' + escapeHtml(c.cityName) + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-briefcase"></i></span><div><span class="detail-tile-label">Linked Project</span><span class="detail-tile-val">' + escapeHtml(c.projectName) + '</span></div></div></div>'
		+ '<div class="col-md-4"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-flag"></i></span><div><span class="detail-tile-label">State</span><span class="detail-tile-val">' + escapeHtml(c.state || '-') + '</span></div></div></div>'
		+ '<div class="col-md-4"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-map-2"></i></span><div><span class="detail-tile-label">District</span><span class="detail-tile-val">' + escapeHtml(c.district || '-') + '</span></div></div></div>'
		+ '<div class="col-md-4"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-compass"></i></span><div><span class="detail-tile-label">Taluka</span><span class="detail-tile-val">' + escapeHtml(c.taluka || '-') + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-calendar-plus"></i></span><div><span class="detail-tile-label">Created At</span><span class="detail-tile-val">' + escapeHtml(c.createdAt || '-') + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-clock-edit"></i></span><div><span class="detail-tile-label">Updated At</span><span class="detail-tile-val">' + escapeHtml(c.updatedAt || '-') + '</span></div></div></div>'
		+ '<div class="col-12"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-history"></i></span><div><span class="detail-tile-label">Last Updated Fields</span><div class="detail-tile-val mt-1">' + renderUpdatedFieldBadges(c.lastUpdatedFields) + '</div></div></div></div>'
		+ '</div>'
		+ '</div>';

	new bootstrap.Modal(document.getElementById('view-city')).show();
}

function openEditCity(id) {
	var c = citiesList.find(function (item) { return String(item.id) === String(id); });
	if (!c) return;

	populateProjectDropdowns();
	clearCityValidationState('edit');

	document.getElementById('editCityId').value = c.id;
	document.getElementById('editCitySubtitle').textContent = 'Editing ' + c.cityName + ' (' + c.projectName + ')';
	document.getElementById('editCityProject').value = c.projectName || '';
	document.getElementById('editCityName').value = c.cityName;
	document.getElementById('editCityStatus').value = c.status;

	autoFillLocationFromProject('edit', c);

	new bootstrap.Modal(document.getElementById('edit-city')).show();
}

function openDeleteCity(id) {
	var c = citiesList.find(function (item) { return String(item.id) === String(id); });
	if (!c) return;
	pendingDeleteCityId = id;
	document.getElementById('deleteCityName').textContent = c.cityName;
	new bootstrap.Modal(document.getElementById('delete-modal')).show();
}

function resetCityFilters() {
	document.getElementById('citySearchInput').value = '';
	document.getElementById('projectFilter').value = 'ALL';
	document.getElementById('stateFilter').value = 'ALL';
	document.getElementById('statusFilter').value = 'ALL';
	document.getElementById('sortFilter').value = 'RECENT';
	renderCitiesTable();
}

function escapeHtml(str) {
	return String(str)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}
