var CP = null;
var activeVendor = null;
var PHONE_REGEX = /^(?:\+91|91)?[6-9]\d{9}$/;
var activeViewProjectId = null;
var pendingRemoveProjectId = null;
var toastTimer = null;

function showToast(msg) {
	var wrap = document.getElementById('cpToastWrap');
	var label = document.getElementById('cpToastMsg');
	if (!wrap || !label) return;
	label.textContent = msg;
	wrap.classList.remove('d-none');
	clearTimeout(toastTimer);
	toastTimer = setTimeout(function () {
		wrap.classList.add('d-none');
	}, 2600);
}

function getAllProjectsSafe() {
	var stored = CP.readList(CP.KEYS.PROJECTS, null);
	if (stored && stored.length) return stored;
	var fallback = CP.getVendorProjects(activeVendor);
	if (fallback.length) CP.writeList(CP.KEYS.PROJECTS, fallback);
	return fallback;
}

function getAssignedVendorProjects() {
	return CP.getVendorProjects(activeVendor);
}

function isProjectConfigured(p) {
	return Boolean(p && (p.clientConfigured || (p.supervisorName && p.supervisorName.trim())));
}

function normalizeClientStatus(status) {
	return status === 'Inactive' ? 'Inactive' : 'Active';
}

function renderServicePillsHtml(services, maxVisible) {
	var list = Array.isArray(services) ? services : [];
	if (!list.length) {
		return '<span class="text-muted small">No services assigned</span>';
	}
	var limit = maxVisible || list.length;
	var visible = list.slice(0, limit);
	var remaining = list.length - visible.length;

	var html = visible.map(function (svc) {
		var icon = CP.SERVICE_ICONS[svc] || 'ti-check';
		return '<span class="cp-service-pill"><i class="ti ' + icon + '"></i>' + CP.escapeHtml(svc) + '</span>';
	}).join('');

	if (remaining > 0) {
		html += '<span class="cp-service-pill cp-service-pill-more" title="' + CP.escapeHtml(list.slice(limit).join(', ')) + '">+' + remaining + ' more</span>';
	}
	return html;
}

function populateAssignedProjectDropdown(selectedId) {
	var assigned = getAssignedVendorProjects();
	var selectEl = document.getElementById('cpProjectSelect');
	var noticeEl = document.getElementById('cpNoAssignedNotice');
	var prev = selectedId !== undefined ? String(selectedId) : selectEl.value;

	noticeEl.classList.toggle('d-none', assigned.length > 0);

	selectEl.innerHTML = '<option value="">Select Assigned Project</option>' + assigned.map(function (p) {
		var tag = isProjectConfigured(p) ? ' [Supervisor Added]' : '';
		return '<option value="' + p.id + '">' + CP.escapeHtml(p.projectName) + ' (' + CP.escapeHtml(p.projectCode) + ')' + tag + '</option>';
	}).join('');

	if (prev && assigned.some(function (p) { return String(p.id) === prev; })) {
		selectEl.value = prev;
	}
}

function fillProjectDetailsFromSelection() {
	var pid = document.getElementById('cpProjectSelect').value;
	var assigned = getAssignedVendorProjects();
	var p = assigned.find(function (x) { return String(x.id) === String(pid); });

	if (!p) {
		document.getElementById('cpProjectCode').value = '';
		document.getElementById('cpEventName').value = '';
		document.getElementById('cpState').value = '';
		document.getElementById('cpDistrict').value = '';
		document.getElementById('cpTaluka').value = '';
		document.getElementById('cpServicesDisplay').innerHTML = '<span class="text-muted small">Select a project above to view assigned Wari services</span>';
		return;
	}

	document.getElementById('cpProjectCode').value = p.projectCode || '';
	document.getElementById('cpEventName').value = p.eventName || '';
	document.getElementById('cpState').value = p.state || '';
	document.getElementById('cpDistrict').value = p.district || '';
	document.getElementById('cpTaluka').value = p.taluka || '';
	document.getElementById('cpServicesDisplay').innerHTML = renderServicePillsHtml(p.services);

	// Pre-fill existing supervisor details if already saved
	document.getElementById('cpSupervisorName').value = p.supervisorName || '';
	document.getElementById('cpSupervisorContact').value = p.supervisorContact || '';

	if (isProjectConfigured(p)) {
		document.getElementById('cpEditMode').value = '1';
		document.getElementById('cpFormTitle').textContent = 'Update Supervisor Details: ' + p.projectName;
		document.getElementById('cpSubmitBtn').innerHTML = '<i class="ti ti-device-floppy fs-16"></i><span>Update Project</span>';
		document.getElementById('cpCancelEditBtn').classList.remove('d-none');
	} else {
		document.getElementById('cpEditMode').value = '0';
		document.getElementById('cpFormTitle').textContent = 'Assign Project & Supervisor Details';
		document.getElementById('cpSubmitBtn').innerHTML = '<i class="ti ti-check fs-16"></i><span>Save Project</span>';
		document.getElementById('cpCancelEditBtn').classList.add('d-none');
	}
}

function updateKpis() {
	var assigned = getAssignedVendorProjects();
	var configured = assigned.filter(isProjectConfigured);
	var pending = Math.max(0, assigned.length - configured.length);

	document.getElementById('kpiAssignedProjects').textContent = assigned.length;
	document.getElementById('kpiConfiguredProjects').textContent = configured.length;
	document.getElementById('kpiPendingSetup').textContent = pending;
	document.getElementById('cpConfiguredCount').textContent = configured.length;
}

function toggleClientProjectStatus(id, isChecked) {
	var all = getAllProjectsSafe();
	var target = all.find(function (x) { return x.id === id; });
	if (!target) return;

	var nextStatus = isChecked ? 'Active' : 'Inactive';
	target.status = nextStatus;
	target.updatedAt = CP.formatSqlDateTime();

	CP.writeList(CP.KEYS.PROJECTS, all);
	CP.refreshAreaWiseSidebar();
	renderProjectsTable();
	showToast(target.projectName + ' marked as ' + nextStatus);
}

function renderProjectsTable() {
	updateKpis();

	var q = document.getElementById('cpSearchInput').value.trim().toLowerCase();
	var statusFilter = document.getElementById('cpStatusFilter').value;
	var list = getAssignedVendorProjects().filter(isProjectConfigured);

	var filtered = list.filter(function (p) {
		var svcs = Array.isArray(p.services) ? p.services : [];
		var effStatus = normalizeClientStatus(p.status);
		var matchesSearch = (p.projectName || '').toLowerCase().includes(q)
			|| (p.projectCode || '').toLowerCase().includes(q)
			|| (p.eventName || '').toLowerCase().includes(q)
			|| (p.state || '').toLowerCase().includes(q)
			|| (p.district || '').toLowerCase().includes(q)
			|| (p.taluka || '').toLowerCase().includes(q)
			|| (p.supervisorName || '').toLowerCase().includes(q)
			|| (p.supervisorContact || '').toLowerCase().includes(q)
			|| svcs.some(function (s) { return s.toLowerCase().includes(q); });
		var matchesStatus = statusFilter === 'ALL' || effStatus === statusFilter;
		return matchesSearch && matchesStatus;
	});

	var tbody = document.getElementById('cpTableBody');
	if (!filtered.length) {
		tbody.innerHTML = '<tr><td colspan="7" class="text-center py-5 text-muted">'
			+ '<i class="ti ti-briefcase-off fs-28 d-block mb-2 opacity-50"></i>'
			+ '<div class="fw-medium">No configured projects found</div>'
			+ '<small>Select a Superadmin-assigned project above and add Supervisor Name &amp; Contact No.</small>'
			+ '</td></tr>';
		return;
	}

	tbody.innerHTML = filtered.map(function (p) {
		var isActive = normalizeClientStatus(p.status) === 'Active';
		var toggleHtml = '<label class="cp-status-toggle" title="Toggle Active / Inactive">'
			+ '<input type="checkbox" ' + (isActive ? 'checked' : '') + ' onchange="toggleClientProjectStatus(' + p.id + ', this.checked)">'
			+ '<span class="cp-toggle-slider"></span>'
			+ '<span class="cp-toggle-label ' + (isActive ? 'is-active' : 'is-inactive') + '">' + (isActive ? 'Active' : 'Inactive') + '</span>'
			+ '</label>';

		return '<tr>'
			+ '<td><div class="d-flex align-items-center gap-2">'
			+ '<span class="cp-prj-badge"><i class="ti ti-briefcase"></i></span>'
			+ '<div><a href="javascript:void(0);" class="fw-semibold text-dark d-block" onclick="openViewClientProject(' + p.id + ')">' + CP.escapeHtml(p.projectName) + '</a>'
			+ '<span class="cp-code-tag">' + CP.escapeHtml(p.projectCode || '-') + '</span></div>'
			+ '</div></td>'
			+ '<td><span class="cp-event-pill"><i class="ti ti-calendar-event"></i>' + CP.escapeHtml(p.eventName || '-') + '</span></td>'
			+ '<td><div class="fw-medium small text-dark">' + CP.escapeHtml(p.taluka || '-') + ', ' + CP.escapeHtml(p.district || '-') + '</div>'
			+ '<small class="text-muted">' + CP.escapeHtml(p.state || '-') + '</small></td>'
			+ '<td><div class="d-flex flex-wrap gap-1">' + renderServicePillsHtml(p.services, 2) + '</div></td>'
			+ '<td><div class="fw-semibold text-dark small">' + CP.escapeHtml(p.supervisorName || '-') + '</div>'
			+ '<small class="text-muted"><i class="ti ti-phone me-1"></i>' + CP.escapeHtml(p.supervisorContact || '-') + '</small></td>'
			+ '<td>' + toggleHtml + '</td>'
			+ '<td class="text-end"><div class="d-inline-flex align-items-center gap-1">'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-view" title="View Details" onclick="openViewClientProject(' + p.id + ')"><i class="ti ti-eye"></i></a>'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-edit" title="Edit Supervisor" onclick="editClientProject(' + p.id + ')"><i class="ti ti-edit"></i></a>'
/*			+ '<a href="javascript:void(0);" class="action-btn action-btn-delete" title="Remove Setup" onclick="openRemoveProject(' + p.id + ')"><i class="ti ti-trash"></i></a>'
*/			+ '</div></td>'
			+ '</tr>';
	}).join('');
}

function openViewClientProject(id) {
	var p = getAssignedVendorProjects().find(function (x) { return x.id === id; });
	if (!p) return;
	activeViewProjectId = id;

	var effStatus = normalizeClientStatus(p.status);
	var heroBadgeClass = effStatus === 'Active' ? 'bg-success' : 'bg-danger';

	document.getElementById('viewClientProjectBody').innerHTML =
		'<div class="cp-card-header-grad d-flex align-items-center justify-content-between gap-3">'
		+ '<div class="d-flex align-items-center gap-3">'
		+ '<span class="cp-header-icon"><i class="ti ti-briefcase"></i></span>'
		+ '<div>'
		+ '<h5 class="text-white fw-bold mb-0">' + CP.escapeHtml(p.projectName) + '</h5>'
		+ '<p class="mb-0" style="font-size: 0.76rem; color: #cbd5e1;">' + CP.escapeHtml(p.projectCode || '-') + ' &bull; ' + CP.escapeHtml(p.eventName || '-') + '</p>'
		+ '</div>'
		+ '</div>'
		+ '<div class="d-flex align-items-center gap-2">'
		+ '<span class="badge ' + heroBadgeClass + ' px-3 py-2 rounded-pill">' + CP.escapeHtml(effStatus) + '</span>'
		+ '<button type="button" class="cp-modal-close" data-bs-dismiss="modal" aria-label="Close"><i class="ti ti-x"></i></button>'
		+ '</div>'
		+ '</div>'

		+ '<div class="p-4">'
		+ '<div class="row g-2">'
		+ '<div class="col-md-6"><div class="cp-detail-tile"><span class="cp-detail-icon"><i class="ti ti-hash"></i></span><div><span class="cp-detail-label">Project Code</span><span class="cp-detail-val">' + CP.escapeHtml(p.projectCode || '-') + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="cp-detail-tile"><span class="cp-detail-icon"><i class="ti ti-calendar-event"></i></span><div><span class="cp-detail-label">Event Name</span><span class="cp-detail-val">' + CP.escapeHtml(p.eventName || '-') + '</span></div></div></div>'
		+ '<div class="col-md-4"><div class="cp-detail-tile"><span class="cp-detail-icon"><i class="ti ti-flag"></i></span><div><span class="cp-detail-label">State</span><span class="cp-detail-val">' + CP.escapeHtml(p.state || '-') + '</span></div></div></div>'
		+ '<div class="col-md-4"><div class="cp-detail-tile"><span class="cp-detail-icon"><i class="ti ti-map-2"></i></span><div><span class="cp-detail-label">District</span><span class="cp-detail-val">' + CP.escapeHtml(p.district || '-') + '</span></div></div></div>'
		+ '<div class="col-md-4"><div class="cp-detail-tile"><span class="cp-detail-icon"><i class="ti ti-compass"></i></span><div><span class="cp-detail-label">Taluka</span><span class="cp-detail-val">' + CP.escapeHtml(p.taluka || '-') + '</span></div></div></div>'
		+ '<div class="col-md-4"><div class="cp-detail-tile"><span class="cp-detail-icon"><i class="ti ti-user-star"></i></span><div><span class="cp-detail-label">Supervisor Name</span><span class="cp-detail-val">' + CP.escapeHtml(p.supervisorName || '-') + '</span></div></div></div>'
		+ '<div class="col-md-4"><div class="cp-detail-tile"><span class="cp-detail-icon"><i class="ti ti-phone"></i></span><div><span class="cp-detail-label">Contact No</span><span class="cp-detail-val">' + CP.escapeHtml(p.supervisorContact || '-') + '</span></div></div></div>'
		+ '<div class="col-md-4"><div class="cp-detail-tile"><span class="cp-detail-icon"><i class="ti ti-activity"></i></span><div><span class="cp-detail-label">Status</span><span class="cp-detail-val">' + CP.renderStatusBadge(effStatus) + '</span></div></div></div>'
		+ '<div class="col-12"><div class="cp-detail-tile"><span class="cp-detail-icon"><i class="ti ti-list-check"></i></span><div><span class="cp-detail-label">Services Provided</span><div class="d-flex flex-wrap gap-1 mt-1">' + renderServicePillsHtml(p.services) + '</div></div></div></div>'
		+ '</div>'
		+ '</div>';

	new bootstrap.Modal(document.getElementById('viewClientProjectModal')).show();
}

function editClientProject(id) {
	clearValidation();
	populateAssignedProjectDropdown(id);
	document.getElementById('cpProjectSelect').value = String(id);
	fillProjectDetailsFromSelection();
	window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openRemoveProject(id) {
	var p = getAssignedVendorProjects().find(function (x) { return x.id === id; });
	if (!p) return;
	pendingRemoveProjectId = id;
	document.getElementById('removeProjectLabel').textContent = p.projectName;
	new bootstrap.Modal(document.getElementById('removeClientProjectModal')).show();
}

function clearValidation() {
	['cpProjectSelect', 'cpSupervisorName', 'cpSupervisorContact'].forEach(function (id) {
		var el = document.getElementById(id);
		if (el) el.classList.remove('is-invalid', 'is-valid');
	});
	['cpSupervisorNameErr', 'cpSupervisorContactErr'].forEach(function (id) {
		var el = document.getElementById(id);
		if (el) el.classList.add('d-none');
	});
}

function resetForm() {
	document.getElementById('cpProjectForm').reset();
	document.getElementById('cpEditMode').value = '0';
	document.getElementById('cpFormTitle').textContent = 'Assign Project & Supervisor Details';
	document.getElementById('cpSubmitBtn').innerHTML = '<i class="ti ti-check fs-16"></i><span>Save Project</span>';
	document.getElementById('cpCancelEditBtn').classList.add('d-none');
	populateAssignedProjectDropdown('');
	fillProjectDetailsFromSelection();
	clearValidation();
}

function validateForm() {
	var projEl = document.getElementById('cpProjectSelect');
	var supEl = document.getElementById('cpSupervisorName');
	var phoneEl = document.getElementById('cpSupervisorContact');
	var supErr = document.getElementById('cpSupervisorNameErr');
	var phoneErr = document.getElementById('cpSupervisorContactErr');

	var ok = true;

	var badProj = !projEl.value;
	projEl.classList.toggle('is-invalid', badProj);
	projEl.classList.toggle('is-valid', !badProj);
	if (badProj) ok = false;

	var supVal = supEl.value.trim();
	var badSup = supVal.length < 2;
	supEl.classList.toggle('is-invalid', badSup);
	supEl.classList.toggle('is-valid', !badSup);
	supErr.classList.toggle('d-none', !badSup);
	if (badSup) ok = false;

	var rawPhone = phoneEl.value.trim();
	var cleanedPhone = rawPhone.replace(/[\s\-]/g, '');
	var badPhone = !PHONE_REGEX.test(cleanedPhone);
	phoneEl.classList.toggle('is-invalid', badPhone);
	phoneEl.classList.toggle('is-valid', !badPhone);
	phoneErr.classList.toggle('d-none', !badPhone);
	if (badPhone) ok = false;

	return ok;
}

document.addEventListener('DOMContentLoaded', function () {
	CP = window.CLIENT_PORTAL;

	['viewClientProjectModal', 'removeClientProjectModal', 'cpToastWrap'].forEach(function (id) {
		var el = document.getElementById(id);
		if (el) document.body.appendChild(el);
	});

	activeVendor = CP.resolveActiveVendor();
	document.getElementById('cpVendorLabel').textContent = activeVendor.companyName;

	// Ensure storage is seeded if opened before Superadmin Projects
	getAllProjectsSafe();
	populateAssignedProjectDropdown('');
	renderProjectsTable();

	document.getElementById('cpProjectSelect').addEventListener('change', function () {
		clearValidation();
		fillProjectDetailsFromSelection();
	});

	document.getElementById('cpSupervisorContact').addEventListener('input', function () {
		this.value = this.value.replace(/[^0-9+\-\s]/g, '');
	});

	document.getElementById('cpCancelEditBtn').addEventListener('click', resetForm);
	document.getElementById('cpSearchInput').addEventListener('input', renderProjectsTable);
	document.getElementById('cpStatusFilter').addEventListener('change', renderProjectsTable);

	// Refresh dropdown live if Superadmin assigns a new project in another tab
	window.addEventListener('storage', function (e) {
		if (e.key === CP.KEYS.PROJECTS) {
			populateAssignedProjectDropdown();
			fillProjectDetailsFromSelection();
			renderProjectsTable();
		}
	});

	// View -> Edit transition
	document.getElementById('viewToEditProjectBtn').addEventListener('click', function () {
		if (activeViewProjectId === null) return;
		var inst = bootstrap.Modal.getInstance(document.getElementById('viewClientProjectModal'));
		if (inst) inst.hide();
		setTimeout(function () { editClientProject(activeViewProjectId); }, 180);
	});

	// Confirm Remove Supervisor Setup (keeps Superadmin project intact)
	document.getElementById('confirmRemoveProjectBtn').addEventListener('click', function () {
		if (pendingRemoveProjectId !== null) {
			var all = getAllProjectsSafe();
			var target = all.find(function (x) { return x.id === pendingRemoveProjectId; });
			if (target) {
				target.supervisorName = '';
				target.supervisorContact = '';
				target.clientConfigured = false;
				target.updatedAt = CP.formatSqlDateTime();
				CP.writeList(CP.KEYS.PROJECTS, all);
			}
			pendingRemoveProjectId = null;
			bootstrap.Modal.getInstance(document.getElementById('removeClientProjectModal')).hide();
			resetForm();
			renderProjectsTable();
			showToast('Project supervisor details removed');
		}
	});

	// Save / Update Project Supervisor Details (status is controlled via table toggle)
	document.getElementById('cpProjectForm').addEventListener('submit', function (e) {
		e.preventDefault();
		if (!validateForm()) return;

		var pid = document.getElementById('cpProjectSelect').value;
		var supervisorName = document.getElementById('cpSupervisorName').value.trim();
		var supervisorContact = document.getElementById('cpSupervisorContact').value.trim();
		var isEdit = document.getElementById('cpEditMode').value === '1';

		var all = getAllProjectsSafe();
		var target = all.find(function (x) { return String(x.id) === String(pid); });
		if (!target) {
			showToast('Selected project was not found');
			return;
		}

		target.supervisorName = supervisorName;
		target.supervisorContact = supervisorContact;
		target.status = target.clientConfigured ? normalizeClientStatus(target.status) : 'Active';
		target.clientConfigured = true;
		target.updatedAt = CP.formatSqlDateTime();

		CP.writeList(CP.KEYS.PROJECTS, all);
		CP.refreshAreaWiseSidebar();
		resetForm();
		renderProjectsTable();
		showToast(isEdit ? 'Supervisor details updated' : 'Project saved as Active');
	});
});
