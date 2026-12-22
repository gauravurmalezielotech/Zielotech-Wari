var MAX_FILE_SIZE_BYTES = 4 * 1024 * 1024; // 4 MB per photo

// Validation Regexes
var PIN_CODE_REGEX = /^[1-9]\d{5}$/;          // Standard 6-digit Indian PIN code
var PHONE_REGEX = /^(?:\+91|91)?[6-9]\d{9}$/; // 10-digit Indian mobile (optional +91 / 91)

// Role -> Automatic Portal Access & Permissions Mapping
var ROLE_PORTAL_MAP = {
	'ZP Super Admin': {
		portals: ['ZP', 'CLIENT', 'SUPERADMIN'],
		accessLevel: 'Full Multi-Portal Access',
		permissions: ['All ZP Bodies & Users', 'Client Coordination', 'System Reports & Audit']
	},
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

var modalPhotos = {
	add: [],
	edit: []
};

var zpList = [
	{
		id: 1,
		zpName: 'Pune Zilla Parishad',
		pinCode: '411001',
		state: 'Maharashtra',
		district: 'Pune',
		taluka: 'Haveli',
		city: 'Pune',
		role: 'ZP Super Admin',
		assignedPortals: ['ZP', 'CLIENT', 'SUPERADMIN'],
		contactNo: '+91 9822011223',
		status: 'Active',
		photos: ['/assets/img/company/company-01.svg'],
		createdAt: '10 Dec 2026, 09:30 AM',
		updatedAt: '21 Dec 2026, 02:15 PM',
		lastUpdatedFields: ['Contact No', 'Role']
	},
	{
		id: 2,
		zpName: 'Satara Zilla Parishad',
		pinCode: '415001',
		state: 'Maharashtra',
		district: 'Satara',
		taluka: 'Satara',
		city: 'Satara',
		role: 'ZP Admin',
		assignedPortals: ['ZP', 'CLIENT'],
		contactNo: '9822044556',
		status: 'Active',
		photos: ['/assets/img/company/company-03.svg', '/assets/img/company/company-05.svg'],
		createdAt: '14 Dec 2026, 11:00 AM',
		updatedAt: '20 Dec 2026, 04:40 PM',
		lastUpdatedFields: ['Photos']
	},
	{
		id: 3,
		zpName: 'Solapur Zilla Parishad',
		pinCode: '413001',
		state: 'Maharashtra',
		district: 'Solapur',
		taluka: 'North Solapur',
		city: 'Solapur',
		role: 'Department Officer',
		assignedPortals: ['ZP'],
		contactNo: '',
		status: 'Inactive',
		photos: [],
		createdAt: '18 Dec 2026, 01:20 PM',
		updatedAt: '19 Dec 2026, 05:10 PM',
		lastUpdatedFields: ['Status']
	}
];

var pendingDeleteZpId = null;
var activeDetailZpId = null;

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

document.addEventListener('DOMContentLoaded', function () {
	['add_zp', 'edit_zp', 'zp_detail', 'delete_modal'].forEach(function (id) {
		var el = document.getElementById(id);
		if (el) document.body.appendChild(el);
	});

	renderPhotoSlots('add');
	renderPhotoSlots('edit');
	populateDistrictFilter();
	renderZpTable();

	bindFormValidation('add');
	bindFormValidation('edit');

	document.getElementById('add_zp').addEventListener('hidden.bs.modal', function () {
		document.getElementById('addZpForm').reset();
		clearValidationState('add');
		clearAllPhotos('add');
		updatePortalAccessPreview('add');
	});

	// Transition directly from View Details -> Edit ZP
	document.getElementById('detailToEditBtn').addEventListener('click', function () {
		if (activeDetailZpId === null) return;
		var detailModalEl = document.getElementById('zp_detail');
		var instance = bootstrap.Modal.getInstance(detailModalEl);
		if (instance) instance.hide();
		setTimeout(function () {
			openEditZp(activeDetailZpId);
		}, 180);
	});

	document.getElementById('zpSearchInput').addEventListener('input', renderZpTable);
	document.getElementById('roleFilter').addEventListener('change', renderZpTable);
	document.getElementById('districtFilter').addEventListener('change', renderZpTable);
	document.getElementById('statusFilter').addEventListener('change', renderZpTable);
	document.getElementById('sortFilter').addEventListener('change', renderZpTable);

	document.getElementById('select-all').addEventListener('change', function () {
		var checked = this.checked;
		document.querySelectorAll('#zpTableBody .row-check').forEach(function (cb) {
			cb.checked = checked;
		});
	});

	// Add ZP Submit
	document.getElementById('addZpForm').addEventListener('submit', function (e) {
		e.preventDefault();
		if (!validateZpForm('add')) return;

		var selectedRole = document.getElementById('addZpRole').value;
		var roleConfig = ROLE_PORTAL_MAP[selectedRole] || { portals: ['ZP'] };
		var nowFormatted = formatDateTime(new Date());

		var newZp = {
			id: Date.now(),
			zpName: document.getElementById('addZpName').value.trim(),
			pinCode: document.getElementById('addPinCode').value.trim(),
			state: document.getElementById('addState').value.trim(),
			district: document.getElementById('addDistrict').value.trim(),
			taluka: document.getElementById('addTaluka').value.trim(),
			city: document.getElementById('addCity').value.trim(),
			role: selectedRole,
			assignedPortals: roleConfig.portals.slice(),
			contactNo: document.getElementById('addContactNo').value.trim(),
			status: document.getElementById('addZpStatus').value,
			photos: modalPhotos.add.slice(),
			createdAt: nowFormatted,
			updatedAt: nowFormatted,
			lastUpdatedFields: []
		};

		zpList.unshift(newZp);
		bootstrap.Modal.getInstance(document.getElementById('add_zp')).hide();
		populateDistrictFilter();
		renderZpTable();
	});

	// Edit ZP Submit (tracks exact fields updated)
	document.getElementById('editZpForm').addEventListener('submit', function (e) {
		e.preventDefault();
		if (!validateZpForm('edit')) return;

		var id = Number(document.getElementById('editZpId').value);
		var selectedRole = document.getElementById('editZpRole').value;
		var roleConfig = ROLE_PORTAL_MAP[selectedRole] || { portals: ['ZP'] };

		var zp = zpList.find(function (z) { return z.id === id; });
		if (zp) {
			var nextZpName    = document.getElementById('editZpName').value.trim();
			var nextPinCode   = document.getElementById('editPinCode').value.trim();
			var nextState     = document.getElementById('editState').value.trim();
			var nextDistrict  = document.getElementById('editDistrict').value.trim();
			var nextTaluka    = document.getElementById('editTaluka').value.trim();
			var nextCity      = document.getElementById('editCity').value.trim();
			var nextContactNo = document.getElementById('editContactNo').value.trim();
			var nextStatus    = document.getElementById('editZpStatus').value;
			var nextPhotos    = modalPhotos.edit.slice();

			var changedFields = [];
			if ((zp.zpName || '') !== nextZpName)       changedFields.push('ZP Name');
			if ((zp.pinCode || '') !== nextPinCode)     changedFields.push('Pin Code');
			if ((zp.state || '') !== nextState)         changedFields.push('State');
			if ((zp.district || '') !== nextDistrict)   changedFields.push('District');
			if ((zp.taluka || '') !== nextTaluka)       changedFields.push('Taluka');
			if ((zp.city || '') !== nextCity)           changedFields.push('City');
			if ((zp.role || '') !== selectedRole)       changedFields.push('Role');
			if ((zp.contactNo || '') !== nextContactNo) changedFields.push('Contact No');
			if ((zp.status || '') !== nextStatus)       changedFields.push('Status');
			if (JSON.stringify(zp.photos || []) !== JSON.stringify(nextPhotos)) changedFields.push('Photos');

			zp.zpName          = nextZpName;
			zp.pinCode         = nextPinCode;
			zp.state           = nextState;
			zp.district        = nextDistrict;
			zp.taluka          = nextTaluka;
			zp.city            = nextCity;
			zp.role            = selectedRole;
			zp.assignedPortals = roleConfig.portals.slice();
			zp.contactNo       = nextContactNo;
			zp.status          = nextStatus;
			zp.photos          = nextPhotos;

			if (changedFields.length > 0) {
				zp.updatedAt = formatDateTime(new Date());
				zp.lastUpdatedFields = changedFields;
			}
		}
		bootstrap.Modal.getInstance(document.getElementById('edit_zp')).hide();
		populateDistrictFilter();
		renderZpTable();
	});

	// Delete Confirm
	document.getElementById('confirmDeleteZpBtn').addEventListener('click', function () {
		if (pendingDeleteZpId !== null) {
			zpList = zpList.filter(function (z) { return z.id !== pendingDeleteZpId; });
			pendingDeleteZpId = null;
			bootstrap.Modal.getInstance(document.getElementById('delete_modal')).hide();
			populateDistrictFilter();
			renderZpTable();
		}
	});
});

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
	var stateInput = document.getElementById(prefix + 'State');
	var districtInput = document.getElementById(prefix + 'District');
	var talukaInput = document.getElementById(prefix + 'Taluka');
	var cityInput = document.getElementById(prefix + 'City');
	var roleSelect = document.getElementById(prefix + 'ZpRole');
	var contactInput = document.getElementById(prefix + 'ContactNo');

	nameInput.addEventListener('input', function () {
		validateRequiredField(nameInput, prefix + 'ZpNameError', 'ZP Name is required.');
	});

	pinInput.addEventListener('input', function () {
		this.value = this.value.replace(/[^0-9]/g, '').slice(0, 6);
		validatePinCodeField(prefix);
	});
	pinInput.addEventListener('blur', function () {
		validatePinCodeField(prefix);
	});

	stateInput.addEventListener('input', function () {
		validateRequiredField(stateInput, prefix + 'StateError', 'State is required.');
	});

	districtInput.addEventListener('input', function () {
		validateRequiredField(districtInput, prefix + 'DistrictError', 'District is required.');
	});

	talukaInput.addEventListener('input', function () {
		validateRequiredField(talukaInput, prefix + 'TalukaError', 'Taluka is required.');
	});

	cityInput.addEventListener('input', function () {
		validateRequiredField(cityInput, prefix + 'CityError', 'City is required.');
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
	var okState = validateRequiredField(document.getElementById(prefix + 'State'), prefix + 'StateError', 'State is required.');
	var okDistrict = validateRequiredField(document.getElementById(prefix + 'District'), prefix + 'DistrictError', 'District is required.');
	var okTaluka = validateRequiredField(document.getElementById(prefix + 'Taluka'), prefix + 'TalukaError', 'Taluka is required.');
	var okCity = validateRequiredField(document.getElementById(prefix + 'City'), prefix + 'CityError', 'City is required.');
	var okRole = validateRequiredField(document.getElementById(prefix + 'ZpRole'), prefix + 'ZpRoleError', 'Select a role.');
	var okContact = validateOptionalContactField(prefix);

	return okName && okPin && okState && okDistrict && okTaluka && okCity && okRole && okContact;
}

function clearValidationState(prefix) {
	['ZpName', 'PinCode', 'State', 'District', 'Taluka', 'City', 'ZpRole', 'ContactNo'].forEach(function (field) {
		var el = document.getElementById(prefix + field);
		if (el) el.classList.remove('is-valid', 'is-invalid');
	});
}

// ==================== MULTI-PHOTO HANDLERS ====================

function handleMultiPhotos(input, mode) {
	var warningEl = document.getElementById(mode + 'PhotoWarning');
	warningEl.classList.add('d-none');
	warningEl.textContent = '';

	var files = Array.prototype.slice.call(input.files || []);
	if (!files.length) return;

	var skipped = [];
	files.forEach(function (file) {
		if (!file.type.startsWith('image/')) {
			skipped.push(file.name + ' is not an image.');
			return;
		}
		if (file.size > MAX_FILE_SIZE_BYTES) {
			skipped.push(file.name + ' exceeds 4 MB.');
			return;
		}
		var reader = new FileReader();
		reader.onload = function (e) {
			modalPhotos[mode].push(e.target.result);
			renderPhotoSlots(mode);
		};
		reader.readAsDataURL(file);
	});

	if (skipped.length) {
		warningEl.textContent = skipped.join(' ');
		warningEl.classList.remove('d-none');
	}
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
	photos.forEach(function (src, index) {
		html += '<div class="photo-item">'
			+ '<img src="' + escapeHtml(src) + '" alt="Photo ' + (index + 1) + '">'
			+ '<button type="button" class="photo-remove-btn" title="Remove photo" onclick="removePhotoAt(\'' + mode + '\', ' + index + ')">&times;</button>'
			+ '</div>';
	});
	html += '</div>';
	container.innerHTML = html;
}

function removePhotoAt(mode, index) {
	modalPhotos[mode].splice(index, 1);
	renderPhotoSlots(mode);
}

function clearAllPhotos(mode) {
	modalPhotos[mode] = [];
	var input = document.getElementById(mode + 'PhotosInput');
	if (input) input.value = '';
	document.getElementById(mode + 'PhotoWarning').classList.add('d-none');
	renderPhotoSlots(mode);
}

// ==================== TABLE & MODALS ====================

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
	var districts = new Set(zpList.map(function (z) { return z.district.trim().toLowerCase(); }).filter(Boolean)).size;

	document.getElementById('statTotalZp').textContent = total;
	document.getElementById('statActiveZp').textContent = active;
	document.getElementById('statInactiveZp').textContent = inactive;
	document.getElementById('statDistrictsCovered').textContent = districts;
}

function renderZpTable() {
	updateStats();

	var query = document.getElementById('zpSearchInput').value.trim().toLowerCase();
	var role = document.getElementById('roleFilter').value;
	var district = document.getElementById('districtFilter').value;
	var status = document.getElementById('statusFilter').value;
	var sortBy = document.getElementById('sortFilter').value;

	var filtered = zpList.filter(function (z) {
		var matchesSearch = z.zpName.toLowerCase().includes(query)
			|| z.pinCode.toLowerCase().includes(query)
			|| z.state.toLowerCase().includes(query)
			|| z.district.toLowerCase().includes(query)
			|| z.taluka.toLowerCase().includes(query)
			|| z.city.toLowerCase().includes(query)
			|| (z.role || '').toLowerCase().includes(query)
			|| (z.contactNo || '').toLowerCase().includes(query);
		var matchesRole = role === 'ALL' || z.role === role;
		var matchesDistrict = district === 'ALL' || z.district === district;
		var matchesStatus = status === 'ALL' || z.status === status;
		return matchesSearch && matchesRole && matchesDistrict && matchesStatus;
	});

	if (sortBy === 'ASC') {
		filtered.sort(function (a, b) { return a.zpName.localeCompare(b.zpName); });
	} else if (sortBy === 'DESC') {
		filtered.sort(function (a, b) { return b.zpName.localeCompare(a.zpName); });
	}

	var tbody = document.getElementById('zpTableBody');
	if (!filtered.length) {
		tbody.innerHTML = '<tr><td colspan="9" class="text-center text-muted py-4">No ZP records found.</td></tr>';
		return;
	}

	tbody.innerHTML = filtered.map(function (z) {
		var photos = z.photos || [];
		var primaryImg = photos.length ? photos[0] : '/assets/img/company/company-01.svg';
		var statusBadge = z.status === 'Active'
			? '<span class="badge badge-success d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Active</span>'
			: '<span class="badge badge-danger d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Inactive</span>';

		var portals = z.assignedPortals || (ROLE_PORTAL_MAP[z.role] ? ROLE_PORTAL_MAP[z.role].portals : ['ZP']);
		var roleCellHtml = '<div class="fw-semibold mb-1">' + escapeHtml(z.role || '-') + '</div>'
			+ '<div class="d-flex flex-wrap gap-1">' + renderPortalPills(portals) + '</div>';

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

	var galleryHtml = '<div class="text-muted small py-2">No photos uploaded for this ZP.</div>';
	if (photos.length > 0) {
		galleryHtml = '<div class="detail-photo-grid">';
		photos.forEach(function (src, idx) {
			galleryHtml += '<div class="photo-item"><img src="' + escapeHtml(src) + '" alt="Photo ' + (idx + 1) + '" onerror="this.src=\'/assets/img/company/company-01.svg\'"></div>';
		});
		galleryHtml += '</div>';
	}

	document.getElementById('zpDetailBody').innerHTML =
		/* Executive Hero Header */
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

		/* Body Content */
		+ '<div class="p-3 px-4">'
		/* Structured Info Grid + Audit Timestamps */
		+ '<div class="row g-2 mb-3">'
		+ '<div class="col-md-4"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-pin"></i></span><div><span class="detail-tile-label">ZP Pin Code</span><span class="detail-tile-val">' + escapeHtml(z.pinCode) + '</span></div></div></div>'
		+ '<div class="col-md-4"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-flag"></i></span><div><span class="detail-tile-label">State</span><span class="detail-tile-val">' + escapeHtml(z.state) + '</span></div></div></div>'
		+ '<div class="col-md-4"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-map-2"></i></span><div><span class="detail-tile-label">District</span><span class="detail-tile-val">' + escapeHtml(z.district) + '</span></div></div></div>'
		+ '<div class="col-md-4"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-compass"></i></span><div><span class="detail-tile-label">Taluka</span><span class="detail-tile-val">' + escapeHtml(z.taluka) + '</span></div></div></div>'
		+ '<div class="col-md-4"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-building-community"></i></span><div><span class="detail-tile-label">City</span><span class="detail-tile-val">' + escapeHtml(z.city) + '</span></div></div></div>'
		+ '<div class="col-md-4"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-phone"></i></span><div><span class="detail-tile-label">Contact No</span><span class="detail-tile-val">' + escapeHtml(z.contactNo || 'Not provided') + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-calendar-plus"></i></span><div><span class="detail-tile-label">Created At</span><span class="detail-tile-val">' + escapeHtml(z.createdAt || '-') + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-clock-edit"></i></span><div><span class="detail-tile-label">Updated At</span><span class="detail-tile-val">' + escapeHtml(z.updatedAt || '-') + '</span></div></div></div>'
		+ '<div class="col-12"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-history"></i></span><div><span class="detail-tile-label">Last Updated Fields</span><div class="detail-tile-val mt-1">' + renderUpdatedFieldBadges(z.lastUpdatedFields) + '</div></div></div></div>'
		+ '</div>'

		/* Role & Portal Access Card */
		+ '<div class="portal-access-box mb-3">'
		+ '<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">'
		+ '<span class="fw-bold small text-dark"><i class="ti ti-shield-lock text-primary me-1"></i>Role: ' + escapeHtml(z.role) + '</span>'
		+ '<span class="badge bg-primary-transparent text-primary">' + escapeHtml(roleConfig.accessLevel) + '</span>'
		+ '</div>'
		+ '<div class="d-flex flex-wrap gap-2 mb-2">' + renderPortalPills(roleConfig.portals) + '</div>'
		+ '<div class="pt-1">' + permsHtml + '</div>'
		+ '</div>'

		/* Photos Gallery */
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
	document.getElementById('editZpId').value = z.id;
	document.getElementById('editModalSubtitle').textContent = 'Editing ' + z.zpName + ' (PIN ' + z.pinCode + ')';
	document.getElementById('editZpName').value = z.zpName;
	document.getElementById('editPinCode').value = z.pinCode;
	document.getElementById('editState').value = z.state;
	document.getElementById('editDistrict').value = z.district;
	document.getElementById('editTaluka').value = z.taluka;
	document.getElementById('editCity').value = z.city;
	document.getElementById('editZpRole').value = z.role || '';
	document.getElementById('editContactNo').value = z.contactNo || '';
	document.getElementById('editZpStatus').value = z.status;

	updatePortalAccessPreview('edit');

	modalPhotos.edit = (z.photos || []).slice();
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
	document.getElementById('roleFilter').value = 'ALL';
	document.getElementById('districtFilter').value = 'ALL';
	document.getElementById('statusFilter').value = 'ALL';
	document.getElementById('sortFilter').value = 'RECENT';
	renderZpTable();
}

function escapeHtml(str) {
	return String(str)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}
