var API_BASE = '/api/superadmin/events';
var EVENTS_CACHE_KEY = 'zielotech_events_cache_v1';

var PAGE_SIZE = 10;
var currentPage = 1;

var PHONE_REGEX = /^(?:\+91|91)?[6-9]\d{9}$/;
var CODE_REGEX = /^[A-Za-z0-9_-]{3,24}$/;

var eventsList = [];
var pendingDeleteEventId = null;
var evtToastTimer = null;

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

function showEventToast(msg) {
	var wrap = document.getElementById('evtToastWrap');
	var label = document.getElementById('evtToastMsg');
	if (!wrap || !label) return;
	label.textContent = msg;
	wrap.classList.remove('d-none');
	clearTimeout(evtToastTimer);
	evtToastTimer = setTimeout(function () { wrap.classList.add('d-none'); }, 2600);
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
		try { localStorage.setItem(EVENTS_CACHE_KEY, JSON.stringify(eventsList)); } catch (e) { /* ignore */ }
		renderEventsTable();
	} catch (err) {
		console.error('Error loading events:', err);
		tbody.innerHTML = '<tr><td colspan="5" class="text-center text-danger py-4">Unable to connect to server.</td></tr>';
		renderEventPagination(0, 1, 0, 0);
	}
}

document.addEventListener('DOMContentLoaded', function () {
	['edit-event', 'delete-modal', 'evtToastWrap'].forEach(function (id) {
		var el = document.getElementById(id);
		if (el) document.body.appendChild(el);
	});

	fetchEvents();
	bindEditFormValidation();

	document.getElementById('eventSearchInput').addEventListener('input', function () { currentPage = 1; renderEventsTable(); });
	document.getElementById('statusFilter').addEventListener('change', function () { currentPage = 1; renderEventsTable(); });
	document.getElementById('sortFilter').addEventListener('change', function () { currentPage = 1; renderEventsTable(); });

	document.getElementById('select-all').addEventListener('change', function () {
		var checked = this.checked;
		document.querySelectorAll('#eventsTableBody .row-check').forEach(function (cb) { cb.checked = checked; });
	});

	// Edit Event Submit -> PUT /api/superadmin/events/{id}
	document.getElementById('editEventForm').addEventListener('submit', async function (e) {
		e.preventDefault();
		var id = Number(document.getElementById('editEventId').value);
		if (!validateEditForm(id)) return;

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
				handleServerValidationError((result && result.message) ? result.message : 'Failed to update event.');
				return;
			}

			bootstrap.Modal.getInstance(document.getElementById('edit-event')).hide();
			await fetchEvents();
			showEventToast('Event updated successfully');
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
			showEventToast('Event deleted');
		} catch (err) {
			console.error('Delete event failed:', err);
			alert('Unable to connect to server. Please try again.');
		} finally {
			btn.disabled = false;
		}
	});
});

// ==================== INLINE ACTIVE / INACTIVE TOGGLE ====================

async function toggleEventActiveStatus(id, isChecked) {
	var e = eventsList.find(function (item) { return String(item.id) === String(id); });
	if (!e) return;

	var nextStatus = isChecked ? 'Active' : 'Inactive';
	var payload = {
		eventName: e.eventName,
		eventCode: e.eventCode,
		coordinator: e.coordinator || '',
		contactNo: e.contactNo || '',
		status: nextStatus,
		description: e.description || ''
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
			alert((result && result.message) ? result.message : 'Could not update status.');
			renderEventsTable();
			return;
		}
		e.status = nextStatus;
		try { localStorage.setItem(EVENTS_CACHE_KEY, JSON.stringify(eventsList)); } catch (err) { /* ignore */ }
		renderEventsTable();
		showEventToast(e.eventName + ' marked as ' + nextStatus);
	} catch (err) {
		console.error('Status toggle failed:', err);
		renderEventsTable();
	}
}

// ==================== VALIDATION ====================

function bindEditFormValidation() {
	var nameInput  = document.getElementById('editEventName');
	var codeInput  = document.getElementById('editEventCode');
	var phoneInput = document.getElementById('editContactNo');

	nameInput.addEventListener('input', function () {
		validateEventName(Number(document.getElementById('editEventId').value));
	});
	codeInput.addEventListener('input', function () {
		this.value = this.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '');
		validateEventCode(Number(document.getElementById('editEventId').value));
	});
	phoneInput.addEventListener('input', function () {
		this.value = this.value.replace(/[^0-9+\-\s]/g, '');
		validateOptionalContact();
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

function validateEventName(excludeId) {
	var inputEl = document.getElementById('editEventName');
	var val = inputEl.value.trim();
	if (val.length < 3) return setFieldValidity(inputEl, 'editEventNameError', false, 'Event Name must be at least 3 characters.');
	var dup = eventsList.some(function (e) { return (e.eventName || '').toLowerCase() === val.toLowerCase() && e.id !== excludeId; });
	if (dup) return setFieldValidity(inputEl, 'editEventNameError', false, 'An event with this name already exists.');
	return setFieldValidity(inputEl, 'editEventNameError', true, '');
}

function validateEventCode(excludeId) {
	var inputEl = document.getElementById('editEventCode');
	var val = inputEl.value.trim().toUpperCase();
	if (!val || !CODE_REGEX.test(val)) return setFieldValidity(inputEl, 'editEventCodeError', false, 'Use 3-24 chars (A-Z, 0-9, -, _).');
	var dup = eventsList.some(function (e) { return (e.eventCode || '').toUpperCase() === val && e.id !== excludeId; });
	if (dup) return setFieldValidity(inputEl, 'editEventCodeError', false, 'This Event Code is already used.');
	return setFieldValidity(inputEl, 'editEventCodeError', true, '');
}

function validateOptionalContact() {
	var inputEl = document.getElementById('editContactNo');
	var raw = inputEl.value.trim();
	if (!raw) { inputEl.classList.remove('is-valid', 'is-invalid'); return true; }
	return setFieldValidity(inputEl, 'editContactNoError', PHONE_REGEX.test(raw.replace(/[\s\-]/g, '')), 'Enter a valid 10-digit mobile number.');
}

function validateEditForm(excludeId) {
	return validateEventName(excludeId) && validateEventCode(excludeId) && validateOptionalContact();
}

function handleServerValidationError(msg) {
	var lower = msg.toLowerCase();
	if (lower.includes('name')) setFieldValidity(document.getElementById('editEventName'), 'editEventNameError', false, msg);
	else if (lower.includes('code')) setFieldValidity(document.getElementById('editEventCode'), 'editEventCodeError', false, msg);
	else if (lower.includes('mobile') || lower.includes('contact')) setFieldValidity(document.getElementById('editContactNo'), 'editContactNoError', false, msg);
	else alert(msg);
}

// ==================== TABLE & PAGINATION ====================

function renderStatusBadge(status) {
	if (status === 'Active')    return '<span class="badge badge-success d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Active</span>';
	if (status === 'Upcoming')  return '<span class="badge bg-info text-white d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Upcoming</span>';
	if (status === 'Completed') return '<span class="badge bg-secondary d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Completed</span>';
	if (status === 'Inactive')  return '<span class="badge bg-warning text-dark d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Inactive</span>';
	return '<span class="badge badge-danger d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>' + escapeHtml(status || 'Cancelled') + '</span>';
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

	if (sortBy === 'ASC') filtered.sort(function (a, b) { return a.eventName.localeCompare(b.eventName); });
	else if (sortBy === 'DESC') filtered.sort(function (a, b) { return b.eventName.localeCompare(a.eventName); });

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
		var isActive = e.status === 'Active';
		var viewUrl = '/superadmin/events/view?id=' + encodeURIComponent(e.id);
		var coordHtml = e.coordinator
			? '<div class="fw-medium">' + escapeHtml(e.coordinator) + '</div>'
				+ (e.contactNo ? '<small class="text-muted">' + escapeHtml(e.contactNo) + '</small>' : '')
			: '<span class="text-muted small">Not assigned</span>';

		var toggleHtml = '<label class="evt-status-toggle me-2" title="Toggle Active / Inactive">'
			+ '<input type="checkbox" ' + (isActive ? 'checked' : '') + ' onchange="toggleEventActiveStatus(' + e.id + ', this.checked)">'
			+ '<span class="evt-toggle-slider"></span>'
			+ '</label>';

		return '<tr>'
			+ '<td><div class="form-check form-check-md"><input class="form-check-input row-check" type="checkbox"></div></td>'
			+ '<td><div class="d-flex align-items-center gap-2">'
			+ '<span class="evt-icon-badge"><i class="ti ti-calendar-event"></i></span>'
			+ '<div><a href="' + viewUrl + '" class="fw-semibold text-dark d-block">' + escapeHtml(e.eventName) + '</a>'
			+ '<span class="evt-code-tag">' + escapeHtml(e.eventCode) + '</span></div>'
			+ '</div></td>'
			+ '<td>' + coordHtml + '</td>'
			+ '<td>' + renderStatusBadge(e.status) + '</td>'
			+ '<td class="text-end"><div class="d-inline-flex align-items-center gap-1">'
			+ toggleHtml
			+ '<a href="' + viewUrl + '" class="action-btn action-btn-view" title="Open Event Workspace"><i class="ti ti-eye"></i></a>'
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

	infoEl.textContent = 'Showing ' + (startIndex + 1) + ' to ' + (startIndex + visibleCount) + ' of ' + totalItems + ' entries';
	var html = '<li class="page-item ' + (currentPage <= 1 ? 'disabled' : '') + '">'
		+ '<a class="page-link" href="javascript:void(0);" onclick="goToEventPage(' + (currentPage - 1) + ')">Prev</a></li>';

	for (var p = 1; p <= totalPages; p++) {
		if (totalPages <= 7 || p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1) {
			html += '<li class="page-item ' + (p === currentPage ? 'active' : '') + '">'
				+ '<a class="page-link" href="javascript:void(0);" onclick="goToEventPage(' + p + ')">' + p + '</a></li>';
		} else if ((p === 2 && currentPage > 3) || (p === totalPages - 1 && currentPage < totalPages - 2)) {
			html += '<li class="page-item disabled"><span class="page-link">...</span></li>';
		}
	}

	html += '<li class="page-item ' + (currentPage >= totalPages ? 'disabled' : '') + '">'
		+ '<a class="page-link" href="javascript:void(0);" onclick="goToEventPage(' + (currentPage + 1) + ')">Next</a></li>';
	controlsEl.innerHTML = html;
}

function goToEventPage(page) {
	if (page < 1) return;
	currentPage = page;
	renderEventsTable();
}

function openEditEvent(id) {
	var e = eventsList.find(function (item) { return String(item.id) === String(id); });
	if (!e) return;

	['editEventName', 'editEventCode', 'editContactNo'].forEach(function (fid) {
		var el = document.getElementById(fid);
		if (el) el.classList.remove('is-valid', 'is-invalid');
	});

	document.getElementById('editEventId').value = e.id;
	document.getElementById('editEventSubtitle').textContent = 'Editing ' + e.eventName + ' (' + e.eventCode + ')';
	document.getElementById('editEventName').value = e.eventName;
	document.getElementById('editEventCode').value = e.eventCode;
	document.getElementById('editCoordinator').value = e.coordinator || '';
	document.getElementById('editContactNo').value = e.contactNo || '';
	document.getElementById('editEventStatus').value = e.status;
	document.getElementById('editDescription').value = e.description || '';

	bootstrap.Modal.getOrCreateInstance(document.getElementById('edit-event')).show();
}

function openDeleteEvent(id) {
	var e = eventsList.find(function (item) { return String(item.id) === String(id); });
	if (!e) return;
	pendingDeleteEventId = id;
	document.getElementById('deleteEventName').textContent = e.eventName;
	bootstrap.Modal.getOrCreateInstance(document.getElementById('delete-modal')).show();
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
		var response = await fetch(endpoint, { method: 'GET', headers: getAuthHeaders(false), credentials: 'same-origin' });
		if (handleUnauthorized(response)) return;
		if (!response.ok) { alert('Failed to export ' + type.toUpperCase() + ' report.'); return; }

		var blob = await response.blob();
		var filename = type === 'pdf' ? 'events_report.pdf' : 'events_report.xlsx';
		var disposition = response.headers.get('Content-Disposition');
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
	return String(str === undefined || str === null ? '' : str)
		.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
