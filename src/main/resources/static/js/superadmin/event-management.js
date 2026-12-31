var API_BASE = '/api/superadmin/events';

// Pagination settings
var PAGE_SIZE = 10;
var currentPage = 1;

// Validation Regexes
var PHONE_REGEX = /^(?:\+91|91)?[6-9]\d{9}$/;
var CODE_REGEX = /^[A-Za-z0-9_-]{3,24}$/;

var eventsList = [];
var pendingDeleteEventId = null;
var activeDetailEventId = null;

function getAuthHeaders(isJson) {
	var headers = {};
	var token = sessionStorage.getItem('accessToken');
	if (token) headers['Authorization'] = 'Bearer ' + token;
	if (isJson) headers['Content-Type'] = 'application/json';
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

function generateNextEventCode() {
	var year = new Date().getFullYear();
	var prefix = 'EVT-' + year + '-';
	var maxSeq = 0;

	eventsList.forEach(function (e) {
		var code = (e.eventCode || '').toUpperCase();
		if (code.indexOf(prefix) === 0) {
			var num = parseInt(code.substring(prefix.length), 10);
			if (!isNaN(num) && num > maxSeq) maxSeq = num;
		}
	});

	return prefix + String(maxSeq + 1).padStart(3, '0');
}

function renderUpdatedFieldBadges(fields) {
	if (!fields || !fields.length) {
		return '<span class="text-muted fw-normal">No updates yet</span>';
	}
	return fields.map(function (field) {
		return '<span class="badge bg-primary-transparent text-primary me-1 mb-1">' + escapeHtml(field) + '</span>';
	}).join('');
}

async function fetchEvents() {
	var tbody = document.getElementById('eventsTableBody');
	tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-4">Loading events...</td></tr>';

	try {
		var response = await fetch(API_BASE, {
			method: 'GET',
			headers: getAuthHeaders(false),
			credentials: 'same-origin'
		});
		if (handleUnauthorized(response)) return;

		var result = await response.json();
		if (!response.ok || !result.success) {
			tbody.innerHTML = '<tr><td colspan="5" class="text-center text-danger py-4">'
				+ escapeHtml((result && result.message) ? result.message : 'Failed to load events.')
				+ '</td></tr>';
			renderEventPagination(0, 1, 0, 0);
			return;
		}

		eventsList = (result.data && result.data.events) ? result.data.events : [];
		renderEventsTable();
	} catch (err) {
		console.error('Error loading events:', err);
		tbody.innerHTML = '<tr><td colspan="5" class="text-center text-danger py-4">Unable to connect to server.</td></tr>';
		renderEventPagination(0, 1, 0, 0);
	}
}

document.addEventListener('DOMContentLoaded', function () {
	['add-event', 'edit-event', 'view-event', 'delete-modal'].forEach(function (id) {
		var el = document.getElementById(id);
		if (el) document.body.appendChild(el);
	});

	fetchEvents();

	bindEventFormValidation('add');
	bindEventFormValidation('edit');

	// Auto-suggest next unique Event Code when Add modal opens
	document.getElementById('add-event').addEventListener('show.bs.modal', function () {
		var codeInput = document.getElementById('addEventCode');
		if (!codeInput.value.trim()) {
			codeInput.value = generateNextEventCode();
		}
	});

	// Clean reset on Add modal close
	document.getElementById('add-event').addEventListener('hidden.bs.modal', function () {
		document.getElementById('addEventForm').reset();
		clearEventValidationState('add');
	});

	// View -> Edit shortcut
	document.getElementById('detailToEditEventBtn').addEventListener('click', function () {
		if (activeDetailEventId === null) return;
		var instance = bootstrap.Modal.getInstance(document.getElementById('view-event'));
		if (instance) instance.hide();
		setTimeout(function () {
			openEditEvent(activeDetailEventId);
		}, 180);
	});

	document.getElementById('eventSearchInput').addEventListener('input', function () { currentPage = 1; renderEventsTable(); });
	document.getElementById('statusFilter').addEventListener('change', function () { currentPage = 1; renderEventsTable(); });
	document.getElementById('sortFilter').addEventListener('change', function () { currentPage = 1; renderEventsTable(); });

	document.getElementById('select-all').addEventListener('change', function () {
		var checked = this.checked;
		document.querySelectorAll('#eventsTableBody .row-check').forEach(function (cb) {
			cb.checked = checked;
		});
	});

	// Add Event Submit -> POST /api/superadmin/events
	document.getElementById('addEventForm').addEventListener('submit', async function (e) {
		e.preventDefault();
		if (!validateEventForm('add', null)) return;

		var submitBtn = this.querySelector('button[type="submit"]');
		submitBtn.disabled = true;

		var payload = {
			eventName: document.getElementById('addEventName').value.trim(),
			eventCode: document.getElementById('addEventCode').value.trim().toUpperCase(),
			coordinator: document.getElementById('addCoordinator').value.trim(),
			contactNo: document.getElementById('addContactNo').value.trim(),
			status: document.getElementById('addEventStatus').value,
			description: document.getElementById('addDescription').value.trim()
		};

		try {
			var response = await fetch(API_BASE, {
				method: 'POST',
				headers: getAuthHeaders(true),
				credentials: 'same-origin',
				body: JSON.stringify(payload)
			});
			if (handleUnauthorized(response)) return;

			var result = await response.json();
			if (!response.ok || !result.success) {
				handleServerValidationError('add', (result && result.message) ? result.message : 'Failed to create event.');
				return;
			}

			bootstrap.Modal.getInstance(document.getElementById('add-event')).hide();
			currentPage = 1;
			await fetchEvents();
		} catch (err) {
			console.error('Create event failed:', err);
			alert('Unable to connect to server. Please try again.');
		} finally {
			submitBtn.disabled = false;
		}
	});

	// Edit Event Submit -> PUT /api/superadmin/events/{id}
	document.getElementById('editEventForm').addEventListener('submit', async function (e) {
		e.preventDefault();
		var id = Number(document.getElementById('editEventId').value);
		if (!validateEventForm('edit', id)) return;

		var submitBtn = this.querySelector('button[type="submit"]');
		submitBtn.disabled = true;

		var payload = {
			eventName: document.getElementById('editEventName').value.trim(),
			eventCode: document.getElementById('editEventCode').value.trim().toUpperCase(),
			coordinator: document.getElementById('editCoordinator').value.trim(),
			contactNo: document.getElementById('editContactNo').value.trim(),
			status: document.getElementById('editEventStatus').value,
			description: document.getElementById('editDescription').value.trim()
		};

		try {
			var response = await fetch(API_BASE + '/' + id, {
				method: 'PUT',
				headers: getAuthHeaders(true),
				credentials: 'same-origin',
				body: JSON.stringify(payload)
			});
			if (handleUnauthorized(response)) return;

			var result = await response.json();
			if (!response.ok || !result.success) {
				handleServerValidationError('edit', (result && result.message) ? result.message : 'Failed to update event.');
				return;
			}

			bootstrap.Modal.getInstance(document.getElementById('edit-event')).hide();
			await fetchEvents();
		} catch (err) {
			console.error('Update event failed:', err);
			alert('Unable to connect to server. Please try again.');
		} finally {
			submitBtn.disabled = false;
		}
	});

	// Delete Confirm -> DELETE /api/superadmin/events/{id}
	document.getElementById('confirmDeleteEventBtn').addEventListener('click', async function () {
		if (pendingDeleteEventId === null) return;

		var btn = this;
		btn.disabled = true;

		try {
			var response = await fetch(API_BASE + '/' + pendingDeleteEventId, {
				method: 'DELETE',
				headers: getAuthHeaders(false),
				credentials: 'same-origin'
			});
			if (handleUnauthorized(response)) return;

			var result = await response.json();
			if (!response.ok || !result.success) {
				alert((result && result.message) ? result.message : 'Failed to delete event.');
				return;
			}

			pendingDeleteEventId = null;
			bootstrap.Modal.getInstance(document.getElementById('delete-modal')).hide();
			await fetchEvents();
		} catch (err) {
			console.error('Delete event failed:', err);
			alert('Unable to connect to server. Please try again.');
		} finally {
			btn.disabled = false;
		}
	});
});

function handleServerValidationError(prefix, msg) {
	var lower = msg.toLowerCase();
	if (lower.includes('name')) {
		setFieldValidity(document.getElementById(prefix + 'EventName'), prefix + 'EventNameError', false, msg);
	} else if (lower.includes('code')) {
		setFieldValidity(document.getElementById(prefix + 'EventCode'), prefix + 'EventCodeError', false, msg);
	} else if (lower.includes('mobile') || lower.includes('contact')) {
		setFieldValidity(document.getElementById(prefix + 'ContactNo'), prefix + 'ContactNoError', false, msg);
	} else {
		alert(msg);
	}
}

// ==================== VALIDATION ====================

function bindEventFormValidation(prefix) {
	var nameInput  = document.getElementById(prefix + 'EventName');
	var codeInput  = document.getElementById(prefix + 'EventCode');
	var phoneInput = document.getElementById(prefix + 'ContactNo');

	nameInput.addEventListener('input', function () {
		var excludeId = prefix === 'edit' ? Number(document.getElementById('editEventId').value) : null;
		validateEventName(prefix, excludeId);
	});

	codeInput.addEventListener('input', function () {
		this.value = this.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '');
		var excludeId = prefix === 'edit' ? Number(document.getElementById('editEventId').value) : null;
		validateEventCode(prefix, excludeId);
	});

	phoneInput.addEventListener('input', function () {
		this.value = this.value.replace(/[^0-9+\-\s]/g, '');
		validateOptionalContact(prefix);
	});
	phoneInput.addEventListener('blur', function () {
		validateOptionalContact(prefix);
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

function validateEventName(prefix, excludeId) {
	var inputEl = document.getElementById(prefix + 'EventName');
	var val = inputEl.value.trim();
	if (val.length < 3) {
		return setFieldValidity(inputEl, prefix + 'EventNameError', false, 'Event Name must be at least 3 characters.');
	}
	var duplicate = eventsList.some(function (e) {
		return (e.eventName || '').toLowerCase() === val.toLowerCase() && e.id !== excludeId;
	});
	if (duplicate) {
		return setFieldValidity(inputEl, prefix + 'EventNameError', false, 'An event with this name already exists.');
	}
	return setFieldValidity(inputEl, prefix + 'EventNameError', true, '');
}

function validateEventCode(prefix, excludeId) {
	var inputEl = document.getElementById(prefix + 'EventCode');
	var val = inputEl.value.trim().toUpperCase();
	if (!val || !CODE_REGEX.test(val)) {
		return setFieldValidity(inputEl, prefix + 'EventCodeError', false, 'Use 3-24 chars (A-Z, 0-9, -, _).');
	}
	var duplicate = eventsList.some(function (e) {
		return (e.eventCode || '').toUpperCase() === val && e.id !== excludeId;
	});
	if (duplicate) {
		return setFieldValidity(inputEl, prefix + 'EventCodeError', false, 'This Event Code is already used.');
	}
	return setFieldValidity(inputEl, prefix + 'EventCodeError', true, '');
}

function validateOptionalContact(prefix) {
	var inputEl = document.getElementById(prefix + 'ContactNo');
	var raw = inputEl.value.trim();
	if (!raw) {
		inputEl.classList.remove('is-valid', 'is-invalid');
		return true;
	}
	var cleaned = raw.replace(/[\s\-]/g, '');
	return setFieldValidity(inputEl, prefix + 'ContactNoError', PHONE_REGEX.test(cleaned), 'Enter a valid 10-digit mobile number.');
}

function validateEventForm(prefix, excludeId) {
	var okName = validateEventName(prefix, excludeId);
	var okCode = validateEventCode(prefix, excludeId);
	var okContact = validateOptionalContact(prefix);

	return okName && okCode && okContact;
}

function clearEventValidationState(prefix) {
	['EventName', 'EventCode', 'ContactNo'].forEach(function (field) {
		var el = document.getElementById(prefix + field);
		if (el) el.classList.remove('is-valid', 'is-invalid');
	});
}

// ==================== TABLE, PAGINATION & MODALS ====================

function renderStatusBadge(status) {
	if (status === 'Active') {
		return '<span class="badge badge-success d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Active</span>';
	}
	if (status === 'Upcoming') {
		return '<span class="badge bg-info text-white d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Upcoming</span>';
	}
	if (status === 'Completed') {
		return '<span class="badge bg-secondary d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Completed</span>';
	}
	return '<span class="badge badge-danger d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Cancelled</span>';
}

function updateEventStats() {
	document.getElementById('statTotalEvents').textContent     = eventsList.length;
	document.getElementById('statActiveEvents').textContent    = eventsList.filter(function (e) { return e.status === 'Active'; }).length;
	document.getElementById('statUpcomingEvents').textContent  = eventsList.filter(function (e) { return e.status === 'Upcoming'; }).length;
	document.getElementById('statCompletedEvents').textContent = eventsList.filter(function (e) { return e.status === 'Completed'; }).length;
}

function renderEventsTable() {
	updateEventStats();

	var query  = document.getElementById('eventSearchInput').value.trim().toLowerCase();
	var status = document.getElementById('statusFilter').value;
	var sortBy = document.getElementById('sortFilter').value;

	var filtered = eventsList.filter(function (e) {
		var matchesSearch = (e.eventName || '').toLowerCase().includes(query)
			|| (e.eventCode || '').toLowerCase().includes(query)
			|| (e.coordinator || '').toLowerCase().includes(query)
			|| (e.contactNo || '').toLowerCase().includes(query)
			|| (e.description || '').toLowerCase().includes(query);
		var matchesStatus = status === 'ALL' || e.status === status;
		return matchesSearch && matchesStatus;
	});

	if (sortBy === 'ASC') {
		filtered.sort(function (a, b) { return a.eventName.localeCompare(b.eventName); });
	} else if (sortBy === 'DESC') {
		filtered.sort(function (a, b) { return b.eventName.localeCompare(a.eventName); });
	}

	var selectAllEl = document.getElementById('select-all');
	if (selectAllEl) selectAllEl.checked = false;

	var totalItems = filtered.length;
	var totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
	if (currentPage > totalPages) currentPage = totalPages;
	if (currentPage < 1) currentPage = 1;

	var tbody = document.getElementById('eventsTableBody');
	if (!totalItems) {
		tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-4">No events found.</td></tr>';
		renderEventPagination(0, 1, 0, 0);
		return;
	}

	var startIndex = (currentPage - 1) * PAGE_SIZE;
	var pageItems = filtered.slice(startIndex, startIndex + PAGE_SIZE);

	tbody.innerHTML = pageItems.map(function (e) {
		var coordHtml = e.coordinator
			? '<div class="fw-medium">' + escapeHtml(e.coordinator) + '</div>'
				+ (e.contactNo ? '<small class="text-muted">' + escapeHtml(e.contactNo) + '</small>' : '')
			: '<span class="text-muted small">Not assigned</span>';

		return '<tr>'
			+ '<td><div class="form-check form-check-md"><input class="form-check-input row-check" type="checkbox"></div></td>'
			+ '<td><div class="d-flex align-items-center gap-2">'
			+ '<span class="evt-icon-badge"><i class="ti ti-calendar-event"></i></span>'
			+ '<div><a href="javascript:void(0);" class="fw-semibold text-dark d-block" onclick="openViewEvent(' + e.id + ')">' + escapeHtml(e.eventName) + '</a>'
			+ '<span class="evt-code-tag">' + escapeHtml(e.eventCode) + '</span></div>'
			+ '</div></td>'
			+ '<td>' + coordHtml + '</td>'
			+ '<td>' + renderStatusBadge(e.status) + '</td>'
			+ '<td class="text-end"><div class="d-inline-flex align-items-center gap-1">'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-view" title="View Details" onclick="openViewEvent(' + e.id + ')"><i class="ti ti-eye"></i></a>'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-edit" title="Edit Event" onclick="openEditEvent(' + e.id + ')"><i class="ti ti-edit"></i></a>'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-delete" title="Delete Event" onclick="openDeleteEvent(' + e.id + ')"><i class="ti ti-trash"></i></a>'
			+ '</div></td>'
			+ '</tr>';
	}).join('');

	renderEventPagination(totalItems, totalPages, startIndex, pageItems.length);
}

function renderEventPagination(totalItems, totalPages, startIndex, visibleCount) {
	var infoEl = document.getElementById('eventPaginationInfo');
	var controlsEl = document.getElementById('eventPaginationControls');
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
		+ '<a class="page-link" href="javascript:void(0);" onclick="goToEventPage(' + (currentPage - 1) + ')"'
		+ (currentPage <= 1 ? ' tabindex="-1" aria-disabled="true"' : '') + '>Prev</a></li>';

	for (var p = 1; p <= totalPages; p++) {
		if (totalPages <= 7 || p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1) {
			html += '<li class="page-item ' + (p === currentPage ? 'active' : '') + '">'
				+ '<a class="page-link" href="javascript:void(0);" onclick="goToEventPage(' + p + ')">' + p + '</a></li>';
		} else if (p === 2 && currentPage > 3) {
			html += '<li class="page-item disabled"><span class="page-link">...</span></li>';
		} else if (p === totalPages - 1 && currentPage < totalPages - 2) {
			html += '<li class="page-item disabled"><span class="page-link">...</span></li>';
		}
	}

	html += '<li class="page-item ' + (currentPage >= totalPages ? 'disabled' : '') + '">'
		+ '<a class="page-link" href="javascript:void(0);" onclick="goToEventPage(' + (currentPage + 1) + ')"'
		+ (currentPage >= totalPages ? ' tabindex="-1" aria-disabled="true"' : '') + '>Next</a></li>';

	controlsEl.innerHTML = html;
}

function goToEventPage(page) {
	if (page < 1) return;
	currentPage = page;
	renderEventsTable();
}

function openViewEvent(id) {
	var e = eventsList.find(function (item) { return item.id === id; });
	if (!e) return;

	activeDetailEventId = id;

	var heroBadgeClass = e.status === 'Active' ? 'bg-success'
		: (e.status === 'Upcoming' ? 'bg-info'
		: (e.status === 'Completed' ? 'bg-secondary' : 'bg-danger'));

	document.getElementById('viewEventBody').innerHTML =
		'<div class="evt-detail-hero d-flex align-items-center justify-content-between flex-wrap gap-3">'
		+ '<div class="d-flex align-items-center gap-3">'
		+ '<div class="evt-detail-avatar"><i class="ti ti-calendar-event"></i></div>'
		+ '<div>'
		+ '<h4 class="text-white fw-bold mb-1" style="font-size: 1.18rem;">' + escapeHtml(e.eventName) + '</h4>'
		+ '<div class="small" style="color: #cbd5e1;">' + escapeHtml(e.eventCode) + '</div>'
		+ '</div>'
		+ '</div>'
		+ '<div class="d-flex align-items-center gap-2">'
		+ '<span class="badge ' + heroBadgeClass + ' px-3 py-2 rounded-pill">' + escapeHtml(e.status) + '</span>'
		+ '<button type="button" class="evt-close-btn" data-bs-dismiss="modal" aria-label="Close"><i class="ti ti-x"></i></button>'
		+ '</div>'
		+ '</div>'

		+ '<div class="p-3 px-4">'
		+ '<div class="row g-2 mb-3">'
		+ '<div class="col-md-4"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-hash"></i></span><div><span class="detail-tile-label">Event Code</span><span class="detail-tile-val">' + escapeHtml(e.eventCode) + '</span></div></div></div>'
		+ '<div class="col-md-4"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-user-check"></i></span><div><span class="detail-tile-label">Coordinator</span><span class="detail-tile-val">' + escapeHtml(e.coordinator || 'Not assigned') + '</span></div></div></div>'
		+ '<div class="col-md-4"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-phone"></i></span><div><span class="detail-tile-label">Contact No</span><span class="detail-tile-val">' + escapeHtml(e.contactNo || 'Not provided') + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-calendar-plus"></i></span><div><span class="detail-tile-label">Created At</span><span class="detail-tile-val">' + escapeHtml(formatDateTime(e.createdAt)) + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-clock-edit"></i></span><div><span class="detail-tile-label">Updated At</span><span class="detail-tile-val">' + escapeHtml(formatDateTime(e.updatedAt)) + '</span></div></div></div>'
		+ '<div class="col-12"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-history"></i></span><div><span class="detail-tile-label">Last Updated Fields</span><div class="detail-tile-val mt-1">' + renderUpdatedFieldBadges(e.lastUpdatedFields) + '</div></div></div></div>'
		+ '</div>'

		+ '<div class="evt-desc-box">'
		+ '<div class="small fw-bold text-dark mb-1"><i class="ti ti-file-description text-primary me-1"></i>Event Description</div>'
		+ '<div class="small text-muted">' + escapeHtml(e.description || 'No description provided.') + '</div>'
		+ '</div>'
		+ '</div>';

	new bootstrap.Modal(document.getElementById('view-event')).show();
}

function openEditEvent(id) {
	var e = eventsList.find(function (item) { return item.id === id; });
	if (!e) return;

	clearEventValidationState('edit');
	document.getElementById('editEventId').value = e.id;
	document.getElementById('editEventSubtitle').textContent = 'Editing ' + e.eventName + ' (' + e.eventCode + ')';
	document.getElementById('editEventName').value = e.eventName;
	document.getElementById('editEventCode').value = e.eventCode;
	document.getElementById('editCoordinator').value = e.coordinator || '';
	document.getElementById('editContactNo').value = e.contactNo || '';
	document.getElementById('editEventStatus').value = e.status;
	document.getElementById('editDescription').value = e.description || '';

	new bootstrap.Modal(document.getElementById('edit-event')).show();
}

function openDeleteEvent(id) {
	var e = eventsList.find(function (item) { return item.id === id; });
	if (!e) return;
	pendingDeleteEventId = id;
	document.getElementById('deleteEventName').textContent = e.eventName;
	new bootstrap.Modal(document.getElementById('delete-modal')).show();
}

function resetEventFilters() {
	document.getElementById('eventSearchInput').value = '';
	document.getElementById('statusFilter').value = 'ALL';
	document.getElementById('sortFilter').value = 'RECENT';
	currentPage = 1;
	fetchEvents();
}

async function exportEvents(type) {
	var params = new URLSearchParams({
		search: document.getElementById('eventSearchInput').value.trim(),
		status: document.getElementById('statusFilter').value,
		sort: document.getElementById('sortFilter').value
	});

	var endpoint = API_BASE + '/export/' + (type === 'pdf' ? 'pdf' : 'excel') + '?' + params.toString();

	try {
		var response = await fetch(endpoint, {
			method: 'GET',
			headers: getAuthHeaders(false),
			credentials: 'same-origin'
		});
		if (handleUnauthorized(response)) return;

		if (!response.ok) {
			alert('Failed to export ' + type.toUpperCase() + ' report.');
			return;
		}

		var blob = await response.blob();
		var fallbackName = type === 'pdf' ? 'events_report.pdf' : 'events_report.xlsx';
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