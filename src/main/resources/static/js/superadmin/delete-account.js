var PORTAL_PILL_META = {
	Superadmin: { icon: 'ti-shield-lock',   css: 'portal-pill-superadmin' },
	Client:     { icon: 'ti-briefcase',     css: 'portal-pill-client' },
	ZP:         { icon: 'ti-building-bank', css: 'portal-pill-zp' }
};

// Mock delete account requests (replace with fetch('/api/v1/delete-requests') in backend phase)
var deleteRequests = [
	{
		id: 1,
		name: 'Kiran Deshpande',
		username: 'kiran_zp',
		email: 'kiran@punezp.gov.in',
		phone: '+91 9822104512',
		portal: 'ZP',
		role: 'Field Coordinator',
		requisitionDate: '05 Dec 2026',
		requestDate: '12 Dec 2026',
		reason: 'Transferred to another district office; new account issued under Satara ZP.',
		adminRemark: '',
		status: 'Pending',
		actionBy: '',
		actionDate: ''
	},
	{
		id: 2,
		name: 'Meera Nair',
		username: 'meera_client',
		email: 'meera@brightwave.in',
		phone: '+91 9823445511',
		portal: 'Client',
		role: 'Client Coordinator',
		requisitionDate: '08 Dec 2026',
		requestDate: '14 Dec 2026',
		reason: 'Contract completed with vendor organization; requested account closure.',
		adminRemark: '',
		status: 'Pending',
		actionBy: '',
		actionDate: ''
	},
	{
		id: 3,
		name: 'Vikram Pawar',
		username: 'vikram_emp',
		email: 'vikram@zielotech.com',
		phone: '+91 9823098765',
		portal: 'Superadmin',
		role: 'Employee',
		requisitionDate: '10 Dec 2026',
		requestDate: '16 Dec 2026',
		reason: 'Duplicate profile created during onboarding.',
		adminRemark: '',
		status: 'Pending',
		actionBy: '',
		actionDate: ''
	},
	{
		id: 4,
		name: 'Neha Kulkarni',
		username: 'neha_zp',
		email: 'neha@solapurzp.gov.in',
		phone: '+91 9822334455',
		portal: 'ZP',
		role: 'Department Officer',
		requisitionDate: '18 Nov 2026',
		requestDate: '25 Nov 2026',
		reason: 'Role reassigned; requested deactivation of previous login.',
		adminRemark: 'Account permanently deleted after audit sign-off.',
		status: 'Deleted',
		actionBy: 'rohan_admin',
		actionDate: '26 Nov 2026, 11:30 AM'
	},
	{
		id: 5,
		name: 'Sagar More',
		username: 'sagar_mgr',
		email: 'sagar@stellarlogistics.in',
		phone: '+91 9823778899',
		portal: 'Client',
		role: 'Manager',
		requisitionDate: '28 Nov 2026',
		requestDate: '03 Dec 2026',
		reason: 'Temporary leave of absence.',
		adminRemark: 'Rejected: account kept active per client admin confirmation.',
		status: 'Rejected',
		actionBy: 'rohan_admin',
		actionDate: '04 Dec 2026, 04:15 PM'
	}
];

var activeRequestId = null;
var pendingDeleteId = null;
var pendingRejectId = null;

function formatDateTime(date) {
	var d = date || new Date();
	var datePart = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
	var timePart = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
	return datePart + ', ' + timePart;
}

function getCurrentAdminUsername() {
	if (window.CURRENT_USERNAME && window.CURRENT_USERNAME.trim()) {
		return window.CURRENT_USERNAME.trim();
	}
	var topbarUserEl = document.querySelector('.topbar-user-name');
	if (topbarUserEl && topbarUserEl.textContent.trim()) {
		return topbarUserEl.textContent.trim();
	}
	return 'superadmin';
}

document.addEventListener('DOMContentLoaded', function () {
	['view-request', 'reject-modal', 'delete_modal'].forEach(function (id) {
		var el = document.getElementById(id);
		if (el) document.body.appendChild(el);
	});

	renderRequestsTable();

	document.getElementById('reqSearchInput').addEventListener('input', renderRequestsTable);
	document.getElementById('portalFilter').addEventListener('change', renderRequestsTable);
	document.getElementById('statusFilter').addEventListener('change', renderRequestsTable);
	document.getElementById('sortFilter').addEventListener('change', renderRequestsTable);

	document.getElementById('select-all').addEventListener('change', function () {
		var checked = this.checked;
		document.querySelectorAll('#deleteRequestsTableBody .row-check').forEach(function (cb) {
			cb.checked = checked;
		});
	});

	// View Modal -> Reject shortcut
	document.getElementById('detailToRejectBtn').addEventListener('click', function () {
		if (activeRequestId === null) return;
		var instance = bootstrap.Modal.getInstance(document.getElementById('view-request'));
		if (instance) instance.hide();
		setTimeout(function () {
			openRejectModal(activeRequestId);
		}, 180);
	});

	// View Modal -> Approve Delete shortcut
	document.getElementById('detailToDeleteBtn').addEventListener('click', function () {
		if (activeRequestId === null) return;
		var instance = bootstrap.Modal.getInstance(document.getElementById('view-request'));
		if (instance) instance.hide();
		setTimeout(function () {
			openDeleteModal(activeRequestId);
		}, 180);
	});

	// Confirm Reject Submit
	document.getElementById('rejectRequestForm').addEventListener('submit', function (e) {
		e.preventDefault();
		if (pendingRejectId !== null) {
			var req = deleteRequests.find(function (r) { return r.id === pendingRejectId; });
			if (req) {
				req.status = 'Rejected';
				req.adminRemark = document.getElementById('rejectRemark').value.trim() || 'Request rejected by Superadmin; account kept active.';
				req.actionBy = getCurrentAdminUsername();
				req.actionDate = formatDateTime(new Date());
			}
			pendingRejectId = null;
			this.reset();
			bootstrap.Modal.getInstance(document.getElementById('reject-modal')).hide();
			renderRequestsTable();
		}
	});

	// Confirm Approve Delete
	document.getElementById('confirmDeleteBtn').addEventListener('click', function () {
		if (pendingDeleteId !== null) {
			var req = deleteRequests.find(function (r) { return r.id === pendingDeleteId; });
			if (req) {
				req.status = 'Deleted';
				req.adminRemark = 'Account deletion approved and processed by Superadmin.';
				req.actionBy = getCurrentAdminUsername();
				req.actionDate = formatDateTime(new Date());
			}
			pendingDeleteId = null;
			bootstrap.Modal.getInstance(document.getElementById('delete_modal')).hide();
			renderRequestsTable();
		}
	});
});

// ==================== HELPERS ====================

function getInitials(name) {
	var parts = (name || '').trim().split(/\s+/);
	if (!parts.length) return 'U';
	if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
	return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function renderPortalPill(portal) {
	var meta = PORTAL_PILL_META[portal] || { icon: 'ti-apps', css: 'portal-pill-zp' };
	return '<span class="portal-pill ' + meta.css + '"><i class="ti ' + meta.icon + '"></i>' + escapeHtml(portal) + '</span>';
}

function renderStatusBadge(status) {
	if (status === 'Pending') {
		return '<span class="badge bg-warning text-dark d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Pending</span>';
	}
	if (status === 'Deleted') {
		return '<span class="badge badge-danger d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Deleted</span>';
	}
	return '<span class="badge badge-success d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Rejected</span>';
}

function updateStats() {
	var total = deleteRequests.length;
	var pending = deleteRequests.filter(function (r) { return r.status === 'Pending'; }).length;
	var deleted = deleteRequests.filter(function (r) { return r.status === 'Deleted'; }).length;
	var rejected = deleteRequests.filter(function (r) { return r.status === 'Rejected'; }).length;

	document.getElementById('statTotalRequests').textContent = total;
	document.getElementById('statPendingRequests').textContent = pending;
	document.getElementById('statDeletedAccounts').textContent = deleted;
	document.getElementById('statRejectedRequests').textContent = rejected;
}

// ==================== TABLE RENDERING ====================

function renderRequestsTable() {
	updateStats();

	var query = document.getElementById('reqSearchInput').value.trim().toLowerCase();
	var portal = document.getElementById('portalFilter').value;
	var status = document.getElementById('statusFilter').value;
	var sortBy = document.getElementById('sortFilter').value;

	var filtered = deleteRequests.filter(function (r) {
		var matchesSearch = r.name.toLowerCase().includes(query)
			|| r.username.toLowerCase().includes(query)
			|| r.email.toLowerCase().includes(query)
			|| r.role.toLowerCase().includes(query)
			|| (r.reason || '').toLowerCase().includes(query);
		var matchesPortal = portal === 'ALL' || r.portal === portal;
		var matchesStatus = status === 'ALL' || r.status === status;
		return matchesSearch && matchesPortal && matchesStatus;
	});

	if (sortBy === 'ASC') {
		filtered.sort(function (a, b) { return a.name.localeCompare(b.name); });
	} else if (sortBy === 'DESC') {
		filtered.sort(function (a, b) { return b.name.localeCompare(a.name); });
	}

	var tbody = document.getElementById('deleteRequestsTableBody');
	if (!filtered.length) {
		tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">No delete account requests found.</td></tr>';
		return;
	}

	tbody.innerHTML = filtered.map(function (r) {
		var actionButtons = '<a href="javascript:void(0);" class="action-btn action-btn-view" title="View Request Details" onclick="openViewRequest(' + r.id + ')"><i class="ti ti-eye"></i></a>';

		if (r.status === 'Pending') {
			actionButtons += '<a href="javascript:void(0);" class="action-btn action-btn-reject" title="Reject & Keep Account" onclick="openRejectModal(' + r.id + ')"><i class="ti ti-restore"></i></a>'
				+ '<a href="javascript:void(0);" class="action-btn action-btn-delete" title="Approve & Delete Account" onclick="openDeleteModal(' + r.id + ')"><i class="ti ti-trash"></i></a>';
		}

		return '<tr>'
			+ '<td><div class="form-check form-check-md"><input class="form-check-input row-check" type="checkbox"></div></td>'
			+ '<td><div class="d-flex align-items-center gap-2">'
			+ '<span class="user-initials-avatar">' + escapeHtml(getInitials(r.name)) + '</span>'
			+ '<div><a href="javascript:void(0);" class="fw-semibold text-dark d-block" onclick="openViewRequest(' + r.id + ')">' + escapeHtml(r.name) + '</a>'
			+ '<small class="text-muted">@' + escapeHtml(r.username) + '</small></div>'
			+ '</div></td>'
			+ '<td><div class="mb-1">' + renderPortalPill(r.portal) + '</div><small class="text-muted">' + escapeHtml(r.role) + '</small></td>'
			+ '<td>' + escapeHtml(r.requisitionDate) + '</td>'
			+ '<td>' + escapeHtml(r.requestDate) + '</td>'
			+ '<td>' + renderStatusBadge(r.status) + '</td>'
			+ '<td class="text-end"><div class="d-inline-flex align-items-center gap-1">' + actionButtons + '</div></td>'
			+ '</tr>';
	}).join('');
}

// ==================== MODALS ====================

function openViewRequest(id) {
	var r = deleteRequests.find(function (item) { return item.id === id; });
	if (!r) return;

	activeRequestId = id;

	var heroBadge = r.status === 'Pending'
		? '<span class="badge bg-warning text-dark px-3 py-2 rounded-pill"><i class="ti ti-clock me-1"></i>Pending</span>'
		: (r.status === 'Deleted'
			? '<span class="badge bg-danger px-3 py-2 rounded-pill"><i class="ti ti-user-x me-1"></i>Deleted</span>'
			: '<span class="badge bg-success px-3 py-2 rounded-pill"><i class="ti ti-user-check me-1"></i>Rejected</span>');

	// Show Approve / Reject footer actions only for Pending requests
	var actionGroup = document.getElementById('detailActionGroup');
	if (r.status === 'Pending') {
		actionGroup.classList.remove('d-none');
	} else {
		actionGroup.classList.add('d-none');
	}

	// Dynamic Audit Labels & Values for Approved / Rejected / Pending
	var actionByLabel = 'Approved / Rejected By';
	var actionDateLabel = 'Action Date & Time';
	var actionByIcon = 'ti-user-shield';
	var actionDateIcon = 'ti-calendar-time';

	if (r.status === 'Deleted') {
		actionByLabel = 'Approved By';
		actionDateLabel = 'Approved Date & Time';
		actionByIcon = 'ti-user-check';
		actionDateIcon = 'ti-calendar-check';
	} else if (r.status === 'Rejected') {
		actionByLabel = 'Rejected By';
		actionDateLabel = 'Rejected Date & Time';
		actionByIcon = 'ti-user-x';
		actionDateIcon = 'ti-calendar-off';
	}

	var actionByHtml = r.actionBy
		? escapeHtml(r.actionBy.indexOf(' ') === -1 ? '@' + r.actionBy : r.actionBy)
		: '<span class="text-muted fw-normal">Pending Review</span>';

	var actionDateHtml = r.actionDate
		? escapeHtml(r.actionDate)
		: '<span class="text-muted fw-normal">Pending Review</span>';

	var remarkHtml = r.adminRemark
		? '<div class="p-2 px-3 rounded border bg-light mt-2 small"><strong class="text-dark"><i class="ti ti-message-check text-primary me-1"></i>Admin Remark:</strong> ' + escapeHtml(r.adminRemark) + '</div>'
		: '';

	document.getElementById('viewRequestBody').innerHTML =
		'<div class="del-detail-hero d-flex align-items-center justify-content-between flex-wrap gap-3">'
		+ '<div class="d-flex align-items-center gap-3">'
		+ '<div class="del-detail-avatar">' + escapeHtml(getInitials(r.name)) + '</div>'
		+ '<div>'
		+ '<h4 class="text-white fw-bold mb-1" style="font-size: 1.18rem;">' + escapeHtml(r.name) + '</h4>'
		+ '<div class="small" style="color: #cbd5e1;"><i class="ti ti-at me-1"></i>' + escapeHtml(r.username) + ' &bull; ' + escapeHtml(r.portal) + ' Portal</div>'
		+ '</div>'
		+ '</div>'
		+ '<div class="d-flex align-items-center gap-2">'
		+ heroBadge
		+ '<button type="button" class="del-close-btn" data-bs-dismiss="modal" aria-label="Close"><i class="ti ti-x"></i></button>'
		+ '</div>'
		+ '</div>'

		+ '<div class="p-3 px-4">'
		+ '<div class="row g-2 mb-3">'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-mail"></i></span><div><span class="detail-tile-label">Email Address</span><span class="detail-tile-val">' + escapeHtml(r.email) + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-phone"></i></span><div><span class="detail-tile-label">Phone No</span><span class="detail-tile-val">' + escapeHtml(r.phone) + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-shield-lock"></i></span><div><span class="detail-tile-label">Role &amp; Portal</span><span class="detail-tile-val">' + escapeHtml(r.role) + ' (' + escapeHtml(r.portal) + ')</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-calendar-event"></i></span><div><span class="detail-tile-label">Requisition Date</span><span class="detail-tile-val">' + escapeHtml(r.requisitionDate) + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-calendar-x"></i></span><div><span class="detail-tile-label">Delete Request Date</span><span class="detail-tile-val">' + escapeHtml(r.requestDate) + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-activity"></i></span><div><span class="detail-tile-label">Request Status</span><span class="detail-tile-val">' + escapeHtml(r.status) + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ' + actionByIcon + '"></i></span><div><span class="detail-tile-label">' + actionByLabel + '</span><span class="detail-tile-val">' + actionByHtml + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ' + actionDateIcon + '"></i></span><div><span class="detail-tile-label">' + actionDateLabel + '</span><span class="detail-tile-val">' + actionDateHtml + '</span></div></div></div>'
		+ '</div>'

		+ '<div class="reason-box">'
		+ '<div class="small fw-bold text-dark mb-1"><i class="ti ti-alert-triangle text-warning me-1"></i>Reason for Account Deletion</div>'
		+ '<div class="small text-dark">' + escapeHtml(r.reason || 'No reason provided by user.') + '</div>'
		+ '</div>'
		+ remarkHtml
		+ '</div>';

	new bootstrap.Modal(document.getElementById('view-request')).show();
}

function openRejectModal(id) {
	var r = deleteRequests.find(function (item) { return item.id === id; });
	if (!r) return;
	pendingRejectId = id;
	document.getElementById('rejectUserName').textContent = r.name + ' (@' + r.username + ')';
	document.getElementById('rejectRemark').value = '';
	new bootstrap.Modal(document.getElementById('reject-modal')).show();
}

function openDeleteModal(id) {
	var r = deleteRequests.find(function (item) { return item.id === id; });
	if (!r) return;
	pendingDeleteId = id;
	document.getElementById('deleteUserName').textContent = r.name + ' (@' + r.username + ')';
	new bootstrap.Modal(document.getElementById('delete_modal')).show();
}

function resetRequestFilters() {
	document.getElementById('reqSearchInput').value = '';
	document.getElementById('portalFilter').value = 'ALL';
	document.getElementById('statusFilter').value = 'ALL';
	document.getElementById('sortFilter').value = 'RECENT';
	renderRequestsTable();
}

function escapeHtml(str) {
	return String(str)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}
