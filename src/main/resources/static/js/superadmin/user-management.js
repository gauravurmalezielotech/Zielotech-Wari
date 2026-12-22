// Validation Regexes
var PHONE_REGEX = /^(?:\+91|91)?[6-9]\d{9}$/;
var USERNAME_REGEX = /^[a-zA-Z0-9._-]{3,30}$/;

// Mock data for frontend preview (replace with fetch('/api/v1/users') in backend phase)
var usersList = [
	{ id: 1, name: 'Rohan Deshmukh', username: 'rohan_admin', phone: '+91 9823456701', role: 'Superadmin', status: 'Active', password: 'Admin@123', createdAt: '10 Dec 2026, 09:30 AM', updatedAt: '21 Dec 2026, 04:15 PM' },
	{ id: 2, name: 'Sneha Kulkarni', username: 'sneha_mgr', phone: '+91 9823456702', role: 'Manager', status: 'Active', password: 'Manager@123', createdAt: '12 Dec 2026, 11:20 AM', updatedAt: '19 Dec 2026, 02:45 PM' },
	{ id: 3, name: 'Amit Patil', username: 'amit_emp', phone: '+91 9823456703', role: 'Employee', status: 'Active', password: 'Emp@123', createdAt: '15 Dec 2026, 03:10 PM', updatedAt: '15 Dec 2026, 03:10 PM' },
	{ id: 4, name: 'Priya Joshi', username: 'priya_mgr', phone: '+91 9823456704', role: 'Manager', status: 'Inactive', password: 'Priya@123', createdAt: '18 Dec 2026, 10:05 AM', updatedAt: '20 Dec 2026, 06:00 PM' }
];

var ROLE_META = {
	Superadmin: { icon: 'ti-shield-lock', css: 'role-pill-superadmin' },
	Manager:    { icon: 'ti-briefcase',   css: 'role-pill-manager' },
	Employee:   { icon: 'ti-user',        css: 'role-pill-employee' }
};

var pendingDeleteId = null;
var activeDetailUserId = null;

function formatDateTime(date) {
	var d = date || new Date();
	var datePart = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
	var timePart = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
	return datePart + ', ' + timePart;
}

document.addEventListener('DOMContentLoaded', function () {
	['add-user', 'edit-user', 'view-user', 'delete-modal'].forEach(function (id) {
		var el = document.getElementById(id);
		if (el) document.body.appendChild(el);
	});

	renderUsersTable();

	bindUserFormValidation('add');
	bindUserFormValidation('edit');

	// Reset Add modal cleanly on close
	document.getElementById('add-user').addEventListener('hidden.bs.modal', function () {
		document.getElementById('addUserForm').reset();
		clearUserValidationState('add');
	});

	// Transition directly from View Details -> Edit User
	document.getElementById('detailToEditUserBtn').addEventListener('click', function () {
		if (activeDetailUserId === null) return;
		var viewEl = document.getElementById('view-user');
		var instance = bootstrap.Modal.getInstance(viewEl);
		if (instance) instance.hide();
		setTimeout(function () {
			openEditUser(activeDetailUserId);
		}, 180);
	});

	document.getElementById('userSearchInput').addEventListener('input', renderUsersTable);
	document.getElementById('roleFilter').addEventListener('change', renderUsersTable);
	document.getElementById('statusFilter').addEventListener('change', renderUsersTable);
	document.getElementById('sortFilter').addEventListener('change', renderUsersTable);

	document.getElementById('select-all').addEventListener('change', function () {
		var checked = this.checked;
		document.querySelectorAll('#usersTableBody .row-check').forEach(function (cb) {
			cb.checked = checked;
		});
	});

	// Add User Submit
	document.getElementById('addUserForm').addEventListener('submit', function (e) {
		e.preventDefault();
		if (!validateUserForm('add', null)) {
			return;
		}

		var nowFormatted = formatDateTime(new Date());
		var newUser = {
			id: Date.now(),
			name: document.getElementById('addName').value.trim(),
			username: document.getElementById('addUsername').value.trim(),
			role: document.getElementById('addRole').value,
			phone: document.getElementById('addPhone').value.trim(),
			password: document.getElementById('addPassword').value,
			status: document.getElementById('addStatus').value,
			createdAt: nowFormatted,
			updatedAt: nowFormatted
		};

		usersList.unshift(newUser);
		bootstrap.Modal.getInstance(document.getElementById('add-user')).hide();
		renderUsersTable();
	});

	// Edit User Submit
	document.getElementById('editUserForm').addEventListener('submit', function (e) {
		e.preventDefault();
		var id = Number(document.getElementById('editUserId').value);
		if (!validateUserForm('edit', id)) {
			return;
		}

		var user = usersList.find(function (u) { return u.id === id; });
		if (user) {
			user.name = document.getElementById('editName').value.trim();
			user.username = document.getElementById('editUsername').value.trim();
			user.role = document.getElementById('editRole').value;
			user.phone = document.getElementById('editPhone').value.trim();
			user.status = document.getElementById('editStatus').value;

			var updatedPassword = document.getElementById('editPassword').value;
			if (updatedPassword) {
				user.password = updatedPassword;
			}
			user.updatedAt = formatDateTime(new Date());
		}
		bootstrap.Modal.getInstance(document.getElementById('edit-user')).hide();
		renderUsersTable();
	});

	// Delete User Confirm
	document.getElementById('confirmDeleteBtn').addEventListener('click', function () {
		if (pendingDeleteId !== null) {
			usersList = usersList.filter(function (u) { return u.id !== pendingDeleteId; });
			pendingDeleteId = null;
			bootstrap.Modal.getInstance(document.getElementById('delete-modal')).hide();
			renderUsersTable();
		}
	});
});

// ==================== VALIDATION ====================

function bindUserFormValidation(prefix) {
	var nameInput = document.getElementById(prefix + 'Name');
	var usernameInput = document.getElementById(prefix + 'Username');
	var roleSelect = document.getElementById(prefix + 'Role');
	var phoneInput = document.getElementById(prefix + 'Phone');
	var pwdInput = document.getElementById(prefix + 'Password');

	nameInput.addEventListener('input', function () {
		validateRequiredField(nameInput, prefix + 'NameError', 'Name is required.');
	});

	usernameInput.addEventListener('input', function () {
		var excludeId = prefix === 'edit' ? Number(document.getElementById('editUserId').value) : null;
		validateUsernameField(prefix, excludeId);
	});
	usernameInput.addEventListener('blur', function () {
		var excludeId = prefix === 'edit' ? Number(document.getElementById('editUserId').value) : null;
		validateUsernameField(prefix, excludeId);
	});

	roleSelect.addEventListener('change', function () {
		validateRequiredField(roleSelect, prefix + 'RoleError', 'Please select a role.');
	});

	phoneInput.addEventListener('input', function () {
		this.value = this.value.replace(/[^0-9+\-\s]/g, '');
		validatePhoneField(prefix);
	});
	phoneInput.addEventListener('blur', function () {
		validatePhoneField(prefix);
	});

	pwdInput.addEventListener('input', function () {
		validatePasswordField(prefix);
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

function validateUsernameField(prefix, excludeUserId) {
	var inputEl = document.getElementById(prefix + 'Username');
	var errorElId = prefix + 'UsernameError';
	var val = inputEl.value.trim();

	if (!val) {
		return setFieldValidity(inputEl, errorElId, false, 'Username is required.');
	}
	if (!USERNAME_REGEX.test(val)) {
		return setFieldValidity(inputEl, errorElId, false, 'Use 3-30 characters (letters, numbers, . _ - only).');
	}

	var lowerVal = val.toLowerCase();
	var duplicate = usersList.some(function (u) {
		return u.username.toLowerCase() === lowerVal && u.id !== excludeUserId;
	});
	if (duplicate) {
		return setFieldValidity(inputEl, errorElId, false, 'This username is already taken.');
	}

	return setFieldValidity(inputEl, errorElId, true, '');
}

function validatePhoneField(prefix) {
	var inputEl = document.getElementById(prefix + 'Phone');
	var errorElId = prefix + 'PhoneError';
	var raw = inputEl.value.trim();

	if (!raw) {
		return setFieldValidity(inputEl, errorElId, false, 'Phone No is required.');
	}

	var cleaned = raw.replace(/[\s\-]/g, '');
	if (!PHONE_REGEX.test(cleaned)) {
		return setFieldValidity(inputEl, errorElId, false, 'Enter a valid 10-digit mobile number (e.g. 9876543210).');
	}

	return setFieldValidity(inputEl, errorElId, true, '');
}

function validatePasswordField(prefix) {
	var inputEl = document.getElementById(prefix + 'Password');
	var errorElId = prefix + 'PasswordError';
	var val = inputEl.value;

	// Optional on Edit; required on Add
	if (prefix === 'edit' && val.length === 0) {
		inputEl.classList.remove('is-invalid', 'is-valid');
		return true;
	}

	if (val.length < 6) {
		return setFieldValidity(inputEl, errorElId, false, 'Password must be at least 6 characters.');
	}

	return setFieldValidity(inputEl, errorElId, true, '');
}

function validateUserForm(prefix, excludeUserId) {
	var okName = validateRequiredField(document.getElementById(prefix + 'Name'), prefix + 'NameError', 'Name is required.');
	var okUsername = validateUsernameField(prefix, excludeUserId);
	var okRole = validateRequiredField(document.getElementById(prefix + 'Role'), prefix + 'RoleError', 'Please select a role.');
	var okPhone = validatePhoneField(prefix);
	var okPwd = validatePasswordField(prefix);

	return okName && okUsername && okRole && okPhone && okPwd;
}

function clearUserValidationState(prefix) {
	['Name', 'Username', 'Role', 'Phone', 'Password'].forEach(function (field) {
		var el = document.getElementById(prefix + field);
		if (el) el.classList.remove('is-valid', 'is-invalid');
	});
}

// ==================== TABLE & MODALS ====================

function getInitials(name) {
	var parts = (name || '').trim().split(/\s+/);
	if (!parts.length) return 'U';
	if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
	return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function renderRolePill(role) {
	var meta = ROLE_META[role] || { icon: 'ti-user', css: 'role-pill-employee' };
	return '<span class="role-pill ' + meta.css + '"><i class="ti ' + meta.icon + '"></i>' + escapeHtml(role) + '</span>';
}

function updateUserStats() {
	var total = usersList.length;
	var active = usersList.filter(function (u) { return u.status === 'Active'; }).length;
	var inactive = total - active;
	var adminManagers = usersList.filter(function (u) {
		return u.role === 'Superadmin' || u.role === 'Manager';
	}).length;

	document.getElementById('statTotalUsers').textContent = total;
	document.getElementById('statActiveUsers').textContent = active;
	document.getElementById('statInactiveUsers').textContent = inactive;
	document.getElementById('statAdminManagers').textContent = adminManagers;
}

function renderUsersTable() {
	updateUserStats();

	var query = document.getElementById('userSearchInput').value.trim().toLowerCase();
	var role = document.getElementById('roleFilter').value;
	var status = document.getElementById('statusFilter').value;
	var sortBy = document.getElementById('sortFilter').value;

	var filtered = usersList.filter(function (u) {
		var matchesSearch = u.name.toLowerCase().includes(query)
			|| u.username.toLowerCase().includes(query)
			|| u.phone.toLowerCase().includes(query);
		var matchesRole = role === 'ALL' || u.role === role;
		var matchesStatus = status === 'ALL' || u.status === status;
		return matchesSearch && matchesRole && matchesStatus;
	});

	if (sortBy === 'ASC') {
		filtered.sort(function (a, b) { return a.name.localeCompare(b.name); });
	} else if (sortBy === 'DESC') {
		filtered.sort(function (a, b) { return b.name.localeCompare(a.name); });
	}

	var tbody = document.getElementById('usersTableBody');
	if (!filtered.length) {
		tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">No users found.</td></tr>';
		return;
	}

	tbody.innerHTML = filtered.map(function (u) {
		var statusBadge = u.status === 'Active'
			? '<span class="badge badge-success d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Active</span>'
			: '<span class="badge badge-danger d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Inactive</span>';

		return '<tr>'
			+ '<td><div class="form-check form-check-md"><input class="form-check-input row-check" type="checkbox"></div></td>'
			+ '<td><div class="d-flex align-items-center gap-2">'
			+ '<span class="user-initials-avatar">' + escapeHtml(getInitials(u.name)) + '</span>'
			+ '<a href="javascript:void(0);" class="fw-semibold text-dark" onclick="openViewUser(' + u.id + ')">' + escapeHtml(u.name) + '</a>'
			+ '</div></td>'
			+ '<td><span class="text-muted">@</span>' + escapeHtml(u.username) + '</td>'
			+ '<td>' + escapeHtml(u.phone) + '</td>'
			+ '<td>' + renderRolePill(u.role) + '</td>'
			+ '<td>' + statusBadge + '</td>'
			+ '<td class="text-end"><div class="d-inline-flex align-items-center gap-1">'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-view" title="View Details" onclick="openViewUser(' + u.id + ')"><i class="ti ti-eye"></i></a>'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-edit" title="Edit User" onclick="openEditUser(' + u.id + ')"><i class="ti ti-edit"></i></a>'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-delete" title="Delete User" onclick="openDeleteUser(' + u.id + ')"><i class="ti ti-trash"></i></a>'
			+ '</div></td>'
			+ '</tr>';
	}).join('');
}

function openViewUser(id) {
	var u = usersList.find(function (item) { return item.id === id; });
	if (!u) return;

	activeDetailUserId = id;

	var statusBadge = u.status === 'Active'
		? '<span class="badge bg-success px-3 py-2 rounded-pill"><i class="ti ti-circle-check me-1"></i>Active</span>'
		: '<span class="badge bg-danger px-3 py-2 rounded-pill"><i class="ti ti-circle-x me-1"></i>Inactive</span>';

	document.getElementById('viewUserBody').innerHTML =
		/* Executive Hero Header */
		'<div class="user-detail-hero d-flex align-items-center justify-content-between flex-wrap gap-3">'
		+ '<div class="d-flex align-items-center gap-3">'
		+ '<div class="user-detail-avatar">' + escapeHtml(getInitials(u.name)) + '</div>'
		+ '<div>'
		+ '<h4 class="text-white fw-bold mb-1" style="font-size: 1.18rem;">' + escapeHtml(u.name) + '</h4>'
		+ '<div class="small" style="color: #cbd5e1;"><i class="ti ti-at me-1"></i>' + escapeHtml(u.username) + ' &bull; ' + escapeHtml(u.role) + '</div>'
		+ '</div>'
		+ '</div>'
		+ '<div class="d-flex align-items-center gap-2">'
		+ statusBadge
		+ '<button type="button" class="user-close-btn" data-bs-dismiss="modal" aria-label="Close"><i class="ti ti-x"></i></button>'
		+ '</div>'
		+ '</div>'

		/* Body Info Tiles */
		+ '<div class="p-3 px-4">'
		+ '<div class="row g-2">'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-user"></i></span><div><span class="detail-tile-label">Full Name</span><span class="detail-tile-val">' + escapeHtml(u.name) + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-at"></i></span><div><span class="detail-tile-label">Username</span><span class="detail-tile-val">' + escapeHtml(u.username) + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-shield-lock"></i></span><div><span class="detail-tile-label">Assigned Role</span><span class="detail-tile-val">' + escapeHtml(u.role) + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-phone"></i></span><div><span class="detail-tile-label">Phone No</span><span class="detail-tile-val">' + escapeHtml(u.phone) + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-activity"></i></span><div><span class="detail-tile-label">Account Status</span><span class="detail-tile-val">' + escapeHtml(u.status) + '</span></div></div></div>'
		+ '<div class="col-md-6">'
		+ '<div class="detail-info-tile justify-content-between">'
		+ '<div class="d-flex align-items-center gap-2 overflow-hidden">'
		+ '<span class="detail-tile-icon"><i class="ti ti-lock"></i></span>'
		+ '<div class="overflow-hidden"><span class="detail-tile-label">Password</span><span class="detail-tile-val" id="viewUserPassword" data-visible="false">••••••••</span></div>'
		+ '</div>'
		+ '<button type="button" class="btn btn-sm btn-light border px-2 py-1 flex-shrink-0" title="Show / Hide Password" onclick="toggleViewUserPassword(' + u.id + ', this)">'
		+ '<i class="ti ti-eye-off"></i>'
		+ '</button>'
		+ '</div>'
		+ '</div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-calendar-plus"></i></span><div><span class="detail-tile-label">Created At</span><span class="detail-tile-val">' + escapeHtml(u.createdAt || '-') + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-clock-edit"></i></span><div><span class="detail-tile-label">Updated At</span><span class="detail-tile-val">' + escapeHtml(u.updatedAt || '-') + '</span></div></div></div>'
		+ '</div>'
		+ '</div>';

	new bootstrap.Modal(document.getElementById('view-user')).show();
}

function toggleViewUserPassword(id, btn) {
	var u = usersList.find(function (item) { return item.id === id; });
	if (!u) return;

	var pwdEl = document.getElementById('viewUserPassword');
	var icon = btn.querySelector('i');
	var isVisible = pwdEl.getAttribute('data-visible') === 'true';

	if (isVisible) {
		pwdEl.textContent = '••••••••';
		pwdEl.setAttribute('data-visible', 'false');
		icon.className = 'ti ti-eye-off';
	} else {
		pwdEl.textContent = u.password || 'Not set';
		pwdEl.setAttribute('data-visible', 'true');
		icon.className = 'ti ti-eye';
	}
}

function openEditUser(id) {
	var u = usersList.find(function (item) { return item.id === id; });
	if (!u) return;

	clearUserValidationState('edit');
	document.getElementById('editUserId').value = u.id;
	document.getElementById('editUserSubtitle').textContent = 'Editing ' + u.name + ' (@' + u.username + ')';
	document.getElementById('editName').value = u.name;
	document.getElementById('editUsername').value = u.username;
	document.getElementById('editRole').value = u.role;
	document.getElementById('editPhone').value = u.phone;
	document.getElementById('editPassword').value = '';
	document.getElementById('editStatus').value = u.status;

	new bootstrap.Modal(document.getElementById('edit-user')).show();
}

function openDeleteUser(id) {
	var u = usersList.find(function (item) { return item.id === id; });
	if (!u) return;
	pendingDeleteId = id;
	document.getElementById('deleteUserName').textContent = u.name;
	new bootstrap.Modal(document.getElementById('delete-modal')).show();
}

function togglePasswordField(inputId, btn) {
	var input = document.getElementById(inputId);
	var icon = btn.querySelector('i');
	if (input.type === 'password') {
		input.type = 'text';
		icon.className = 'ti ti-eye';
	} else {
		input.type = 'password';
		icon.className = 'ti ti-eye-off';
	}
}

function resetFilters() {
	document.getElementById('userSearchInput').value = '';
	document.getElementById('roleFilter').value = 'ALL';
	document.getElementById('statusFilter').value = 'ALL';
	document.getElementById('sortFilter').value = 'RECENT';
	renderUsersTable();
}

function escapeHtml(str) {
	return String(str)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}
