var MAX_FILE_SIZE_BYTES = 4 * 1024 * 1024; // 4 MB per photo
var STANDARD_LOGO_MAX_DIM = 300; // 300x300 px standard logo bounding box
var API_BASE = '/api/superadmin/vendors';

// Pagination settings
var PAGE_SIZE = 10;
var currentPage = 1;

// Validation Regexes
var PHONE_REGEX = /^(?:\+91|91)?[6-9]\d{9}$/;
var EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
var GST_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

// Additional Photos: { type: 'existing', url } | { type: 'new', file, url }
var modalPhotos = {
	add: [],
	edit: []
};

// Single Logo & Banner items per modal: null | { type: 'existing', url } | { type: 'new', file, url }
var modalSingleMedia = {
	add: { logo: null, banner: null },
	edit: { logo: null, banner: null }
};

var vendorsList = [];
var pendingDeleteVendorId = null;
var activeDetailVendorId = null;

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

async function fetchVendors() {
	var tbody = document.getElementById('vendorsTableBody');
	tbody.innerHTML = '<tr><td colspan="9" class="text-center text-muted py-4">Loading vendor companies...</td></tr>';

	try {
		var response = await fetch(API_BASE, {
			method: 'GET',
			headers: getAuthHeaders(),
			credentials: 'same-origin'
		});
		if (handleUnauthorized(response)) return;

		var result = await response.json();
		if (!response.ok || !result.success) {
			tbody.innerHTML = '<tr><td colspan="9" class="text-center text-danger py-4">'
				+ escapeHtml((result && result.message) ? result.message : 'Failed to load vendors.')
				+ '</td></tr>';
			renderVendorPagination(0, 1, 0, 0);
			return;
		}

		vendorsList = (result.data && result.data.vendors) ? result.data.vendors : [];
		renderVendorsTable();
	} catch (err) {
		console.error('Error loading vendors:', err);
		tbody.innerHTML = '<tr><td colspan="9" class="text-center text-danger py-4">Unable to connect to server.</td></tr>';
		renderVendorPagination(0, 1, 0, 0);
	}
}

document.addEventListener('DOMContentLoaded', function () {
	['add_vendor', 'edit_vendor', 'vendor_detail', 'delete_modal'].forEach(function (id) {
		var el = document.getElementById(id);
		if (el) document.body.appendChild(el);
	});

	renderSingleImage('add', 'logo');
	renderSingleImage('add', 'banner');
	renderSingleImage('edit', 'logo');
	renderSingleImage('edit', 'banner');
	renderPhotoSlots('add');
	renderPhotoSlots('edit');
	fetchVendors();

	bindFormValidation('add');
	bindFormValidation('edit');

	// Reset Add modal cleanly on close
	document.getElementById('add_vendor').addEventListener('hidden.bs.modal', function () {
		document.getElementById('addVendorForm').reset();
		clearValidationState('add');
		clearSingleImage('add', 'logo');
		clearSingleImage('add', 'banner');
		clearAllPhotos('add');
	});

	// Clean up blob preview URLs when Edit modal closes
	document.getElementById('edit_vendor').addEventListener('hidden.bs.modal', function () {
		revokeSingleMediaUrl('edit', 'logo');
		revokeSingleMediaUrl('edit', 'banner');
		modalSingleMedia.edit.logo = null;
		modalSingleMedia.edit.banner = null;
		revokeNewPhotoUrls('edit');
		modalPhotos.edit = [];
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

	document.getElementById('vendorSearchInput').addEventListener('input', function () {
		currentPage = 1;
		renderVendorsTable();
	});
	document.getElementById('statusFilter').addEventListener('change', function () {
		currentPage = 1;
		renderVendorsTable();
	});
	document.getElementById('sortFilter').addEventListener('change', function () {
		currentPage = 1;
		renderVendorsTable();
	});

	document.getElementById('select-all').addEventListener('change', function () {
		var checked = this.checked;
		document.querySelectorAll('#vendorsTableBody .row-check').forEach(function (cb) {
			cb.checked = checked;
		});
	});

	// Add Company Submit -> POST /api/superadmin/vendors
	document.getElementById('addVendorForm').addEventListener('submit', async function (e) {
		e.preventDefault();
		if (!validateVendorForm('add', null)) return;

		var submitBtn = this.querySelector('button[type="submit"]');
		submitBtn.disabled = true;

		var formData = new FormData();
		formData.append('companyName', document.getElementById('addCompanyName').value.trim());
		formData.append('clientName', document.getElementById('addClientName').value.trim());
		formData.append('contactNo', document.getElementById('addContactNo').value.trim());
		formData.append('emailId', document.getElementById('addEmailId').value.trim().toLowerCase());
		formData.append('gstNo', document.getElementById('addGstNo').value.trim().toUpperCase());
		formData.append('websiteUrl', document.getElementById('addWebsiteUrl').value.trim());
		formData.append('address', document.getElementById('addAddress').value.trim());
		formData.append('status', document.getElementById('addVendorStatus').value);

		if (modalSingleMedia.add.logo && modalSingleMedia.add.logo.type === 'new' && modalSingleMedia.add.logo.file) {
			formData.append('logo', modalSingleMedia.add.logo.file);
		}
		if (modalSingleMedia.add.banner && modalSingleMedia.add.banner.type === 'new' && modalSingleMedia.add.banner.file) {
			formData.append('banner', modalSingleMedia.add.banner.file);
		}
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
				handleServerValidationError('add', (result && result.message) ? result.message : 'Failed to create vendor company.');
				return;
			}

			bootstrap.Modal.getInstance(document.getElementById('add_vendor')).hide();
			currentPage = 1;
			await fetchVendors();
		} catch (err) {
			console.error('Create vendor failed:', err);
			alert('Unable to connect to server. Please try again.');
		} finally {
			submitBtn.disabled = false;
		}
	});

	// Edit Company Submit -> PUT /api/superadmin/vendors/{id}
	document.getElementById('editVendorForm').addEventListener('submit', async function (e) {
		e.preventDefault();
		var id = Number(document.getElementById('editVendorId').value);
		if (!validateVendorForm('edit', id)) return;

		var submitBtn = this.querySelector('button[type="submit"]');
		submitBtn.disabled = true;

		var formData = new FormData();
		formData.append('companyName', document.getElementById('editCompanyName').value.trim());
		formData.append('clientName', document.getElementById('editClientName').value.trim());
		formData.append('contactNo', document.getElementById('editContactNo').value.trim());
		formData.append('emailId', document.getElementById('editEmailId').value.trim().toLowerCase());
		formData.append('gstNo', document.getElementById('editGstNo').value.trim().toUpperCase());
		formData.append('websiteUrl', document.getElementById('editWebsiteUrl').value.trim());
		formData.append('address', document.getElementById('editAddress').value.trim());
		formData.append('status', document.getElementById('editVendorStatus').value);

		var editLogo = modalSingleMedia.edit.logo;
		formData.append('keepLogo', editLogo && editLogo.type === 'existing' ? 'true' : 'false');
		if (editLogo && editLogo.type === 'new' && editLogo.file) {
			formData.append('logo', editLogo.file);
		}

		var editBanner = modalSingleMedia.edit.banner;
		formData.append('keepBanner', editBanner && editBanner.type === 'existing' ? 'true' : 'false');
		if (editBanner && editBanner.type === 'new' && editBanner.file) {
			formData.append('banner', editBanner.file);
		}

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
				handleServerValidationError('edit', (result && result.message) ? result.message : 'Failed to update vendor company.');
				return;
			}

			bootstrap.Modal.getInstance(document.getElementById('edit_vendor')).hide();
			await fetchVendors();
		} catch (err) {
			console.error('Update vendor failed:', err);
			alert('Unable to connect to server. Please try again.');
		} finally {
			submitBtn.disabled = false;
		}
	});

	// Delete Confirm -> DELETE /api/superadmin/vendors/{id}
	document.getElementById('confirmDeleteVendorBtn').addEventListener('click', async function () {
		if (pendingDeleteVendorId === null) return;

		var btn = this;
		btn.disabled = true;

		try {
			var response = await fetch(API_BASE + '/' + pendingDeleteVendorId, {
				method: 'DELETE',
				headers: getAuthHeaders(),
				credentials: 'same-origin'
			});
			if (handleUnauthorized(response)) return;

			var result = await response.json();
			if (!response.ok || !result.success) {
				alert((result && result.message) ? result.message : 'Failed to delete vendor company.');
				return;
			}

			pendingDeleteVendorId = null;
			bootstrap.Modal.getInstance(document.getElementById('delete_modal')).hide();
			await fetchVendors();
		} catch (err) {
			console.error('Delete vendor failed:', err);
			alert('Unable to connect to server. Please try again.');
		} finally {
			btn.disabled = false;
		}
	});
});

function handleServerValidationError(prefix, msg) {
	var lower = msg.toLowerCase();
	if (lower.includes('email')) {
		setFieldValidity(document.getElementById(prefix + 'EmailId'), prefix + 'EmailIdError', false, msg);
	} else if (lower.includes('gst')) {
		setFieldValidity(document.getElementById(prefix + 'GstNo'), prefix + 'GstNoError', false, msg);
	} else {
		alert(msg);
	}
}

// ==================== FORM VALIDATION ====================

function bindFormValidation(prefix) {
	var companyInput = document.getElementById(prefix + 'CompanyName');
	var clientInput = document.getElementById(prefix + 'ClientName');
	var contactInput = document.getElementById(prefix + 'ContactNo');
	var emailInput = document.getElementById(prefix + 'EmailId');
	var gstInput = document.getElementById(prefix + 'GstNo');

	companyInput.addEventListener('input', function () {
		validateRequiredField(companyInput, prefix + 'CompanyNameError', 'Company Name is required.');
	});

	clientInput.addEventListener('input', function () {
		validateRequiredField(clientInput, prefix + 'ClientNameError', 'Customer Name is required.');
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

	gstInput.addEventListener('input', function () {
		this.value = this.value.toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 15);
		validateGstField(prefix);
	});
	gstInput.addEventListener('blur', function () {
		validateGstField(prefix);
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
		return (v.emailId || '').toLowerCase() === lowerVal && v.id !== excludeVendorId;
	});
	if (duplicate) {
		return setFieldValidity(inputEl, errorElId, false, 'This Email ID is already registered.');
	}

	return setFieldValidity(inputEl, errorElId, true, '');
}

function validateGstField(prefix) {
	var inputEl = document.getElementById(prefix + 'GstNo');
	var errorElId = prefix + 'GstNoError';
	var val = inputEl.value.trim().toUpperCase();

	if (!val) {
		inputEl.classList.remove('is-valid', 'is-invalid');
		return true; // Optional
	}

	if (!GST_REGEX.test(val)) {
		return setFieldValidity(
			inputEl,
			errorElId,
			false,
			'Enter a valid 15-character GST No (e.g. 27AABCU9603R1ZM).'
		);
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
		'Customer Name is required.'
	);
	var okContact = validateContactField(prefix);
	var okEmail = validateEmailField(prefix, excludeVendorId);
	var okGst = validateGstField(prefix);

	return okCompany && okClient && okContact && okEmail && okGst;
}

function clearValidationState(prefix) {
	['CompanyName', 'ClientName', 'ContactNo', 'EmailId', 'GstNo'].forEach(function (field) {
		var el = document.getElementById(prefix + field);
		if (el) {
			el.classList.remove('is-valid', 'is-invalid');
		}
	});
}

// ==================== LOGO (AUTO-RESIZE) & BANNER HANDLERS ====================

function resizeLogoFileToStandard(file) {
	return new Promise(function (resolve) {
		if (!file || file.type === 'image/svg+xml') {
			resolve(file);
			return;
		}
		var tempUrl = URL.createObjectURL(file);
		var img = new Image();
		img.onload = function () {
			var width = img.naturalWidth || img.width;
			var height = img.naturalHeight || img.height;

			if (!width || !height || (width <= STANDARD_LOGO_MAX_DIM && height <= STANDARD_LOGO_MAX_DIM)) {
				URL.revokeObjectURL(tempUrl);
				resolve(file);
				return;
			}

			var scale = Math.min(STANDARD_LOGO_MAX_DIM / width, STANDARD_LOGO_MAX_DIM / height);
			var targetW = Math.max(1, Math.round(width * scale));
			var targetH = Math.max(1, Math.round(height * scale));

			var canvas = document.createElement('canvas');
			canvas.width = targetW;
			canvas.height = targetH;
			var ctx = canvas.getContext('2d');
			ctx.imageSmoothingEnabled = true;
			ctx.imageSmoothingQuality = 'high';
			ctx.drawImage(img, 0, 0, targetW, targetH);

			var outputType = (file.type === 'image/jpeg' || file.type === 'image/jpg') ? 'image/jpeg' : 'image/png';
			canvas.toBlob(function (blob) {
				URL.revokeObjectURL(tempUrl);
				if (!blob) {
					resolve(file);
					return;
				}
				var ext = outputType === 'image/jpeg' ? '.jpg' : '.png';
				var baseName = (file.name || 'logo').replace(/\.[^.]+$/, '');
				resolve(new File([blob], baseName + ext, { type: outputType }));
			}, outputType, 0.92);
		};
		img.onerror = function () {
			URL.revokeObjectURL(tempUrl);
			resolve(file);
		};
		img.src = tempUrl;
	});
}

async function handleSingleImage(input, mode, kind) {
	var warningEl = document.getElementById(mode + 'PhotoWarning');
	warningEl.classList.add('d-none');
	warningEl.textContent = '';

	var file = input.files && input.files[0];
	if (!file) return;

	if (!file.type || !file.type.startsWith('image/')) {
		warningEl.textContent = file.name + ' is not an image.';
		warningEl.classList.remove('d-none');
		input.value = '';
		return;
	}
	if (file.size > MAX_FILE_SIZE_BYTES) {
		warningEl.textContent = file.name + ' exceeds 4 MB.';
		warningEl.classList.remove('d-none');
		input.value = '';
		return;
	}

	var processedFile = (kind === 'logo') ? await resizeLogoFileToStandard(file) : file;

	revokeSingleMediaUrl(mode, kind);
	modalSingleMedia[mode][kind] = {
		type: 'new',
		file: processedFile,
		url: URL.createObjectURL(processedFile)
	};

	renderSingleImage(mode, kind);
	input.value = '';
}

function renderSingleImage(mode, kind) {
	var capKind = kind.charAt(0).toUpperCase() + kind.slice(1);
	var previewBox = document.getElementById(mode + capKind + 'PreviewBox');
	var clearBtn = document.getElementById(mode + 'Clear' + capKind + 'Btn');
	var item = modalSingleMedia[mode][kind];

	if (!item) {
		clearBtn.classList.add('d-none');
		if (kind === 'logo') {
			previewBox.innerHTML = '<div class="text-center text-muted" style="font-size:11px;"><i class="ti ti-photo fs-20 d-block opacity-75"></i>Logo</div>';
		} else {
			previewBox.innerHTML = '<div class="text-center text-muted" style="font-size:11px;"><i class="ti ti-panorama-horizontal fs-20 d-block opacity-75"></i>Optional wide banner (JPG, PNG, WebP)</div>';
		}
		return;
	}

	clearBtn.classList.remove('d-none');
	previewBox.innerHTML = '<img src="' + escapeHtml(item.url) + '" alt="' + capKind + '">'
		+ '<button type="button" class="photo-remove-btn" title="Remove ' + kind + '" onclick="clearSingleImage(\'' + mode + '\', \'' + kind + '\')">&times;</button>';
}

function revokeSingleMediaUrl(mode, kind) {
	var item = modalSingleMedia[mode][kind];
	if (item && item.type === 'new' && item.url) {
		URL.revokeObjectURL(item.url);
	}
}

function clearSingleImage(mode, kind) {
	var capKind = kind.charAt(0).toUpperCase() + kind.slice(1);
	revokeSingleMediaUrl(mode, kind);
	modalSingleMedia[mode][kind] = null;
	var input = document.getElementById(mode + capKind + 'Input');
	if (input) input.value = '';
	renderSingleImage(mode, kind);
}

// ==================== ADDITIONAL MULTI-PHOTO HANDLERS ====================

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
			+ '<i class="ti ti-photo-plus fs-22 mb-1 text-primary opacity-75"></i>'
			+ '<span>Add 1 or more additional photos (max 4 MB)</span>'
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

function updateStats() {
	var total = vendorsList.length;
	var active = vendorsList.filter(function (v) { return v.status === 'Active'; }).length;
	var inactive = total - active;

	document.getElementById('statTotalVendors').textContent = total;
	document.getElementById('statActiveVendors').textContent = active;
	document.getElementById('statInactiveVendors').textContent = inactive;
}

function renderVendorsTable() {
	updateStats();

	var query = document.getElementById('vendorSearchInput').value.trim().toLowerCase();
	var status = document.getElementById('statusFilter').value;
	var sortBy = document.getElementById('sortFilter').value;

	var filtered = vendorsList.filter(function (v) {
		var matchesSearch = (v.companyName || '').toLowerCase().includes(query)
			|| (v.clientName || '').toLowerCase().includes(query)
			|| (v.contactNo || '').toLowerCase().includes(query)
			|| (v.emailId || '').toLowerCase().includes(query)
			|| (v.gstNo || '').toLowerCase().includes(query);
		var matchesStatus = status === 'ALL' || v.status === status;
		return matchesSearch && matchesStatus;
	});

	if (sortBy === 'ASC') {
		filtered.sort(function (a, b) { return a.companyName.localeCompare(b.companyName); });
	} else if (sortBy === 'DESC') {
		filtered.sort(function (a, b) { return b.companyName.localeCompare(a.companyName); });
	}

	var selectAllEl = document.getElementById('select-all');
	if (selectAllEl) selectAllEl.checked = false;

	var totalItems = filtered.length;
	var totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
	if (currentPage > totalPages) currentPage = totalPages;
	if (currentPage < 1) currentPage = 1;

	var tbody = document.getElementById('vendorsTableBody');
	if (!totalItems) {
		tbody.innerHTML = '<tr><td colspan="9" class="text-center text-muted py-4">No vendor companies found.</td></tr>';
		renderVendorPagination(0, 1, 0, 0);
		return;
	}

	var startIndex = (currentPage - 1) * PAGE_SIZE;
	var pageItems = filtered.slice(startIndex, startIndex + PAGE_SIZE);

	tbody.innerHTML = pageItems.map(function (v) {
		var photos = v.photos || [];
		var primaryImg = v.logoUrl || (photos.length ? photos[0] : '/assets/img/company/company-01.svg');
		var allThumbs = [];
		if (v.logoUrl) allThumbs.push(v.logoUrl);
		if (v.bannerUrl) allThumbs.push(v.bannerUrl);
		photos.forEach(function (p) { allThumbs.push(p); });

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

		var photosCellHtml = '<span class="text-muted small">No images</span>';
		if (allThumbs.length > 0) {
			photosCellHtml = '<div class="thumb-stack" style="cursor:pointer;" onclick="openVendorDetail(' + v.id + ')">';
			allThumbs.slice(0, 4).forEach(function (src) {
				photosCellHtml += '<img src="' + escapeHtml(src) + '" alt="Photo" onerror="this.src=\'/assets/img/company/company-01.svg\'">';
			});
			photosCellHtml += '</div> <small class="text-muted ms-1">(' + allThumbs.length + ')</small>';
		}

		var gstSubHtml = v.gstNo
			? '<small class="text-muted d-block" style="font-size:11px;">GST: ' + escapeHtml(v.gstNo) + '</small>'
			: '';

		return '<tr>'
			+ '<td><div class="form-check form-check-md"><input class="form-check-input row-check" type="checkbox"></div></td>'
			+ '<td><div class="d-flex align-items-center file-name-icon">'
			+ '<a href="javascript:void(0);" class="avatar avatar-md border rounded-circle overflow-hidden bg-white p-1" onclick="openVendorDetail(' + v.id + ')">'
			+ '<img src="' + escapeHtml(primaryImg) + '" class="img-fluid h-100 w-100" style="object-fit:contain;" alt="Logo" onerror="this.src=\'/assets/img/company/company-01.svg\'"></a>'
			+ '<div class="ms-2"><h6 class="fw-medium mb-0"><a href="javascript:void(0);" onclick="openVendorDetail(' + v.id + ')">' + escapeHtml(v.companyName) + '</a></h6>' + gstSubHtml + '</div>'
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

	renderVendorPagination(totalItems, totalPages, startIndex, pageItems.length);
}

function renderVendorPagination(totalItems, totalPages, startIndex, visibleCount) {
	var infoEl = document.getElementById('vendorPaginationInfo');
	var controlsEl = document.getElementById('vendorPaginationControls');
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

	// Prev
	html += '<li class="page-item ' + (currentPage <= 1 ? 'disabled' : '') + '">'
		+ '<a class="page-link" href="javascript:void(0);" onclick="goToVendorPage(' + (currentPage - 1) + ')"'
		+ (currentPage <= 1 ? ' tabindex="-1" aria-disabled="true"' : '') + '>Prev</a></li>';

	// Page numbers (with ellipsis if > 7 pages)
	for (var p = 1; p <= totalPages; p++) {
		if (totalPages <= 7 || p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1) {
			html += '<li class="page-item ' + (p === currentPage ? 'active' : '') + '">'
				+ '<a class="page-link" href="javascript:void(0);" onclick="goToVendorPage(' + p + ')">' + p + '</a></li>';
		} else if (p === 2 && currentPage > 3) {
			html += '<li class="page-item disabled"><span class="page-link">...</span></li>';
		} else if (p === totalPages - 1 && currentPage < totalPages - 2) {
			html += '<li class="page-item disabled"><span class="page-link">...</span></li>';
		}
	}

	// Next
	html += '<li class="page-item ' + (currentPage >= totalPages ? 'disabled' : '') + '">'
		+ '<a class="page-link" href="javascript:void(0);" onclick="goToVendorPage(' + (currentPage + 1) + ')"'
		+ (currentPage >= totalPages ? ' tabindex="-1" aria-disabled="true"' : '') + '>Next</a></li>';

	controlsEl.innerHTML = html;
}

function goToVendorPage(page) {
	if (page < 1) return;
	currentPage = page;
	renderVendorsTable();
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

	window.location.href = '/client/login?' + params.toString();
}

function openVendorDetail(id) {
	var v = vendorsList.find(function (item) { return item.id === id; });
	if (!v) return;

	activeDetailVendorId = id;
	var photos = v.photos || [];
	var primaryImg = v.logoUrl || (photos.length ? photos[0] : '/assets/img/company/company-01.svg');

	var statusBadge = v.status === 'Active'
		? '<span class="badge bg-success px-3 py-2 rounded-pill"><i class="ti ti-circle-check me-1"></i>Active</span>'
		: '<span class="badge bg-danger px-3 py-2 rounded-pill"><i class="ti ti-circle-x me-1"></i>Inactive</span>';

	var bannerHtml = v.bannerUrl
		? '<div class="mb-3"><span class="fw-bold small text-dark d-block mb-1"><i class="ti ti-panorama-horizontal text-primary me-1"></i>Banner Image</span>'
		  + '<div class="detail-banner-strip"><img src="' + escapeHtml(v.bannerUrl) + '" alt="Vendor Banner"></div></div>'
		: '';

	var galleryHtml = '<div class="text-muted small py-2">No additional photos uploaded for this company.</div>';
	if (photos.length > 0) {
		galleryHtml = '<div class="detail-photo-grid">';
		photos.forEach(function (src, idx) {
			galleryHtml += '<div class="photo-item"><img src="' + escapeHtml(src) + '" alt="Photo ' + (idx + 1) + '" onerror="this.src=\'/assets/img/company/company-01.svg\'"></div>';
		});
		galleryHtml += '</div>';
	}

	document.getElementById('vendorDetailBody').innerHTML =
		'<div class="vendor-detail-hero d-flex align-items-center justify-content-between flex-wrap gap-3">'
		+ '<div class="d-flex align-items-center gap-3">'
		+ '<div class="vendor-detail-avatar"><img src="' + escapeHtml(primaryImg) + '" style="object-fit:contain;" alt="Logo" onerror="this.src=\'/assets/img/company/company-01.svg\'"></div>'
		+ '<div>'
		+ '<h4 class="text-white fw-bold mb-1" style="font-size: 1.2rem;">' + escapeHtml(v.companyName) + '</h4>'
		+ '<div class="small" style="color: #cbd5e1;"><i class="ti ti-user me-1"></i>Customer: ' + escapeHtml(v.clientName) + '</div>'
		+ '</div>'
		+ '</div>'
		+ '<div class="d-flex align-items-center gap-2">'
		+ statusBadge
		+ '<button type="button" class="vendor-close-btn" data-bs-dismiss="modal" aria-label="Close"><i class="ti ti-x"></i></button>'
		+ '</div>'
		+ '</div>'

		+ '<div class="p-3 px-4">'
		+ bannerHtml
		+ '<div class="row g-2 mb-3">'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-building-store"></i></span><div><span class="detail-tile-label">Company Name</span><span class="detail-tile-val">' + escapeHtml(v.companyName) + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-user"></i></span><div><span class="detail-tile-label">Customer Name</span><span class="detail-tile-val">' + escapeHtml(v.clientName) + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-phone"></i></span><div><span class="detail-tile-label">Contact No</span><span class="detail-tile-val">' + escapeHtml(v.contactNo) + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-mail"></i></span><div><span class="detail-tile-label">Email ID</span><span class="detail-tile-val">' + escapeHtml(v.emailId) + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-receipt-tax"></i></span><div><span class="detail-tile-label">GST No</span><span class="detail-tile-val">' + escapeHtml(v.gstNo || 'Not provided') + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-world"></i></span><div><span class="detail-tile-label">Website URL</span><span class="detail-tile-val">' + escapeHtml(v.websiteUrl || 'Not provided') + '</span></div></div></div>'
		+ '<div class="col-12"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-map-pin"></i></span><div><span class="detail-tile-label">Address</span><span class="detail-tile-val">' + escapeHtml(v.address || 'Not provided') + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-calendar-plus"></i></span><div><span class="detail-tile-label">Created At</span><span class="detail-tile-val">' + escapeHtml(formatDateTime(v.createdAt)) + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-clock-edit"></i></span><div><span class="detail-tile-label">Updated At</span><span class="detail-tile-val">' + escapeHtml(formatDateTime(v.updatedAt)) + '</span></div></div></div>'
		+ '<div class="col-12"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-history"></i></span><div><span class="detail-tile-label">Last Updated Fields</span><div class="detail-tile-val mt-1">' + renderUpdatedFieldBadges(v.lastUpdatedFields) + '</div></div></div></div>'
		+ '</div>'

		+ '<div>'
		+ '<div class="d-flex align-items-center justify-content-between mb-2">'
		+ '<span class="fw-bold small text-dark"><i class="ti ti-photo text-primary me-1"></i>Additional Photos (' + photos.length + ')</span>'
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
	revokeSingleMediaUrl('edit', 'logo');
	revokeSingleMediaUrl('edit', 'banner');
	revokeNewPhotoUrls('edit');

	document.getElementById('editVendorId').value = v.id;
	document.getElementById('editModalSubtitle').textContent = 'Editing ' + v.companyName + ' (' + v.clientName + ')';
	document.getElementById('editCompanyName').value = v.companyName;
	document.getElementById('editClientName').value = v.clientName;
	document.getElementById('editContactNo').value = v.contactNo;
	document.getElementById('editEmailId').value = v.emailId;
	document.getElementById('editGstNo').value = v.gstNo || '';
	document.getElementById('editWebsiteUrl').value = v.websiteUrl || '';
	document.getElementById('editAddress').value = v.address || '';
	document.getElementById('editVendorStatus').value = v.status;

	modalSingleMedia.edit.logo = v.logoUrl ? { type: 'existing', url: v.logoUrl } : null;
	modalSingleMedia.edit.banner = v.bannerUrl ? { type: 'existing', url: v.bannerUrl } : null;
	modalPhotos.edit = (v.photos || []).map(function (url) {
		return { type: 'existing', url: url };
	});

	document.getElementById('editPhotoWarning').classList.add('d-none');
	renderSingleImage('edit', 'logo');
	renderSingleImage('edit', 'banner');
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
	currentPage = 1;
	fetchVendors();
}

async function exportVendors(type) {
	var params = new URLSearchParams({
		search: document.getElementById('vendorSearchInput').value.trim(),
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
		var fallbackName = type === 'pdf' ? 'vendors_report.pdf' : 'vendors_report.xlsx';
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