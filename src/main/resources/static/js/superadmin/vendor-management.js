var MAX_FILE_SIZE_BYTES = 4 * 1024 * 1024; // 4 MB per photo

// Validation Regexes
var PHONE_REGEX = /^(?:\+91|91)?[6-9]\d{9}$/;
var EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// Holds uploaded photos (1 or any number, no limit) for Add and Edit modals
var modalPhotos = {
	add: [],
	edit: []
};

// Mock data for frontend preview (replace with fetch('/api/v1/vendors') in backend phase)
var vendorsList = [
	{
		id: 1,
		companyName: 'BrightWave Supplies',
		clientName: 'Rajesh Kulkarni',
		contactNo: '+91 9823011223',
		emailId: 'contact@brightwave.in',
		websiteUrl: 'www.brightwave.in',
		address: 'Baner Road, Pune, Maharashtra',
		status: 'Active',
		photos: ['/assets/img/company/company-01.svg', '/assets/img/company/company-02.svg'],
		createdAt: '10 Dec 2026, 09:45 AM',
		updatedAt: '21 Dec 2026, 03:20 PM',
		lastUpdatedFields: ['Contact No', 'Address']
	},
	{
		id: 2,
		companyName: 'Stellar Logistics',
		clientName: 'Snehal Patil',
		contactNo: '+91 9823044556',
		emailId: 'info@stellarlogistics.in',
		websiteUrl: 'www.stellarlogistics.in',
		address: 'MIDC Chinchwad, Pune',
		status: 'Active',
		photos: ['/assets/img/company/company-03.svg'],
		createdAt: '13 Dec 2026, 11:15 AM',
		updatedAt: '19 Dec 2026, 05:10 PM',
		lastUpdatedFields: ['Website URL']
	},
	{
		id: 3,
		companyName: 'UrbanPulse Vendors',
		clientName: 'Amit Joshi',
		contactNo: '+91 9823099001',
		emailId: 'hello@urbanpulse.co',
		websiteUrl: '',
		address: '',
		status: 'Inactive',
		photos: ['/assets/img/company/company-08.svg'],
		createdAt: '17 Dec 2026, 02:30 PM',
		updatedAt: '20 Dec 2026, 04:05 PM',
		lastUpdatedFields: ['Status']
	}
];

var VENDORS_STORAGE_KEY = 'zielotech_vendors_v1';

function loadVendorsFromStorage() {
	try {
		var saved = localStorage.getItem(VENDORS_STORAGE_KEY);
		if (saved) {
			var parsed = JSON.parse(saved);
			if (Array.isArray(parsed)) {
				vendorsList = parsed;
				return;
			}
		}
		saveVendorsToStorage();
	} catch (e) { /* ignore storage errors */ }
}

function saveVendorsToStorage() {
	try {
		localStorage.setItem(VENDORS_STORAGE_KEY, JSON.stringify(vendorsList));
	} catch (e) { /* ignore storage errors */ }
}

var pendingDeleteVendorId = null;
var activeDetailVendorId = null;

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
	['add_vendor', 'edit_vendor', 'vendor_detail', 'delete_modal'].forEach(function (id) {
		var el = document.getElementById(id);
		if (el) document.body.appendChild(el);
	});

	loadVendorsFromStorage();
	renderPhotoSlots('add');
	renderPhotoSlots('edit');
	renderVendorsTable();

	bindFormValidation('add');
	bindFormValidation('edit');

	// Reset Add modal when closed
	document.getElementById('add_vendor').addEventListener('hidden.bs.modal', function () {
		document.getElementById('addVendorForm').reset();
		clearValidationState('add');
		clearAllPhotos('add');
	});

	// Transition directly from View Details -> Edit Company
	document.getElementById('detailToEditBtn').addEventListener('click', function () {
		if (activeDetailVendorId === null) return;
		var detailModalEl = document.getElementById('vendor_detail');
		var instance = bootstrap.Modal.getInstance(detailModalEl);
		if (instance) instance.hide();
		setTimeout(function () {
			openEditVendor(activeDetailVendorId);
		}, 180);
	});

	document.getElementById('vendorSearchInput').addEventListener('input', renderVendorsTable);
	document.getElementById('statusFilter').addEventListener('change', renderVendorsTable);
	document.getElementById('sortFilter').addEventListener('change', renderVendorsTable);

	document.getElementById('select-all').addEventListener('change', function () {
		var checked = this.checked;
		document.querySelectorAll('#vendorsTableBody .row-check').forEach(function (cb) {
			cb.checked = checked;
		});
	});

	// Add Company Submit
	document.getElementById('addVendorForm').addEventListener('submit', function (e) {
		e.preventDefault();
		if (!validateVendorForm('add', null)) {
			return;
		}

		var nowFormatted = formatDateTime(new Date());
		var newVendor = {
			id: Date.now(),
			companyName: document.getElementById('addCompanyName').value.trim(),
			clientName: document.getElementById('addClientName').value.trim(),
			contactNo: document.getElementById('addContactNo').value.trim(),
			emailId: document.getElementById('addEmailId').value.trim().toLowerCase(),
			websiteUrl: document.getElementById('addWebsiteUrl').value.trim(),
			address: document.getElementById('addAddress').value.trim(),
			status: document.getElementById('addVendorStatus').value,
			photos: modalPhotos.add.slice(),
			createdAt: nowFormatted,
			updatedAt: nowFormatted,
			lastUpdatedFields: []
		};

		vendorsList.unshift(newVendor);
		saveVendorsToStorage();
		bootstrap.Modal.getInstance(document.getElementById('add_vendor')).hide();
		renderVendorsTable();
	});

	// Edit Company Submit (tracks exact fields updated)
	document.getElementById('editVendorForm').addEventListener('submit', function (e) {
		e.preventDefault();
		var id = Number(document.getElementById('editVendorId').value);
		if (!validateVendorForm('edit', id)) {
			return;
		}

		var vendor = vendorsList.find(function (v) { return v.id === id; });
		if (vendor) {
			var nextCompanyName = document.getElementById('editCompanyName').value.trim();
			var nextClientName  = document.getElementById('editClientName').value.trim();
			var nextContactNo   = document.getElementById('editContactNo').value.trim();
			var nextEmailId     = document.getElementById('editEmailId').value.trim().toLowerCase();
			var nextWebsiteUrl  = document.getElementById('editWebsiteUrl').value.trim();
			var nextAddress     = document.getElementById('editAddress').value.trim();
			var nextStatus      = document.getElementById('editVendorStatus').value;
			var nextPhotos      = modalPhotos.edit.slice();

			var changedFields = [];
			if ((vendor.companyName || '') !== nextCompanyName) changedFields.push('Company Name');
			if ((vendor.clientName || '') !== nextClientName)   changedFields.push('Vendor Name');
			if ((vendor.contactNo || '') !== nextContactNo)     changedFields.push('Contact No');
			if ((vendor.emailId || '') !== nextEmailId)         changedFields.push('Email ID');
			if ((vendor.websiteUrl || '') !== nextWebsiteUrl)   changedFields.push('Website URL');
			if ((vendor.address || '') !== nextAddress)         changedFields.push('Address');
			if ((vendor.status || '') !== nextStatus)           changedFields.push('Status');
			if (JSON.stringify(vendor.photos || []) !== JSON.stringify(nextPhotos)) changedFields.push('Photos');

			vendor.companyName = nextCompanyName;
			vendor.clientName  = nextClientName;
			vendor.contactNo   = nextContactNo;
			vendor.emailId     = nextEmailId;
			vendor.websiteUrl  = nextWebsiteUrl;
			vendor.address     = nextAddress;
			vendor.status      = nextStatus;
			vendor.photos      = nextPhotos;

			if (changedFields.length > 0) {
				vendor.updatedAt = formatDateTime(new Date());
				vendor.lastUpdatedFields = changedFields;
			}
			saveVendorsToStorage();
		}
		bootstrap.Modal.getInstance(document.getElementById('edit_vendor')).hide();
		renderVendorsTable();
	});

	// Delete Confirm
	document.getElementById('confirmDeleteVendorBtn').addEventListener('click', function () {
		if (pendingDeleteVendorId !== null) {
			vendorsList = vendorsList.filter(function (v) { return v.id !== pendingDeleteVendorId; });
			pendingDeleteVendorId = null;
			saveVendorsToStorage();
			bootstrap.Modal.getInstance(document.getElementById('delete_modal')).hide();
			renderVendorsTable();
		}
	});
});

// ==================== CONTACT & EMAIL VALIDATION ====================

function bindFormValidation(prefix) {
	var companyInput = document.getElementById(prefix + 'CompanyName');
	var clientInput = document.getElementById(prefix + 'ClientName');
	var contactInput = document.getElementById(prefix + 'ContactNo');
	var emailInput = document.getElementById(prefix + 'EmailId');

	companyInput.addEventListener('input', function () {
		validateRequiredField(companyInput, prefix + 'CompanyNameError', 'Company Name is required.');
	});

	clientInput.addEventListener('input', function () {
		validateRequiredField(clientInput, prefix + 'ClientNameError', 'Vendor Name is required.');
	});

	contactInput.addEventListener('input', function () {
		this.value = this.value.replace(/[^0-9+\-\s]/g, '');
		validateContactField(prefix);
	});
	contactInput.addEventListener('blur', function () {
		validateContactField(prefix);
	});

	emailInput.addEventListener('input', function () {
		var excludeId = prefix === 'edit' ? Number(document.getElementById('editVendorId').value) : null;
		validateEmailField(prefix, excludeId);
	});
	emailInput.addEventListener('blur', function () {
		var excludeId = prefix === 'edit' ? Number(document.getElementById('editVendorId').value) : null;
		validateEmailField(prefix, excludeId);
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
		if (errorEl && message) {
			errorEl.textContent = message;
		}
	}
	return isValid;
}

function validateRequiredField(inputEl, errorElId, message) {
	return setFieldValidity(inputEl, errorElId, inputEl.value.trim().length > 0, message);
}

function validateContactField(prefix) {
	var inputEl = document.getElementById(prefix + 'ContactNo');
	var errorElId = prefix + 'ContactNoError';
	var raw = inputEl.value.trim();

	if (!raw) {
		return setFieldValidity(inputEl, errorElId, false, 'Contact No is required.');
	}

	var cleaned = raw.replace(/[\s\-]/g, '');
	if (!PHONE_REGEX.test(cleaned)) {
		return setFieldValidity(
			inputEl,
			errorElId,
			false,
			'Enter a valid 10-digit mobile number (e.g. 9876543210).'
		);
	}

	return setFieldValidity(inputEl, errorElId, true, '');
}

function validateEmailField(prefix, excludeVendorId) {
	var inputEl = document.getElementById(prefix + 'EmailId');
	var errorElId = prefix + 'EmailIdError';
	var val = inputEl.value.trim();

	if (!val) {
		return setFieldValidity(inputEl, errorElId, false, 'Email ID is required.');
	}

	if (val.indexOf('..') !== -1 || !EMAIL_REGEX.test(val)) {
		return setFieldValidity(
			inputEl,
			errorElId,
			false,
			'Enter a valid email address (e.g. vendor@company.com).'
		);
	}

	var lowerVal = val.toLowerCase();
	var duplicate = vendorsList.some(function (v) {
		return v.emailId.toLowerCase() === lowerVal && v.id !== excludeVendorId;
	});
	if (duplicate) {
		return setFieldValidity(inputEl, errorElId, false, 'This Email ID is already registered.');
	}

	return setFieldValidity(inputEl, errorElId, true, '');
}

function validateVendorForm(prefix, excludeVendorId) {
	var okCompany = validateRequiredField(
		document.getElementById(prefix + 'CompanyName'),
		prefix + 'CompanyNameError',
		'Company Name is required.'
	);
	var okClient = validateRequiredField(
		document.getElementById(prefix + 'ClientName'),
		prefix + 'ClientNameError',
		'Vendor Name is required.'
	);
	var okContact = validateContactField(prefix);
	var okEmail = validateEmailField(prefix, excludeVendorId);

	return okCompany && okClient && okContact && okEmail;
}

function clearValidationState(prefix) {
	['CompanyName', 'ClientName', 'ContactNo', 'EmailId'].forEach(function (field) {
		var el = document.getElementById(prefix + field);
		if (el) {
			el.classList.remove('is-valid', 'is-invalid');
		}
	});
}

// ==================== UNLIMITED MULTI-PHOTO HANDLERS ====================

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
			+ '<div class="fw-medium text-dark mb-1">Upload Company Photos</div>'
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

function updateStats() {
	var total = vendorsList.length;
	var active = vendorsList.filter(function (v) { return v.status === 'Active'; }).length;
	var inactive = total - active;
	var locations = new Set(vendorsList.map(function (v) { return v.address; }).filter(function (a) { return a && a.trim() !== ''; })).size;

	document.getElementById('statTotalVendors').textContent = total;
	document.getElementById('statActiveVendors').textContent = active;
	document.getElementById('statInactiveVendors').textContent = inactive;
	document.getElementById('statVendorLocations').textContent = locations;
}

function renderVendorsTable() {
	updateStats();

	var query = document.getElementById('vendorSearchInput').value.trim().toLowerCase();
	var status = document.getElementById('statusFilter').value;
	var sortBy = document.getElementById('sortFilter').value;

	var filtered = vendorsList.filter(function (v) {
		var matchesSearch = v.companyName.toLowerCase().includes(query)
			|| v.clientName.toLowerCase().includes(query)
			|| v.contactNo.toLowerCase().includes(query)
			|| v.emailId.toLowerCase().includes(query);
		var matchesStatus = status === 'ALL' || v.status === status;
		return matchesSearch && matchesStatus;
	});

	if (sortBy === 'ASC') {
		filtered.sort(function (a, b) { return a.companyName.localeCompare(b.companyName); });
	} else if (sortBy === 'DESC') {
		filtered.sort(function (a, b) { return b.companyName.localeCompare(a.companyName); });
	}

	var tbody = document.getElementById('vendorsTableBody');
	if (!filtered.length) {
		tbody.innerHTML = '<tr><td colspan="9" class="text-center text-muted py-4">No vendor companies found.</td></tr>';
		return;
	}

	tbody.innerHTML = filtered.map(function (v) {
		var photos = v.photos || [];
		var primaryImg = photos.length ? photos[0] : '/assets/img/company/company-01.svg';
		var statusBadge = v.status === 'Active'
			? '<span class="badge badge-success d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Active</span>'
			: '<span class="badge badge-danger d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Inactive</span>';

		var loginBtnHtml = v.status === 'Active'
			? '<button type="button" class="btn-vendor-login" title="Open ' + escapeHtml(v.companyName) + ' Dashboard" onclick="loginToVendorDashboard(' + v.id + ')">'
				+ '<i class="ti ti-login-2 fs-14"></i>Login'
				+ '</button>'
			: '<button type="button" class="btn-vendor-login disabled" title="Activate vendor to enable dashboard login" disabled>'
				+ '<i class="ti ti-lock fs-14"></i>Inactive'
				+ '</button>';

		var photosCellHtml = '<span class="text-muted small">No photos</span>';
		if (photos.length > 0) {
			photosCellHtml = '<div class="thumb-stack" style="cursor:pointer;" onclick="openVendorDetail(' + v.id + ')">';
			photos.slice(0, 4).forEach(function (src) {
				photosCellHtml += '<img src="' + escapeHtml(src) + '" alt="Photo" onerror="this.src=\'/assets/img/company/company-01.svg\'">';
			});
			photosCellHtml += '</div> <small class="text-muted ms-1">(' + photos.length + ')</small>';
		}

		return '<tr>'
			+ '<td><div class="form-check form-check-md"><input class="form-check-input row-check" type="checkbox"></div></td>'
			+ '<td><div class="d-flex align-items-center file-name-icon">'
			+ '<a href="javascript:void(0);" class="avatar avatar-md border rounded-circle overflow-hidden bg-white" onclick="openVendorDetail(' + v.id + ')">'
			+ '<img src="' + escapeHtml(primaryImg) + '" class="img-fluid h-100 w-100 object-fit-cover" alt="Logo" onerror="this.src=\'/assets/img/company/company-01.svg\'"></a>'
			+ '<div class="ms-2"><h6 class="fw-medium mb-0"><a href="javascript:void(0);" onclick="openVendorDetail(' + v.id + ')">' + escapeHtml(v.companyName) + '</a></h6></div>'
			+ '</div></td>'
			+ '<td>' + escapeHtml(v.clientName) + '</td>'
			+ '<td>' + escapeHtml(v.contactNo) + '</td>'
			+ '<td>' + escapeHtml(v.emailId) + '</td>'
			+ '<td>' + photosCellHtml + '</td>'
			+ '<td>' + statusBadge + '</td>'
			+ '<td>' + loginBtnHtml + '</td>'
			+ '<td class="text-end"><div class="d-inline-flex align-items-center gap-1">'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-view" title="View Details" onclick="openVendorDetail(' + v.id + ')"><i class="ti ti-eye"></i></a>'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-edit" title="Edit Company" onclick="openEditVendor(' + v.id + ')"><i class="ti ti-edit"></i></a>'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-delete" title="Delete Company" onclick="openDeleteVendor(' + v.id + ')"><i class="ti ti-trash"></i></a>'
			+ '</div></td>'
			+ '</tr>';
	}).join('');
}

function loginToVendorDashboard(id) {
	var v = vendorsList.find(function (item) { return item.id === id; });
	if (!v || v.status !== 'Active') return;

	try {
		sessionStorage.setItem('activeVendorSession', JSON.stringify({
			vendorId: v.id,
			companyName: v.companyName,
			vendorName: v.clientName,
			emailId: v.emailId
		}));
	} catch (e) { /* ignore storage errors */ }

	var params = new URLSearchParams({
		vendorId: v.id,
		company: v.companyName,
		vendorName: v.clientName
	});

	window.location.href = '/client/dashboard?' + params.toString();
}

function openVendorDetail(id) {
	var v = vendorsList.find(function (item) { return item.id === id; });
	if (!v) return;

	activeDetailVendorId = id;
	var photos = v.photos || [];
	var primaryImg = photos.length ? photos[0] : '/assets/img/company/company-01.svg';

	var statusBadge = v.status === 'Active'
		? '<span class="badge bg-success px-3 py-2 rounded-pill"><i class="ti ti-circle-check me-1"></i>Active</span>'
		: '<span class="badge bg-danger px-3 py-2 rounded-pill"><i class="ti ti-circle-x me-1"></i>Inactive</span>';

	var galleryHtml = '<div class="text-muted small py-2">No photos uploaded for this company.</div>';
	if (photos.length > 0) {
		galleryHtml = '<div class="detail-photo-grid">';
		photos.forEach(function (src, idx) {
			galleryHtml += '<div class="photo-item"><img src="' + escapeHtml(src) + '" alt="Photo ' + (idx + 1) + '" onerror="this.src=\'/assets/img/company/company-01.svg\'"></div>';
		});
		galleryHtml += '</div>';
	}

	document.getElementById('vendorDetailBody').innerHTML =
		/* Executive Hero Header */
		'<div class="vendor-detail-hero d-flex align-items-center justify-content-between flex-wrap gap-3">'
		+ '<div class="d-flex align-items-center gap-3">'
		+ '<div class="vendor-detail-avatar"><img src="' + escapeHtml(primaryImg) + '" alt="Logo" onerror="this.src=\'/assets/img/company/company-01.svg\'"></div>'
		+ '<div>'
		+ '<h4 class="text-white fw-bold mb-1" style="font-size: 1.2rem;">' + escapeHtml(v.companyName) + '</h4>'
		+ '<div class="small" style="color: #cbd5e1;"><i class="ti ti-user me-1"></i>Vendor: ' + escapeHtml(v.clientName) + '</div>'
		+ '</div>'
		+ '</div>'
		+ '<div class="d-flex align-items-center gap-2">'
		+ statusBadge
		+ '<button type="button" class="vendor-close-btn" data-bs-dismiss="modal" aria-label="Close"><i class="ti ti-x"></i></button>'
		+ '</div>'
		+ '</div>'

		/* Body Content */
		+ '<div class="p-3 px-4">'
		/* Structured Info Tiles */
		+ '<div class="row g-2 mb-3">'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-building-store"></i></span><div><span class="detail-tile-label">Company Name</span><span class="detail-tile-val">' + escapeHtml(v.companyName) + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-user"></i></span><div><span class="detail-tile-label">Vendor Name</span><span class="detail-tile-val">' + escapeHtml(v.clientName) + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-phone"></i></span><div><span class="detail-tile-label">Contact No</span><span class="detail-tile-val">' + escapeHtml(v.contactNo) + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-mail"></i></span><div><span class="detail-tile-label">Email ID</span><span class="detail-tile-val">' + escapeHtml(v.emailId) + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-world"></i></span><div><span class="detail-tile-label">Website URL</span><span class="detail-tile-val">' + escapeHtml(v.websiteUrl || 'Not provided') + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-map-pin"></i></span><div><span class="detail-tile-label">Address</span><span class="detail-tile-val">' + escapeHtml(v.address || 'Not provided') + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-calendar-plus"></i></span><div><span class="detail-tile-label">Created At</span><span class="detail-tile-val">' + escapeHtml(v.createdAt || '-') + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-clock-edit"></i></span><div><span class="detail-tile-label">Updated At</span><span class="detail-tile-val">' + escapeHtml(v.updatedAt || '-') + '</span></div></div></div>'
		+ '<div class="col-12"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-history"></i></span><div><span class="detail-tile-label">Last Updated Fields</span><div class="detail-tile-val mt-1">' + renderUpdatedFieldBadges(v.lastUpdatedFields) + '</div></div></div></div>'
		+ '</div>'

		/* Photos Gallery */
		+ '<div>'
		+ '<div class="d-flex align-items-center justify-content-between mb-2">'
		+ '<span class="fw-bold small text-dark"><i class="ti ti-photo text-primary me-1"></i>Uploaded Photos (' + photos.length + ')</span>'
		+ '</div>'
		+ galleryHtml
		+ '</div>'
		+ '</div>';

	new bootstrap.Modal(document.getElementById('vendor_detail')).show();
}

function openEditVendor(id) {
	var v = vendorsList.find(function (item) { return item.id === id; });
	if (!v) return;

	clearValidationState('edit');
	document.getElementById('editVendorId').value = v.id;
	document.getElementById('editModalSubtitle').textContent = 'Editing ' + v.companyName + ' (' + v.clientName + ')';
	document.getElementById('editCompanyName').value = v.companyName;
	document.getElementById('editClientName').value = v.clientName;
	document.getElementById('editContactNo').value = v.contactNo;
	document.getElementById('editEmailId').value = v.emailId;
	document.getElementById('editWebsiteUrl').value = v.websiteUrl || '';
	document.getElementById('editAddress').value = v.address || '';
	document.getElementById('editVendorStatus').value = v.status;

	modalPhotos.edit = (v.photos || []).slice();
	document.getElementById('editPhotoWarning').classList.add('d-none');
	renderPhotoSlots('edit');

	new bootstrap.Modal(document.getElementById('edit_vendor')).show();
}

function openDeleteVendor(id) {
	var v = vendorsList.find(function (item) { return item.id === id; });
	if (!v) return;
	pendingDeleteVendorId = id;
	document.getElementById('deleteVendorName').textContent = v.companyName;
	new bootstrap.Modal(document.getElementById('delete_modal')).show();
}

function resetVendorFilters() {
	document.getElementById('vendorSearchInput').value = '';
	document.getElementById('statusFilter').value = 'ALL';
	document.getElementById('sortFilter').value = 'RECENT';
	renderVendorsTable();
}

function escapeHtml(str) {
	return String(str)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}
