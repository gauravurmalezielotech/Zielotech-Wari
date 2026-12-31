(function () {
	var CP = null;
	var activeVendor = null;
	var PHONE_REGEX = /^(?:\+91|91)?[6-9]\d{9}$/;
	var toastTimer = null;

	// Tracks the original saved values for the currently selected project
	var originalValues = {
		projectId: '',
		supervisorName: '',
		supervisorContact: ''
	};

	var SERVICE_COLOR_CLASS = {
		'Toilets Services':       '',
		'German Hanger Services': 'svc-violet',
		'Medical Services':       'svc-rose',
		'Security Services':      'svc-indigo',
		'Foot Care Services':     'svc-amber',
		'Hospitality Services':   'svc-emerald'
	};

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

	function getVendorProjects() {
		return CP.getVendorProjects(activeVendor);
	}

	function isProjectConfigured(p) {
		return Boolean(p && (p.clientConfigured || (p.supervisorName && p.supervisorName.trim())));
	}

	function normalizeClientStatus(status) {
		return status === 'Inactive' ? 'Inactive' : 'Active';
	}

	function renderServicePillsHtml(services) {
		var list = Array.isArray(services) ? services : [];
		if (!list.length) {
			return '<span class="text-muted small">No services listed</span>';
		}
		return list.map(function (svc) {
			var icon = (CP.SERVICE_ICONS && CP.SERVICE_ICONS[svc]) || 'ti-check';
			var cls = SERVICE_COLOR_CLASS[svc] || '';
			return '<span class="cp-service-pill ' + cls + '"><i class="ti ' + icon + '"></i>' + CP.escapeHtml(svc) + '</span>';
		}).join('');
	}

	function getChangedFields() {
		var pid = document.getElementById('cpProjectSelect').value;
		if (!pid || pid !== originalValues.projectId) return [];

		var nextName = document.getElementById('cpSupervisorName').value.trim();
		var nextContact = document.getElementById('cpSupervisorContact').value.trim();
		var changes = [];

		if (nextName !== originalValues.supervisorName) {
			changes.push({
				label: 'Supervisor Name',
				oldVal: originalValues.supervisorName || 'Not set',
				newVal: nextName
			});
		}
		if (nextContact !== originalValues.supervisorContact) {
			changes.push({
				label: 'Contact No',
				oldVal: originalValues.supervisorContact || 'Not set',
				newVal: nextContact
			});
		}
		return changes;
	}

	function updateDirtyState() {
		var pid = document.getElementById('cpProjectSelect').value;
		var submitBtn = document.getElementById('cpSubmitBtn');
		var hintEl = document.getElementById('cpChangeHint');

		if (!pid) {
			submitBtn.disabled = true;
			hintEl.classList.remove('has-changes');
			hintEl.innerHTML = '<i class="ti ti-info-circle"></i><span>Select a project and edit fields to enable update</span>';
			return;
		}

		var changes = getChangedFields();
		if (changes.length > 0) {
			submitBtn.disabled = false;
			hintEl.classList.add('has-changes');
			hintEl.innerHTML = '<i class="ti ti-pencil"></i><span>' + changes.length + (changes.length === 1 ? ' field modified' : ' fields modified') + ' — ready to update</span>';
		} else {
			submitBtn.disabled = true;
			hintEl.classList.remove('has-changes');
			hintEl.innerHTML = '<i class="ti ti-check"></i><span>Up to date — modify Supervisor Name or Contact No to update</span>';
		}
	}

	function populateProjectDropdown(selectedId) {
		var projects = getVendorProjects();
		var selectEl = document.getElementById('cpProjectSelect');
		var noticeEl = document.getElementById('cpNoAssignedNotice');
		var prev = selectedId !== undefined ? String(selectedId) : selectEl.value;

		noticeEl.classList.toggle('d-none', projects.length > 0);

		selectEl.innerHTML = '<option value="">Select Project</option>' + projects.map(function (p) {
			var tag = isProjectConfigured(p) ? ' [Supervisor Added]' : '';
			return '<option value="' + p.id + '">' + CP.escapeHtml(p.projectName)
				+ (p.projectCode ? ' (' + CP.escapeHtml(p.projectCode) + ')' : '') + tag + '</option>';
		}).join('');

		if (prev && projects.some(function (p) { return String(p.id) === prev; })) {
			selectEl.value = prev;
		}
	}

	function fillProjectDetailsFromSelection() {
		var pid = document.getElementById('cpProjectSelect').value;
		var p = getVendorProjects().find(function (x) { return String(x.id) === String(pid); });

		if (!p) {
			originalValues = { projectId: '', supervisorName: '', supervisorContact: '' };
			document.getElementById('cpProjectCode').value = '';
			document.getElementById('cpEventName').value = '';
			document.getElementById('cpState').value = '';
			document.getElementById('cpDistrict').value = '';
			document.getElementById('cpTaluka').value = '';
			document.getElementById('cpServicesDisplay').innerHTML =
				'<span class="text-muted small">Select a project above to view included services</span>';
			document.getElementById('cpSupervisorName').value = '';
			document.getElementById('cpSupervisorContact').value = '';
			document.getElementById('cpFormTitle').textContent = 'Project & Supervisor Details';
			updateDirtyState();
			return;
		}

		document.getElementById('cpProjectCode').value = p.projectCode || '';
		document.getElementById('cpEventName').value = p.eventName || '';
		document.getElementById('cpState').value = p.state || '';
		document.getElementById('cpDistrict').value = p.district || '';
		document.getElementById('cpTaluka').value = p.taluka || '';
		document.getElementById('cpServicesDisplay').innerHTML = renderServicePillsHtml(p.services);

		var savedName = (p.supervisorName || '').trim();
		var savedContact = (p.supervisorContact || '').trim();
		document.getElementById('cpSupervisorName').value = savedName;
		document.getElementById('cpSupervisorContact').value = savedContact;
		document.getElementById('cpFormTitle').textContent = 'Update Project: ' + p.projectName;

		originalValues = {
			projectId: String(p.id),
			supervisorName: savedName,
			supervisorContact: savedContact
		};

		updateDirtyState();
	}

	function showUpdatedFieldsPopup(project, changes, updatedAt) {
		document.getElementById('cpUpdatedProjectName').textContent =
			project.projectName + (project.projectCode ? ' (' + project.projectCode + ')' : '');
		document.getElementById('cpUpdatedTimestamp').textContent = updatedAt;

		document.getElementById('cpUpdatedFieldsList').innerHTML = changes.map(function (c) {
			return '<div class="cp-diff-row">'
				+ '<div class="cp-diff-field">' + CP.escapeHtml(c.label) + '</div>'
				+ '<div class="d-flex align-items-center flex-wrap gap-2">'
				+ '<span class="cp-diff-old">' + CP.escapeHtml(c.oldVal) + '</span>'
				+ '<i class="ti ti-arrow-right text-success fs-14"></i>'
				+ '<span class="cp-diff-new">' + CP.escapeHtml(c.newVal) + '</span>'
				+ '</div>'
				+ '</div>';
		}).join('');

		bootstrap.Modal.getOrCreateInstance(document.getElementById('cpUpdateSuccessModal')).show();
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
		populateProjectDropdown('');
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

		var cleanedPhone = phoneEl.value.trim().replace(/[\s\-]/g, '');
		var badPhone = !PHONE_REGEX.test(cleanedPhone);
		phoneEl.classList.toggle('is-invalid', badPhone);
		phoneEl.classList.toggle('is-valid', !badPhone);
		phoneErr.classList.toggle('d-none', !badPhone);
		if (badPhone) ok = false;

		return ok;
	}

	document.addEventListener('DOMContentLoaded', function () {
		CP = window.CLIENT_PORTAL;

		['cpUpdateSuccessModal', 'cpToastWrap'].forEach(function (id) {
			var el = document.getElementById(id);
			if (el) document.body.appendChild(el);
		});

		activeVendor = CP.resolveActiveVendor();
		document.getElementById('cpVendorLabel').textContent = activeVendor.companyName || 'your organization';

		getAllProjectsSafe();
		populateProjectDropdown('');
		fillProjectDetailsFromSelection();

		document.getElementById('cpProjectSelect').addEventListener('change', function () {
			clearValidation();
			fillProjectDetailsFromSelection();
		});

		document.getElementById('cpSupervisorName').addEventListener('input', function () {
			this.classList.remove('is-invalid');
			document.getElementById('cpSupervisorNameErr').classList.add('d-none');
			updateDirtyState();
		});

		document.getElementById('cpSupervisorContact').addEventListener('input', function () {
			this.value = this.value.replace(/[^0-9+\-\s]/g, '');
			this.classList.remove('is-invalid');
			document.getElementById('cpSupervisorContactErr').classList.add('d-none');
			updateDirtyState();
		});

		document.getElementById('cpResetBtn').addEventListener('click', resetForm);

		window.addEventListener('storage', function (e) {
			if (e.key === CP.KEYS.PROJECTS) {
				populateProjectDropdown();
				fillProjectDetailsFromSelection();
			}
		});

		document.getElementById('cpProjectForm').addEventListener('submit', function (e) {
			e.preventDefault();
			var changes = getChangedFields();
			if (!changes.length) {
				showToast('No changes detected to update');
				return;
			}
			if (!validateForm()) return;

			var pid = document.getElementById('cpProjectSelect').value;
			var supervisorName = document.getElementById('cpSupervisorName').value.trim();
			var supervisorContact = document.getElementById('cpSupervisorContact').value.trim();

			var all = getAllProjectsSafe();
			var target = all.find(function (x) { return String(x.id) === String(pid); });
			if (!target) {
				showToast('Selected project was not found');
				return;
			}

			var updatedTimestamp = CP.formatSqlDateTime();
			target.supervisorName = supervisorName;
			target.supervisorContact = supervisorContact;
			target.status = target.clientConfigured ? normalizeClientStatus(target.status) : 'Active';
			target.clientConfigured = true;
			target.updatedAt = updatedTimestamp;

			CP.writeList(CP.KEYS.PROJECTS, all);
			if (CP.refreshAreaWiseSidebar) CP.refreshAreaWiseSidebar();

			// Refresh dropdown tag & sync baseline so button disables until next edit
			populateProjectDropdown(pid);
			fillProjectDetailsFromSelection();
			clearValidation();

			showUpdatedFieldsPopup(target, changes, updatedTimestamp);
		});
	});
})();
