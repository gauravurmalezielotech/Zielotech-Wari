// Validation Regexes
var PHONE_REGEX = /^(?:\+91|91)?[6-9]\d{9}$/;
var CODE_REGEX = /^[A-Za-z0-9_-]{3,24}$/;

/*
var CATEGORY_META = {
	'Public / Yatra':     { icon: 'ti-flag',           css: 'cat-public' },
	'Government / ZP':    { icon: 'ti-building-bank',  css: 'cat-govt' },
	'Corporate / CSR':    { icon: 'ti-briefcase',      css: 'cat-csr' },
	'Operations / Drive': { icon: 'ti-truck-delivery', css: 'cat-drive' }
};
*/

// Mock data for frontend preview (replace with fetch('/api/v1/events') in backend phase)
var eventsList = [
	{
		id: 1,
		eventName: 'Jay Stambh Manavandana 2027',
		eventCode: 'EVT-2027-001',
		// category: 'Public / Yatra',
		region: 'Pune District, Maharashtra',
		startDate: '2026-12-30',
		endDate: '2027-01-03',
		coordinator: 'Rohan Deshmukh',
		contactNo: '+91 9823456701',
		status: 'Upcoming',
		description: 'Multi-zone sanitation deployment, live field tracking, and stakeholder reporting across Bhima Koregaon and adjoining routes.',
		createdAt: '15 Dec 2026, 10:00 AM',
		updatedAt: '22 Dec 2026, 02:30 PM',
		lastUpdatedFields: ['End Date', 'Description']
	},
	{
		id: 2,
		eventName: 'Alandi Kartiki Yatra 2026',
		eventCode: 'EVT-2026-014',
		// category: 'Public / Yatra',
		region: 'Alandi - Pune, Maharashtra',
		startDate: '2026-11-28',
		endDate: '2026-12-08',
		coordinator: 'Sneha Kulkarni',
		contactNo: '+91 9823044556',
		status: 'Completed',
		description: 'Complete mobile sanitation coverage and daily geo-tagged inspection compliance for Kartiki Wari.',
		createdAt: '10 Nov 2026, 09:15 AM',
		updatedAt: '09 Dec 2026, 06:00 PM',
		lastUpdatedFields: ['Status']
	},
	{
		id: 3,
		eventName: 'Pune ZP Clean Campus Drive',
		eventCode: 'EVT-2026-019',
		// category: 'Government / ZP',
		region: 'Haveli & Mulshi, Pune',
		startDate: '2026-12-20',
		endDate: '2026-12-28',
		coordinator: 'Amit Patil',
		contactNo: '+91 9823099001',
		status: 'Active',
		description: 'District-level Zilla Parishad sanitation monitoring and maintenance audit.',
		createdAt: '18 Dec 2026, 11:45 AM',
		updatedAt: '23 Dec 2026, 04:10 PM',
		lastUpdatedFields: ['Coordinator', 'Status']
	}
];

var pendingDeleteEventId = null;
var activeDetailEventId = null;

function formatDateTime(date) {
	var d = date || new Date();
	var datePart = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
	var timePart = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
	return datePart + ', ' + timePart;
}

function formatShortDate(isoDate) {
	if (!isoDate) return '-';
	var parts = isoDate.split('-');
	if (parts.length !== 3) return isoDate;
	var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
	if (isNaN(d.getTime())) return isoDate;
	return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function generateNextEventCode() {
	var year = new Date().getFullYear();
	var nextNum = String(eventsList.length + 1).padStart(3, '0');
	return 'EVT-' + year + '-' + nextNum;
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
	['add-event', 'edit-event', 'view-event', 'delete-modal'].forEach(function (id) {
		var el = document.getElementById(id);
		if (el) document.body.appendChild(el);
	});

	renderEventsTable();

	bindEventFormValidation('add');
	bindEventFormValidation('edit');

	// Auto-suggest next Event Code when Add modal opens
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

	document.getElementById('eventSearchInput').addEventListener('input', renderEventsTable);
	// document.getElementById('categoryFilter').addEventListener('change', renderEventsTable);
	document.getElementById('statusFilter').addEventListener('change', renderEventsTable);
	document.getElementById('sortFilter').addEventListener('change', renderEventsTable);

	document.getElementById('select-all').addEventListener('change', function () {
		var checked = this.checked;
		document.querySelectorAll('#eventsTableBody .row-check').forEach(function (cb) {
			cb.checked = checked;
		});
	});

	// Add Event Submit
	document.getElementById('addEventForm').addEventListener('submit', function (e) {
		e.preventDefault();
		if (!validateEventForm('add', null)) return;

		var nowFormatted = formatDateTime(new Date());
		var newEvent = {
			id: Date.now(),
			eventName: document.getElementById('addEventName').value.trim(),
			eventCode: document.getElementById('addEventCode').value.trim().toUpperCase(),
			// category: document.getElementById('addEventCategory').value,
			region: document.getElementById('addEventRegion').value.trim(),
			/*startDate: document.getElementById('addStartDate').value,
			endDate: document.getElementById('addEndDate').value,*/
			coordinator: document.getElementById('addCoordinator').value.trim(),
			contactNo: document.getElementById('addContactNo').value.trim(),
			status: document.getElementById('addEventStatus').value,
			description: document.getElementById('addDescription').value.trim(),
			createdAt: nowFormatted,
			updatedAt: nowFormatted,
			lastUpdatedFields: []
		};

		eventsList.unshift(newEvent);
		bootstrap.Modal.getInstance(document.getElementById('add-event')).hide();
		renderEventsTable();
	});

	// Edit Event Submit (tracks exact updated fields)
	document.getElementById('editEventForm').addEventListener('submit', function (e) {
		e.preventDefault();
		var id = Number(document.getElementById('editEventId').value);
		if (!validateEventForm('edit', id)) return;

		var evt = eventsList.find(function (item) { return item.id === id; });
		if (evt) {
			var nextName        = document.getElementById('editEventName').value.trim();
			var nextCode        = document.getElementById('editEventCode').value.trim().toUpperCase();
			// var nextCategory = document.getElementById('editEventCategory').value;
			var nextRegion      = document.getElementById('editEventRegion').value.trim();
			var nextStartDate   = document.getElementById('editStartDate').value;
			var nextEndDate     = document.getElementById('editEndDate').value;
			var nextCoordinator = document.getElementById('editCoordinator').value.trim();
			var nextContactNo   = document.getElementById('editContactNo').value.trim();
			var nextStatus      = document.getElementById('editEventStatus').value;
			var nextDescription = document.getElementById('editDescription').value.trim();

			var changedFields = [];
			if ((evt.eventName || '') !== nextName)           changedFields.push('Event Name');
			if ((evt.eventCode || '') !== nextCode)           changedFields.push('Event Code');
			// if ((evt.category || '') !== nextCategory)     changedFields.push('Category');
			if ((evt.region || '') !== nextRegion)            changedFields.push('Region');
			if ((evt.startDate || '') !== nextStartDate)      changedFields.push('Start Date');
			if ((evt.endDate || '') !== nextEndDate)          changedFields.push('End Date');
			if ((evt.coordinator || '') !== nextCoordinator)  changedFields.push('Coordinator');
			if ((evt.contactNo || '') !== nextContactNo)      changedFields.push('Contact No');
			if ((evt.status || '') !== nextStatus)            changedFields.push('Status');
			if ((evt.description || '') !== nextDescription)  changedFields.push('Description');

			evt.eventName   = nextName;
			evt.eventCode   = nextCode;
			// evt.category = nextCategory;
			evt.region      = nextRegion;
			evt.startDate   = nextStartDate;
			evt.endDate     = nextEndDate;
			evt.coordinator = nextCoordinator;
			evt.contactNo   = nextContactNo;
			evt.status      = nextStatus;
			evt.description = nextDescription;

			if (changedFields.length > 0) {
				evt.updatedAt = formatDateTime(new Date());
				evt.lastUpdatedFields = changedFields;
			}
		}

		bootstrap.Modal.getInstance(document.getElementById('edit-event')).hide();
		renderEventsTable();
	});

	// Delete Confirm
	document.getElementById('confirmDeleteEventBtn').addEventListener('click', function () {
		if (pendingDeleteEventId !== null) {
			eventsList = eventsList.filter(function (item) { return item.id !== pendingDeleteEventId; });
			pendingDeleteEventId = null;
			bootstrap.Modal.getInstance(document.getElementById('delete-modal')).hide();
			renderEventsTable();
		}
	});
});

// ==================== VALIDATION ====================

function bindEventFormValidation(prefix) {
	var nameInput  = document.getElementById(prefix + 'EventName');
	var codeInput  = document.getElementById(prefix + 'EventCode');
	// var catSelect = document.getElementById(prefix + 'EventCategory');
	var regInput   = document.getElementById(prefix + 'EventRegion');
	var startInput = document.getElementById(prefix + 'StartDate');
	var endInput   = document.getElementById(prefix + 'EndDate');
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

	/*
	catSelect.addEventListener('change', function () {
		setFieldValidity(catSelect, prefix + 'EventCategoryError', catSelect.value.length > 0, 'Please select a category.');
	});
	*/

	regInput.addEventListener('input', function () {
		setFieldValidity(regInput, prefix + 'EventRegionError', regInput.value.trim().length > 0, 'Region / District is required.');
	});

	startInput.addEventListener('change', function () {
		validateEventDates(prefix);
	});

	endInput.addEventListener('change', function () {
		validateEventDates(prefix);
	});

	phoneInput.addEventListener('input', function () {
		this.value = this.value.replace(/[^0-9+\-\s]/g, '');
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
		return e.eventName.toLowerCase() === val.toLowerCase() && e.id !== excludeId;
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
		return e.eventCode.toUpperCase() === val && e.id !== excludeId;
	});
	if (duplicate) {
		return setFieldValidity(inputEl, prefix + 'EventCodeError', false, 'This Event Code is already used.');
	}
	return setFieldValidity(inputEl, prefix + 'EventCodeError', true, '');
}

function validateEventDates(prefix) {
	var startEl = document.getElementById(prefix + 'StartDate');
	var endEl   = document.getElementById(prefix + 'EndDate');
	var okStart = setFieldValidity(startEl, prefix + 'StartDateError', startEl.value.length > 0, 'Start Date is required.');
	var okEnd = false;

	if (!endEl.value) {
		okEnd = setFieldValidity(endEl, prefix + 'EndDateError', false, 'End Date is required.');
	} else if (startEl.value && endEl.value < startEl.value) {
		okEnd = setFieldValidity(endEl, prefix + 'EndDateError', false, 'End Date cannot be before Start Date.');
	} else {
		okEnd = setFieldValidity(endEl, prefix + 'EndDateError', true, '');
	}
	return okStart && okEnd;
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
	/*
	var okCat = setFieldValidity(
		document.getElementById(prefix + 'EventCategory'),
		prefix + 'EventCategoryError',
		document.getElementById(prefix + 'EventCategory').value.length > 0,
		'Please select a category.'
	);
	*/
	var okRegion = setFieldValidity(
		document.getElementById(prefix + 'EventRegion'),
		prefix + 'EventRegionError',
		document.getElementById(prefix + 'EventRegion').value.trim().length > 0,
		'Region / District is required.'
	);
	var okDates = validateEventDates(prefix);
	var okContact = validateOptionalContact(prefix);

	return okName && okCode && okRegion && okDates && okContact;
}

function clearEventValidationState(prefix) {
	['EventName', 'EventCode', /* 'EventCategory', */ 'EventRegion', 'StartDate', 'EndDate', 'ContactNo'].forEach(function (field) {
		var el = document.getElementById(prefix + field);
		if (el) el.classList.remove('is-valid', 'is-invalid');
	});
}

// ==================== TABLE & MODALS ====================

/*
function renderCategoryPill(category) {
	var meta = CATEGORY_META[category] || { icon: 'ti-calendar-event', css: 'cat-public' };
	return '<span class="category-pill ' + meta.css + '"><i class="ti ' + meta.icon + '"></i>' + escapeHtml(category) + '</span>';
}
*/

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
	// var category = document.getElementById('categoryFilter').value;
	var status = document.getElementById('statusFilter').value;
	var sortBy = document.getElementById('sortFilter').value;

	var filtered = eventsList.filter(function (e) {
		var matchesSearch = e.eventName.toLowerCase().includes(query)
			|| e.eventCode.toLowerCase().includes(query)
			|| e.region.toLowerCase().includes(query)
			|| (e.coordinator || '').toLowerCase().includes(query);
		// var matchesCat = category === 'ALL' || e.category === category;
		var matchesStatus = status === 'ALL' || e.status === status;
		return matchesSearch && matchesStatus;
	});

	if (sortBy === 'ASC') {
		filtered.sort(function (a, b) { return a.eventName.localeCompare(b.eventName); });
	} else if (sortBy === 'DESC') {
		filtered.sort(function (a, b) { return b.eventName.localeCompare(a.eventName); });
	} else if (sortBy === 'START_ASC') {
		filtered.sort(function (a, b) { return (a.startDate || '').localeCompare(b.startDate || ''); });
	}

	var tbody = document.getElementById('eventsTableBody');
	if (!filtered.length) {
		tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">No events found.</td></tr>';
		return;
	}

	tbody.innerHTML = filtered.map(function (e) {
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
			// + '<td>' + renderCategoryPill(e.category) + '</td>'
			+ '<td><div class="fw-medium">' + escapeHtml(formatShortDate(e.startDate)) + '</div>'
			+ '<small class="text-muted">to ' + escapeHtml(formatShortDate(e.endDate)) + '</small></td>'
			+ '<td>' + escapeHtml(e.region) + '</td>'
			+ '<td>' + coordHtml + '</td>'
			+ '<td>' + renderStatusBadge(e.status) + '</td>'
			+ '<td class="text-end"><div class="d-inline-flex align-items-center gap-1">'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-view" title="View Details" onclick="openViewEvent(' + e.id + ')"><i class="ti ti-eye"></i></a>'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-edit" title="Edit Event" onclick="openEditEvent(' + e.id + ')"><i class="ti ti-edit"></i></a>'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-delete" title="Delete Event" onclick="openDeleteEvent(' + e.id + ')"><i class="ti ti-trash"></i></a>'
			+ '</div></td>'
			+ '</tr>';
	}).join('');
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
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-calendar-stats"></i></span><div><span class="detail-tile-label">Event Schedule</span><span class="detail-tile-val">' + escapeHtml(formatShortDate(e.startDate)) + ' &rarr; ' + escapeHtml(formatShortDate(e.endDate)) + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-map-pin"></i></span><div><span class="detail-tile-label">Region / District</span><span class="detail-tile-val">' + escapeHtml(e.region) + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-user-check"></i></span><div><span class="detail-tile-label">Coordinator</span><span class="detail-tile-val">' + escapeHtml(e.coordinator || 'Not assigned') + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-phone"></i></span><div><span class="detail-tile-label">Contact No</span><span class="detail-tile-val">' + escapeHtml(e.contactNo || 'Not provided') + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-calendar-plus"></i></span><div><span class="detail-tile-label">Created At</span><span class="detail-tile-val">' + escapeHtml(e.createdAt || '-') + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-clock-edit"></i></span><div><span class="detail-tile-label">Updated At</span><span class="detail-tile-val">' + escapeHtml(e.updatedAt || '-') + '</span></div></div></div>'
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
	// document.getElementById('editEventCategory').value = e.category;
	document.getElementById('editEventRegion').value = e.region;
	document.getElementById('editStartDate').value = e.startDate;
	document.getElementById('editEndDate').value = e.endDate;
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
	// document.getElementById('categoryFilter').value = 'ALL';
	document.getElementById('statusFilter').value = 'ALL';
	document.getElementById('sortFilter').value = 'RECENT';
	renderEventsTable();
}

function escapeHtml(str) {
	return String(str)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}
