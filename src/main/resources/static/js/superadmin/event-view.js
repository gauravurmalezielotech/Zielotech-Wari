(function () {
	var API_EVENTS = '/api/superadmin/events';
	var API_ZP_CANDIDATES = ['/api/superadmin/zp', '/api/superadmin/zps'];

	var KEYS = {
		EVENTS_CACHE: 'zielotech_events_cache_v1',
		EVENT_META:   'zielotech_event_workspace_v1',
		VENDORS:      'zielotech_vendors_v1',
		PROJECTS:     'zielotech_projects_v1',
		CITIES:       'zielotech_cities_v1',
		ZP_LIST:      ['zielotech_zp_v1', 'zielotech_zps_v1', 'zielotech_zp_management_v1']
	};

	var STATE_DISTRICTS = {
		'Maharashtra': [
			'Ahilyanagar', 'Akola', 'Amravati', 'Beed', 'Bhandara', 'Buldhana',
			'Chandrapur', 'Chhatrapati Sambhajinagar', 'Dharashiv', 'Dhule',
			'Gadchiroli', 'Gondia', 'Hingoli', 'Jalgaon', 'Jalna', 'Kolhapur',
			'Latur', 'Mumbai City', 'Mumbai Suburban', 'Nagpur', 'Nanded',
			'Nandurbar', 'Nashik', 'Palghar', 'Parbhani', 'Pune', 'Raigad',
			'Ratnagiri', 'Sangli', 'Satara', 'Sindhudurg', 'Solapur', 'Thane',
			'Wardha', 'Washim', 'Yavatmal'
		],
		'Gujarat': ['Ahmedabad', 'Gandhinagar', 'Rajkot', 'Surat', 'Vadodara'],
		'Karnataka': ['Belagavi', 'Bengaluru Urban', 'Dharwad', 'Kalaburagi', 'Mysuru'],
		'Madhya Pradesh': ['Bhopal', 'Gwalior', 'Indore', 'Jabalpur', 'Ujjain'],
		'Rajasthan': ['Ajmer', 'Jaipur', 'Jodhpur', 'Kota', 'Udaipur'],
		'Uttar Pradesh': ['Agra', 'Kanpur', 'Lucknow', 'Prayagraj', 'Varanasi']
	};

	var DEFAULT_VENDORS = ['BrightWave Supplies', 'Stellar Logistics', 'UrbanPulse Vendors'];
	var DEFAULT_ZP_TYPES = [
		'Zilla Parishad (ZP)',
		'Panchayat Samiti',
		'Gram Panchayat',
		'Municipal Corporation',
		'Nagar Parishad'
	];

	var currentEvent = null;
	var workspaceStore = {}; // { [eventKey]: { districts: [{state, district}], authorities: [] } }
	var zpTypesList = [];
	var selectedSubDistricts = [];
	var selectedProjectVendors = [];
	var selectedProjectDistricts = [];
	var selectedProjectFilterId = 'ALL';
	var toastTimer = null;

	function esc(str) {
		return String(str === undefined || str === null ? '' : str)
			.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
	}

	function escJs(str) {
		return esc(str).replace(/'/g, "\\'");
	}

	function getInitials(name) {
		var parts = String(name || '').trim().split(/\s+/).filter(Boolean);
		if (!parts.length) return 'NA';
		if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
		return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
	}

	function getAuthHeaders(isJson) {
		var headers = {};
		var token = sessionStorage.getItem('accessToken');
		if (token) headers['Authorization'] = 'Bearer ' + token;
		if (isJson) headers['Content-Type'] = 'application/json';
		return headers;
	}

	function readJson(key, fallback) {
		try {
			var raw = localStorage.getItem(key);
			if (raw) return JSON.parse(raw);
		} catch (e) { /* ignore */ }
		return fallback;
	}

	function writeJson(key, val) {
		try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* ignore */ }
	}

	function showToast(msg) {
		var wrap = document.getElementById('evToastWrap');
		var label = document.getElementById('evToastMsg');
		if (!wrap || !label) return;
		label.textContent = msg;
		wrap.classList.remove('d-none');
		clearTimeout(toastTimer);
		toastTimer = setTimeout(function () { wrap.classList.add('d-none'); }, 2800);
	}

	function exportCsvFile(filename, headers, rows) {
		function cell(v) { return '"' + String(v === undefined || v === null ? '' : v).replace(/"/g, '""') + '"'; }
		var csv = [headers.map(cell).join(',')].concat(rows.map(function (r) { return r.map(cell).join(','); })).join('\r\n');
		var blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
		var url = URL.createObjectURL(blob);
		var a = document.createElement('a');
		a.href = url;
		a.download = filename;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		URL.revokeObjectURL(url);
	}

	function formatDateTime(iso) {
		if (!iso) return '-';
		var d = new Date(iso);
		if (isNaN(d.getTime())) return iso;
		return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
			+ ', ' + d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
	}

	function getEventKey() {
		return currentEvent ? String(currentEvent.id || currentEvent.eventCode || currentEvent.eventName) : 'default';
	}

	function getEventState() {
		var key = getEventKey();
		if (!workspaceStore[key]) {
			workspaceStore[key] = { districts: [], authorities: [] };
		}
		workspaceStore[key].districts = (workspaceStore[key].districts || []).map(function (item) {
			if (typeof item === 'string') return { state: 'Maharashtra', district: item };
			return { state: item.state || 'Maharashtra', district: item.district || '' };
		}).filter(function (item) { return Boolean(item.district); });

		if (!Array.isArray(workspaceStore[key].authorities)) {
			workspaceStore[key].authorities = [];
		}
		return workspaceStore[key];
	}

	function saveWorkspace() {
		writeJson(KEYS.EVENT_META, workspaceStore);
	}

	function getVendorNames() {
		var vendors = readJson(KEYS.VENDORS, []);
		var names = [];
		if (Array.isArray(vendors)) {
			vendors.forEach(function (v) {
				var n = (v && v.companyName || '').trim();
				if (n && names.indexOf(n) === -1) names.push(n);
			});
		}
		if (!names.length) names = DEFAULT_VENDORS.slice();
		return names;
	}

	function getProjectVendorsList(p) {
		if (Array.isArray(p.assignedVendors) && p.assignedVendors.length) return p.assignedVendors;
		if (p.clientOrg) {
			return String(p.clientOrg).split(',').map(function (s) { return s.trim(); }).filter(Boolean);
		}
		return [];
	}

	function getProjectDistrictsList(p) {
		if (Array.isArray(p.districts) && p.districts.length) return p.districts;
		if (p.district) {
			return String(p.district).split(',').map(function (s) { return s.trim(); }).filter(Boolean);
		}
		return [];
	}

	function getEventProjects() {
		if (!currentEvent) return [];
		var all = readJson(KEYS.PROJECTS, []);
		if (!Array.isArray(all)) return [];
		var targetName = (currentEvent.eventName || '').trim().toLowerCase();
		var targetId = String(currentEvent.id || '');
		return all.filter(function (p) {
			return (p.eventId !== undefined && String(p.eventId) === targetId)
				|| (p.eventName || '').trim().toLowerCase() === targetName;
		});
	}

	function getCitiesForProject(proj) {
		var all = readJson(KEYS.CITIES, []);
		if (!Array.isArray(all)) return [];
		var pid = String(proj.id);
		var pName = (proj.projectName || '').trim().toLowerCase();
		return all.filter(function (c) {
			return String(c.projectId) === pid || (c.projectName || '').trim().toLowerCase() === pName;
		});
	}

	function getTotalEventRoutesCount() {
		var count = 0;
		getEventProjects().forEach(function (p) { count += getCitiesForProject(p).length; });
		return count;
	}

	// ==================== FETCH ZP TYPES FROM ADD ZP MANAGEMENT ====================

	function extractZpTypeLabels(records) {
		var found = [];
		var seen = {};
		if (!Array.isArray(records)) return found;
		records.forEach(function (r) {
			if (!r) return;
			var val = (typeof r === 'string')
				? r
				: (r.zpType || r.authorityType || r.type || r.zpCategory || r.zpName || r.officeName || r.name || '');
			val = String(val).trim();
			if (val && !seen[val.toLowerCase()]) {
				seen[val.toLowerCase()] = true;
				found.push(val);
			}
		});
		return found;
	}

	async function loadZpTypes() {
		var collected = [];

		for (var i = 0; i < API_ZP_CANDIDATES.length; i++) {
			try {
				var res = await fetch(API_ZP_CANDIDATES[i], {
					method: 'GET',
					headers: getAuthHeaders(false),
					credentials: 'same-origin'
				});
				if (res.ok) {
					var json = await res.json();
					var list = Array.isArray(json) ? json
						: (json.data && Array.isArray(json.data) ? json.data
						: (json.data && (json.data.zps || json.data.zpList || json.data.items)) || []);
					collected = collected.concat(extractZpTypeLabels(list));
					if (collected.length) break;
				}
			} catch (e) { /* fallback */ }
		}

		KEYS.ZP_LIST.forEach(function (storageKey) {
			var stored = readJson(storageKey, []);
			if (Array.isArray(stored) && stored.length) {
				collected = collected.concat(extractZpTypeLabels(stored));
			}
		});

		var seen = {};
		var unique = [];
		(collected.length ? collected : DEFAULT_ZP_TYPES).forEach(function (lbl) {
			var k = lbl.toLowerCase();
			if (!seen[k]) { seen[k] = true; unique.push(lbl); }
		});

		zpTypesList = unique;
		var optsHtml = '<option value="">-- Select ZP Type --</option>' + zpTypesList.map(function (t) {
			return '<option value="' + esc(t) + '">' + esc(t) + '</option>';
		}).join('');
		['maZpType', 'saZpType'].forEach(function (id) {
			var el = document.getElementById(id);
			if (el) el.innerHTML = optsHtml;
		});
	}

	// ==================== TAB SWITCHER ====================

	window.switchEventTab = function (tabName) {
		document.querySelectorAll('[data-evtab]').forEach(function (btn) {
			btn.classList.toggle('active', btn.getAttribute('data-evtab') === tabName);
		});
		document.getElementById('evPaneDetails').classList.toggle('d-none', tabName !== 'details');
		document.getElementById('evPaneDistricts').classList.toggle('d-none', tabName !== 'districts');
		document.getElementById('evPaneAuthority').classList.toggle('d-none', tabName !== 'authority');
		document.getElementById('evPaneProjects').classList.toggle('d-none', tabName !== 'projects');
	};

	window.jumpToProjectDetail = function (projectId) {
		selectedProjectFilterId = String(projectId);
		window.switchEventTab('projects');
		renderProjectsReport();
	};

	// ==================== LOAD EVENT ====================

	async function loadSelectedEvent() {
		var params = new URLSearchParams(window.location.search);
		var targetId = params.get('id');
		var events = [];

		try {
			var res = await fetch(API_EVENTS, { method: 'GET', headers: getAuthHeaders(false), credentials: 'same-origin' });
			if (res.status === 401) { sessionStorage.clear(); window.location.replace('/login'); return null; }
			var json = await res.json();
			if (res.ok && json.success && json.data && Array.isArray(json.data.events)) {
				events = json.data.events;
				writeJson(KEYS.EVENTS_CACHE, events);
			}
		} catch (e) {
			events = readJson(KEYS.EVENTS_CACHE, []);
		}

		if (!events.length) events = readJson(KEYS.EVENTS_CACHE, []);

		var found = targetId
			? events.find(function (ev) { return String(ev.id) === String(targetId); })
			: events[0];

		return found || events[0] || {
			id: targetId || 1,
			eventName: 'Nirmal Wari',
			eventCode: 'EVT-2026-001',
			coordinator: 'Not assigned',
			contactNo: '-',
			status: 'Upcoming',
			description: 'Event details loaded.'
		};
	}

	// ==================== RENDER: EVENT DETAILS ====================

	function renderEventDetails() {
		var e = currentEvent;
		var state = getEventState();
		var evProjects = getEventProjects();
		var totalRoutes = getTotalEventRoutesCount();
		var statusVal = e.status || 'Active';

		document.getElementById('evHeroName').textContent = e.eventName || 'Event';
		document.getElementById('evHeroCode').textContent = e.eventCode || '-';

		var badgeCls = statusVal === 'Active' ? 'bg-success'
			: (statusVal === 'Upcoming' ? 'bg-info'
			: (statusVal === 'Inactive' ? 'bg-warning text-dark'
			: (statusVal === 'Cancelled' ? 'bg-danger' : 'bg-secondary')));
		document.getElementById('evHeroStatusBadge').innerHTML =
			'<span class="badge ' + badgeCls + ' px-3 py-1 rounded-pill">' + esc(statusVal) + '</span>';

		// Dynamic status pill & text color in Event Profile card
		var pillWrap = document.getElementById('detStatusPillWrap');
		if (pillWrap) {
			pillWrap.classList.remove('status-upcoming', 'status-inactive', 'status-completed', 'status-cancelled');
			if (statusVal === 'Upcoming') pillWrap.classList.add('status-upcoming');
			else if (statusVal === 'Inactive') pillWrap.classList.add('status-inactive');
			else if (statusVal === 'Completed') pillWrap.classList.add('status-completed');
			else if (statusVal === 'Cancelled') pillWrap.classList.add('status-cancelled');
		}
		document.getElementById('detStatusPill').textContent = statusVal;

		var statusTextEl = document.getElementById('detEventStatus');
		statusTextEl.textContent = statusVal;
		statusTextEl.className = 'ev-meta-value ' + (
			statusVal === 'Active' ? 'text-success'
				: (statusVal === 'Upcoming' ? 'text-primary'
				: (statusVal === 'Inactive' ? 'text-warning'
				: (statusVal === 'Cancelled' ? 'text-danger' : 'text-secondary')))
		);

		document.getElementById('detEventName').textContent = e.eventName || '-';
		document.getElementById('detEventCode').textContent = e.eventCode || '-';

		var coordName = (e.coordinator || '').trim();
		document.getElementById('detCoordinator').textContent = coordName || 'Not assigned';
		var avatarEl = document.getElementById('detCoordAvatar');
		if (avatarEl) {
			avatarEl.textContent = coordName ? getInitials(coordName) : 'NA';
		}

		document.getElementById('detContactNo').textContent = e.contactNo || 'Not provided';
		document.getElementById('detCreatedAt').textContent = formatDateTime(e.createdAt);
		document.getElementById('detUpdatedAt').textContent = formatDateTime(e.updatedAt);

		var descText = (e.description || '').trim();
		var descEl = document.getElementById('detDescription');
		descEl.textContent = descText || 'No description provided for this event yet.';
		descEl.classList.toggle('is-empty', !descText);

		document.getElementById('evBadgeDistricts').textContent = state.districts.length;
		document.getElementById('evBadgeAuthorities').textContent = state.authorities.length;
		document.getElementById('evBadgeProjects').textContent = evProjects.length;

		document.getElementById('detSumDistricts').textContent = state.districts.length;
		document.getElementById('detSumAuthorities').textContent = state.authorities.length;
		document.getElementById('detSumProjects').textContent = evProjects.length;
		document.getElementById('detSumRoutes').textContent = totalRoutes;

		// Live Preview: Districts
		var distPrev = document.getElementById('detPreviewDistricts');
		distPrev.innerHTML = state.districts.length
			? state.districts.map(function (d) {
				return '<span class="ev-district-badge"><i class="ti ti-map-pin"></i>' + esc(d.district) + '</span>';
			}).join('')
			: '<span class="text-muted small">No districts covered yet.</span>';

		// Live Preview: Authorities
		var authPrev = document.getElementById('detPreviewAuthorities');
		authPrev.innerHTML = state.authorities.length
			? state.authorities.slice(0, 4).map(function (a) {
				var cls = a.level === 'Master Admin' ? 'ev-pill-master' : 'ev-pill-sub';
				var dists = Array.isArray(a.districts) ? a.districts : (a.district ? [a.district] : []);
				var sub = a.level === 'Master Admin' ? 'All Covered Districts' : (dists.join(', ') || '-');
				return '<div class="d-flex align-items-center justify-content-between gap-2 small">'
					+ '<span class="' + cls + '">' + esc(a.zpType || a.level) + '</span>'
					+ '<span class="text-muted text-truncate" style="max-width: 150px;" title="' + esc(sub) + '">' + esc(sub) + '</span>'
					+ '</div>';
			}).join('')
			: '<span class="text-muted small">No authorities assigned yet.</span>';

		// Live Preview: Projects
		var projPrev = document.getElementById('detPreviewProjects');
		projPrev.innerHTML = evProjects.length
			? evProjects.map(function (p) {
				return '<button type="button" class="ev-proj-pill-btn py-1 px-2" style="font-size:0.74rem;" onclick="jumpToProjectDetail(' + p.id + ')">'
					+ '<i class="ti ti-briefcase text-primary"></i><span>' + esc(p.projectName) + '</span>'
					+ '</button>';
			}).join('')
			: '<span class="text-muted small">No projects linked yet.</span>';
	}

	// ==================== RENDER: DISTRICT COVER REPORT ====================

	function populateStateDropdown(selectId, defaultVal) {
		var el = document.getElementById(selectId);
		if (!el) return;
		var states = Object.keys(STATE_DISTRICTS);
		el.innerHTML = states.map(function (st) {
			return '<option value="' + esc(st) + '">' + esc(st) + '</option>';
		}).join('');
		el.value = (defaultVal && STATE_DISTRICTS[defaultVal]) ? defaultVal : 'Maharashtra';
	}

	function populateDistrictsForState(stateName, selectId, markCovered) {
		var el = document.getElementById(selectId);
		if (!el) return;
		var dists = STATE_DISTRICTS[stateName] || STATE_DISTRICTS['Maharashtra'];
		var coveredKeys = markCovered
			? getEventState().districts.map(function (item) { return (item.state + '|' + item.district).toLowerCase(); })
			: [];
		var prev = el.value;

		el.innerHTML = '<option value="">-- Select District --</option>' + dists.map(function (d) {
			var isCov = markCovered && coveredKeys.indexOf((stateName + '|' + d).toLowerCase()) !== -1;
			return '<option value="' + esc(d) + '">' + esc(d) + (isCov ? ' (Covered)' : '') + '</option>';
		}).join('');

		if (prev && dists.indexOf(prev) !== -1) el.value = prev;
	}

	function renderDistrictCover() {
		var state = getEventState();
		var selectedState = document.getElementById('evCoverStateSelect').value || 'Maharashtra';
		populateDistrictsForState(selectedState, 'evMaharashtraDistrictSelect', true);

		var stFilterEl = document.getElementById('evDistStateFilter');
		var prevStFilter = stFilterEl.value || 'ALL';
		var coveredStates = Array.from(new Set(state.districts.map(function (x) { return x.state; }))).sort();
		stFilterEl.innerHTML = '<option value="ALL">All States</option>' + coveredStates.map(function (s) {
			return '<option value="' + esc(s) + '">' + esc(s) + '</option>';
		}).join('');
		stFilterEl.value = coveredStates.indexOf(prevStFilter) !== -1 ? prevStFilter : 'ALL';

		var q = (document.getElementById('evDistSearchInput').value || '').trim().toLowerCase();
		var stFilter = stFilterEl.value || 'ALL';

		var filtered = state.districts.filter(function (item) {
			var matchQ = item.district.toLowerCase().includes(q) || item.state.toLowerCase().includes(q);
			var matchSt = stFilter === 'ALL' || item.state === stFilter;
			return matchQ && matchSt;
		});

		document.getElementById('evDistrictsCountLabel').textContent = filtered.length + ' / ' + state.districts.length;

		var evProjects = getEventProjects();
		var tbody = document.getElementById('evCoveredDistrictsBody');

		if (!filtered.length) {
			tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">No covered districts found. Select a State and District above to add.</td></tr>';
		} else {
			tbody.innerHTML = filtered.map(function (item, idx) {
				var distAuths = state.authorities.filter(function (a) {
					if (a.level === 'Master Admin') return true;
					var ds = Array.isArray(a.districts) ? a.districts : (a.district ? [a.district] : []);
					return ds.indexOf(item.district) !== -1;
				});
				var distProjs = evProjects.filter(function (p) {
					return getProjectDistrictsList(p).indexOf(item.district) !== -1;
				});

				var authHtml = distAuths.length
					? '<div class="d-flex flex-wrap gap-1">' + distAuths.map(function (a) {
						var cls = a.level === 'Master Admin' ? 'ev-pill-master' : 'ev-pill-sub';
						return '<span class="' + cls + '">' + esc(a.zpType || a.level) + '</span>';
					}).join('') + '</div>'
					: '<span class="text-muted small">Not assigned</span>';

				var projHtml = distProjs.length
					? '<div class="d-flex flex-wrap gap-1">' + distProjs.map(function (p) {
						return '<button type="button" class="ev-route-chip border-0" onclick="jumpToProjectDetail(' + p.id + ')">'
							+ '<i class="ti ti-briefcase"></i>' + esc(p.projectName) + '</button>';
					}).join('') + '</div>'
					: '<span class="text-muted small">No projects linked</span>';

				return '<tr>'
					+ '<td class="fw-bold text-muted">' + (idx + 1) + '</td>'
					+ '<td><span class="ev-state-chip"><i class="ti ti-flag"></i>' + esc(item.state) + '</span></td>'
					+ '<td><span class="ev-district-badge"><i class="ti ti-map-pin"></i>' + esc(item.district) + '</span></td>'
					+ '<td>' + authHtml + '</td>'
					+ '<td>' + projHtml + '</td>'
					+ '<td class="text-end">'
					+ '<button type="button" class="ev-action-btn ev-act-del" title="Remove District" onclick="removeCoveredDistrict(\'' + escJs(item.state) + '\', \'' + escJs(item.district) + '\')">'
					+ '<i class="ti ti-trash"></i></button>'
					+ '</td>'
					+ '</tr>';
			}).join('');
		}

		renderSubAuthorityDistrictChecklist();
		populateAuthorityFilterDistricts();
		renderProjectDistrictChecklist();
	}

	window.removeCoveredDistrict = function (st, dist) {
		var state = getEventState();
		state.districts = state.districts.filter(function (item) {
			return !(item.state === st && item.district === dist);
		});
		saveWorkspace();
		renderEventDetails();
		renderDistrictCover();
		renderAuthorities();
		showToast('Removed ' + dist + ', ' + st);
	};

	// ==================== RENDER: AUTHORITY COVER REPORT ====================

	function getAvailableDistrictOptionsForSubAuth() {
		var covered = getEventState().districts.map(function (x) { return x.district; });
		var unique = Array.from(new Set(covered)).sort();
		return unique.length ? unique : STATE_DISTRICTS['Maharashtra'].slice();
	}

	function renderSubAuthorityDistrictChecklist() {
		var options = getAvailableDistrictOptionsForSubAuth();
		var q = (document.getElementById('saDistrictSearch').value || '').trim().toLowerCase();

		selectedSubDistricts = selectedSubDistricts.filter(function (d) { return options.indexOf(d) !== -1; });

		var filtered = options.filter(function (d) { return d.toLowerCase().includes(q); });
		var listEl = document.getElementById('saDistrictsChecklist');

		listEl.innerHTML = filtered.length ? filtered.map(function (d) {
			var checked = selectedSubDistricts.indexOf(d) !== -1;
			return '<label class="ev-ms-option">'
				+ '<input type="checkbox" ' + (checked ? 'checked' : '') + ' onchange="toggleSubAuthDistrict(\'' + escJs(d) + '\', this.checked)">'
				+ '<span class="fw-medium">' + esc(d) + '</span>'
				+ '</label>';
		}).join('') : '<div class="text-center text-muted py-3 small">No matching districts</div>';

		var btn = document.getElementById('saDistrictsBtn');
		var lbl = document.getElementById('saDistrictsBtnLabel');
		if (!selectedSubDistricts.length) {
			lbl.textContent = '-- Select Assigned District(s) --';
			btn.classList.remove('has-selection');
		} else if (selectedSubDistricts.length === 1) {
			lbl.textContent = selectedSubDistricts[0];
			btn.classList.add('has-selection');
		} else {
			lbl.textContent = selectedSubDistricts.length + ' districts selected';
			btn.classList.add('has-selection');
		}

		document.getElementById('saSelectedDistrictTags').innerHTML = selectedSubDistricts.map(function (d) {
			return '<span class="ev-selected-dist-tag">'
				+ '<i class="ti ti-map-pin fs-12"></i><span>' + esc(d) + '</span>'
				+ '<button type="button" class="ev-selected-dist-remove" onclick="toggleSubAuthDistrict(\'' + escJs(d) + '\', false)">&times;</button>'
				+ '</span>';
		}).join('');
	}

	window.toggleSubAuthDistrict = function (district, isChecked) {
		var idx = selectedSubDistricts.indexOf(district);
		if (isChecked && idx === -1) selectedSubDistricts.push(district);
		if (!isChecked && idx !== -1) selectedSubDistricts.splice(idx, 1);
		selectedSubDistricts.sort();
		renderSubAuthorityDistrictChecklist();
	};

	function populateAuthorityFilterDistricts() {
		var options = getAvailableDistrictOptionsForSubAuth();
		var filterEl = document.getElementById('evAuthDistrictFilter');
		var prev = filterEl.value || 'ALL';
		filterEl.innerHTML = '<option value="ALL">All Districts</option>' + options.map(function (d) {
			return '<option value="' + esc(d) + '">' + esc(d) + '</option>';
		}).join('');
		filterEl.value = options.indexOf(prev) !== -1 ? prev : 'ALL';
	}

	function renderAuthorities() {
		var state = getEventState();
		var q = (document.getElementById('evAuthSearchInput').value || '').trim().toLowerCase();
		var levelFilter = document.getElementById('evAuthLevelFilter').value || 'ALL';
		var filterDist = document.getElementById('evAuthDistrictFilter').value || 'ALL';

		var masterCount = state.authorities.filter(function (a) { return a.level === 'Master Admin'; }).length;
		var subCount = state.authorities.length - masterCount;
		document.getElementById('evAuthTotalCount').textContent = state.authorities.length + ' Total';
		document.getElementById('evAuthMasterCount').textContent = masterCount + ' Master';
		document.getElementById('evAuthSubCount').textContent = subCount + ' Sub-Authority';

		var filtered = state.authorities.filter(function (a) {
			var dists = Array.isArray(a.districts) ? a.districts : (a.district ? [a.district] : []);
			var matchQ = (a.zpType || '').toLowerCase().includes(q)
				|| (a.level || '').toLowerCase().includes(q)
				|| dists.some(function (d) { return d.toLowerCase().includes(q); });
			var matchLvl = levelFilter === 'ALL' || a.level === levelFilter;
			var matchDist = filterDist === 'ALL' || a.level === 'Master Admin' || dists.indexOf(filterDist) !== -1;
			return matchQ && matchLvl && matchDist;
		});

		var tbody = document.getElementById('evAuthoritiesTableBody');
		if (!filtered.length) {
			tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">No authorities match the current filter.</td></tr>';
			return;
		}

		var coveredCount = state.districts.length;
		tbody.innerHTML = filtered.map(function (a, idx) {
			var isMaster = a.level === 'Master Admin';
			var pill = isMaster
				? '<span class="ev-pill-master"><i class="ti ti-shield-star me-1"></i>Master Admin</span>'
				: '<span class="ev-pill-sub"><i class="ti ti-user-shield me-1"></i>Sub-Authority</span>';

			var dists = Array.isArray(a.districts) ? a.districts : (a.district ? [a.district] : []);
			var distHtml = isMaster
				? '<span class="ev-state-chip"><i class="ti ti-world"></i>All Covered Districts (' + coveredCount + ')</span>'
				: (dists.length
					? '<div class="d-flex flex-wrap gap-1">' + dists.map(function (d) {
						return '<span class="ev-district-badge"><i class="ti ti-map-pin"></i>' + esc(d) + '</span>';
					}).join('') + '</div>'
					: '<span class="text-muted small">-</span>');

			var covLabel = isMaster
				? ('All ' + coveredCount + (coveredCount === 1 ? ' District' : ' Districts'))
				: (dists.length + (dists.length === 1 ? ' District' : ' Districts'));

			return '<tr>'
				+ '<td class="fw-bold text-muted">' + (idx + 1) + '</td>'
				+ '<td>' + pill + '</td>'
				+ '<td class="fw-bold text-dark small">' + esc(a.zpType || a.name || '-') + '</td>'
				+ '<td>' + distHtml + '</td>'
				+ '<td><span class="ev-count-chip"><i class="ti ti-map-2"></i>' + esc(covLabel) + '</span></td>'
				+ '<td class="text-end">'
				+ '<button type="button" class="ev-action-btn ev-act-del" title="Remove Authority" onclick="removeAuthority(' + a.id + ')"><i class="ti ti-trash"></i></button>'
				+ '</td>'
				+ '</tr>';
		}).join('');
	}

	window.removeAuthority = function (id) {
		var state = getEventState();
		state.authorities = state.authorities.filter(function (a) { return a.id !== id; });
		saveWorkspace();
		renderEventDetails();
		renderDistrictCover();
		renderAuthorities();
		showToast('Authority removed');
	};

	// ==================== PROJECTS: MULTI-SELECT + PARTICULAR PROJECT DETAILS ====================

	function getAvailableProjectDistricts() {
		var st = document.getElementById('epState').value || 'Maharashtra';
		var stateDists = STATE_DISTRICTS[st] || [];
		var coveredInState = getEventState().districts
			.filter(function (x) { return x.state === st; })
			.map(function (x) { return x.district; });
		return coveredInState.length ? Array.from(new Set(coveredInState)).sort() : stateDists.slice();
	}

	function renderProjectVendorChecklist() {
		var vendors = getVendorNames();
		var q = (document.getElementById('epVendorSearch').value || '').trim().toLowerCase();

		selectedProjectVendors = selectedProjectVendors.filter(function (v) { return vendors.indexOf(v) !== -1; });

		var filtered = vendors.filter(function (v) { return v.toLowerCase().includes(q); });
		var listEl = document.getElementById('epVendorsChecklist');

		listEl.innerHTML = filtered.length ? filtered.map(function (v) {
			var checked = selectedProjectVendors.indexOf(v) !== -1;
			return '<label class="ev-ms-option">'
				+ '<input type="checkbox" ' + (checked ? 'checked' : '') + ' onchange="toggleProjectVendor(\'' + escJs(v) + '\', this.checked)">'
				+ '<span class="fw-medium">' + esc(v) + '</span>'
				+ '</label>';
		}).join('') : '<div class="text-center text-muted py-3 small">No matching vendors</div>';

		var btn = document.getElementById('epVendorsBtn');
		var lbl = document.getElementById('epVendorsBtnLabel');
		if (!selectedProjectVendors.length) {
			lbl.textContent = '-- Select Vendor(s) --';
			btn.classList.remove('has-selection');
		} else if (selectedProjectVendors.length === 1) {
			lbl.textContent = selectedProjectVendors[0];
			btn.classList.add('has-selection');
		} else {
			lbl.textContent = selectedProjectVendors.length + ' vendors selected';
			btn.classList.add('has-selection');
		}

		document.getElementById('epSelectedVendorTags').innerHTML = selectedProjectVendors.map(function (v) {
			return '<span class="ev-selected-vendor-tag">'
				+ '<i class="ti ti-building-store fs-12"></i><span>' + esc(v) + '</span>'
				+ '<button type="button" class="ev-selected-dist-remove" onclick="toggleProjectVendor(\'' + escJs(v) + '\', false)">&times;</button>'
				+ '</span>';
		}).join('');
	}

	window.toggleProjectVendor = function (vendor, isChecked) {
		var idx = selectedProjectVendors.indexOf(vendor);
		if (isChecked && idx === -1) selectedProjectVendors.push(vendor);
		if (!isChecked && idx !== -1) selectedProjectVendors.splice(idx, 1);
		selectedProjectVendors.sort();
		renderProjectVendorChecklist();
	};

	function renderProjectDistrictChecklist() {
		var options = getAvailableProjectDistricts();
		var q = (document.getElementById('epDistrictSearch').value || '').trim().toLowerCase();

		selectedProjectDistricts = selectedProjectDistricts.filter(function (d) { return options.indexOf(d) !== -1; });

		var filtered = options.filter(function (d) { return d.toLowerCase().includes(q); });
		var listEl = document.getElementById('epDistrictsChecklist');

		listEl.innerHTML = filtered.length ? filtered.map(function (d) {
			var checked = selectedProjectDistricts.indexOf(d) !== -1;
			return '<label class="ev-ms-option">'
				+ '<input type="checkbox" ' + (checked ? 'checked' : '') + ' onchange="toggleProjectDistrict(\'' + escJs(d) + '\', this.checked)">'
				+ '<span class="fw-medium">' + esc(d) + '</span>'
				+ '</label>';
		}).join('') : '<div class="text-center text-muted py-3 small">No matching districts</div>';

		var btn = document.getElementById('epDistrictsBtn');
		var lbl = document.getElementById('epDistrictsBtnLabel');
		if (!selectedProjectDistricts.length) {
			lbl.textContent = '-- Select District(s) --';
			btn.classList.remove('has-selection');
		} else if (selectedProjectDistricts.length === 1) {
			lbl.textContent = selectedProjectDistricts[0];
			btn.classList.add('has-selection');
		} else {
			lbl.textContent = selectedProjectDistricts.length + ' districts selected';
			btn.classList.add('has-selection');
		}

		document.getElementById('epSelectedDistrictTags').innerHTML = selectedProjectDistricts.map(function (d) {
			return '<span class="ev-selected-proj-dist-tag">'
				+ '<i class="ti ti-map-pin fs-12"></i><span>' + esc(d) + '</span>'
				+ '<button type="button" class="ev-selected-dist-remove" onclick="toggleProjectDistrict(\'' + escJs(d) + '\', false)">&times;</button>'
				+ '</span>';
		}).join('');
	}

	window.toggleProjectDistrict = function (district, isChecked) {
		var idx = selectedProjectDistricts.indexOf(district);
		if (isChecked && idx === -1) selectedProjectDistricts.push(district);
		if (!isChecked && idx !== -1) selectedProjectDistricts.splice(idx, 1);
		selectedProjectDistricts.sort();
		renderProjectDistrictChecklist();
	};

	function populateVendorAndRouteDropdowns() {
		renderProjectVendorChecklist();

		var vendors = getVendorNames();
		var vf = document.getElementById('evProjVendorFilter');
		var prevVf = vf.value || 'ALL';
		vf.innerHTML = '<option value="ALL">All Vendors</option>' + vendors.map(function (v) {
			return '<option value="' + esc(v) + '">' + esc(v) + '</option>';
		}).join('');
		vf.value = vendors.indexOf(prevVf) !== -1 ? prevVf : 'ALL';

		var evProjects = getEventProjects();
		var erProj = document.getElementById('erProject');
		var prevEr = erProj.value;
		erProj.innerHTML = '<option value="">-- Select Project --</option>' + evProjects.map(function (p) {
			return '<option value="' + p.id + '">' + esc(p.projectName) + ' (' + esc(p.projectCode || '-') + ')</option>';
		}).join('');
		if (prevEr && evProjects.some(function (p) { return String(p.id) === String(prevEr); })) {
			erProj.value = prevEr;
		}
		syncRouteAutoStateDistrict();
	}

	function syncRouteAutoStateDistrict() {
		var pid = document.getElementById('erProject').value;
		var proj = getEventProjects().find(function (p) { return String(p.id) === String(pid); });
		document.getElementById('erState').value = proj ? (proj.state || 'Maharashtra') : 'Maharashtra';
		document.getElementById('erDistrict').value = proj ? getProjectDistrictsList(proj).join(', ') : '';
	}

	window.selectProjectFilterPill = function (pid) {
		selectedProjectFilterId = String(pid || 'ALL');
		renderProjectsReport();
	};

	function renderProjectFilterPillsAndSpotlight(allEventProjects) {
		var pillsBar = document.getElementById('evProjectFilterPills');
		var spotlight = document.getElementById('evSelectedProjectSpotlight');

		if (selectedProjectFilterId !== 'ALL' && !allEventProjects.some(function (p) { return String(p.id) === selectedProjectFilterId; })) {
			selectedProjectFilterId = 'ALL';
		}

		var pillsHtml = '<span class="small fw-bold text-muted me-1"><i class="ti ti-filter me-1"></i>View Project:</span>'
			+ '<button type="button" class="ev-proj-pill-btn ' + (selectedProjectFilterId === 'ALL' ? 'active' : '') + '" onclick="selectProjectFilterPill(\'ALL\')">'
			+ '<span>All Projects</span><span class="badge bg-light text-dark rounded-pill">' + allEventProjects.length + '</span>'
			+ '</button>';

		allEventProjects.forEach(function (p) {
			var isAct = selectedProjectFilterId === String(p.id);
			var routeCount = getCitiesForProject(p).length;
			pillsHtml += '<button type="button" class="ev-proj-pill-btn ' + (isAct ? 'active' : '') + '" onclick="selectProjectFilterPill(\'' + escJs(p.id) + '\')">'
				+ '<i class="ti ti-briefcase fs-13"></i>'
				+ '<span>' + esc(p.projectName) + '</span>'
				+ '<span class="badge ' + (isAct ? 'bg-white text-primary' : 'bg-light text-dark') + ' rounded-pill">' + routeCount + '</span>'
				+ '</button>';
		});
		pillsBar.innerHTML = pillsHtml;

		if (selectedProjectFilterId === 'ALL') {
			spotlight.classList.add('d-none');
			spotlight.innerHTML = '';
			return;
		}

		var sel = allEventProjects.find(function (p) { return String(p.id) === selectedProjectFilterId; });
		if (!sel) {
			spotlight.classList.add('d-none');
			return;
		}

		var pVendors = getProjectVendorsList(sel);
		var pDists = getProjectDistrictsList(sel);
		var routes = getCitiesForProject(sel);

		spotlight.classList.remove('d-none');
		spotlight.innerHTML =
			'<div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">'
			+ '<div class="d-flex align-items-center gap-2 flex-wrap">'
			+ '<span class="badge bg-primary px-2 py-1">' + esc(sel.projectCode || '-') + '</span>'
			+ '<h6 class="fw-bold text-dark mb-0">' + esc(sel.projectName) + ' — Particular Project Details</h6>'
			+ '<span class="badge ' + (sel.status === 'Active' ? 'bg-success' : 'bg-info') + '">' + esc(sel.status || 'Active') + '</span>'
			+ '</div>'
			+ '<div class="d-flex align-items-center gap-2">'
			+ '<button type="button" class="btn btn-sm btn-outline-success" onclick="focusAddRouteForProject(' + sel.id + ')"><i class="ti ti-map-pin-plus me-1"></i>Add Route / City</button>'
			+ '<button type="button" class="btn btn-sm btn-white border" onclick="selectProjectFilterPill(\'ALL\')">Show All Projects</button>'
			+ '</div>'
			+ '</div>'

			+ '<div class="row g-2">'
			+ '<div class="col-md-3"><div class="ev-detail-tile"><span class="ev-tile-icon"><i class="ti ti-building-store"></i></span><div><span class="ev-tile-label">Assigned Vendor(s)</span><span class="ev-tile-val small">' + esc(pVendors.join(', ') || '-') + '</span></div></div></div>'
			+ '<div class="col-md-3"><div class="ev-detail-tile"><span class="ev-tile-icon"><i class="ti ti-map-2"></i></span><div><span class="ev-tile-label">State &amp; District(s)</span><span class="ev-tile-val small">' + esc((sel.state || 'Maharashtra') + ' — ' + (pDists.join(', ') || '-')) + '</span></div></div></div>'
			+ '<div class="col-md-3"><div class="ev-detail-tile"><span class="ev-tile-icon"><i class="ti ti-calendar-stats"></i></span><div><span class="ev-tile-label">Schedule</span><span class="ev-tile-val small">' + esc((sel.startDate || 'Not set') + (sel.endDate ? ' → ' + sel.endDate : '')) + '</span></div></div></div>'
			+ '<div class="col-md-3"><div class="ev-detail-tile"><span class="ev-tile-icon"><i class="ti ti-route"></i></span><div><span class="ev-tile-label">Routes / Cities (' + routes.length + ')</span><span class="ev-tile-val small">' + esc(routes.map(function (c) { return c.cityName || c.name; }).join(', ') || 'No routes yet') + '</span></div></div></div>'
			+ '</div>';
	}

	window.focusAddRouteForProject = function (projectId) {
		var erProj = document.getElementById('erProject');
		erProj.value = String(projectId);
		syncRouteAutoStateDistrict();
		document.getElementById('erCityName').focus();
		window.scrollTo({ top: 180, behavior: 'smooth' });
	};

	window.openProjectDetailModal = function (projectId) {
		var p = getEventProjects().find(function (x) { return String(x.id) === String(projectId); });
		if (!p) return;

		var pVendors = getProjectVendorsList(p);
		var pDists = getProjectDistrictsList(p);
		var routes = getCitiesForProject(p);

		document.getElementById('evViewProjectBody').innerHTML =
			'<div class="ev-card-banner ev-banner-violet d-flex align-items-center justify-content-between gap-3">'
			+ '<div>'
			+ '<h5 class="text-white fw-bold mb-0">' + esc(p.projectName) + '</h5>'
			+ '<small style="color:#ddd6fe;">' + esc(p.projectCode || '-') + ' &bull; ' + esc(currentEvent.eventName) + '</small>'
			+ '</div>'
			+ '<button type="button" class="ev-modal-close" data-bs-dismiss="modal" aria-label="Close"><i class="ti ti-x"></i></button>'
			+ '</div>'
			+ '<div class="p-4"><div class="row g-2">'
			+ '<div class="col-md-6"><div class="ev-detail-tile"><span class="ev-tile-icon"><i class="ti ti-briefcase"></i></span><div><span class="ev-tile-label">Project Name</span><span class="ev-tile-val">' + esc(p.projectName) + '</span></div></div></div>'
			+ '<div class="col-md-6"><div class="ev-detail-tile"><span class="ev-tile-icon"><i class="ti ti-hash"></i></span><div><span class="ev-tile-label">Project Code &amp; Status</span><span class="ev-tile-val">' + esc((p.projectCode || '-') + ' (' + (p.status || 'Active') + ')') + '</span></div></div></div>'
			+ '<div class="col-md-6"><div class="ev-detail-tile"><span class="ev-tile-icon"><i class="ti ti-flag"></i></span><div><span class="ev-tile-label">State</span><span class="ev-tile-val">' + esc(p.state || 'Maharashtra') + '</span></div></div></div>'
			+ '<div class="col-md-6"><div class="ev-detail-tile"><span class="ev-tile-icon"><i class="ti ti-calendar-stats"></i></span><div><span class="ev-tile-label">Schedule</span><span class="ev-tile-val">' + esc((p.startDate || '-') + (p.endDate ? ' to ' + p.endDate : '')) + '</span></div></div></div>'
			+ '<div class="col-12"><div class="ev-detail-tile"><span class="ev-tile-icon"><i class="ti ti-building-store"></i></span><div><span class="ev-tile-label">Assigned Vendor(s)</span><div class="d-flex flex-wrap gap-1 mt-1">'
			+ (pVendors.length ? pVendors.map(function (v) { return '<span class="ev-vendor-badge">' + esc(v) + '</span>'; }).join('') : '<span class="text-muted small">-</span>')
			+ '</div></div></div></div>'
			+ '<div class="col-12"><div class="ev-detail-tile"><span class="ev-tile-icon"><i class="ti ti-map-pin"></i></span><div><span class="ev-tile-label">District(s)</span><div class="d-flex flex-wrap gap-1 mt-1">'
			+ (pDists.length ? pDists.map(function (d) { return '<span class="ev-district-badge">' + esc(d) + '</span>'; }).join('') : '<span class="text-muted small">-</span>')
			+ '</div></div></div></div>'
			+ '<div class="col-12"><div class="ev-detail-tile"><span class="ev-tile-icon"><i class="ti ti-route"></i></span><div><span class="ev-tile-label">Project Routes / Cities (' + routes.length + ')</span><div class="d-flex flex-wrap gap-1 mt-1">'
			+ (routes.length ? routes.map(function (c) { return '<span class="ev-route-chip"><i class="ti ti-map-pin"></i>' + esc(c.cityName || c.name) + '</span>'; }).join('') : '<span class="text-muted small">No routes mapped yet</span>')
			+ '</div></div></div></div>'
			+ '</div></div>';

		bootstrap.Modal.getOrCreateInstance(document.getElementById('evViewProjectModal')).show();
	};

	function renderProjectsReport() {
		populateVendorAndRouteDropdowns();
		var allEventProjects = getEventProjects();
		renderProjectFilterPillsAndSpotlight(allEventProjects);

		var q = (document.getElementById('evProjSearchInput').value || '').trim().toLowerCase();
		var vendorFilter = document.getElementById('evProjVendorFilter').value || 'ALL';

		var list = allEventProjects.filter(function (p) {
			if (selectedProjectFilterId !== 'ALL' && String(p.id) !== selectedProjectFilterId) return false;
			var pVendors = getProjectVendorsList(p);
			var pDists = getProjectDistrictsList(p);
			var routes = getCitiesForProject(p);

			var matchVendor = vendorFilter === 'ALL' || pVendors.indexOf(vendorFilter) !== -1 || (p.clientOrg || '') === vendorFilter;
			var matchQ = !q
				|| (p.projectName || '').toLowerCase().includes(q)
				|| (p.projectCode || '').toLowerCase().includes(q)
				|| pVendors.some(function (v) { return v.toLowerCase().includes(q); })
				|| pDists.some(function (d) { return d.toLowerCase().includes(q); })
				|| routes.some(function (c) { return (c.cityName || c.name || '').toLowerCase().includes(q); });
			return matchVendor && matchQ;
		});

		document.getElementById('evProjReportCount').textContent = list.length + ' / ' + allEventProjects.length;

		var tbody = document.getElementById('evProjectsTableBody');
		if (!list.length) {
			tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">No projects found. Add a project like <strong>Toilet</strong> or <strong>German Toilet</strong> above.</td></tr>';
			return;
		}

		tbody.innerHTML = list.map(function (p, idx) {
			var pVendors = getProjectVendorsList(p);
			var vendorsHtml = pVendors.length
				? '<div class="d-flex flex-wrap gap-1">' + pVendors.map(function (v) {
					return '<span class="ev-vendor-badge"><i class="ti ti-building-store"></i>' + esc(v) + '</span>';
				}).join('') + '</div>'
				: '<span class="text-muted small">-</span>';

			var pDists = getProjectDistrictsList(p);
			var distsHtml = pDists.length
				? '<div class="d-flex flex-wrap gap-1 mb-1">' + pDists.map(function (d) {
					return '<span class="ev-district-badge"><i class="ti ti-map-pin"></i>' + esc(d) + '</span>';
				}).join('') + '</div>'
				: '<div class="fw-semibold text-dark small">-</div>';

			var routes = getCitiesForProject(p);
			var routesHtml = routes.length
				? routes.map(function (c) {
					return '<span class="ev-route-chip"><i class="ti ti-map-pin"></i>' + esc(c.cityName || c.name) + '</span>';
				}).join(' ')
				: '<span class="text-muted small">No routes added</span>';

			var stBadge = p.status === 'Active' ? 'badge-success'
				: (p.status === 'Planned' ? 'bg-info text-white' : 'bg-secondary');

			return '<tr>'
				+ '<td class="fw-bold text-muted">' + (idx + 1) + '</td>'
				+ '<td><a href="javascript:void(0);" class="fw-bold text-dark d-block" onclick="selectProjectFilterPill(\'' + escJs(p.id) + '\')">' + esc(p.projectName) + '</a>'
				+ '<span class="badge bg-primary-transparent text-primary">' + esc(p.projectCode || '-') + '</span>'
				+ (p.startDate ? '<small class="text-muted d-block mt-1">' + esc(p.startDate) + (p.endDate ? ' → ' + esc(p.endDate) : '') + '</small>' : '')
				+ '</td>'
				+ '<td>' + vendorsHtml + '</td>'
				+ '<td>' + distsHtml + '<small class="text-muted">' + esc(p.state || 'Maharashtra') + '</small></td>'
				+ '<td><div class="d-flex flex-wrap gap-1">' + routesHtml + '</div></td>'
				+ '<td><span class="badge ' + stBadge + ' badge-xs">' + esc(p.status || 'Active') + '</span></td>'
				+ '<td class="text-end"><div class="d-inline-flex align-items-center gap-1">'
				+ '<button type="button" class="ev-action-btn ev-act-view" title="View Particular Project Details" onclick="openProjectDetailModal(' + p.id + ')"><i class="ti ti-eye"></i></button>'
				+ '<button type="button" class="ev-action-btn ev-act-del" title="Delete Project" onclick="removeEventProject(' + p.id + ')"><i class="ti ti-trash"></i></button>'
				+ '</div></td>'
				+ '</tr>';
		}).join('');
	}

	window.removeEventProject = function (projectId) {
		var all = readJson(KEYS.PROJECTS, []);
		all = all.filter(function (p) { return String(p.id) !== String(projectId); });
		writeJson(KEYS.PROJECTS, all);
		if (selectedProjectFilterId === String(projectId)) selectedProjectFilterId = 'ALL';
		renderEventDetails();
		renderDistrictCover();
		renderProjectsReport();
		showToast('Project removed');
	};

	function suggestNextProjectCode() {
		var all = readJson(KEYS.PROJECTS, []);
		var year = new Date().getFullYear();
		document.getElementById('epCode').value = 'PRJ-' + year + '-' + String(all.length + 1).padStart(3, '0');
	}

	// ==================== INIT ====================

	document.addEventListener('DOMContentLoaded', async function () {
		['evViewProjectModal', 'evToastWrap'].forEach(function (id) {
			var el = document.getElementById(id);
			if (el) document.body.appendChild(el);
		});

		workspaceStore = readJson(KEYS.EVENT_META, {});
		currentEvent = await loadSelectedEvent();
		if (!currentEvent) return;

		populateStateDropdown('evCoverStateSelect', 'Maharashtra');
		populateStateDropdown('epState', 'Maharashtra');

		await loadZpTypes();
		renderEventDetails();
		renderDistrictCover();
		renderAuthorities();
		renderProjectsReport();
		suggestNextProjectCode();

		// Tab clicks
		document.querySelectorAll('[data-evtab]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				window.switchEventTab(this.getAttribute('data-evtab'));
			});
		});

		// Quick Project Name Preset Chips (Toilet, German Toilet, etc.)
		document.querySelectorAll('.ep-preset-chip').forEach(function (chip) {
			chip.addEventListener('click', function () {
				var preset = this.getAttribute('data-preset');
				document.getElementById('epName').value = preset;
				document.querySelectorAll('.ep-preset-chip').forEach(function (c) { c.classList.remove('active'); });
				this.classList.add('active');
			});
		});
		document.getElementById('epName').addEventListener('input', function () {
			var v = this.value.trim().toLowerCase();
			document.querySelectorAll('.ep-preset-chip').forEach(function (c) {
				c.classList.toggle('active', c.getAttribute('data-preset').toLowerCase() === v);
			});
		});

		// District Cover events & report filters
		document.getElementById('evCoverStateSelect').addEventListener('change', function () {
			populateDistrictsForState(this.value, 'evMaharashtraDistrictSelect', true);
		});
		document.getElementById('evDistSearchInput').addEventListener('input', renderDistrictCover);
		document.getElementById('evDistStateFilter').addEventListener('change', renderDistrictCover);

		document.getElementById('evExportDistrictsCsvBtn').addEventListener('click', function () {
			var state = getEventState();
			var evProjects = getEventProjects();
			var rows = state.districts.map(function (item, idx) {
				var auths = state.authorities.filter(function (a) {
					var ds = Array.isArray(a.districts) ? a.districts : (a.district ? [a.district] : []);
					return a.level === 'Master Admin' || ds.indexOf(item.district) !== -1;
				}).map(function (a) { return a.zpType + ' (' + a.level + ')'; }).join(' | ');
				var projs = evProjects.filter(function (p) {
					return getProjectDistrictsList(p).indexOf(item.district) !== -1;
				}).map(function (p) { return p.projectName; }).join(' | ');
				return [idx + 1, currentEvent.eventName, item.state, item.district, auths || '-', projs || '-'];
			});
			exportCsvFile((currentEvent.eventCode || 'event') + '-district-cover-report.csv',
				['S.No', 'Event', 'State', 'District', 'Assigned Authorities', 'Linked Projects'], rows);
			showToast('Exported District Cover Report CSV');
		});

		document.getElementById('evAddDistrictForm').addEventListener('submit', function (e) {
			e.preventDefault();
			var st = document.getElementById('evCoverStateSelect').value || 'Maharashtra';
			var dist = document.getElementById('evMaharashtraDistrictSelect').value;
			if (!dist) { showToast('Please select a district'); return; }

			var state = getEventState();
			var exists = state.districts.some(function (x) { return x.state === st && x.district === dist; });
			if (exists) { showToast(dist + ' (' + st + ') is already added'); return; }

			state.districts.push({ state: st, district: dist });
			state.districts.sort(function (a, b) { return a.state.localeCompare(b.state) || a.district.localeCompare(b.district); });
			saveWorkspace();
			renderEventDetails();
			renderDistrictCover();
			renderAuthorities();
			showToast(dist + ', ' + st + ' added to District Cover');
		});

		document.getElementById('evQuickWariDistrictsBtn').addEventListener('click', function () {
			var state = getEventState();
			['Pune', 'Satara', 'Solapur'].forEach(function (d) {
				if (!state.districts.some(function (x) { return x.state === 'Maharashtra' && x.district === d; })) {
					state.districts.push({ state: 'Maharashtra', district: d });
				}
			});
			state.districts.sort(function (a, b) { return a.state.localeCompare(b.state) || a.district.localeCompare(b.district); });
			saveWorkspace();
			renderEventDetails();
			renderDistrictCover();
			renderAuthorities();
			showToast('Added Pune, Satara & Solapur (Maharashtra)');
		});

		// Master Admin Authority
		document.getElementById('evMasterAuthForm').addEventListener('submit', function (e) {
			e.preventDefault();
			var zpType = document.getElementById('maZpType').value;
			if (!zpType) { showToast('Please select a ZP Type'); return; }
			var state = getEventState();
			var dup = state.authorities.some(function (a) {
				return a.level === 'Master Admin' && (a.zpType || '').toLowerCase() === zpType.toLowerCase();
			});
			if (dup) { showToast('Master Admin for "' + zpType + '" is already assigned'); return; }
			state.authorities.unshift({ id: Date.now(), level: 'Master Admin', zpType: zpType, districts: [] });
			saveWorkspace();
			this.reset();
			renderEventDetails();
			renderDistrictCover();
			renderAuthorities();
			showToast('Master Admin (' + zpType + ') assigned');
		});

		// Sub-Authority Multi-Select & Form
		document.getElementById('saDistrictSearch').addEventListener('input', renderSubAuthorityDistrictChecklist);
		document.getElementById('saDistSelectAllBtn').addEventListener('click', function () {
			selectedSubDistricts = getAvailableDistrictOptionsForSubAuth().slice();
			renderSubAuthorityDistrictChecklist();
		});
		document.getElementById('saDistClearBtn').addEventListener('click', function () {
			selectedSubDistricts = [];
			renderSubAuthorityDistrictChecklist();
		});

		document.getElementById('evSubAuthForm').addEventListener('submit', function (e) {
			e.preventDefault();
			var zpType = document.getElementById('saZpType').value;
			if (!zpType || !selectedSubDistricts.length) {
				showToast('Select ZP Type and at least one Assigned District');
				return;
			}
			var state = getEventState();
			state.authorities.unshift({
				id: Date.now() + 1,
				level: 'Sub-Authority',
				zpType: zpType,
				districts: selectedSubDistricts.slice()
			});
			saveWorkspace();
			this.reset();
			selectedSubDistricts = [];
			document.getElementById('saDistrictSearch').value = '';
			renderSubAuthorityDistrictChecklist();
			renderEventDetails();
			renderDistrictCover();
			renderAuthorities();
			showToast('Sub-Authority (' + zpType + ') assigned');
		});

		// Authority Report Filters & Export
		document.getElementById('evAuthSearchInput').addEventListener('input', renderAuthorities);
		document.getElementById('evAuthLevelFilter').addEventListener('change', renderAuthorities);
		document.getElementById('evAuthDistrictFilter').addEventListener('change', renderAuthorities);

		document.getElementById('evExportAuthCsvBtn').addEventListener('click', function () {
			var state = getEventState();
			var rows = state.authorities.map(function (a, idx) {
				var dists = Array.isArray(a.districts) ? a.districts : (a.district ? [a.district] : []);
				return [
					idx + 1,
					currentEvent.eventName,
					a.level,
					a.zpType || '-',
					a.level === 'Master Admin' ? 'All Covered Districts' : (dists.join(' | ') || '-')
				];
			});
			exportCsvFile((currentEvent.eventCode || 'event') + '-authority-cover-report.csv',
				['S.No', 'Event', 'Authority Level', 'ZP Type', 'Assigned Districts'], rows);
			showToast('Exported Authority Cover Report CSV');
		});

		// Projects Multi-Select Vendors & Districts
		document.getElementById('epVendorSearch').addEventListener('input', renderProjectVendorChecklist);
		document.getElementById('epVendorSelectAllBtn').addEventListener('click', function () {
			selectedProjectVendors = getVendorNames().slice();
			renderProjectVendorChecklist();
		});
		document.getElementById('epVendorClearBtn').addEventListener('click', function () {
			selectedProjectVendors = [];
			renderProjectVendorChecklist();
		});

		document.getElementById('epState').addEventListener('change', function () {
			selectedProjectDistricts = [];
			renderProjectDistrictChecklist();
		});
		document.getElementById('epDistrictSearch').addEventListener('input', renderProjectDistrictChecklist);
		document.getElementById('epDistSelectAllBtn').addEventListener('click', function () {
			selectedProjectDistricts = getAvailableProjectDistricts().slice();
			renderProjectDistrictChecklist();
		});
		document.getElementById('epDistClearBtn').addEventListener('click', function () {
			selectedProjectDistricts = [];
			renderProjectDistrictChecklist();
		});

		// Add Project Submit
		document.getElementById('evAddProjectForm').addEventListener('submit', function (e) {
			e.preventDefault();
			var pName = document.getElementById('epName').value.trim();
			var pCode = document.getElementById('epCode').value.trim().toUpperCase();
			var st = document.getElementById('epState').value || 'Maharashtra';

			if (pName.length < 2 || !pCode || !selectedProjectVendors.length || !st || !selectedProjectDistricts.length) {
				showToast('Fill Project Name, Code, at least one Vendor, State & at least one District');
				return;
			}

			var nowFmt = formatDateTime(new Date());
			var allProjects = readJson(KEYS.PROJECTS, []);
			allProjects.unshift({
				id: Date.now(),
				eventId: currentEvent.id,
				eventName: currentEvent.eventName,
				projectName: pName,
				projectCode: pCode,
				assignedVendors: selectedProjectVendors.slice(),
				clientOrg: selectedProjectVendors.join(', '),
				state: st,
				districts: selectedProjectDistricts.slice(),
				district: selectedProjectDistricts.join(', '),
				startDate: document.getElementById('epStartDate').value,
				endDate: document.getElementById('epEndDate').value,
				status: document.getElementById('epStatus').value,
				createdAt: nowFmt,
				updatedAt: nowFmt,
				lastUpdatedFields: []
			});

			writeJson(KEYS.PROJECTS, allProjects);
			this.reset();
			document.getElementById('epState').value = 'Maharashtra';
			document.querySelectorAll('.ep-preset-chip').forEach(function (c) { c.classList.remove('active'); });
			selectedProjectVendors = [];
			selectedProjectDistricts = [];
			document.getElementById('epVendorSearch').value = '';
			document.getElementById('epDistrictSearch').value = '';
			renderProjectVendorChecklist();
			renderProjectDistrictChecklist();
			suggestNextProjectCode();
			renderEventDetails();
			renderDistrictCover();
			renderProjectsReport();
			showToast('Project "' + pName + '" saved');
		});

		// Add Route / City Submit
		document.getElementById('erProject').addEventListener('change', syncRouteAutoStateDistrict);
		document.getElementById('evAddRouteCityForm').addEventListener('submit', function (e) {
			e.preventDefault();
			var pid = document.getElementById('erProject').value;
			var cityName = document.getElementById('erCityName').value.trim();
			var proj = getEventProjects().find(function (p) { return String(p.id) === String(pid); });
			if (!proj || cityName.length < 2) {
				showToast('Select a Project and enter a valid Route / City Name');
				return;
			}

			var allCities = readJson(KEYS.CITIES, []);
			var dup = allCities.some(function (c) {
				return String(c.projectId) === String(proj.id)
					&& (c.cityName || '').trim().toLowerCase() === cityName.toLowerCase();
			});
			if (dup) { showToast('"' + cityName + '" is already added to this project'); return; }

			var nowFmt = formatDateTime(new Date());
			allCities.unshift({
				id: Date.now(),
				projectId: proj.id,
				projectName: proj.projectName,
				state: proj.state || 'Maharashtra',
				district: getProjectDistrictsList(proj).join(', '),
				cityName: cityName,
				status: 'Active',
				createdAt: nowFmt,
				updatedAt: nowFmt,
				lastUpdatedFields: []
			});

			writeJson(KEYS.CITIES, allCities);
			document.getElementById('erCityName').value = '';
			renderEventDetails();
			renderProjectsReport();
			showToast('Route / City "' + cityName + '" added to ' + proj.projectName);
		});

		document.getElementById('evProjSearchInput').addEventListener('input', renderProjectsReport);
		document.getElementById('evProjVendorFilter').addEventListener('change', renderProjectsReport);

		// Export Event Projects CSV (exports all or currently selected project pill)
		document.getElementById('evExportProjectsCsvBtn').addEventListener('click', function () {
			var list = getEventProjects().filter(function (p) {
				return selectedProjectFilterId === 'ALL' || String(p.id) === selectedProjectFilterId;
			});
			var headers = ['S.No', 'Event', 'Project Code', 'Project Name', 'Assigned Vendors', 'State', 'Districts', 'Routes (Cities)', 'Status'];
			var rows = list.map(function (p, idx) {
				var routes = getCitiesForProject(p).map(function (c) { return c.cityName || c.name; }).join(' | ');
				return [
					idx + 1,
					currentEvent.eventName,
					p.projectCode,
					p.projectName,
					getProjectVendorsList(p).join(' | '),
					p.state || 'Maharashtra',
					getProjectDistrictsList(p).join(' | '),
					routes || '-',
					p.status
				];
			});
			var suffix = (selectedProjectFilterId !== 'ALL' && list[0])
				? list[0].projectName.toLowerCase().replace(/\s+/g, '-')
				: 'projects';
			exportCsvFile((currentEvent.eventCode || 'event') + '-' + suffix + '-report.csv', headers, rows);
			showToast('Exported Project Report CSV');
		});
	});
})();
