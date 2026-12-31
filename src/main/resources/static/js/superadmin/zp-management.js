var MAX_FILE_SIZE_BYTES = 4 * 1024 * 1024; // 4 MB per photo
var API_BASE = '/api/superadmin/zps';

// Pagination settings
var PAGE_SIZE = 10;
var currentPage = 1;

// Validation Regexes
var PIN_CODE_REGEX = /^[1-9]\d{5}$/;          // Standard 6-digit Indian PIN code
var PHONE_REGEX = /^(?:\+91|91)?[6-9]\d{9}$/; // 10-digit Indian mobile (optional +91 / 91)

// Tracks live PIN API state per modal to reject non-Maharashtra PINs & prevent stale race responses
var pinLookupState = {
	add:  { requestId: 0, wrongStatePin: null },
	edit: { requestId: 0, wrongStatePin: null }
};

// Organization / Local Body / Government Office Types
var ZP_ORG_TYPES = [
	'Zilla Parishad (ZP)',
	'Pune Municipal Corporation (PMC)',
	'Pimpri-Chinchwad Municipal Corporation (PCMC)',
	'Municipal Corporation (Mahanagarpalika)',
	'Municipal Council (Nagar Parishad)',
	'Nagar Panchayat',
	'Panchayat Samiti',
	'Gram Panchayat',
	'Government Office',
	'District Collector Office',
	'Tehsil / Taluka Office',
	'Cantonment Board',
	'Public Works Department (PWD)',
	'Police Department',
	'Urban Development Authority (PMRDA / MMRDA)'
];

// Role -> Automatic Portal Access & Permissions Mapping (ZP Super Admin removed)
var ROLE_PORTAL_MAP = {
	'ZP Admin': {
		portals: ['ZP', 'CLIENT'],
		accessLevel: 'ZP + Client Portal',
		permissions: ['ZP Departments & Approvals', 'Linked Client Services', 'District Reports']
	},
	'Department Officer': {
		portals: ['ZP'],
		accessLevel: 'Department Control',
		permissions: ['Department Records', 'Application Approvals', 'Department Analytics']
	},
	'Field Coordinator': {
		portals: ['ZP'],
		accessLevel: 'Operational Entry',
		permissions: ['Field Reports & Photos', 'Daily Status Updates', 'Assigned Sites']
	},
	'ZP Auditor': {
		portals: ['ZP'],
		accessLevel: 'Read-Only Audit',
		permissions: ['Dashboards & Records', 'Audit Trail Inspection', 'Compliance Exports']
	}
};

var PORTAL_META = {
	SUPERADMIN: { label: 'Superadmin Portal', icon: 'ti-shield-lock', css: 'portal-pill-superadmin' },
	CLIENT:     { label: 'Client Portal',     icon: 'ti-briefcase',   css: 'portal-pill-client' },
	ZP:         { label: 'ZP Portal',         icon: 'ti-building-bank', css: 'portal-pill-zp' }
};

// Photos per modal: { type: 'existing', url } | { type: 'new', file, url }
var modalPhotos = {
	add: [],
	edit: []
};

var zpList = [];
var pendingDeleteZpId = null;
var activeDetailZpId = null;

function getAuthHeaders() {
	var headers = {};
	var token = sessionStorage.getItem('accessToken');
	if (token) headers['Authorization'] = 'Bearer ' + token;
	return headers;
}

function handleUnauthorized(response) {
	if (response.status === 401) {
		sessionStorage.clear();
		window.location.replace('/login');
		return true;
	}
	return false;
}

function formatDateTime(isoString) {
	if (!isoString) return '-';
	var d = new Date(isoString);
	if (isNaN(d.getTime())) return isoString;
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

async function fetchZps() {
	var tbody = document.getElementById('zpTableBody');
	tbody.innerHTML = '<tr><td colspan="10" class="text-center text-muted py-4">Loading ZP records...</td></tr>';

	try {
		var response = await fetch(API_BASE, {
			method: 'GET',
			headers: getAuthHeaders(),
			credentials: 'same-origin'
		});
		if (handleUnauthorized(response)) return;

		var result = await response.json();
		if (!response.ok || !result.success) {
			tbody.innerHTML = '<tr><td colspan="10" class="text-center text-danger py-4">'
				+ escapeHtml((result && result.message) ? result.message : 'Failed to load ZP records.')
				+ '</td></tr>';
			renderZpPagination(0, 1, 0, 0);
			return;
		}

		zpList = (result.data && result.data.zps) ? result.data.zps : [];
		populateTypeFilter();
		populateDistrictFilter();
		renderZpTable();
	} catch (err) {
		console.error('Error loading ZP records:', err);
		tbody.innerHTML = '<tr><td colspan="10" class="text-center text-danger py-4">Unable to connect to server.</td></tr>';
		renderZpPagination(0, 1, 0, 0);
	}
}

// ==================== SEARCHABLE SELECT COMPONENT ====================

function closeAllSearchableSelects(exceptWrapper) {
	document.querySelectorAll('.zp-ss-wrapper.open').forEach(function (w) {
		if (w !== exceptWrapper) w.classList.remove('open');
	});
}

function initSearchableSelect(selectId, searchPlaceholder, allowCustom) {
	var select = document.getElementById(selectId);
	if (!select || select._ssWrapper) return;

	select._ssAllowCustom = !!allowCustom;
	select.classList.add('d-none');

	var wrapper = document.createElement('div');
	wrapper.className = 'zp-ss-wrapper';
	wrapper.innerHTML =
		'<button type="button" class="zp-ss-trigger" aria-haspopup="listbox">'
		+ '<span class="zp-ss-text zp-ss-placeholder"></span>'
		+ '<i class="ti ti-chevron-down fs-14 text-muted flex-shrink-0"></i>'
		+ '</button>'
		+ '<div class="zp-ss-menu">'
		+ '<div class="zp-ss-search-box">'
		+ '<div class="zp-ss-search-wrap">'
		+ '<i class="ti ti-search zp-ss-search-icon"></i>'
		+ '<input type="text" class="zp-ss-search-input" placeholder="' + escapeHtml(searchPlaceholder || 'Search...') + '">'
		+ '</div>'
		+ '</div>'
		+ '<ul class="zp-ss-options" role="listbox"></ul>'
		+ '</div>';

	select.parentNode.insertBefore(wrapper, select.nextSibling);
	select._ssWrapper = wrapper;

	var trigger = wrapper.querySelector('.zp-ss-trigger');
	var searchInput = wrapper.querySelector('.zp-ss-search-input');

	trigger.addEventListener('click', function (e) {
		e.stopPropagation();
		if (select.disabled) return;
		var isOpen = wrapper.classList.contains('open');
		closeAllSearchableSelects(wrapper);
		if (!isOpen) {
			wrapper.classList.add('open');
			searchInput.value = '';
			renderSearchableOptions(select, '');
			setTimeout(function () { searchInput.focus(); }, 10);
		} else {
			wrapper.classList.remove('open');
		}
	});

	searchInput.addEventListener('input', function () {
		renderSearchableOptions(select, this.value);
	});

	searchInput.addEventListener('click', function (e) {
		e.stopPropagation();
	});

	refreshSearchableSelect(selectId);
}

function renderSearchableOptions(select, filterText) {
	var wrapper = select._ssWrapper;
	if (!wrapper) return;

	var listEl = wrapper.querySelector('.zp-ss-options');
	var rawText = (filterText || '').trim();
	var query = rawText.toLowerCase();
	var currentVal = select.value;
	var options = Array.prototype.slice.call(select.options);

	var matches = options.filter(function (opt) {
		if (!opt.value) return false;
		return !query || opt.text.toLowerCase().indexOf(query) !== -1;
	});

	var exactMatch = options.some(function (opt) {
		return opt.value && opt.text.toLowerCase() === query;
	});

	listEl.innerHTML = '';

	if (!matches.length && !(select._ssAllowCustom && rawText)) {
		listEl.innerHTML = '<li class="zp-ss-empty">No matching results found</li>';
		return;
	}

	matches.forEach(function (opt) {
		var li = document.createElement('li');
		li.className = 'zp-ss-option' + (opt.value === currentVal ? ' selected' : '');
		li.setAttribute('role', 'option');
		li.innerHTML = '<span>' + escapeHtml(opt.text) + '</span>'
			+ (opt.value === currentVal ? '<i class="ti ti-check fs-14"></i>' : '');

		li.addEventListener('click', function (e) {
			e.stopPropagation();
			select.value = opt.value;
			wrapper.classList.remove('open');
			refreshSearchableSelect(select.id);
			select.dispatchEvent(new Event('change', { bubbles: true }));
		});
		listEl.appendChild(li);
	});

	if (select._ssAllowCustom && rawText && !exactMatch) {
		var addLi = document.createElement('li');
		addLi.className = 'zp-ss-option text-primary fw-semibold border-top';
		addLi.innerHTML = '<span><i class="ti ti-plus me-1"></i>Add "' + escapeHtml(rawText) + '"</span>';
		addLi.addEventListener('click', function (e) {
			e.stopPropagation();
			var newOpt = document.createElement('option');
			newOpt.value = rawText;
			newOpt.textContent = rawText;
			select.appendChild(newOpt);
			select.value = rawText;
			wrapper.classList.remove('open');
			refreshSearchableSelect(select.id);
			select.dispatchEvent(new Event('change', { bubbles: true }));
		});
		listEl.appendChild(addLi);
	}
}

function refreshSearchableSelect(selectId) {
	var select = document.getElementById(selectId);
	if (!select || !select._ssWrapper) return;

	var wrapper = select._ssWrapper;
	var trigger = wrapper.querySelector('.zp-ss-trigger');
	var textEl = wrapper.querySelector('.zp-ss-text');

	trigger.disabled = !!select.disabled;

	var selectedOpt = select.options[select.selectedIndex];
	if (selectedOpt && selectedOpt.value) {
		textEl.textContent = selectedOpt.text;
		textEl.classList.remove('zp-ss-placeholder');
	} else {
		var placeholderOpt = select.options[0];
		textEl.textContent = placeholderOpt ? placeholderOpt.text : 'Select...';
		textEl.classList.add('zp-ss-placeholder');
	}

	wrapper.classList.toggle('is-valid', select.classList.contains('is-valid'));
	wrapper.classList.toggle('is-invalid', select.classList.contains('is-invalid'));

	renderSearchableOptions(select, '');
}

document.addEventListener('click', function () {
	closeAllSearchableSelects(null);
});

// ==================== TYPE & MAHARASHTRA CASCADING DROPDOWNS ====================

function getAllAvailableTypes() {
	var combined = ZP_ORG_TYPES.slice();
	zpList.forEach(function (z) {
		if (z.zpType && combined.indexOf(z.zpType) === -1) {
			combined.push(z.zpType);
		}
	});
	return combined;
}

function populateZpTypeSelect(prefix, selectedType) {
	var select = document.getElementById(prefix + 'ZpType');
	if (!select) return;

	var types = getAllAvailableTypes();
	var html = '<option value="">Select Type (ZP, PMC, PCMC, Govt...)</option>';
	types.forEach(function (t) {
		html += '<option value="' + escapeHtml(t) + '">' + escapeHtml(t) + '</option>';
	});
	select.innerHTML = html;

	if (selectedType) {
		if (types.indexOf(selectedType) === -1) {
			var customOpt = document.createElement('option');
			customOpt.value = selectedType;
			customOpt.textContent = selectedType;
			select.appendChild(customOpt);
		}
		select.value = selectedType;
	}
	refreshSearchableSelect(select.id);
}

function populateTypeFilter() {
	var select = document.getElementById('typeFilter');
	if (!select) return;
	var currentVal = select.value || 'ALL';
	var types = getAllAvailableTypes();
	var html = '<option value="ALL">All Types</option>';
	types.forEach(function (t) {
		html += '<option value="' + escapeHtml(t) + '">' + escapeHtml(t) + '</option>';
	});
	select.innerHTML = html;
	select.value = types.indexOf(currentVal) !== -1 ? currentVal : 'ALL';
}

function populateMaharashtraDistrictSelect(prefix, selectedDistrict) {
	var select = document.getElementById(prefix + 'District');
	if (!select) return;

	var districts = getMaharashtraDistricts();
	var html = '<option value="">Select Maharashtra District</option>';
	districts.forEach(function (d) {
		html += '<option value="' + escapeHtml(d) + '">' + escapeHtml(d) + '</option>';
	});
	select.innerHTML = html;

	if (selectedDistrict) {
		var canonical = resolveMaharashtraDistrict(selectedDistrict);
		if (canonical) {
			select.value = canonical;
		} else {
			var fallbackOpt = document.createElement('option');
			fallbackOpt.value = selectedDistrict;
			fallbackOpt.textContent = selectedDistrict;
			select.appendChild(fallbackOpt);
			select.value = selectedDistrict;
		}
	}
	refreshSearchableSelect(select.id);
}

function populateMaharashtraTalukaSelect(prefix, district, selectedTaluka) {
	var select = document.getElementById(prefix + 'Taluka');
	if (!select) return;

	var talukas = getMaharashtraTalukas(district);
	if (!district || !talukas.length) {
		select.innerHTML = '<option value="">Select District First</option>';
		select.disabled = true;
		select.value = '';
		refreshSearchableSelect(select.id);
		return;
	}

	var html = '<option value="">Select Taluka</option>';
	talukas.forEach(function (t) {
		html += '<option value="' + escapeHtml(t) + '">' + escapeHtml(t) + '</option>';
	});
	select.innerHTML = html;
	select.disabled = false;

	if (selectedTaluka) {
		var resolved = resolveMaharashtraTaluka(district, selectedTaluka);
		if (resolved) {
			select.value = resolved;
		} else {
			var customOpt = document.createElement('option');
			customOpt.value = selectedTaluka;
			customOpt.textContent = selectedTaluka;
			select.appendChild(customOpt);
			select.value = selectedTaluka;
		}
	}
	refreshSearchableSelect(select.id);
}

function setPinStatusMessage(prefix, text, cssClass) {
	var el = document.getElementById(prefix + 'PinStatus');
	if (!el) return;
	el.textContent = text || '';
	el.className = 'd-block mt-1 ' + (cssClass || 'text-muted');
}

function updateCitySuggestions(prefix, cities) {
	var datalist = document.getElementById(prefix + 'CitySuggestions');
	if (!datalist) return;
	datalist.innerHTML = (cities || []).map(function (c) {
		return '<option value="' + escapeHtml(c) + '">';
	}).join('');
}

async function triggerPinCodeLookup(prefix, pinCode) {
	var stateObj = pinLookupState[prefix];
	var currentReqId = ++stateObj.requestId;
	stateObj.wrongStatePin = null;

	setPinStatusMessage(prefix, 'Fetching Maharashtra location...', 'text-primary');

	var result = await lookupMaharashtraPinCode(pinCode);
	if (currentReqId !== stateObj.requestId) return;

	var pinInput = document.getElementById(prefix + 'PinCode');
	var districtSelect = document.getElementById(prefix + 'District');
	var talukaSelect = document.getElementById(prefix + 'Taluka');
	var cityInput = document.getElementById(prefix + 'City');

	if (!result.ok) {
		if (result.wrongState) {
			stateObj.wrongStatePin = pinCode;
			setFieldValidity(pinInput, prefix + 'PinCodeError', false, result.error);
			setPinStatusMessage(prefix, '', '');
			return;
		}
		if (result.networkError) {
			setPinStatusMessage(prefix, result.error, 'text-warning');
		} else {
			setPinStatusMessage(prefix, result.error, 'text-danger');
		}
		return;
	}

	document.getElementById(prefix + 'State').value = MAHARASHTRA_STATE;
	setFieldValidity(pinInput, prefix + 'PinCodeError', true, '');

	if (result.district) {
		populateMaharashtraDistrictSelect(prefix, result.district);
		validateRequiredField(districtSelect, prefix + 'DistrictError', 'Select a Maharashtra District.');
		populateMaharashtraTalukaSelect(prefix, result.district, result.taluka);
		if (result.taluka) {
			validateRequiredField(talukaSelect, prefix + 'TalukaError', 'Select a Taluka.');
		} else {
			talukaSelect.classList.remove('is-valid', 'is-invalid');
			refreshSearchableSelect(talukaSelect.id);
		}
	}

	updateCitySuggestions(prefix, result.cities);
	if (result.city) {
		cityInput.value = result.city;
		validateRequiredField(cityInput, prefix + 'CityError', 'City is required.');
	}

	var matchedSummary = 'Maharashtra: ' + (result.district || '') + (result.taluka ? ' / ' + result.taluka : '');
	setPinStatusMessage(prefix, matchedSummary, 'text-success');
}

async function refinePinBySelectedTaluka(prefix, district, taluka) {
	var stateObj = pinLookupState[prefix];
	var currentReqId = ++stateObj.requestId;

	setPinStatusMessage(prefix, 'Updating PIN for ' + taluka + '...', 'text-primary');

	var result = await lookupMaharashtraPinByTaluka(district, taluka);
	if (currentReqId !== stateObj.requestId) return;

	var pinInput = document.getElementById(prefix + 'PinCode');
	var cityInput = document.getElementById(prefix + 'City');

	if (result.pinCode) {
		pinLookupState[prefix].wrongStatePin = null;
		pinInput.value = result.pinCode;
		validatePinCodeField(prefix);
		setPinStatusMessage(prefix, 'Auto-filled PIN for ' + taluka, 'text-success');
	} else {
		setPinStatusMessage(prefix, '', '');
	}

	if (result.cities && result.cities.length) {
		updateCitySuggestions(prefix, result.cities);
	}
	if (result.city) {
		cityInput.value = result.city;
		validateRequiredField(cityInput, prefix + 'CityError', 'City is required.');
	}
}

document.addEventListener('DOMContentLoaded', function () {
	['add_zp', 'edit_zp', 'zp_detail', 'delete_modal'].forEach(function (id) {
		var el = document.getElementById(id);
		if (el) document.body.appendChild(el);
	});

	populateMaharashtraDistrictSelect('add', '');
	populateMaharashtraTalukaSelect('add', '', '');
	populateZpTypeSelect('add', '');

	populateMaharashtraDistrictSelect('edit', '');
	populateMaharashtraTalukaSelect('edit', '', '');
	populateZpTypeSelect('edit', '');

	initSearchableSelect('addDistrict', 'Search Maharashtra district...', false);
	initSearchableSelect('addTaluka', 'Search taluka...', false);
	initSearchableSelect('addZpType', 'Search or add type (ZP, PMC, PCMC, Govt)...', true);

	initSearchableSelect('editDistrict', 'Search Maharashtra district...', false);
	initSearchableSelect('editTaluka', 'Search taluka...', false);
	initSearchableSelect('editZpType', 'Search or add type (ZP, PMC, PCMC, Govt)...', true);

	renderPhotoSlots('add');
	renderPhotoSlots('edit');
	populateTypeFilter();
	fetchZps();

	bindFormValidation('add');
	bindFormValidation('edit');

	document.getElementById('add_zp').addEventListener('hidden.bs.modal', function () {
		document.getElementById('addZpForm').reset();
		document.getElementById('addState').value = MAHARASHTRA_STATE;
		populateMaharashtraDistrictSelect('add', '');
		populateMaharashtraTalukaSelect('add', '', '');
		populateZpTypeSelect('add', '');
		setPinStatusMessage('add', '', '');
		updateCitySuggestions('add', []);
		pinLookupState.add.wrongStatePin = null;
		clearValidationState('add');
		clearAllPhotos('add');
		updatePortalAccessPreview('add');
		closeAllSearchableSelects(null);
	});

	document.getElementById('edit_zp').addEventListener('hidden.bs.modal', function () {
		revokeNewPhotoUrls('edit');
		modalPhotos.edit = [];
		closeAllSearchableSelects(null);
	});

	document.getElementById('detailToEditBtn').addEventListener('click', function () {
		if (activeDetailZpId === null) return;
		var detailModalEl = document.getElementById('zp_detail');
		var instance = bootstrap.Modal.getInstance(detailModalEl);
		if (instance) instance.hide();
		setTimeout(function () {
			openEditZp(activeDetailZpId);
		}, 180);
	});

	document.getElementById('zpSearchInput').addEventListener('input', function () { currentPage = 1; renderZpTable(); });
	document.getElementById('typeFilter').addEventListener('change', function () { currentPage = 1; renderZpTable(); });
	document.getElementById('roleFilter').addEventListener('change', function () { currentPage = 1; renderZpTable(); });
	document.getElementById('districtFilter').addEventListener('change', function () { currentPage = 1; renderZpTable(); });
	document.getElementById('statusFilter').addEventListener('change', function () { currentPage = 1; renderZpTable(); });
	document.getElementById('sortFilter').addEventListener('change', function () { currentPage = 1; renderZpTable(); });

	document.getElementById('select-all').addEventListener('change', function () {
		var checked = this.checked;
		document.querySelectorAll('#zpTableBody .row-check').forEach(function (cb) {
			cb.checked = checked;
		});
	});

	// Add ZP Submit -> POST /api/superadmin/zps
	document.getElementById('addZpForm').addEventListener('submit', async function (e) {
		e.preventDefault();
		if (!validateZpForm('add')) return;

		var submitBtn = this.querySelector('button[type="submit"]');
		submitBtn.disabled = true;

		var formData = new FormData();
		formData.append('zpName', document.getElementById('addZpName').value.trim());
		formData.append('pinCode', document.getElementById('addPinCode').value.trim());
		formData.append('state', MAHARASHTRA_STATE);
		formData.append('district', document.getElementById('addDistrict').value.trim());
		formData.append('taluka', document.getElementById('addTaluka').value.trim());
		formData.append('city', document.getElementById('addCity').value.trim());
		formData.append('zpType', document.getElementById('addZpType').value.trim());
		formData.append('role', document.getElementById('addZpRole').value);
		formData.append('contactNo', document.getElementById('addContactNo').value.trim());
		formData.append('status', document.getElementById('addZpStatus').value);

		modalPhotos.add.forEach(function (item) {
			if (item.type === 'new' && item.file) {
				formData.append('photos', item.file);
			}
		});

		try {
			var response = await fetch(API_BASE, {
				method: 'POST',
				headers: getAuthHeaders(),
				credentials: 'same-origin',
				body: formData
			});
			if (handleUnauthorized(response)) return;

			var result = await response.json();
			if (!response.ok || !result.success) {
				handleServerValidationError('add', (result && result.message) ? result.message : 'Failed to create ZP record.');
				return;
			}

			bootstrap.Modal.getInstance(document.getElementById('add_zp')).hide();
			currentPage = 1;
			await fetchZps();
		} catch (err) {
			console.error('Create ZP failed:', err);
			alert('Unable to connect to server. Please try again.');
		} finally {
			submitBtn.disabled = false;
		}
	});

	// Edit ZP Submit -> PUT /api/superadmin/zps/{id}
	document.getElementById('editZpForm').addEventListener('submit', async function (e) {
		e.preventDefault();
		if (!validateZpForm('edit')) return;

		var id = Number(document.getElementById('editZpId').value);
		var submitBtn = this.querySelector('button[type="submit"]');
		submitBtn.disabled = true;

		var formData = new FormData();
		formData.append('zpName', document.getElementById('editZpName').value.trim());
		formData.append('pinCode', document.getElementById('editPinCode').value.trim());
		formData.append('state', MAHARASHTRA_STATE);
		formData.append('district', document.getElementById('editDistrict').value.trim());
		formData.append('taluka', document.getElementById('editTaluka').value.trim());
		formData.append('city', document.getElementById('editCity').value.trim());
		formData.append('zpType', document.getElementById('editZpType').value.trim());
		formData.append('role', document.getElementById('editZpRole').value);
		formData.append('contactNo', document.getElementById('editContactNo').value.trim());
		formData.append('status', document.getElementById('editZpStatus').value);

		modalPhotos.edit.forEach(function (item) {
			if (item.type === 'existing') {
				formData.append('retainedPhotos', item.url);
			} else if (item.type === 'new' && item.file) {
				formData.append('photos', item.file);
			}
		});

		try {
			var response = await fetch(API_BASE + '/' + id, {
				method: 'PUT',
				headers: getAuthHeaders(),
				credentials: 'same-origin',
				body: formData
			});
			if (handleUnauthorized(response)) return;

			var result = await response.json();
			if (!response.ok || !result.success) {
				handleServerValidationError('edit', (result && result.message) ? result.message : 'Failed to update ZP record.');
				return;
			}

			bootstrap.Modal.getInstance(document.getElementById('edit_zp')).hide();
			await fetchZps();
		} catch (err) {
			console.error('Update ZP failed:', err);
			alert('Unable to connect to server. Please try again.');
		} finally {
			submitBtn.disabled = false;
		}
	});

	// Delete Confirm -> DELETE /api/superadmin/zps/{id}
	document.getElementById('confirmDeleteZpBtn').addEventListener('click', async function () {
		if (pendingDeleteZpId === null) return;

		var btn = this;
		btn.disabled = true;

		try {
			var response = await fetch(API_BASE + '/' + pendingDeleteZpId, {
				method: 'DELETE',
				headers: getAuthHeaders(),
				credentials: 'same-origin'
			});
			if (handleUnauthorized(response)) return;

			var result = await response.json();
			if (!response.ok || !result.success) {
				alert((result && result.message) ? result.message : 'Failed to delete ZP record.');
				return;
			}

			pendingDeleteZpId = null;
			bootstrap.Modal.getInstance(document.getElementById('delete_modal')).hide();
			await fetchZps();
		} catch (err) {
			console.error('Delete ZP failed:', err);
			alert('Unable to connect to server. Please try again.');
		} finally {
			btn.disabled = false;
		}
	});
});

function handleServerValidationError(prefix, msg) {
	var lower = msg.toLowerCase();
	if (lower.includes('pin')) {
		setFieldValidity(document.getElementById(prefix + 'PinCode'), prefix + 'PinCodeError', false, msg);
	} else if (lower.includes('role')) {
		setFieldValidity(document.getElementById(prefix + 'ZpRole'), prefix + 'ZpRoleError', false, msg);
	} else if (lower.includes('mobile') || lower.includes('contact')) {
		setFieldValidity(document.getElementById(prefix + 'ContactNo'), prefix + 'ContactNoError', false, msg);
	} else {
		alert(msg);
	}
}

// ==================== ROLE -> PORTAL ACCESS PREVIEW ====================

function renderPortalPills(portals) {
	return (portals || []).map(function (code) {
		var meta = PORTAL_META[code] || { label: code, icon: 'ti-apps', css: 'portal-pill-zp' };
		return '<span class="portal-pill ' + meta.css + '"><i class="ti ' + meta.icon + '"></i>' + escapeHtml(meta.label) + '</span>';
	}).join(' ');
}

function updatePortalAccessPreview(prefix) {
	var role = document.getElementById(prefix + 'ZpRole').value;
	var previewEl = document.getElementById(prefix + 'PortalAccessPreview');
	var hiddenEl = document.getElementById(prefix + 'PortalAccessValue');
	var config = ROLE_PORTAL_MAP[role];

	if (!config) {
		hiddenEl.value = '';
		previewEl.innerHTML = '<div class="d-flex align-items-center gap-2 text-muted small">'
			+ '<i class="ti ti-shield-lock fs-16 text-primary"></i>'
			+ '<span>Select a <strong>Role</strong> to auto-assign portal access.</span>'
			+ '</div>';
		return;
	}

	hiddenEl.value = config.portals.join(',');

	previewEl.innerHTML =
		'<div class="d-flex flex-wrap align-items-center justify-content-between gap-2">'
		+ '<div class="d-flex flex-wrap align-items-center gap-1">'
		+ '<span class="fw-semibold small text-dark me-1"><i class="ti ti-shield-check text-primary me-1"></i>Portals:</span>'
		+ renderPortalPills(config.portals)
		+ '</div>'
		+ '<span class="badge bg-primary-transparent text-primary" style="font-size: 11px;">' + escapeHtml(config.accessLevel) + '</span>'
		+ '</div>';
}

// ==================== VALIDATION ====================

function bindFormValidation(prefix) {
	var nameInput = document.getElementById(prefix + 'ZpName');
	var pinInput = document.getElementById(prefix + 'PinCode');
	var districtSelect = document.getElementById(prefix + 'District');
	var talukaSelect = document.getElementById(prefix + 'Taluka');
	var cityInput = document.getElementById(prefix + 'City');
	var typeSelect = document.getElementById(prefix + 'ZpType');
	var roleSelect = document.getElementById(prefix + 'ZpRole');
	var contactInput = document.getElementById(prefix + 'ContactNo');

	nameInput.addEventListener('input', function () {
		validateRequiredField(nameInput, prefix + 'ZpNameError', 'ZP Name is required.');
	});

	pinInput.addEventListener('input', function () {
		this.value = this.value.replace(/[^0-9]/g, '').slice(0, 6);
		pinLookupState[prefix].wrongStatePin = null;

		if (this.value.length === 6 && PIN_CODE_REGEX.test(this.value)) {
			triggerPinCodeLookup(prefix, this.value);
		} else {
			setPinStatusMessage(prefix, '', '');
			validatePinCodeField(prefix);
		}
	});
	pinInput.addEventListener('blur', function () {
		validatePinCodeField(prefix);
	});

	districtSelect.addEventListener('change', function () {
		var selectedDistrict = this.value;
		validateRequiredField(districtSelect, prefix + 'DistrictError', 'Select a Maharashtra District.');
		populateMaharashtraTalukaSelect(prefix, selectedDistrict, '');
		talukaSelect.classList.remove('is-valid', 'is-invalid');
		refreshSearchableSelect(talukaSelect.id);

		pinLookupState[prefix].requestId++;
		pinLookupState[prefix].wrongStatePin = null;

		var hqPin = getDistrictHqPinCode(selectedDistrict);
		if (hqPin) {
			pinInput.value = hqPin;
			validatePinCodeField(prefix);
			setPinStatusMessage(prefix, 'HQ PIN auto-filled for ' + selectedDistrict, 'text-success');
		} else {
			setPinStatusMessage(prefix, '', '');
		}

		var defaultCity = getDistrictDefaultCity(selectedDistrict);
		if (defaultCity) {
			cityInput.value = defaultCity;
			validateRequiredField(cityInput, prefix + 'CityError', 'City is required.');
		}
	});

	talukaSelect.addEventListener('change', function () {
		validateRequiredField(talukaSelect, prefix + 'TalukaError', 'Select a Taluka.');
		if (districtSelect.value && this.value) {
			refinePinBySelectedTaluka(prefix, districtSelect.value, this.value);
		}
	});

	cityInput.addEventListener('input', function () {
		validateRequiredField(cityInput, prefix + 'CityError', 'City is required.');
	});

	typeSelect.addEventListener('change', function () {
		validateRequiredField(typeSelect, prefix + 'ZpTypeError', 'Select a Type.');
	});

	roleSelect.addEventListener('change', function () {
		validateRequiredField(roleSelect, prefix + 'ZpRoleError', 'Select a role.');
		updatePortalAccessPreview(prefix);
	});

	contactInput.addEventListener('input', function () {
		this.value = this.value.replace(/[^0-9+\-\s]/g, '');
		validateOptionalContactField(prefix);
	});
	contactInput.addEventListener('blur', function () {
		validateOptionalContactField(prefix);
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
	if (inputEl._ssWrapper) {
		inputEl._ssWrapper.classList.toggle('is-valid', isValid);
		inputEl._ssWrapper.classList.toggle('is-invalid', !isValid);
	}
	return isValid;
}

function validateRequiredField(inputEl, errorElId, message) {
	return setFieldValidity(inputEl, errorElId, inputEl.value.trim().length > 0, message);
}

function validatePinCodeField(prefix) {
	var inputEl = document.getElementById(prefix + 'PinCode');
	var errorElId = prefix + 'PinCodeError';
	var val = inputEl.value.trim();

	if (!val) return setFieldValidity(inputEl, errorElId, false, 'Pin Code is required.');
	if (!PIN_CODE_REGEX.test(val)) return setFieldValidity(inputEl, errorElId, false, 'Valid 6-digit Pin Code required.');
	if (pinLookupState[prefix].wrongStatePin === val) {
		return setFieldValidity(inputEl, errorElId, false, 'Only Maharashtra PIN codes are allowed.');
	}
	return setFieldValidity(inputEl, errorElId, true, '');
}

function validateOptionalContactField(prefix) {
	var inputEl = document.getElementById(prefix + 'ContactNo');
	var errorElId = prefix + 'ContactNoError';
	var raw = inputEl.value.trim();

	if (!raw) {
		inputEl.classList.remove('is-invalid', 'is-valid');
		return true;
	}

	var cleaned = raw.replace(/[\s\-]/g, '');
	if (!PHONE_REGEX.test(cleaned)) {
		return setFieldValidity(inputEl, errorElId, false, 'Valid 10-digit mobile required.');
	}
	return setFieldValidity(inputEl, errorElId, true, '');
}

function validateZpForm(prefix) {
	var okName = validateRequiredField(document.getElementById(prefix + 'ZpName'), prefix + 'ZpNameError', 'ZP Name is required.');
	var okPin = validatePinCodeField(prefix);
	var okDistrict = validateRequiredField(document.getElementById(prefix + 'District'), prefix + 'DistrictError', 'Select a Maharashtra District.');
	var okTaluka = validateRequiredField(document.getElementById(prefix + 'Taluka'), prefix + 'TalukaError', 'Select a Taluka.');
	var okCity = validateRequiredField(document.getElementById(prefix + 'City'), prefix + 'CityError', 'City is required.');
	var okType = validateRequiredField(document.getElementById(prefix + 'ZpType'), prefix + 'ZpTypeError', 'Select a Type.');
	var okRole = validateRequiredField(document.getElementById(prefix + 'ZpRole'), prefix + 'ZpRoleError', 'Select a role.');
	var okContact = validateOptionalContactField(prefix);

	return okName && okPin && okDistrict && okTaluka && okCity && okType && okRole && okContact;
}

function clearValidationState(prefix) {
	['ZpName', 'PinCode', 'State', 'District', 'Taluka', 'City', 'ZpType', 'ZpRole', 'ContactNo'].forEach(function (field) {
		var el = document.getElementById(prefix + field);
		if (el) {
			el.classList.remove('is-valid', 'is-invalid');
			if (el._ssWrapper) {
				el._ssWrapper.classList.remove('is-valid', 'is-invalid');
			}
		}
	});
}

// ==================== MULTI-PHOTO HANDLERS (S3 MULTIPART) ====================

function handleMultiPhotos(input, mode) {
	var warningEl = document.getElementById(mode + 'PhotoWarning');
	warningEl.classList.add('d-none');
	warningEl.textContent = '';

	var files = Array.prototype.slice.call(input.files || []);
	if (!files.length) return;

	var skipped = [];
	files.forEach(function (file) {
		if (!file.type || !file.type.startsWith('image/')) {
			skipped.push(file.name + ' is not an image.');
			return;
		}
		if (file.size > MAX_FILE_SIZE_BYTES) {
			skipped.push(file.name + ' exceeds 4 MB.');
			return;
		}
		modalPhotos[mode].push({
			type: 'new',
			file: file,
			url: URL.createObjectURL(file)
		});
	});

	if (skipped.length) {
		warningEl.textContent = skipped.join(' ');
		warningEl.classList.remove('d-none');
	}

	renderPhotoSlots(mode);
	input.value = '';
}

function renderPhotoSlots(mode) {
	var container = document.getElementById(mode + 'PhotoSlots');
	var countBadge = document.getElementById(mode + 'PhotoCount');
	var clearBtn = document.getElementById(mode + 'ClearPhotosBtn');
	var photos = modalPhotos[mode];

	countBadge.textContent = photos.length;

	if (photos.length === 0) {
		clearBtn.classList.add('d-none');
		container.innerHTML = '<div class="photo-empty-box">'
			+ '<i class="ti ti-photo-plus fs-28 mb-2 text-primary opacity-75"></i>'
			+ '<div class="fw-medium text-dark mb-1">Upload ZP Photos</div>'
			+ '<span>Add 1 or more images<br>(JPG, PNG, SVG &bull; max 4 MB)</span>'
			+ '</div>';
		return;
	}

	clearBtn.classList.remove('d-none');
	var html = '<div class="photo-preview-grid">';
	photos.forEach(function (item, index) {
		html += '<div class="photo-item">'
			+ '<img src="' + escapeHtml(item.url) + '" alt="Photo ' + (index + 1) + '">'
			+ '<button type="button" class="photo-remove-btn" title="Remove photo" onclick="removePhotoAt(\'' + mode + '\', ' + index + ')">&times;</button>'
			+ '</div>';
	});
	html += '</div>';
	container.innerHTML = html;
}

function removePhotoAt(mode, index) {
	var removed = modalPhotos[mode].splice(index, 1)[0];
	if (removed && removed.type === 'new' && removed.url) {
		URL.revokeObjectURL(removed.url);
	}
	renderPhotoSlots(mode);
}

function revokeNewPhotoUrls(mode) {
	(modalPhotos[mode] || []).forEach(function (item) {
		if (item.type === 'new' && item.url) {
			URL.revokeObjectURL(item.url);
		}
	});
}

function clearAllPhotos(mode) {
	revokeNewPhotoUrls(mode);
	modalPhotos[mode] = [];
	var input = document.getElementById(mode + 'PhotosInput');
	if (input) input.value = '';
	document.getElementById(mode + 'PhotoWarning').classList.add('d-none');
	renderPhotoSlots(mode);
}

// ==================== TABLE, PAGINATION & MODALS ====================

function populateDistrictFilter() {
	var select = document.getElementById('districtFilter');
	var currentVal = select.value || 'ALL';
	var districts = Array.from(new Set(zpList.map(function (z) { return z.district; }).filter(Boolean))).sort();

	var optionsHtml = '<option value="ALL">All Districts</option>';
	districts.forEach(function (d) {
		optionsHtml += '<option value="' + escapeHtml(d) + '">' + escapeHtml(d) + '</option>';
	});
	select.innerHTML = optionsHtml;
	select.value = districts.indexOf(currentVal) !== -1 ? currentVal : 'ALL';
}

function updateStats() {
	var total = zpList.length;
	var active = zpList.filter(function (z) { return z.status === 'Active'; }).length;
	var inactive = total - active;
	var districts = new Set(zpList.map(function (z) { return (z.district || '').trim().toLowerCase(); }).filter(Boolean)).size;

	document.getElementById('statTotalZp').textContent = total;
	document.getElementById('statActiveZp').textContent = active;
	document.getElementById('statInactiveZp').textContent = inactive;
	document.getElementById('statDistrictsCovered').textContent = districts;
}

function renderZpTable() {
	updateStats();

	var query = document.getElementById('zpSearchInput').value.trim().toLowerCase();
	var zpType = document.getElementById('typeFilter').value;
	var role = document.getElementById('roleFilter').value;
	var district = document.getElementById('districtFilter').value;
	var status = document.getElementById('statusFilter').value;
	var sortBy = document.getElementById('sortFilter').value;

	var filtered = zpList.filter(function (z) {
		var matchesSearch = (z.zpName || '').toLowerCase().includes(query)
			|| (z.pinCode || '').toLowerCase().includes(query)
			|| (z.state || '').toLowerCase().includes(query)
			|| (z.district || '').toLowerCase().includes(query)
			|| (z.taluka || '').toLowerCase().includes(query)
			|| (z.city || '').toLowerCase().includes(query)
			|| (z.zpType || '').toLowerCase().includes(query)
			|| (z.role || '').toLowerCase().includes(query)
			|| (z.contactNo || '').toLowerCase().includes(query);
		var matchesType = zpType === 'ALL' || z.zpType === zpType;
		var matchesRole = role === 'ALL' || z.role === role;
		var matchesDistrict = district === 'ALL' || z.district === district;
		var matchesStatus = status === 'ALL' || z.status === status;
		return matchesSearch && matchesType && matchesRole && matchesDistrict && matchesStatus;
	});

	if (sortBy === 'ASC') {
		filtered.sort(function (a, b) { return a.zpName.localeCompare(b.zpName); });
	} else if (sortBy === 'DESC') {
		filtered.sort(function (a, b) { return b.zpName.localeCompare(a.zpName); });
	}

	var selectAllEl = document.getElementById('select-all');
	if (selectAllEl) selectAllEl.checked = false;

	var totalItems = filtered.length;
	var totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
	if (currentPage > totalPages) currentPage = totalPages;
	if (currentPage < 1) currentPage = 1;

	var tbody = document.getElementById('zpTableBody');
	if (!totalItems) {
		tbody.innerHTML = '<tr><td colspan="10" class="text-center text-muted py-4">No ZP records found.</td></tr>';
		renderZpPagination(0, 1, 0, 0);
		return;
	}

	var startIndex = (currentPage - 1) * PAGE_SIZE;
	var pageItems = filtered.slice(startIndex, startIndex + PAGE_SIZE);

	tbody.innerHTML = pageItems.map(function (z) {
		var photos = z.photos || [];
		var primaryImg = photos.length ? photos[0] : '/assets/img/company/company-01.svg';
		var statusBadge = z.status === 'Active'
			? '<span class="badge badge-success d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Active</span>'
			: '<span class="badge badge-danger d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Inactive</span>';

		var portals = z.assignedPortals || (ROLE_PORTAL_MAP[z.role] ? ROLE_PORTAL_MAP[z.role].portals : ['ZP']);
		var roleCellHtml = '<div class="fw-semibold mb-1">' + escapeHtml(z.role || '-') + '</div>'
			+ '<div class="d-flex flex-wrap gap-1">' + renderPortalPills(portals) + '</div>';

		var typeBadgeHtml = z.zpType
			? '<span class="zp-type-badge"><i class="ti ti-building-bank"></i>' + escapeHtml(z.zpType) + '</span>'
			: '<span class="text-muted small">-</span>';

		var photosCellHtml = '<span class="text-muted small">No photos</span>';
		if (photos.length > 0) {
			photosCellHtml = '<div class="thumb-stack" style="cursor:pointer;" onclick="openZpDetail(' + z.id + ')">';
			photos.slice(0, 4).forEach(function (src) {
				photosCellHtml += '<img src="' + escapeHtml(src) + '" alt="Photo" onerror="this.src=\'/assets/img/company/company-01.svg\'">';
			});
			photosCellHtml += '</div> <small class="text-muted ms-1">(' + photos.length + ')</small>';
		}

		var contactHtml = z.contactNo ? escapeHtml(z.contactNo) : '<span class="text-muted small">Not provided</span>';

		return '<tr>'
			+ '<td><div class="form-check form-check-md"><input class="form-check-input row-check" type="checkbox"></div></td>'
			+ '<td><div class="d-flex align-items-center file-name-icon">'
			+ '<a href="javascript:void(0);" class="avatar avatar-md border rounded-circle overflow-hidden bg-white" onclick="openZpDetail(' + z.id + ')">'
			+ '<img src="' + escapeHtml(primaryImg) + '" class="img-fluid h-100 w-100 object-fit-cover" alt="ZP" onerror="this.src=\'/assets/img/company/company-01.svg\'"></a>'
			+ '<div class="ms-2"><h6 class="fw-medium mb-0"><a href="javascript:void(0);" onclick="openZpDetail(' + z.id + ')">' + escapeHtml(z.zpName) + '</a></h6>'
			+ '<small class="text-muted">PIN: ' + escapeHtml(z.pinCode) + '</small></div>'
			+ '</div></td>'
			+ '<td>' + typeBadgeHtml + '</td>'
			+ '<td><div class="fw-medium">' + escapeHtml(z.taluka) + '</div><small class="text-muted">' + escapeHtml(z.city) + '</small></td>'
			+ '<td><div class="fw-medium">' + escapeHtml(z.district) + '</div><small class="text-muted">' + escapeHtml(z.state) + '</small></td>'
			+ '<td>' + roleCellHtml + '</td>'
			+ '<td>' + contactHtml + '</td>'
			+ '<td>' + photosCellHtml + '</td>'
			+ '<td>' + statusBadge + '</td>'
			+ '<td class="text-end"><div class="d-inline-flex align-items-center gap-1">'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-view" title="View Details" onclick="openZpDetail(' + z.id + ')"><i class="ti ti-eye"></i></a>'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-edit" title="Edit ZP" onclick="openEditZp(' + z.id + ')"><i class="ti ti-edit"></i></a>'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-delete" title="Delete ZP" onclick="openDeleteZp(' + z.id + ')"><i class="ti ti-trash"></i></a>'
			+ '</div></td>'
			+ '</tr>';
	}).join('');

	renderZpPagination(totalItems, totalPages, startIndex, pageItems.length);
}

function renderZpPagination(totalItems, totalPages, startIndex, visibleCount) {
	var infoEl = document.getElementById('zpPaginationInfo');
	var controlsEl = document.getElementById('zpPaginationControls');
	if (!infoEl || !controlsEl) return;

	if (totalItems === 0) {
		infoEl.textContent = 'Showing 0 entries';
		controlsEl.innerHTML = '';
		return;
	}

	var from = startIndex + 1;
	var to = startIndex + visibleCount;
	infoEl.textContent = 'Showing ' + from + ' to ' + to + ' of ' + totalItems + ' entries';

	var html = '';
	html += '<li class="page-item ' + (currentPage <= 1 ? 'disabled' : '') + '">'
		+ '<a class="page-link" href="javascript:void(0);" onclick="goToZpPage(' + (currentPage - 1) + ')"'
		+ (currentPage <= 1 ? ' tabindex="-1" aria-disabled="true"' : '') + '>Prev</a></li>';

	for (var p = 1; p <= totalPages; p++) {
		if (totalPages <= 7 || p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1) {
			html += '<li class="page-item ' + (p === currentPage ? 'active' : '') + '">'
				+ '<a class="page-link" href="javascript:void(0);" onclick="goToZpPage(' + p + ')">' + p + '</a></li>';
		} else if (p === 2 && currentPage > 3) {
			html += '<li class="page-item disabled"><span class="page-link">...</span></li>';
		} else if (p === totalPages - 1 && currentPage < totalPages - 2) {
			html += '<li class="page-item disabled"><span class="page-link">...</span></li>';
		}
	}

	html += '<li class="page-item ' + (currentPage >= totalPages ? 'disabled' : '') + '">'
		+ '<a class="page-link" href="javascript:void(0);" onclick="goToZpPage(' + (currentPage + 1) + ')"'
		+ (currentPage >= totalPages ? ' tabindex="-1" aria-disabled="true"' : '') + '>Next</a></li>';

	controlsEl.innerHTML = html;
}

function goToZpPage(page) {
	if (page < 1) return;
	currentPage = page;
	renderZpTable();
}

function openZpDetail(id) {
	var z = zpList.find(function (item) { return item.id === id; });
	if (!z) return;

	activeDetailZpId = id;
	var photos = z.photos || [];
	var primaryImg = photos.length ? photos[0] : '/assets/img/company/company-01.svg';

	var statusBadge = z.status === 'Active'
		? '<span class="badge bg-success px-3 py-2 rounded-pill"><i class="ti ti-circle-check me-1"></i>Active</span>'
		: '<span class="badge bg-danger px-3 py-2 rounded-pill"><i class="ti ti-circle-x me-1"></i>Inactive</span>';

	var roleConfig = ROLE_PORTAL_MAP[z.role] || { portals: z.assignedPortals || ['ZP'], accessLevel: 'Standard', permissions: [] };
	var permsHtml = roleConfig.permissions.map(function (p) {
		return '<span class="badge bg-white text-dark border fw-normal me-1 mb-1"><i class="ti ti-check text-success me-1"></i>' + escapeHtml(p) + '</span>';
	}).join('');

	var galleryHtml = '<div class="text-muted small py-2">No photos uploaded for this record.</div>';
	if (photos.length > 0) {
		galleryHtml = '<div class="detail-photo-grid">';
		photos.forEach(function (src, idx) {
			galleryHtml += '<div class="photo-item"><img src="' + escapeHtml(src) + '" alt="Photo ' + (idx + 1) + '" onerror="this.src=\'/assets/img/company/company-01.svg\'"></div>';
		});
		galleryHtml += '</div>';
	}

	document.getElementById('zpDetailBody').innerHTML =
		'<div class="zp-detail-hero d-flex align-items-center justify-content-between flex-wrap gap-3">'
		+ '<div class="d-flex align-items-center gap-3">'
		+ '<div class="zp-detail-avatar"><img src="' + escapeHtml(primaryImg) + '" alt="ZP" onerror="this.src=\'/assets/img/company/company-01.svg\'"></div>'
		+ '<div>'
		+ '<h4 class="text-white fw-bold mb-1" style="font-size: 1.2rem;">' + escapeHtml(z.zpName) + '</h4>'
		+ '<div class="small" style="color: #cbd5e1;"><i class="ti ti-map-pin me-1"></i>'
		+ escapeHtml(z.taluka) + ', ' + escapeHtml(z.district) + ', ' + escapeHtml(z.state) + ' &bull; PIN ' + escapeHtml(z.pinCode)
		+ '</div>'
		+ '</div>'
		+ '</div>'
		+ '<div class="d-flex align-items-center gap-2">'
		+ statusBadge
		+ '<button type="button" class="zp-close-btn" data-bs-dismiss="modal" aria-label="Close"><i class="ti ti-x"></i></button>'
		+ '</div>'
		+ '</div>'

		+ '<div class="p-3 px-4">'
		+ '<div class="row g-2 mb-3">'
		+ '<div class="col-md-4"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-pin"></i></span><div><span class="detail-tile-label">ZP Pin Code</span><span class="detail-tile-val">' + escapeHtml(z.pinCode) + '</span></div></div></div>'
		+ '<div class="col-md-4"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-flag"></i></span><div><span class="detail-tile-label">State</span><span class="detail-tile-val">' + escapeHtml(z.state) + '</span></div></div></div>'
		+ '<div class="col-md-4"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-map-2"></i></span><div><span class="detail-tile-label">District</span><span class="detail-tile-val">' + escapeHtml(z.district) + '</span></div></div></div>'
		+ '<div class="col-md-4"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-compass"></i></span><div><span class="detail-tile-label">Taluka</span><span class="detail-tile-val">' + escapeHtml(z.taluka) + '</span></div></div></div>'
		+ '<div class="col-md-4"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-building-community"></i></span><div><span class="detail-tile-label">City</span><span class="detail-tile-val">' + escapeHtml(z.city) + '</span></div></div></div>'
		+ '<div class="col-md-4"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-phone"></i></span><div><span class="detail-tile-label">Contact No</span><span class="detail-tile-val">' + escapeHtml(z.contactNo || 'Not provided') + '</span></div></div></div>'
		+ '<div class="col-12"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-building-bank"></i></span><div><span class="detail-tile-label">Type (Body / Office)</span><span class="detail-tile-val">' + escapeHtml(z.zpType || 'Not specified') + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-calendar-plus"></i></span><div><span class="detail-tile-label">Created At</span><span class="detail-tile-val">' + escapeHtml(formatDateTime(z.createdAt)) + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-clock-edit"></i></span><div><span class="detail-tile-label">Updated At</span><span class="detail-tile-val">' + escapeHtml(formatDateTime(z.updatedAt)) + '</span></div></div></div>'
		+ '<div class="col-12"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-history"></i></span><div><span class="detail-tile-label">Last Updated Fields</span><div class="detail-tile-val mt-1">' + renderUpdatedFieldBadges(z.lastUpdatedFields) + '</div></div></div></div>'
		+ '</div>'

		+ '<div class="portal-access-box mb-3">'
		+ '<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">'
		+ '<span class="fw-bold small text-dark"><i class="ti ti-shield-lock text-primary me-1"></i>Role: ' + escapeHtml(z.role) + '</span>'
		+ '<span class="badge bg-primary-transparent text-primary">' + escapeHtml(roleConfig.accessLevel) + '</span>'
		+ '</div>'
		+ '<div class="d-flex flex-wrap gap-2 mb-2">' + renderPortalPills(roleConfig.portals) + '</div>'
		+ '<div class="pt-1">' + permsHtml + '</div>'
		+ '</div>'

		+ '<div>'
		+ '<div class="d-flex align-items-center justify-content-between mb-2">'
		+ '<span class="fw-bold small text-dark"><i class="ti ti-photo text-primary me-1"></i>Uploaded Photos (' + photos.length + ')</span>'
		+ '</div>'
		+ galleryHtml
		+ '</div>'
		+ '</div>';

	new bootstrap.Modal(document.getElementById('zp_detail')).show();
}

function openEditZp(id) {
	var z = zpList.find(function (item) { return item.id === id; });
	if (!z) return;

	clearValidationState('edit');
	revokeNewPhotoUrls('edit');
	pinLookupState.edit.wrongStatePin = null;
	setPinStatusMessage('edit', '', '');
	updateCitySuggestions('edit', []);

	document.getElementById('editZpId').value = z.id;
	document.getElementById('editModalSubtitle').textContent = 'Editing ' + z.zpName + ' (PIN ' + z.pinCode + ')';
	document.getElementById('editZpName').value = z.zpName;
	document.getElementById('editPinCode').value = z.pinCode;
	document.getElementById('editState').value = MAHARASHTRA_STATE;

	populateMaharashtraDistrictSelect('edit', z.district);
	populateMaharashtraTalukaSelect('edit', z.district, z.taluka);
	populateZpTypeSelect('edit', z.zpType || '');

	document.getElementById('editCity').value = z.city;
	document.getElementById('editZpRole').value = ROLE_PORTAL_MAP[z.role] ? z.role : '';
	document.getElementById('editContactNo').value = z.contactNo || '';
	document.getElementById('editZpStatus').value = z.status;

	updatePortalAccessPreview('edit');

	modalPhotos.edit = (z.photos || []).map(function (url) {
		return { type: 'existing', url: url };
	});
	document.getElementById('editPhotoWarning').classList.add('d-none');
	renderPhotoSlots('edit');

	new bootstrap.Modal(document.getElementById('edit_zp')).show();
}

function openDeleteZp(id) {
	var z = zpList.find(function (item) { return item.id === id; });
	if (!z) return;
	pendingDeleteZpId = id;
	document.getElementById('deleteZpName').textContent = z.zpName;
	new bootstrap.Modal(document.getElementById('delete_modal')).show();
}

function resetZpFilters() {
	document.getElementById('zpSearchInput').value = '';
	document.getElementById('typeFilter').value = 'ALL';
	document.getElementById('roleFilter').value = 'ALL';
	document.getElementById('districtFilter').value = 'ALL';
	document.getElementById('statusFilter').value = 'ALL';
	document.getElementById('sortFilter').value = 'RECENT';
	currentPage = 1;
	fetchZps();
}

async function exportZps(type) {
	var params = new URLSearchParams({
		search: document.getElementById('zpSearchInput').value.trim(),
		zpType: document.getElementById('typeFilter').value,
		role: document.getElementById('roleFilter').value,
		district: document.getElementById('districtFilter').value,
		status: document.getElementById('statusFilter').value,
		sort: document.getElementById('sortFilter').value
	});

	var endpoint = API_BASE + '/export/' + (type === 'pdf' ? 'pdf' : 'excel') + '?' + params.toString();

	try {
		var response = await fetch(endpoint, {
			method: 'GET',
			headers: getAuthHeaders(),
			credentials: 'same-origin'
		});
		if (handleUnauthorized(response)) return;

		if (!response.ok) {
			alert('Failed to export ' + type.toUpperCase() + ' report.');
			return;
		}

		var blob = await response.blob();
		var fallbackName = type === 'pdf' ? 'zp_report.pdf' : 'zp_report.xlsx';
		var disposition = response.headers.get('Content-Disposition');
		var filename = fallbackName;

		if (disposition) {
			var match = disposition.match(/filename="?([^"]+)"?/i);
			if (match && match[1]) filename = match[1];
		}

		var url = window.URL.createObjectURL(blob);
		var a = document.createElement('a');
		a.href = url;
		a.download = filename;
		document.body.appendChild(a);
		a.click();
		a.remove();
		window.URL.revokeObjectURL(url);
	} catch (err) {
		console.error('Export failed:', err);
		alert('Unable to download report. Please try again.');
	}
}

function escapeHtml(str) {
	return String(str)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}