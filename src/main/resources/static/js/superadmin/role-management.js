var SYSTEM_MODULES = [
	{ key: 'dashboard', label: 'Dashboard & Analytics' },
	{ key: 'users',     label: 'User Management' },
	{ key: 'vendors',   label: 'Vendor Management' },
	{ key: 'zp',        label: 'ZP Management' },
	{ key: 'roles',     label: 'Roles & Permissions' },
	{ key: 'reports',   label: 'Reports & Exports' }
];

var PORTAL_PILL_META = {
	'Superadmin':  { icon: 'ti-shield-lock',   css: 'portal-pill-superadmin' },
	'Client':      { icon: 'ti-briefcase',     css: 'portal-pill-client' },
	'ZP':          { icon: 'ti-building-bank', css: 'portal-pill-zp' },
	'All Portals': { icon: 'ti-apps',          css: 'portal-pill-all' }
};

function buildDefaultPermissions(level) {
	var perms = {};
	SYSTEM_MODULES.forEach(function (m) {
		if (level === 'FULL') {
			perms[m.key] = { view: true, create: true, edit: true, delete: true };
		} else if (level === 'MANAGER') {
			perms[m.key] = { view: true, create: true, edit: true, delete: false };
		} else {
			perms[m.key] = { view: true, create: false, edit: false, delete: false };
		}
	});
	return perms;
}

// Mock data for frontend preview (replace with fetch('/api/v1/roles') in backend phase)
var rolesList = [
	{
		id: 1,
		name: 'Superadmin',
		portalScope: 'All Portals',
		description: 'Unrestricted access across Superadmin, Client, and ZP portals.',
		createdDate: '12 Sep 2026',
		assignedUsers: 3,
		status: 'Active',
		permissions: buildDefaultPermissions('FULL')
	},
	{
		id: 2,
		name: 'Manager',
		portalScope: 'Superadmin',
		description: 'Manages users, vendors, ZP onboarding, and operational reports.',
		createdDate: '24 Oct 2026',
		assignedUsers: 6,
		status: 'Active',
		permissions: buildDefaultPermissions('MANAGER')
	},
	{
		id: 3,
		name: 'ZP Admin',
		portalScope: 'ZP',
		description: 'Oversees Zilla Parishad records, departments, and site approvals.',
		createdDate: '08 Nov 2026',
		assignedUsers: 12,
		status: 'Active',
		permissions: buildDefaultPermissions('MANAGER')
	},
	{
		id: 4,
		name: 'Client Coordinator',
		portalScope: 'Client',
		description: 'Handles client requests, vendor tracking, and report viewing.',
		createdDate: '19 Nov 2026',
		assignedUsers: 8,
		status: 'Active',
		permissions: buildDefaultPermissions('READ')
	},
	{
		id: 5,
		name: 'Field Employee',
		portalScope: 'ZP',
		description: 'Standard field-level reporting and read-only dashboard access.',
		createdDate: '04 Dec 2026',
		assignedUsers: 24,
		status: 'Inactive',
		permissions: buildDefaultPermissions('READ')
	}
];

var pendingDeleteRoleId = null;
var activeDetailRoleId = null;

document.addEventListener('DOMContentLoaded', function () {
	['add-role', 'edit-role', 'view-role', 'permissions-modal', 'delete-modal'].forEach(function (id) {
		var el = document.getElementById(id);
		if (el) document.body.appendChild(el);
	});

	renderRolesTable();

	bindRoleFormValidation('add');
	bindRoleFormValidation('edit');

	// Reset Add modal cleanly on close
	document.getElementById('add-role').addEventListener('hidden.bs.modal', function () {
		document.getElementById('addRoleForm').reset();
		clearRoleValidationState('add');
	});

	// View Details -> Edit Role shortcut
	document.getElementById('detailToEditRoleBtn').addEventListener('click', function () {
		if (activeDetailRoleId === null) return;
		var instance = bootstrap.Modal.getInstance(document.getElementById('view-role'));
		if (instance) instance.hide();
		setTimeout(function () {
			openEditRole(activeDetailRoleId);
		}, 180);
	});

	// View Details -> Permissions shortcut
	document.getElementById('detailToPermBtn').addEventListener('click', function () {
		if (activeDetailRoleId === null) return;
		var instance = bootstrap.Modal.getInstance(document.getElementById('view-role'));
		if (instance) instance.hide();
		setTimeout(function () {
			openPermissionsModal(activeDetailRoleId);
		}, 180);
	});

	document.getElementById('roleSearchInput').addEventListener('input', renderRolesTable);
	document.getElementById('portalFilter').addEventListener('change', renderRolesTable);
	document.getElementById('statusFilter').addEventListener('change', renderRolesTable);
	document.getElementById('sortFilter').addEventListener('change', renderRolesTable);

	document.getElementById('select-all').addEventListener('change', function () {
		var checked = this.checked;
		document.querySelectorAll('#rolesTableBody .row-check').forEach(function (cb) {
			cb.checked = checked;
		});
	});

	// Grant All Permissions master checkbox
	document.getElementById('selectAllPermissions').addEventListener('change', function () {
		var checked = this.checked;
		document.querySelectorAll('#permissionsTableBody input[type="checkbox"]').forEach(function (cb) {
			cb.checked = checked;
		});
	});

	// Add Role Submit
	document.getElementById('addRoleForm').addEventListener('submit', function (e) {
		e.preventDefault();
		if (!validateRoleForm('add', null)) return;

		var todayStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
		var newRole = {
			id: Date.now(),
			name: document.getElementById('addRoleName').value.trim(),
			portalScope: document.getElementById('addPortalScope').value,
			description: document.getElementById('addRoleDesc').value.trim(),
			createdDate: todayStr,
			assignedUsers: 0,
			status: document.getElementById('addRoleStatus').value,
			permissions: buildDefaultPermissions('READ')
		};

		rolesList.unshift(newRole);
		bootstrap.Modal.getInstance(document.getElementById('add-role')).hide();
		renderRolesTable();
	});

	// Edit Role Submit
	document.getElementById('editRoleForm').addEventListener('submit', function (e) {
		e.preventDefault();
		var id = Number(document.getElementById('editRoleId').value);
		if (!validateRoleForm('edit', id)) return;

		var role = rolesList.find(function (r) { return r.id === id; });
		if (role) {
			role.name = document.getElementById('editRoleName').value.trim();
			role.portalScope = document.getElementById('editPortalScope').value;
			role.description = document.getElementById('editRoleDesc').value.trim();
			role.status = document.getElementById('editRoleStatus').value;
		}
		bootstrap.Modal.getInstance(document.getElementById('edit-role')).hide();
		renderRolesTable();
	});

	// Save Permissions Submit
	document.getElementById('permissionsForm').addEventListener('submit', function (e) {
		e.preventDefault();
		var id = Number(document.getElementById('permissionsRoleId').value);
		var role = rolesList.find(function (r) { return r.id === id; });
		if (role) {
			var updated = {};
			SYSTEM_MODULES.forEach(function (m) {
				updated[m.key] = {
					view:   document.getElementById('perm_' + m.key + '_view').checked,
					create: document.getElementById('perm_' + m.key + '_create').checked,
					edit:   document.getElementById('perm_' + m.key + '_edit').checked,
					delete: document.getElementById('perm_' + m.key + '_delete').checked
				};
			});
			role.permissions = updated;
		}
		bootstrap.Modal.getInstance(document.getElementById('permissions-modal')).hide();
		renderRolesTable();
	});

	// Delete Confirm
	document.getElementById('confirmDeleteRoleBtn').addEventListener('click', function () {
		if (pendingDeleteRoleId !== null) {
			rolesList = rolesList.filter(function (r) { return r.id !== pendingDeleteRoleId; });
			pendingDeleteRoleId = null;
			bootstrap.Modal.getInstance(document.getElementById('delete-modal')).hide();
			renderRolesTable();
		}
	});
});

// ==================== VALIDATION ====================

function bindRoleFormValidation(prefix) {
	var nameInput = document.getElementById(prefix + 'RoleName');
	var portalSelect = document.getElementById(prefix + 'PortalScope');

	nameInput.addEventListener('input', function () {
		var excludeId = prefix === 'edit' ? Number(document.getElementById('editRoleId').value) : null;
		validateRoleNameField(prefix, excludeId);
	});
	nameInput.addEventListener('blur', function () {
		var excludeId = prefix === 'edit' ? Number(document.getElementById('editRoleId').value) : null;
		validateRoleNameField(prefix, excludeId);
	});

	portalSelect.addEventListener('change', function () {
		validateRequiredField(portalSelect, prefix + 'PortalScopeError', 'Please select a portal scope.');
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

function validateRoleNameField(prefix, excludeRoleId) {
	var inputEl = document.getElementById(prefix + 'RoleName');
	var errorElId = prefix + 'RoleNameError';
	var val = inputEl.value.trim();

	if (!val) {
		return setFieldValidity(inputEl, errorElId, false, 'Role Name is required.');
	}
	if (val.length < 2) {
		return setFieldValidity(inputEl, errorElId, false, 'Role Name must be at least 2 characters.');
	}

	var lowerVal = val.toLowerCase();
	var duplicate = rolesList.some(function (r) {
		return r.name.toLowerCase() === lowerVal && r.id !== excludeRoleId;
	});
	if (duplicate) {
		return setFieldValidity(inputEl, errorElId, false, 'This Role Name already exists.');
	}

	return setFieldValidity(inputEl, errorElId, true, '');
}

function validateRoleForm(prefix, excludeRoleId) {
	var okName = validateRoleNameField(prefix, excludeRoleId);
	var okPortal = validateRequiredField(
		document.getElementById(prefix + 'PortalScope'),
		prefix + 'PortalScopeError',
		'Please select a portal scope.'
	);
	return okName && okPortal;
}

function clearRoleValidationState(prefix) {
	['RoleName', 'PortalScope'].forEach(function (field) {
		var el = document.getElementById(prefix + field);
		if (el) el.classList.remove('is-valid', 'is-invalid');
	});
}

// ==================== TABLE & KPI HELPERS ====================

function countGrantedPermissions(perms) {
	var count = 0;
	var total = SYSTEM_MODULES.length * 4;
	SYSTEM_MODULES.forEach(function (m) {
		var p = (perms && perms[m.key]) || {};
		if (p.view) count++;
		if (p.create) count++;
		if (p.edit) count++;
		if (p.delete) count++;
	});
	return { granted: count, total: total };
}

function renderPortalPill(scope) {
	var meta = PORTAL_PILL_META[scope] || { icon: 'ti-apps', css: 'portal-pill-zp' };
	return '<span class="portal-pill ' + meta.css + '"><i class="ti ' + meta.icon + '"></i>' + escapeHtml(scope) + '</span>';
}

function updateRoleStats() {
	var total = rolesList.length;
	var active = rolesList.filter(function (r) { return r.status === 'Active'; }).length;
	var inactive = total - active;
	var assignedUsers = rolesList.reduce(function (sum, r) { return sum + (r.assignedUsers || 0); }, 0);

	document.getElementById('statTotalRoles').textContent = total;
	document.getElementById('statActiveRoles').textContent = active;
	document.getElementById('statInactiveRoles').textContent = inactive;
	document.getElementById('statAssignedUsers').textContent = assignedUsers;
}

function renderRolesTable() {
	updateRoleStats();

	var query = document.getElementById('roleSearchInput').value.trim().toLowerCase();
	var portal = document.getElementById('portalFilter').value;
	var status = document.getElementById('statusFilter').value;
	var sortBy = document.getElementById('sortFilter').value;

	var filtered = rolesList.filter(function (r) {
		var matchesSearch = r.name.toLowerCase().includes(query)
			|| r.portalScope.toLowerCase().includes(query)
			|| (r.description || '').toLowerCase().includes(query);
		var matchesPortal = portal === 'ALL' || r.portalScope === portal;
		var matchesStatus = status === 'ALL' || r.status === status;
		return matchesSearch && matchesPortal && matchesStatus;
	});

	if (sortBy === 'ASC') {
		filtered.sort(function (a, b) { return a.name.localeCompare(b.name); });
	} else if (sortBy === 'DESC') {
		filtered.sort(function (a, b) { return b.name.localeCompare(a.name); });
	}

	var tbody = document.getElementById('rolesTableBody');
	if (!filtered.length) {
		tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">No roles found matching your filters.</td></tr>';
		return;
	}

	tbody.innerHTML = filtered.map(function (r) {
		var statusBadge = r.status === 'Active'
			? '<span class="badge badge-success d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Active</span>'
			: '<span class="badge badge-danger d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Inactive</span>';

		var permStats = countGrantedPermissions(r.permissions);

		return '<tr>'
			+ '<td><div class="form-check form-check-md"><input class="form-check-input row-check" type="checkbox"></div></td>'
			+ '<td><div class="d-flex align-items-center gap-2">'
			+ '<span class="role-avatar-badge"><i class="ti ti-shield-lock"></i></span>'
			+ '<div><a href="javascript:void(0);" class="fw-semibold text-dark d-block" onclick="openViewRole(' + r.id + ')">' + escapeHtml(r.name) + '</a>'
			+ '<small class="text-muted">' + escapeHtml(r.description || 'No description') + '</small></div>'
			+ '</div></td>'
			+ '<td>' + renderPortalPill(r.portalScope) + '</td>'
			+ '<td><a href="javascript:void(0);" class="badge bg-light text-dark border fw-medium" onclick="openPermissionsModal(' + r.id + ')">'
			+ '<i class="ti ti-key text-primary me-1"></i>' + permStats.granted + ' / ' + permStats.total + ' enabled</a></td>'
			+ '<td>' + escapeHtml(r.createdDate) + '</td>'
			+ '<td>' + statusBadge + '</td>'
			+ '<td class="text-end"><div class="d-inline-flex align-items-center gap-1">'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-view" title="View Details" onclick="openViewRole(' + r.id + ')"><i class="ti ti-eye"></i></a>'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-perm" title="Manage Permissions" onclick="openPermissionsModal(' + r.id + ')"><i class="ti ti-shield"></i></a>'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-edit" title="Edit Role" onclick="openEditRole(' + r.id + ')"><i class="ti ti-edit"></i></a>'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-delete" title="Delete Role" onclick="openDeleteRole(' + r.id + ')"><i class="ti ti-trash"></i></a>'
			+ '</div></td>'
			+ '</tr>';
	}).join('');
}

// ==================== MODALS ====================

function openViewRole(id) {
	var r = rolesList.find(function (item) { return item.id === id; });
	if (!r) return;

	activeDetailRoleId = id;
	var permStats = countGrantedPermissions(r.permissions);

	var statusBadge = r.status === 'Active'
		? '<span class="badge bg-success px-3 py-2 rounded-pill"><i class="ti ti-circle-check me-1"></i>Active</span>'
		: '<span class="badge bg-danger px-3 py-2 rounded-pill"><i class="ti ti-circle-x me-1"></i>Inactive</span>';

	var moduleBadges = SYSTEM_MODULES.map(function (m) {
		var p = (r.permissions && r.permissions[m.key]) || {};
		var actions = [];
		if (p.view) actions.push('V');
		if (p.create) actions.push('C');
		if (p.edit) actions.push('E');
		if (p.delete) actions.push('D');
		var badgeClass = actions.length ? 'bg-light text-dark border' : 'bg-light text-muted border opacity-50';
		return '<span class="badge ' + badgeClass + ' fw-normal me-1 mb-1">'
			+ escapeHtml(m.label) + ': <strong>' + (actions.length ? actions.join('/') : 'None') + '</strong></span>';
	}).join('');

	document.getElementById('viewRoleBody').innerHTML =
		'<div class="role-detail-hero d-flex align-items-center justify-content-between flex-wrap gap-3">'
		+ '<div class="d-flex align-items-center gap-3">'
		+ '<div class="role-detail-avatar"><i class="ti ti-shield-lock"></i></div>'
		+ '<div>'
		+ '<h4 class="text-white fw-bold mb-1" style="font-size: 1.18rem;">' + escapeHtml(r.name) + '</h4>'
		+ '<div class="small" style="color: #cbd5e1;"><i class="ti ti-apps me-1"></i>' + escapeHtml(r.portalScope) + ' &bull; Created ' + escapeHtml(r.createdDate) + '</div>'
		+ '</div>'
		+ '</div>'
		+ '<div class="d-flex align-items-center gap-2">'
		+ statusBadge
		+ '<button type="button" class="role-close-btn" data-bs-dismiss="modal" aria-label="Close"><i class="ti ti-x"></i></button>'
		+ '</div>'
		+ '</div>'

		+ '<div class="p-3 px-4">'
		+ '<div class="row g-2 mb-3">'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-apps"></i></span><div><span class="detail-tile-label">Portal Scope</span><span class="detail-tile-val">' + escapeHtml(r.portalScope) + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-key"></i></span><div><span class="detail-tile-label">Enabled Permissions</span><span class="detail-tile-val">' + permStats.granted + ' of ' + permStats.total + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-users"></i></span><div><span class="detail-tile-label">Assigned Users</span><span class="detail-tile-val">' + (r.assignedUsers || 0) + ' Users</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-calendar"></i></span><div><span class="detail-tile-label">Created Date</span><span class="detail-tile-val">' + escapeHtml(r.createdDate) + '</span></div></div></div>'
		+ '<div class="col-12"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-file-description"></i></span><div><span class="detail-tile-label">Description</span><span class="detail-tile-val fw-medium">' + escapeHtml(r.description || 'Not provided') + '</span></div></div></div>'
		+ '</div>'

		+ '<div class="p-2 px-3 rounded border bg-light">'
		+ '<div class="small fw-bold text-dark mb-2"><i class="ti ti-shield-check text-primary me-1"></i>Module Access Summary (V=View, C=Create, E=Edit, D=Delete)</div>'
		+ '<div>' + moduleBadges + '</div>'
		+ '</div>'
		+ '</div>';

	new bootstrap.Modal(document.getElementById('view-role')).show();
}

function openEditRole(id) {
	var r = rolesList.find(function (item) { return item.id === id; });
	if (!r) return;

	clearRoleValidationState('edit');
	document.getElementById('editRoleId').value = r.id;
	document.getElementById('editRoleSubtitle').textContent = 'Editing ' + r.name + ' (' + r.portalScope + ')';
	document.getElementById('editRoleName').value = r.name;
	document.getElementById('editPortalScope').value = r.portalScope;
	document.getElementById('editRoleStatus').value = r.status;
	document.getElementById('editRoleDesc').value = r.description || '';

	new bootstrap.Modal(document.getElementById('edit-role')).show();
}

function openPermissionsModal(id) {
	var r = rolesList.find(function (item) { return item.id === id; });
	if (!r) return;

	document.getElementById('permissionsRoleId').value = r.id;
	document.getElementById('permissionsModalSubtitle').textContent = 'Role: ' + r.name + ' (' + r.portalScope + ')';

	var tbody = document.getElementById('permissionsTableBody');
	tbody.innerHTML = SYSTEM_MODULES.map(function (m) {
		var p = (r.permissions && r.permissions[m.key]) || { view: false, create: false, edit: false, delete: false };
		var allChecked = p.view && p.create && p.edit && p.delete;

		return '<tr>'
			+ '<td class="fw-semibold text-dark">' + escapeHtml(m.label) + '</td>'
			+ '<td class="text-center"><input class="form-check-input perm-box" type="checkbox" id="perm_' + m.key + '_view" data-module="' + m.key + '"' + (p.view ? ' checked' : '') + ' onchange="syncModuleRow(\'' + m.key + '\')"></td>'
			+ '<td class="text-center"><input class="form-check-input perm-box" type="checkbox" id="perm_' + m.key + '_create" data-module="' + m.key + '"' + (p.create ? ' checked' : '') + ' onchange="syncModuleRow(\'' + m.key + '\')"></td>'
			+ '<td class="text-center"><input class="form-check-input perm-box" type="checkbox" id="perm_' + m.key + '_edit" data-module="' + m.key + '"' + (p.edit ? ' checked' : '') + ' onchange="syncModuleRow(\'' + m.key + '\')"></td>'
			+ '<td class="text-center"><input class="form-check-input perm-box" type="checkbox" id="perm_' + m.key + '_delete" data-module="' + m.key + '"' + (p.delete ? ' checked' : '') + ' onchange="syncModuleRow(\'' + m.key + '\')"></td>'
			+ '<td class="text-center"><input class="form-check-input row-all-box" type="checkbox" id="perm_' + m.key + '_all"' + (allChecked ? ' checked' : '') + ' onchange="toggleModuleRow(\'' + m.key + '\', this.checked)"></td>'
			+ '</tr>';
	}).join('');

	syncMasterPermissionToggle();
	new bootstrap.Modal(document.getElementById('permissions-modal')).show();
}

function toggleModuleRow(moduleKey, isChecked) {
	['view', 'create', 'edit', 'delete'].forEach(function (action) {
		var cb = document.getElementById('perm_' + moduleKey + '_' + action);
		if (cb) cb.checked = isChecked;
	});
	syncMasterPermissionToggle();
}

function syncModuleRow(moduleKey) {
	var allChecked = ['view', 'create', 'edit', 'delete'].every(function (action) {
		var cb = document.getElementById('perm_' + moduleKey + '_' + action);
		return cb && cb.checked;
	});
	var rowAll = document.getElementById('perm_' + moduleKey + '_all');
	if (rowAll) rowAll.checked = allChecked;
	syncMasterPermissionToggle();
}

function syncMasterPermissionToggle() {
	var allBoxes = Array.prototype.slice.call(document.querySelectorAll('#permissionsTableBody .perm-box'));
	var master = document.getElementById('selectAllPermissions');
	master.checked = allBoxes.length > 0 && allBoxes.every(function (cb) { return cb.checked; });
}

function openDeleteRole(id) {
	var r = rolesList.find(function (item) { return item.id === id; });
	if (!r) return;
	pendingDeleteRoleId = id;
	document.getElementById('deleteRoleName').textContent = r.name;
	new bootstrap.Modal(document.getElementById('delete-modal')).show();
}

function resetRoleFilters() {
	document.getElementById('roleSearchInput').value = '';
	document.getElementById('portalFilter').value = 'ALL';
	document.getElementById('statusFilter').value = 'ALL';
	document.getElementById('sortFilter').value = 'RECENT';
	renderRolesTable();
}

function escapeHtml(str) {
	return String(str)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}
