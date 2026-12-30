var CP = null;
var activeVendor = null;
var allAdmins = [];
var activeViewAdminId = null;
var pendingDeleteAdminId = null;
var toastTimer = null;

var DEFAULT_ADMINS = [
	{ id: 1, companyName: 'BrightWave Supplies', name: 'Ajay Deshpande', username: 'admin', createdAt: '2026-06-24 12:14:51', passwordUpdatedAt: '2026-06-24 12:14:51', passwordSet: true },
	{ id: 2, companyName: 'BrightWave Supplies', name: 'Pratik', username: 'pratik123', createdAt: '2026-06-25 07:35:44', passwordUpdatedAt: '2026-06-25 07:35:44', passwordSet: true }
];

function getInitials(name) {
	var parts = String(name || 'A').trim().split(/\s+/).filter(Boolean);
	if (!parts.length) return 'AD';
	if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
	return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function showToast(msg) {
	var wrap = document.getElementById('adminToastWrap');
	var label = document.getElementById('adminToastMsg');
	if (!wrap || !label) return;
	label.textContent = msg;
	wrap.classList.remove('d-none');
	clearTimeout(toastTimer);
	toastTimer = setTimeout(function () {
		wrap.classList.add('d-none');
	}, 2600);
}

function togglePwd(inputId, btn) {
	var el = document.getElementById(inputId);
	var icon = btn.querySelector('i');
	if (el.type === 'password') {
		el.type = 'text';
		icon.className = 'ti ti-eye-off';
	} else {
		el.type = 'password';
		icon.className = 'ti ti-eye';
	}
}

function updatePasswordStrength(pwd) {
	var bar = document.getElementById('addPwdStrengthBar');
	var txt = document.getElementById('addPwdStrengthText');
	if (!bar || !txt) return;

	if (!pwd) {
		bar.style.width = '0%';
		bar.style.backgroundColor = '#e2e8f0';
		txt.textContent = 'Enter at least 6 characters';
		txt.className = 'text-muted';
		return;
	}

	var score = 0;
	if (pwd.length >= 6) score++;
	if (pwd.length >= 10) score++;
	if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score++;
	if (/\d/.test(pwd)) score++;
	if (/[^A-Za-z0-9]/.test(pwd)) score++;

	if (pwd.length < 6) {
		bar.style.width = '22%';
		bar.style.backgroundColor = '#ef4444';
		txt.textContent = 'Too short (min 6 chars)';
		txt.className = 'text-danger';
	} else if (score <= 2) {
		bar.style.width = '50%';
		bar.style.backgroundColor = '#f59e0b';
		txt.textContent = 'Fair password';
		txt.className = 'text-warning';
	} else if (score === 3) {
		bar.style.width = '78%';
		bar.style.backgroundColor = '#3b82f6';
		txt.textContent = 'Good password';
		txt.className = 'text-primary';
	} else {
		bar.style.width = '100%';
		bar.style.backgroundColor = '#10b981';
		txt.textContent = 'Strong password';
		txt.className = 'text-success';
	}
}

function generateStrongPassword() {
	var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789@#$';
	var out = '';
	for (var i = 0; i < 10; i++) {
		out += chars.charAt(Math.floor(Math.random() * chars.length));
	}
	var el = document.getElementById('addAdminPassword');
	el.value = out;
	el.type = 'text';
	var toggleBtn = el.parentElement.querySelector('.adm-pwd-toggle i');
	if (toggleBtn) toggleBtn.className = 'ti ti-eye-off';
	updatePasswordStrength(out);
	el.classList.remove('is-invalid');
	document.getElementById('addAdminPasswordErr').classList.add('d-none');
}

function copyUsername(username) {
	if (navigator.clipboard && navigator.clipboard.writeText) {
		navigator.clipboard.writeText(username).then(function () {
			showToast('Copied "' + username + '" to clipboard');
		}).catch(function () {
			showToast('Username: ' + username);
		});
	} else {
		showToast('Username: ' + username);
	}
}

function getVendorAdmins() {
	var company = (activeVendor.companyName || '').toLowerCase();
	return allAdmins.filter(function (a) { return (a.companyName || '').toLowerCase() === company; });
}

function updateAdminKpis(list) {
	document.getElementById('kpiTotalAdmins').textContent = list.length;
	document.getElementById('adminTotalCount').textContent = list.length;
	document.getElementById('kpiOrgScope').textContent = activeVendor.companyName || 'Organization';

	if (list.length) {
		var latest = list.slice().sort(function (a, b) {
			return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
		})[0];
		document.getElementById('kpiLatestAdmin').textContent = latest.name + ' (@' + latest.username + ')';
	} else {
		document.getElementById('kpiLatestAdmin').textContent = 'None yet';
	}
}

function renderAdminsTable() {
	var q = document.getElementById('adminSearchInput').value.trim().toLowerCase();
	var sortBy = document.getElementById('adminSortSelect').value;
	var list = getVendorAdmins();
	updateAdminKpis(list);

	var filtered = list.filter(function (a) {
		return (a.name || '').toLowerCase().includes(q) || (a.username || '').toLowerCase().includes(q);
	});

	if (sortBy === 'NAME_ASC') {
		filtered.sort(function (a, b) { return (a.name || '').localeCompare(b.name || ''); });
	} else if (sortBy === 'USER_ASC') {
		filtered.sort(function (a, b) { return (a.username || '').localeCompare(b.username || ''); });
	} else {
		filtered.sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
	}

	var tbody = document.getElementById('adminsTableBody');
	if (!filtered.length) {
		tbody.innerHTML = '<tr><td colspan="5" class="text-center py-5 text-muted">'
			+ '<i class="ti ti-users-off fs-28 d-block mb-2 opacity-50"></i>'
			+ '<div class="fw-medium">No admin accounts found</div>'
			+ '<small>Create an account using the form on the left.</small>'
			+ '</td></tr>';
		return;
	}

	tbody.innerHTML = filtered.map(function (a, i) {
		var safeUser = CP.escapeHtml(a.username);
		return '<tr>'
			+ '<td class="text-muted fw-semibold">' + (i + 1) + '</td>'
			+ '<td><div class="d-flex align-items-center gap-2">'
			+ '<span class="adm-avatar">' + CP.escapeHtml(getInitials(a.name)) + '</span>'
			+ '<div><a href="javascript:void(0);" class="fw-semibold text-dark d-block" onclick="openViewAdmin(' + a.id + ')">' + CP.escapeHtml(a.name) + '</a>'
			+ '<small class="text-muted" style="font-size: 0.72rem;">Portal Admin</small></div>'
			+ '</div></td>'
			+ '<td><span class="adm-username-pill">@' + safeUser
			+ ' <button type="button" class="adm-copy-btn" title="Copy username" onclick="copyUsername(\'' + safeUser.replace(/'/g, "\\'") + '\')"><i class="ti ti-copy"></i></button>'
			+ '</span></td>'
			+ '<td><div class="small fw-medium text-dark">' + CP.escapeHtml((a.createdAt || '-').split(' ')[0]) + '</div>'
			+ '<small class="text-muted" style="font-size: 0.72rem;">' + CP.escapeHtml((a.createdAt || '').split(' ')[1] || '') + '</small></td>'
			+ '<td class="text-end"><div class="d-inline-flex align-items-center gap-1">'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-view" title="View Details" onclick="openViewAdmin(' + a.id + ')"><i class="ti ti-eye"></i></a>'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-edit" title="Edit / Reset Password" onclick="openEditAdmin(' + a.id + ')"><i class="ti ti-edit"></i></a>'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-delete" title="Delete Admin" onclick="openDeleteAdmin(' + a.id + ')"><i class="ti ti-trash"></i></a>'
			+ '</div></td>'
			+ '</tr>';
	}).join('');
}

function openViewAdmin(id) {
	var a = allAdmins.find(function (x) { return x.id === id; });
	if (!a) return;
	activeViewAdminId = id;

	document.getElementById('viewAdminBody').innerHTML =
		'<div class="adm-modal-header d-flex align-items-center justify-content-between gap-3">'
		+ '<div class="d-flex align-items-center gap-3">'
		+ '<span class="adm-form-header-icon fw-bold" style="font-size: 0.95rem;">' + CP.escapeHtml(getInitials(a.name)) + '</span>'
		+ '<div>'
		+ '<h5 class="modal-title">' + CP.escapeHtml(a.name) + '</h5>'
		+ '<p class="mb-0" style="font-size: 0.75rem; color: #cbd5e1;">@' + CP.escapeHtml(a.username) + ' &bull; ' + CP.escapeHtml(a.companyName) + '</p>'
		+ '</div>'
		+ '</div>'
		+ '<button type="button" class="adm-modal-close" data-bs-dismiss="modal" aria-label="Close"><i class="ti ti-x"></i></button>'
		+ '</div>'

		+ '<div class="p-4">'
		+ '<div class="row g-2">'
		+ '<div class="col-6"><div class="adm-detail-tile"><span class="adm-detail-icon"><i class="ti ti-user"></i></span><div><span class="adm-detail-label">Full Name</span><span class="adm-detail-val">' + CP.escapeHtml(a.name) + '</span></div></div></div>'
		+ '<div class="col-6"><div class="adm-detail-tile"><span class="adm-detail-icon"><i class="ti ti-at"></i></span><div><span class="adm-detail-label">Username</span><span class="adm-detail-val">' + CP.escapeHtml(a.username) + '</span></div></div></div>'
		+ '<div class="col-6"><div class="adm-detail-tile"><span class="adm-detail-icon"><i class="ti ti-building-store"></i></span><div><span class="adm-detail-label">Organization</span><span class="adm-detail-val">' + CP.escapeHtml(a.companyName) + '</span></div></div></div>'
		+ '<div class="col-6"><div class="adm-detail-tile"><span class="adm-detail-icon"><i class="ti ti-lock"></i></span><div><span class="adm-detail-label">Password</span><span class="adm-detail-val">' + (a.passwordSet ? 'Protected (Set)' : 'Not Set') + '</span></div></div></div>'
		+ '<div class="col-6"><div class="adm-detail-tile"><span class="adm-detail-icon"><i class="ti ti-calendar-plus"></i></span><div><span class="adm-detail-label">Created At</span><span class="adm-detail-val">' + CP.escapeHtml(a.createdAt || '-') + '</span></div></div></div>'
		+ '<div class="col-6"><div class="adm-detail-tile"><span class="adm-detail-icon"><i class="ti ti-clock-edit"></i></span><div><span class="adm-detail-label">Password Updated</span><span class="adm-detail-val">' + CP.escapeHtml(a.passwordUpdatedAt || a.createdAt || '-') + '</span></div></div></div>'
		+ '</div>'
		+ '</div>';

	new bootstrap.Modal(document.getElementById('viewAdminModal')).show();
}

function openEditAdmin(id) {
	var a = allAdmins.find(function (x) { return x.id === id; });
	if (!a) return;
	document.getElementById('editAdminId').value = a.id;
	document.getElementById('editAdminSubtitle').textContent = 'Updating @' + a.username + ' (' + a.name + ')';
	document.getElementById('editAdminName').value = a.name;
	document.getElementById('editAdminUsername').value = a.username;
	document.getElementById('editAdminPassword').value = '';
	['editAdminNameErr', 'editAdminUsernameErr', 'editAdminPasswordErr'].forEach(function (errId) {
		document.getElementById(errId).classList.add('d-none');
	});
	['editAdminName', 'editAdminUsername', 'editAdminPassword'].forEach(function (k) {
		document.getElementById(k).classList.remove('is-invalid', 'is-valid');
	});
	new bootstrap.Modal(document.getElementById('editAdminModal')).show();
}

function openDeleteAdmin(id) {
	var a = allAdmins.find(function (x) { return x.id === id; });
	if (!a) return;
	pendingDeleteAdminId = id;
	document.getElementById('deleteAdminLabel').textContent = a.name + ' (@' + a.username + ')';
	new bootstrap.Modal(document.getElementById('deleteAdminModal')).show();
}

function isDuplicateUsername(username, excludeId) {
	var lower = username.toLowerCase();
	return allAdmins.some(function (a) { return (a.username || '').toLowerCase() === lower && a.id !== excludeId; });
}

document.addEventListener('DOMContentLoaded', function () {
	CP = window.CLIENT_PORTAL;

	['viewAdminModal', 'editAdminModal', 'deleteAdminModal', 'adminToastWrap'].forEach(function (id) {
		var el = document.getElementById(id);
		if (el) document.body.appendChild(el);
	});

	activeVendor = CP.resolveActiveVendor();
	document.getElementById('adminVendorTitle').textContent = activeVendor.companyName;
	allAdmins = CP.readList(CP.KEYS.ADMINS, DEFAULT_ADMINS);
	if (!localStorage.getItem(CP.KEYS.ADMINS)) CP.writeList(CP.KEYS.ADMINS, allAdmins);

	renderAdminsTable();

	document.getElementById('adminSearchInput').addEventListener('input', renderAdminsTable);
	document.getElementById('adminSortSelect').addEventListener('change', renderAdminsTable);
	document.getElementById('generatePwdBtn').addEventListener('click', generateStrongPassword);
	document.getElementById('addAdminPassword').addEventListener('input', function () {
		updatePasswordStrength(this.value);
	});

	// Transition View -> Edit
	document.getElementById('viewToEditAdminBtn').addEventListener('click', function () {
		if (activeViewAdminId === null) return;
		var inst = bootstrap.Modal.getInstance(document.getElementById('viewAdminModal'));
		if (inst) inst.hide();
		setTimeout(function () { openEditAdmin(activeViewAdminId); }, 180);
	});

	// Delete Confirm
	document.getElementById('confirmDeleteAdminBtn').addEventListener('click', function () {
		if (pendingDeleteAdminId !== null) {
			allAdmins = allAdmins.filter(function (x) { return x.id !== pendingDeleteAdminId; });
			pendingDeleteAdminId = null;
			CP.writeList(CP.KEYS.ADMINS, allAdmins);
			bootstrap.Modal.getInstance(document.getElementById('deleteAdminModal')).hide();
			renderAdminsTable();
			showToast('Admin account deleted');
		}
	});

	// Add Admin Submit
	document.getElementById('addAdminForm').addEventListener('submit', function (e) {
		e.preventDefault();
		var nameEl = document.getElementById('addAdminName');
		var userEl = document.getElementById('addAdminUsername');
		var pwdEl = document.getElementById('addAdminPassword');

		var nameErr = document.getElementById('addAdminNameErr');
		var userErr = document.getElementById('addAdminUsernameErr');
		var pwdErr = document.getElementById('addAdminPasswordErr');

		var name = nameEl.value.trim();
		var username = userEl.value.trim();
		var pwd = pwdEl.value;
		var ok = true;

		var badName = name.length < 2;
		nameEl.classList.toggle('is-invalid', badName);
		nameErr.classList.toggle('d-none', !badName);
		if (badName) ok = false;

		var dup = isDuplicateUsername(username, null);
		var badUser = username.length < 3 || /\s/.test(username) || dup;
		userErr.textContent = dup ? 'This username is already taken.' : 'Username must be at least 3 characters with no spaces.';
		userEl.classList.toggle('is-invalid', badUser);
		userErr.classList.toggle('d-none', !badUser);
		if (badUser) ok = false;

		var badPwd = pwd.length < 6;
		pwdEl.classList.toggle('is-invalid', badPwd);
		pwdErr.classList.toggle('d-none', !badPwd);
		if (badPwd) ok = false;

		if (!ok) return;

		var now = CP.formatSqlDateTime();
		allAdmins.unshift({
			id: Date.now(),
			companyName: activeVendor.companyName,
			name: name,
			username: username,
			createdAt: now,
			passwordUpdatedAt: now,
			passwordSet: true
		});
		CP.writeList(CP.KEYS.ADMINS, allAdmins);

		this.reset();
		pwdEl.type = 'password';
		var toggleIcon = pwdEl.parentElement.querySelector('.adm-pwd-toggle i');
		if (toggleIcon) toggleIcon.className = 'ti ti-eye';
		updatePasswordStrength('');
		[nameEl, userEl, pwdEl].forEach(function (el) { el.classList.remove('is-invalid', 'is-valid'); });
		[nameErr, userErr, pwdErr].forEach(function (el) { el.classList.add('d-none'); });

		renderAdminsTable();
		showToast('Admin "@' + username + '" created successfully');
	});

	// Edit Admin Submit
	document.getElementById('editAdminForm').addEventListener('submit', function (e) {
		e.preventDefault();
		var id = Number(document.getElementById('editAdminId').value);
		var nameEl = document.getElementById('editAdminName');
		var userEl = document.getElementById('editAdminUsername');
		var pwdEl = document.getElementById('editAdminPassword');

		var nameErr = document.getElementById('editAdminNameErr');
		var userErr = document.getElementById('editAdminUsernameErr');
		var pwdErr = document.getElementById('editAdminPasswordErr');

		var name = nameEl.value.trim();
		var username = userEl.value.trim();
		var pwd = pwdEl.value;
		var ok = true;

		var badName = name.length < 2;
		nameEl.classList.toggle('is-invalid', badName);
		nameErr.classList.toggle('d-none', !badName);
		if (badName) ok = false;

		var dup = isDuplicateUsername(username, id);
		var badUser = username.length < 3 || /\s/.test(username) || dup;
		userErr.textContent = dup ? 'This username is already taken.' : 'Username must be at least 3 characters with no spaces.';
		userEl.classList.toggle('is-invalid', badUser);
		userErr.classList.toggle('d-none', !badUser);
		if (badUser) ok = false;

		var badPwd = pwd.length > 0 && pwd.length < 6;
		pwdEl.classList.toggle('is-invalid', badPwd);
		pwdErr.classList.toggle('d-none', !badPwd);
		if (badPwd) ok = false;

		if (!ok) return;

		var target = allAdmins.find(function (x) { return x.id === id; });
		if (target) {
			target.name = name;
			target.username = username;
			if (pwd.length >= 6) {
				target.passwordUpdatedAt = CP.formatSqlDateTime();
				target.passwordSet = true;
			}
			CP.writeList(CP.KEYS.ADMINS, allAdmins);
		}
		bootstrap.Modal.getInstance(document.getElementById('editAdminModal')).hide();
		renderAdminsTable();
		showToast('Admin account updated');
	});

	// Export CSV
	document.getElementById('exportAdminsCsvBtn').addEventListener('click', function () {
		var rows = getVendorAdmins().map(function (a, i) {
			return [i + 1, a.name, a.username, a.companyName, a.createdAt || '-', a.passwordUpdatedAt || '-'];
		});
		CP.exportToCsv('admin-usernames-report.csv', ['ID', 'Name', 'Username', 'Organization', 'Created At', 'Password Updated'], rows);
		showToast('Exported username report CSV');
	});
});
