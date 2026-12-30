// Validation Regex
var CODE_REGEX = /^[A-Za-z0-9_-]{3,24}$/;

// Shared storage keys
var VENDORS_STORAGE_KEY = 'zielotech_vendors_v1';
var PROJECTS_STORAGE_KEY = 'zielotech_projects_v1';

var DEFAULT_VENDOR_COMPANIES = [
	'BrightWave Supplies',
	'Stellar Logistics',
	'UrbanPulse Vendors'
];

// Wari Services icon metadata
var SERVICE_ICONS = {
	'Foot Care Services':     'ti-walk',
	'Toilets Services':       'ti-droplet',
	'German Hanger Services': 'ti-tent',
	'Hospitality Services':   'ti-coffee',
	'Medical Services':       'ti-first-aid-kit',
	'Security Services':      'ti-shield-check'
};

// Frontend State -> District -> Taluka master data
var LOCATION_DATA = {
	'Maharashtra': {
		'Pune': ['Ambegaon', 'Baramati', 'Bhor', 'Daund', 'Haveli', 'Indapur', 'Junnar', 'Khed', 'Maval', 'Mulshi', 'Pune City', 'Purandar', 'Shirur', 'Velhe'],
		'Satara': ['Jaoli', 'Karad', 'Khandala', 'Khatav', 'Koregaon', 'Mahabaleshwar', 'Man', 'Patan', 'Phaltan', 'Satara', 'Wai'],
		'Solapur': ['Akkalkot', 'Barshi', 'Karmala', 'Madha', 'Malshiras', 'Mangalvedhe', 'Mohol', 'North Solapur', 'Pandharpur', 'Sangole', 'South Solapur'],
		'Mumbai Suburban': ['Andheri', 'Borivali', 'Kurla'],
		'Thane': ['Ambarnath', 'Bhiwandi', 'Kalyan', 'Murbad', 'Shahapur', 'Thane', 'Ulhasnagar'],
		'Raigad': ['Alibag', 'Karjat', 'Khalapur', 'Mahad', 'Mangaon', 'Panvel', 'Pen', 'Roha', 'Uran'],
		'Nashik': ['Baglan', 'Chandvad', 'Dindori', 'Igatpuri', 'Malegaon', 'Nashik', 'Niphad', 'Sinnar', 'Trimbakeshwar', 'Yeola'],
		'Nagpur': ['Hingna', 'Kamptee', 'Katol', 'Nagpur (Rural)', 'Nagpur (Urban)', 'Ramtek', 'Saoner', 'Umred'],
		'Kolhapur': ['Ajra', 'Bhudargad', 'Chandgad', 'Gadhinglaj', 'Hatkanangle', 'Kagal', 'Karvir', 'Panhala', 'Radhanagari', 'Shahuwadi', 'Shirol'],
		'Sangli': ['Atpadi', 'Jat', 'Kadegaon', 'Kavathemahankal', 'Khanapur', 'Miraj', 'Palus', 'Shirala', 'Tasgaon', 'Walwa'],
		'Ahilyanagar': ['Akole', 'Jamkhed', 'Karjat', 'Kopargaon', 'Nagar', 'Nevasa', 'Parner', 'Pathardi', 'Rahata', 'Rahuri', 'Sangamner', 'Shevgaon', 'Shrigonda', 'Shrirampur'],
		'Chhatrapati Sambhajinagar': ['Aurangabad', 'Gangapur', 'Kannad', 'Khuldabad', 'Paithan', 'Phulambri', 'Sillod', 'Soegaon', 'Vaijapur']
	},
	'Gujarat': {
		'Ahmedabad': ['Ahmadabad City', 'Bavla', 'Daskroi', 'Dhandhuka', 'Dholka', 'Sanand', 'Viramgam'],
		'Surat': ['Bardoli', 'Chorasi', 'Kamrej', 'Mandvi', 'Olpad', 'Palsana', 'Surat City'],
		'Vadodara': ['Dabhoi', 'Karjan', 'Padra', 'Savli', 'Vadodara', 'Waghodia']
	},
	'Karnataka': {
		'Bengaluru Urban': ['Anekal', 'Bengaluru East', 'Bengaluru North', 'Bengaluru South', 'Yelahanka'],
		'Belagavi': ['Athani', 'Bailhongal', 'Belagavi', 'Chikkodi', 'Gokak', 'Hukkeri', 'Khanapur', 'Savadatti'],
		'Mysuru': ['Heggadadevankote', 'Hunsur', 'Krishnarajanagara', 'Mysuru', 'Nanjangud', 'Piriyapatna']
	},
	'Madhya Pradesh': {
		'Indore': ['Depalpur', 'Hatod', 'Indore', 'Mhow', 'Sanwer'],
		'Bhopal': ['Berasia', 'Huzur', 'Kolar']
	},
	'Rajasthan': {
		'Jaipur': ['Amber', 'Bassi', 'Chaksu', 'Chomu', 'Jaipur', 'Sanganer', 'Shahpura'],
		'Udaipur': ['Girwa', 'Gogunda', 'Kherwara', 'Mavli', 'Salumbar', 'Vallabhnagar']
	},
	'Uttar Pradesh': {
		'Lucknow': ['Bakshi Ka Talab', 'Lucknow', 'Malihabad', 'Mohanlalganj', 'Sarojini Nagar'],
		'Varanasi': ['Pindra', 'Raja Talab', 'Varanasi']
	}
};

// Master Events list
var masterEvents = [
	{ code: 'EVT-2027-001', name: 'Jay Stambh Manavandana 2027' },
	{ code: 'EVT-2026-014', name: 'Alandi Kartiki Yatra 2026' },
	{ code: 'EVT-2026-019', name: 'Pune ZP Clean Campus Drive' }
];

// Default mock Projects data
var DEFAULT_PROJECTS = [
	{
		id: 1,
		projectName: 'Bhima Koregaon Core Zone Sanitation',
		projectCode: 'PRJ-2027-001',
		eventName: 'Jay Stambh Manavandana 2027',
		clientOrg: 'BrightWave Supplies',
		vendorType: 'Event',
		state: 'Maharashtra',
		district: 'Pune',
		taluka: 'Shirur',
		startDate: '2026-12-30',
		endDate: '2027-01-03',
		paymentType: 'One Time',
		totalAmount: 250000,
		paidAmount: 100000,
		dueBalance: 150000,
		setupCost: 0,
		monthlyAmount: 0,
		services: ['Toilets Services', 'German Hanger Services', 'Medical Services', 'Security Services'],
		status: 'Planned',
		createdAt: '16 Dec 2026, 10:30 AM',
		updatedAt: '23 Dec 2026, 01:15 PM',
		lastUpdatedFields: ['Taluka', 'Services']
	},
	{
		id: 2,
		projectName: 'Alandi Palkhi Route Units',
		projectCode: 'PRJ-2026-012',
		eventName: 'Alandi Kartiki Yatra 2026',
		clientOrg: 'Stellar Logistics',
		vendorType: 'Event',
		state: 'Maharashtra',
		district: 'Pune',
		taluka: 'Khed',
		startDate: '2026-11-28',
		endDate: '2026-12-08',
		paymentType: 'One Time',
		totalAmount: 180000,
		paidAmount: 180000,
		dueBalance: 0,
		setupCost: 0,
		monthlyAmount: 0,
		services: ['Foot Care Services', 'Toilets Services', 'Hospitality Services'],
		status: 'Completed',
		createdAt: '12 Nov 2026, 09:40 AM',
		updatedAt: '09 Dec 2026, 05:30 PM',
		lastUpdatedFields: ['Status']
	},
	{
		id: 3,
		projectName: 'Haveli Block School & Office Audit',
		projectCode: 'PRJ-2026-018',
		eventName: 'Pune ZP Clean Campus Drive',
		clientOrg: 'UrbanPulse Vendors',
		vendorType: 'Recurring',
		state: 'Maharashtra',
		district: 'Pune',
		taluka: 'Haveli',
		startDate: '2026-12-01',
		endDate: '2027-05-31',
		paymentType: 'Monthly',
		totalAmount: 0,
		paidAmount: 0,
		dueBalance: 0,
		setupCost: 35000,
		monthlyAmount: 45000,
		services: ['Toilets Services', 'Security Services'],
		status: 'Active',
		createdAt: '19 Dec 2026, 11:20 AM',
		updatedAt: '23 Dec 2026, 03:45 PM',
		lastUpdatedFields: ['Status']
	}
];

var projectsList = DEFAULT_PROJECTS.map(function (p) { return Object.assign({}, p, { services: p.services.slice() }); });

function loadProjectsFromStorage() {
	try {
		var saved = localStorage.getItem(PROJECTS_STORAGE_KEY);
		if (saved) {
			var parsed = JSON.parse(saved);
			if (Array.isArray(parsed)) {
				projectsList = parsed.map(function (p) {
					var def = DEFAULT_PROJECTS.find(function (d) { return d.id === p.id; });
					if (!Array.isArray(p.services)) p.services = def ? def.services.slice() : [];
					if (!p.vendorType) p.vendorType = def ? def.vendorType : 'Event';
					if (!p.startDate) p.startDate = def ? def.startDate : '';
					if (!p.endDate) p.endDate = def ? def.endDate : '';
					if (!p.paymentType) {
						p.paymentType   = def ? def.paymentType : 'One Time';
						p.totalAmount   = def ? def.totalAmount : 0;
						p.paidAmount    = def ? def.paidAmount : 0;
						p.dueBalance    = def ? def.dueBalance : 0;
						p.setupCost     = def ? def.setupCost : 0;
						p.monthlyAmount = def ? def.monthlyAmount : 0;
					}
					return p;
				});
				saveProjectsToStorage();
				return;
			}
		}
		saveProjectsToStorage();
	} catch (e) { /* ignore storage errors */ }
}

function saveProjectsToStorage() {
	try {
		localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projectsList));
	} catch (e) { /* ignore storage errors */ }
}

var pendingDeleteProjectId = null;
var activeDetailProjectId = null;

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

function formatINR(amount) {
	var num = Number(amount);
	if (isNaN(num)) num = 0;
	return '\u20B9' + num.toLocaleString('en-IN', { maximumFractionDigits: 2 });
}

function generateNextProjectCode() {
	var year = new Date().getFullYear();
	var nextNum = String(projectsList.length + 1).padStart(3, '0');
	return 'PRJ-' + year + '-' + nextNum;
}

function renderUpdatedFieldBadges(fields) {
	if (!fields || !fields.length) {
		return '<span class="text-muted fw-normal">No updates yet</span>';
	}
	return fields.map(function (field) {
		return '<span class="badge bg-primary-transparent text-primary me-1 mb-1">' + escapeHtml(field) + '</span>';
	}).join('');
}

// ==================== PAYMENT TYPE TOGGLE & DUE BALANCE ====================

function togglePaymentFields(prefix) {
	var payType = document.getElementById(prefix + 'PaymentType').value;
	var oneTimeBox = document.getElementById(prefix + 'OneTimeFields');
	var monthlyBox = document.getElementById(prefix + 'MonthlyFields');

	if (payType === 'One Time') {
		oneTimeBox.classList.remove('d-none');
		monthlyBox.classList.add('d-none');
		clearPaymentInputsValidation(prefix, ['SetupCost', 'MonthlyAmount']);
		updateDueBalance(prefix);
	} else if (payType === 'Monthly') {
		monthlyBox.classList.remove('d-none');
		oneTimeBox.classList.add('d-none');
		clearPaymentInputsValidation(prefix, ['TotalAmount', 'PaidAmount']);
	} else {
		oneTimeBox.classList.add('d-none');
		monthlyBox.classList.add('d-none');
		clearPaymentInputsValidation(prefix, ['TotalAmount', 'PaidAmount', 'SetupCost', 'MonthlyAmount']);
	}
}

function updateDueBalance(prefix) {
	var total = parseFloat(document.getElementById(prefix + 'TotalAmount').value);
	var paid  = parseFloat(document.getElementById(prefix + 'PaidAmount').value);
	if (isNaN(total) || total < 0) total = 0;
	if (isNaN(paid) || paid < 0) paid = 0;

	var due = Math.max(0, total - paid);
	var dueEl = document.getElementById(prefix + 'DueBalance');
	dueEl.value = formatINR(due);

	if (total > 0 && due === 0) {
		dueEl.classList.add('settled');
	} else {
		dueEl.classList.remove('settled');
	}
	return due;
}

function clearPaymentInputsValidation(prefix, fields) {
	fields.forEach(function (field) {
		var el = document.getElementById(prefix + field);
		if (el) el.classList.remove('is-valid', 'is-invalid');
	});
}

function validatePaymentSection(prefix) {
	var typeEl = document.getElementById(prefix + 'PaymentType');
	var payType = typeEl.value;
	var okType = setFieldValidity(typeEl, prefix + 'PaymentTypeError', payType.length > 0, 'Please select a payment type.');
	if (!okType) return false;

	if (payType === 'One Time') {
		var totalEl = document.getElementById(prefix + 'TotalAmount');
		var paidEl  = document.getElementById(prefix + 'PaidAmount');
		var totalRaw = totalEl.value.trim();
		var paidRaw  = paidEl.value.trim();
		var totalNum = parseFloat(totalRaw);
		var paidNum  = paidRaw === '' ? 0 : parseFloat(paidRaw);

		var okTotal = setFieldValidity(
			totalEl,
			prefix + 'TotalAmountError',
			totalRaw !== '' && !isNaN(totalNum) && totalNum > 0,
			'Enter a total amount greater than 0.'
		);

		var okPaid = true;
		if (paidRaw !== '') {
			if (isNaN(paidNum) || paidNum < 0) {
				okPaid = setFieldValidity(paidEl, prefix + 'PaidAmountError', false, 'Paid amount cannot be negative.');
			} else if (!isNaN(totalNum) && paidNum > totalNum) {
				okPaid = setFieldValidity(paidEl, prefix + 'PaidAmountError', false, 'Paid amount cannot exceed Total Amount.');
			} else {
				okPaid = setFieldValidity(paidEl, prefix + 'PaidAmountError', true, '');
			}
		} else {
			paidEl.classList.remove('is-valid', 'is-invalid');
		}

		updateDueBalance(prefix);
		return okTotal && okPaid;
	}

	if (payType === 'Monthly') {
		var setupEl   = document.getElementById(prefix + 'SetupCost');
		var monthlyEl = document.getElementById(prefix + 'MonthlyAmount');
		var setupRaw   = setupEl.value.trim();
		var monthlyRaw = monthlyEl.value.trim();
		var setupNum   = parseFloat(setupRaw);
		var monthlyNum = parseFloat(monthlyRaw);

		var okSetup = setFieldValidity(
			setupEl,
			prefix + 'SetupCostError',
			setupRaw !== '' && !isNaN(setupNum) && setupNum >= 0,
			'Enter a valid setup cost (0 or more).'
		);
		var okMonthly = setFieldValidity(
			monthlyEl,
			prefix + 'MonthlyAmountError',
			monthlyRaw !== '' && !isNaN(monthlyNum) && monthlyNum > 0,
			'Enter a monthly amount greater than 0.'
		);
		return okSetup && okMonthly;
	}

	return false;
}

// ==================== WARI SERVICES HELPERS ====================

function getSelectedServices(prefix) {
	var checkboxes = document.querySelectorAll('input[name="' + prefix + 'Services"]:checked');
	return Array.prototype.map.call(checkboxes, function (cb) { return cb.value; });
}

function setSelectedServices(prefix, services) {
	var list = Array.isArray(services) ? services : [];
	var checkboxes = document.querySelectorAll('input[name="' + prefix + 'Services"]');
	checkboxes.forEach(function (cb) {
		cb.checked = list.indexOf(cb.value) !== -1;
	});
}

function toggleAllServices(prefix) {
	var checkboxes = Array.prototype.slice.call(document.querySelectorAll('input[name="' + prefix + 'Services"]'));
	var allChecked = checkboxes.every(function (cb) { return cb.checked; });
	checkboxes.forEach(function (cb) { cb.checked = !allChecked; });
	validateServicesField(prefix);
}

function validateServicesField(prefix) {
	var box = document.getElementById(prefix + 'ServicesBox');
	var errorEl = document.getElementById(prefix + 'ServicesError');
	var selected = getSelectedServices(prefix);

	if (selected.length > 0) {
		box.classList.remove('is-invalid');
		box.classList.add('is-valid');
		errorEl.classList.add('d-none');
		return true;
	}
	box.classList.remove('is-valid');
	box.classList.add('is-invalid');
	errorEl.classList.remove('d-none');
	return false;
}

function renderServicePills(services, maxVisible) {
	var list = Array.isArray(services) ? services : [];
	if (!list.length) {
		return '<span class="text-muted small">No services selected</span>';
	}

	var limit = maxVisible || list.length;
	var visible = list.slice(0, limit);
	var remaining = list.length - visible.length;

	var html = visible.map(function (svc) {
		var icon = SERVICE_ICONS[svc] || 'ti-check';
		return '<span class="service-pill"><i class="ti ' + icon + '"></i>' + escapeHtml(svc) + '</span>';
	}).join(' ');

	if (remaining > 0) {
		var extraList = list.slice(limit).join(', ');
		html += ' <span class="service-pill service-pill-more" title="' + escapeHtml(extraList) + '">+' + remaining + ' more</span>';
	}
	return '<div class="d-flex flex-wrap gap-1">' + html + '</div>';
}

// ==================== CASCADING STATE -> DISTRICT -> TALUKA ====================

function populateStateDropdowns() {
	var states = Object.keys(LOCATION_DATA).sort();
	['addProjectState', 'editProjectState'].forEach(function (selectId) {
		var el = document.getElementById(selectId);
		if (!el) return;
		var prev = el.value;
		el.innerHTML = '<option value="">Select State</option>' + states.map(function (s) {
			return '<option value="' + escapeHtml(s) + '">' + escapeHtml(s) + '</option>';
		}).join('');
		if (prev && states.indexOf(prev) !== -1) el.value = prev;
	});
}

function populateDistrictsFor(prefix, stateName, selectedDistrict) {
	var distSelect = document.getElementById(prefix + 'ProjectDistrict');
	var talukaSelect = document.getElementById(prefix + 'ProjectTaluka');

	talukaSelect.innerHTML = '<option value="">Select District first</option>';
	talukaSelect.disabled = true;
	talukaSelect.classList.remove('is-valid', 'is-invalid');

	if (!stateName || !LOCATION_DATA[stateName]) {
		distSelect.innerHTML = '<option value="">Select State first</option>';
		distSelect.disabled = true;
		distSelect.classList.remove('is-valid', 'is-invalid');
		return;
	}

	var districts = Object.keys(LOCATION_DATA[stateName]).sort();
	distSelect.innerHTML = '<option value="">Select District</option>' + districts.map(function (d) {
		return '<option value="' + escapeHtml(d) + '">' + escapeHtml(d) + '</option>';
	}).join('');
	distSelect.disabled = false;

	if (selectedDistrict) {
		ensureOptionExists(distSelect, selectedDistrict);
		distSelect.value = selectedDistrict;
	}
}

function populateTalukasFor(prefix, stateName, districtName, selectedTaluka) {
	var talukaSelect = document.getElementById(prefix + 'ProjectTaluka');

	if (!stateName || !districtName || !LOCATION_DATA[stateName] || !LOCATION_DATA[stateName][districtName]) {
		talukaSelect.innerHTML = '<option value="">Select District first</option>';
		talukaSelect.disabled = true;
		talukaSelect.classList.remove('is-valid', 'is-invalid');
		return;
	}

	var talukas = LOCATION_DATA[stateName][districtName].slice().sort();
	talukaSelect.innerHTML = '<option value="">Select Taluka</option>' + talukas.map(function (t) {
		return '<option value="' + escapeHtml(t) + '">' + escapeHtml(t) + '</option>';
	}).join('');
	talukaSelect.disabled = false;

	if (selectedTaluka) {
		ensureOptionExists(talukaSelect, selectedTaluka);
		talukaSelect.value = selectedTaluka;
	}
}

function ensureOptionExists(selectEl, value) {
	if (!value) return;
	var exists = Array.prototype.some.call(selectEl.options, function (opt) { return opt.value === value; });
	if (!exists) {
		var opt = document.createElement('option');
		opt.value = value;
		opt.textContent = value;
		selectEl.appendChild(opt);
	}
}

function populateStateFilter() {
	var select = document.getElementById('stateFilter');
	if (!select) return;
	var current = select.value || 'ALL';
	var states = Array.from(new Set(projectsList.map(function (p) { return p.state; }).filter(Boolean))).sort();
	select.innerHTML = '<option value="ALL">All States</option>' + states.map(function (s) {
		return '<option value="' + escapeHtml(s) + '">' + escapeHtml(s) + '</option>';
	}).join('');
	select.value = states.indexOf(current) !== -1 ? current : 'ALL';
}

// ==================== VENDOR & EVENT DROPDOWNS ====================

function getVendorCompanyNames() {
	var names = [];
	try {
		var saved = localStorage.getItem(VENDORS_STORAGE_KEY);
		if (saved) {
			var parsed = JSON.parse(saved);
			if (Array.isArray(parsed)) {
				parsed.forEach(function (v) {
					if (v && v.companyName && v.companyName.trim() && names.indexOf(v.companyName.trim()) === -1) {
						names.push(v.companyName.trim());
					}
				});
			}
		}
	} catch (e) { /* ignore storage errors */ }

	if (!names.length) {
		names = DEFAULT_VENDOR_COMPANIES.slice();
	}

	projectsList.forEach(function (p) {
		if (p.clientOrg && names.indexOf(p.clientOrg) === -1) {
			names.push(p.clientOrg);
		}
	});
	return names;
}

function populateVendorDropdowns() {
	var companies = getVendorCompanyNames();
	['addClientOrg', 'editClientOrg'].forEach(function (selectId) {
		var el = document.getElementById(selectId);
		if (!el) return;
		var prev = el.value;
		el.innerHTML = '<option value="">Select Company</option>' + companies.map(function (company) {
			return '<option value="' + escapeHtml(company) + '">' + escapeHtml(company) + '</option>';
		}).join('');
		if (prev && companies.indexOf(prev) !== -1) el.value = prev;
	});
}

function populateEventDropdowns() {
	var eventNames = masterEvents.map(function (e) { return e.name; });
	projectsList.forEach(function (p) {
		if (p.eventName && eventNames.indexOf(p.eventName) === -1) {
			eventNames.push(p.eventName);
		}
	});

	var filterSelect = document.getElementById('eventFilter');
	var currentFilter = filterSelect.value || 'ALL';
	filterSelect.innerHTML = '<option value="ALL">All Events</option>' + eventNames.map(function (name) {
		return '<option value="' + escapeHtml(name) + '">' + escapeHtml(name) + '</option>';
	}).join('');
	filterSelect.value = eventNames.indexOf(currentFilter) !== -1 ? currentFilter : 'ALL';

	['addLinkedEvent', 'editLinkedEvent'].forEach(function (selectId) {
		var el = document.getElementById(selectId);
		var prev = el.value;
		el.innerHTML = '<option value="">Select Event</option>' + eventNames.map(function (name) {
			return '<option value="' + escapeHtml(name) + '">' + escapeHtml(name) + '</option>';
		}).join('');
		if (prev && eventNames.indexOf(prev) !== -1) el.value = prev;
	});
}

// ==================== INIT ====================

document.addEventListener('DOMContentLoaded', function () {
	['add-project', 'edit-project', 'view-project', 'delete-modal'].forEach(function (id) {
		var el = document.getElementById(id);
		if (el) document.body.appendChild(el);
	});

	loadProjectsFromStorage();
	populateEventDropdowns();
	populateVendorDropdowns();
	populateStateDropdowns();
	populateStateFilter();
	renderProjectsTable();

	bindProjectFormValidation('add');
	bindProjectFormValidation('edit');

	window.addEventListener('storage', function (e) {
		if (e.key === VENDORS_STORAGE_KEY) populateVendorDropdowns();
	});

	// Refresh vendors & auto-suggest next Project Code when Add modal opens
	document.getElementById('add-project').addEventListener('show.bs.modal', function () {
		populateVendorDropdowns();
		var codeInput = document.getElementById('addProjectCode');
		if (!codeInput.value.trim()) {
			codeInput.value = generateNextProjectCode();
		}
	});

	// Clean reset on Add modal close
	document.getElementById('add-project').addEventListener('hidden.bs.modal', function () {
		document.getElementById('addProjectForm').reset();
		document.getElementById('addProjectDistrict').innerHTML = '<option value="">Select State first</option>';
		document.getElementById('addProjectDistrict').disabled = true;
		document.getElementById('addProjectTaluka').innerHTML = '<option value="">Select District first</option>';
		document.getElementById('addProjectTaluka').disabled = true;
		document.getElementById('addDueBalance').value = formatINR(0);
		document.getElementById('addDueBalance').classList.remove('settled');
		togglePaymentFields('add');
		setSelectedServices('add', []);
		clearProjectValidationState('add');
	});

	// View -> Edit shortcut
	document.getElementById('detailToEditProjectBtn').addEventListener('click', function () {
		if (activeDetailProjectId === null) return;
		var instance = bootstrap.Modal.getInstance(document.getElementById('view-project'));
		if (instance) instance.hide();
		setTimeout(function () {
			openEditProject(activeDetailProjectId);
		}, 180);
	});

	document.getElementById('projectSearchInput').addEventListener('input', renderProjectsTable);
	document.getElementById('eventFilter').addEventListener('change', renderProjectsTable);
	document.getElementById('vendorTypeFilter').addEventListener('change', renderProjectsTable);
	document.getElementById('paymentTypeFilter').addEventListener('change', renderProjectsTable);
	document.getElementById('serviceFilter').addEventListener('change', renderProjectsTable);
	document.getElementById('stateFilter').addEventListener('change', renderProjectsTable);
	document.getElementById('statusFilter').addEventListener('change', renderProjectsTable);
	document.getElementById('sortFilter').addEventListener('change', renderProjectsTable);

	document.getElementById('select-all').addEventListener('change', function () {
		var checked = this.checked;
		document.querySelectorAll('#projectsTableBody .row-check').forEach(function (cb) {
			cb.checked = checked;
		});
	});

	// Add Project Submit
	document.getElementById('addProjectForm').addEventListener('submit', function (e) {
		e.preventDefault();
		if (!validateProjectForm('add', null)) return;

		var payType = document.getElementById('addPaymentType').value;
		var totalAmount   = payType === 'One Time' ? (parseFloat(document.getElementById('addTotalAmount').value) || 0) : 0;
		var paidAmount    = payType === 'One Time' ? (parseFloat(document.getElementById('addPaidAmount').value) || 0) : 0;
		var dueBalance    = payType === 'One Time' ? Math.max(0, totalAmount - paidAmount) : 0;
		var setupCost     = payType === 'Monthly'  ? (parseFloat(document.getElementById('addSetupCost').value) || 0) : 0;
		var monthlyAmount = payType === 'Monthly'  ? (parseFloat(document.getElementById('addMonthlyAmount').value) || 0) : 0;

		var nowFormatted = formatDateTime(new Date());
		var newProject = {
			id: Date.now(),
			projectName: document.getElementById('addProjectName').value.trim(),
			projectCode: document.getElementById('addProjectCode').value.trim().toUpperCase(),
			eventName: document.getElementById('addLinkedEvent').value,
			clientOrg: document.getElementById('addClientOrg').value,
			vendorType: document.getElementById('addVendorType').value,
			state: document.getElementById('addProjectState').value,
			district: document.getElementById('addProjectDistrict').value,
			taluka: document.getElementById('addProjectTaluka').value,
			startDate: document.getElementById('addStartDate').value,
			endDate: document.getElementById('addEndDate').value,
			paymentType: payType,
			totalAmount: totalAmount,
			paidAmount: paidAmount,
			dueBalance: dueBalance,
			setupCost: setupCost,
			monthlyAmount: monthlyAmount,
			services: getSelectedServices('add'),
			status: document.getElementById('addProjectStatus').value,
			createdAt: nowFormatted,
			updatedAt: nowFormatted,
			lastUpdatedFields: []
		};

		projectsList.unshift(newProject);
		saveProjectsToStorage();
		bootstrap.Modal.getInstance(document.getElementById('add-project')).hide();
		populateEventDropdowns();
		populateStateFilter();
		renderProjectsTable();
	});

	// Edit Project Submit (tracks exact updated fields)
	document.getElementById('editProjectForm').addEventListener('submit', function (e) {
		e.preventDefault();
		var id = Number(document.getElementById('editProjectId').value);
		if (!validateProjectForm('edit', id)) return;

		var prj = projectsList.find(function (item) { return item.id === id; });
		if (prj) {
			var nextName        = document.getElementById('editProjectName').value.trim();
			var nextCode        = document.getElementById('editProjectCode').value.trim().toUpperCase();
			var nextEvent       = document.getElementById('editLinkedEvent').value;
			var nextClientOrg   = document.getElementById('editClientOrg').value;
			var nextVendorType  = document.getElementById('editVendorType').value;
			var nextState       = document.getElementById('editProjectState').value;
			var nextDistrict    = document.getElementById('editProjectDistrict').value;
			var nextTaluka      = document.getElementById('editProjectTaluka').value;
			var nextStartDate   = document.getElementById('editStartDate').value;
			var nextEndDate     = document.getElementById('editEndDate').value;
			var nextPaymentType = document.getElementById('editPaymentType').value;
			var nextTotal       = nextPaymentType === 'One Time' ? (parseFloat(document.getElementById('editTotalAmount').value) || 0) : 0;
			var nextPaid        = nextPaymentType === 'One Time' ? (parseFloat(document.getElementById('editPaidAmount').value) || 0) : 0;
			var nextDue         = nextPaymentType === 'One Time' ? Math.max(0, nextTotal - nextPaid) : 0;
			var nextSetup       = nextPaymentType === 'Monthly'  ? (parseFloat(document.getElementById('editSetupCost').value) || 0) : 0;
			var nextMonthly     = nextPaymentType === 'Monthly'  ? (parseFloat(document.getElementById('editMonthlyAmount').value) || 0) : 0;
			var nextServices    = getSelectedServices('edit');
			var nextStatus      = document.getElementById('editProjectStatus').value;

			var oldServicesKey = (prj.services || []).slice().sort().join('|');
			var newServicesKey = nextServices.slice().sort().join('|');

			var changedFields = [];
			if ((prj.projectName || '') !== nextName)            changedFields.push('Project Name');
			if ((prj.projectCode || '') !== nextCode)            changedFields.push('Project Code');
			if ((prj.eventName || '') !== nextEvent)             changedFields.push('Linked Event');
			if ((prj.clientOrg || '') !== nextClientOrg)         changedFields.push('Vendor Organization');
			if ((prj.vendorType || '') !== nextVendorType)       changedFields.push('Vendor Type');
			if ((prj.state || '') !== nextState)                 changedFields.push('State');
			if ((prj.district || '') !== nextDistrict)           changedFields.push('District');
			if ((prj.taluka || '') !== nextTaluka)               changedFields.push('Taluka');
			if ((prj.startDate || '') !== nextStartDate)         changedFields.push('Start Date');
			if ((prj.endDate || '') !== nextEndDate)             changedFields.push('End Date');
			if ((prj.paymentType || '') !== nextPaymentType)     changedFields.push('Payment Type');
			if ((Number(prj.totalAmount) || 0) !== nextTotal)    changedFields.push('Total Amount');
			if ((Number(prj.paidAmount) || 0) !== nextPaid)      changedFields.push('Paid Amount');
			if ((Number(prj.setupCost) || 0) !== nextSetup)      changedFields.push('Setup Cost');
			if ((Number(prj.monthlyAmount) || 0) !== nextMonthly) changedFields.push('Monthly Amount');
			if (oldServicesKey !== newServicesKey)               changedFields.push('Services');
			if ((prj.status || '') !== nextStatus)               changedFields.push('Status');

			prj.projectName   = nextName;
			prj.projectCode   = nextCode;
			prj.eventName     = nextEvent;
			prj.clientOrg     = nextClientOrg;
			prj.vendorType    = nextVendorType;
			prj.state         = nextState;
			prj.district      = nextDistrict;
			prj.taluka        = nextTaluka;
			prj.startDate     = nextStartDate;
			prj.endDate       = nextEndDate;
			prj.paymentType   = nextPaymentType;
			prj.totalAmount   = nextTotal;
			prj.paidAmount    = nextPaid;
			prj.dueBalance    = nextDue;
			prj.setupCost     = nextSetup;
			prj.monthlyAmount = nextMonthly;
			prj.services      = nextServices;
			prj.status        = nextStatus;

			if (changedFields.length > 0) {
				prj.updatedAt = formatDateTime(new Date());
				prj.lastUpdatedFields = changedFields;
			}
			saveProjectsToStorage();
		}

		bootstrap.Modal.getInstance(document.getElementById('edit-project')).hide();
		populateEventDropdowns();
		populateStateFilter();
		renderProjectsTable();
	});

	// Delete Confirm
	document.getElementById('confirmDeleteProjectBtn').addEventListener('click', function () {
		if (pendingDeleteProjectId !== null) {
			projectsList = projectsList.filter(function (item) { return item.id !== pendingDeleteProjectId; });
			pendingDeleteProjectId = null;
			saveProjectsToStorage();
			bootstrap.Modal.getInstance(document.getElementById('delete-modal')).hide();
			populateStateFilter();
			renderProjectsTable();
		}
	});
});

// ==================== VALIDATION & CASCADING EVENTS ====================

function bindProjectFormValidation(prefix) {
	var nameInput       = document.getElementById(prefix + 'ProjectName');
	var codeInput       = document.getElementById(prefix + 'ProjectCode');
	var eventSelect     = document.getElementById(prefix + 'LinkedEvent');
	var clientSelect    = document.getElementById(prefix + 'ClientOrg');
	var vendorTypeSel   = document.getElementById(prefix + 'VendorType');
	var stateSelect     = document.getElementById(prefix + 'ProjectState');
	var districtSelect  = document.getElementById(prefix + 'ProjectDistrict');
	var talukaSelect    = document.getElementById(prefix + 'ProjectTaluka');
	var startInput      = document.getElementById(prefix + 'StartDate');
	var endInput        = document.getElementById(prefix + 'EndDate');
	var payTypeSelect   = document.getElementById(prefix + 'PaymentType');
	var totalInput      = document.getElementById(prefix + 'TotalAmount');
	var paidInput       = document.getElementById(prefix + 'PaidAmount');
	var setupInput      = document.getElementById(prefix + 'SetupCost');
	var monthlyInput    = document.getElementById(prefix + 'MonthlyAmount');

	nameInput.addEventListener('input', function () {
		var excludeId = prefix === 'edit' ? Number(document.getElementById('editProjectId').value) : null;
		validateProjectName(prefix, excludeId);
	});

	codeInput.addEventListener('input', function () {
		this.value = this.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '');
		var excludeId = prefix === 'edit' ? Number(document.getElementById('editProjectId').value) : null;
		validateProjectCode(prefix, excludeId);
	});

	eventSelect.addEventListener('change', function () {
		setFieldValidity(eventSelect, prefix + 'LinkedEventError', eventSelect.value.length > 0, 'Please select an event.');
	});

	clientSelect.addEventListener('change', function () {
		setFieldValidity(clientSelect, prefix + 'ClientOrgError', clientSelect.value.length > 0, 'Please select a company.');
	});

	vendorTypeSel.addEventListener('change', function () {
		setFieldValidity(vendorTypeSel, prefix + 'VendorTypeError', vendorTypeSel.value.length > 0, 'Select vendor type.');
	});

	stateSelect.addEventListener('change', function () {
		setFieldValidity(stateSelect, prefix + 'ProjectStateError', stateSelect.value.length > 0, 'Please select a state.');
		populateDistrictsFor(prefix, stateSelect.value, null);
	});

	districtSelect.addEventListener('change', function () {
		setFieldValidity(districtSelect, prefix + 'ProjectDistrictError', districtSelect.value.length > 0, 'Please select a district.');
		populateTalukasFor(prefix, stateSelect.value, districtSelect.value, null);
	});

	talukaSelect.addEventListener('change', function () {
		setFieldValidity(talukaSelect, prefix + 'ProjectTalukaError', talukaSelect.value.length > 0, 'Please select a taluka.');
	});

	startInput.addEventListener('change', function () { validateProjectDates(prefix); });
	endInput.addEventListener('change', function () { validateProjectDates(prefix); });

	payTypeSelect.addEventListener('change', function () {
		setFieldValidity(payTypeSelect, prefix + 'PaymentTypeError', payTypeSelect.value.length > 0, 'Please select a payment type.');
		togglePaymentFields(prefix);
	});

	totalInput.addEventListener('input', function () {
		updateDueBalance(prefix);
		validatePaymentSection(prefix);
	});

	paidInput.addEventListener('input', function () {
		updateDueBalance(prefix);
		validatePaymentSection(prefix);
	});

	setupInput.addEventListener('input', function () { validatePaymentSection(prefix); });
	monthlyInput.addEventListener('input', function () { validatePaymentSection(prefix); });

	document.querySelectorAll('input[name="' + prefix + 'Services"]').forEach(function (cb) {
		cb.addEventListener('change', function () {
			validateServicesField(prefix);
		});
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

function validateProjectName(prefix, excludeId) {
	var inputEl = document.getElementById(prefix + 'ProjectName');
	var val = inputEl.value.trim();
	if (val.length < 3) {
		return setFieldValidity(inputEl, prefix + 'ProjectNameError', false, 'Project Name must be at least 3 characters.');
	}
	var duplicate = projectsList.some(function (p) {
		return p.projectName.toLowerCase() === val.toLowerCase() && p.id !== excludeId;
	});
	if (duplicate) {
		return setFieldValidity(inputEl, prefix + 'ProjectNameError', false, 'A project with this name already exists.');
	}
	return setFieldValidity(inputEl, prefix + 'ProjectNameError', true, '');
}

function validateProjectCode(prefix, excludeId) {
	var inputEl = document.getElementById(prefix + 'ProjectCode');
	var val = inputEl.value.trim().toUpperCase();
	if (!val || !CODE_REGEX.test(val)) {
		return setFieldValidity(inputEl, prefix + 'ProjectCodeError', false, 'Use 3-24 chars (A-Z, 0-9, -, _).');
	}
	var duplicate = projectsList.some(function (p) {
		return p.projectCode.toUpperCase() === val && p.id !== excludeId;
	});
	if (duplicate) {
		return setFieldValidity(inputEl, prefix + 'ProjectCodeError', false, 'This Project Code is already used.');
	}
	return setFieldValidity(inputEl, prefix + 'ProjectCodeError', true, '');
}

function validateProjectDates(prefix) {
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

function validateProjectForm(prefix, excludeId) {
	var okName       = validateProjectName(prefix, excludeId);
	var okCode       = validateProjectCode(prefix, excludeId);
	var okEvent      = setFieldValidity(document.getElementById(prefix + 'LinkedEvent'), prefix + 'LinkedEventError', document.getElementById(prefix + 'LinkedEvent').value.length > 0, 'Please select an event.');
	var okClient     = setFieldValidity(document.getElementById(prefix + 'ClientOrg'), prefix + 'ClientOrgError', document.getElementById(prefix + 'ClientOrg').value.length > 0, 'Please select a company.');
	var okVendorType = setFieldValidity(document.getElementById(prefix + 'VendorType'), prefix + 'VendorTypeError', document.getElementById(prefix + 'VendorType').value.length > 0, 'Select vendor type.');
	var okState      = setFieldValidity(document.getElementById(prefix + 'ProjectState'), prefix + 'ProjectStateError', document.getElementById(prefix + 'ProjectState').value.length > 0, 'Please select a state.');
	var okDistrict   = setFieldValidity(document.getElementById(prefix + 'ProjectDistrict'), prefix + 'ProjectDistrictError', document.getElementById(prefix + 'ProjectDistrict').value.length > 0, 'Please select a district.');
	var okTaluka     = setFieldValidity(document.getElementById(prefix + 'ProjectTaluka'), prefix + 'ProjectTalukaError', document.getElementById(prefix + 'ProjectTaluka').value.length > 0, 'Please select a taluka.');
	var okDates      = validateProjectDates(prefix);
	var okPayment    = validatePaymentSection(prefix);
	var okServices   = validateServicesField(prefix);

	return okName && okCode && okEvent && okClient && okVendorType && okState && okDistrict && okTaluka && okDates && okPayment && okServices;
}

function clearProjectValidationState(prefix) {
	['ProjectName', 'ProjectCode', 'LinkedEvent', 'ClientOrg', 'VendorType', 'ProjectState', 'ProjectDistrict', 'ProjectTaluka', 'StartDate', 'EndDate', 'PaymentType', 'TotalAmount', 'PaidAmount', 'SetupCost', 'MonthlyAmount'].forEach(function (field) {
		var el = document.getElementById(prefix + field);
		if (el) el.classList.remove('is-valid', 'is-invalid');
	});
	var box = document.getElementById(prefix + 'ServicesBox');
	var err = document.getElementById(prefix + 'ServicesError');
	if (box) box.classList.remove('is-valid', 'is-invalid');
	if (err) err.classList.add('d-none');
}

// ==================== TABLE & MODALS ====================

function renderStatusBadge(status) {
	if (status === 'Active') {
		return '<span class="badge badge-success d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Active</span>';
	}
	if (status === 'Planned') {
		return '<span class="badge bg-info text-white d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Planned</span>';
	}
	if (status === 'On Hold') {
		return '<span class="badge bg-warning text-dark d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>On Hold</span>';
	}
	if (status === 'Completed') {
		return '<span class="badge bg-secondary d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Completed</span>';
	}
	return '<span class="badge badge-danger d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Cancelled</span>';
}

function renderVendorTypeBadge(vType) {
	var cls = vType === 'Recurring' ? 'vtype-recurring' : 'vtype-event';
	var icon = vType === 'Recurring' ? 'ti-repeat' : 'ti-calendar-event';
	return '<span class="vtype-pill ' + cls + '"><i class="ti ' + icon + '"></i>' + escapeHtml(vType || 'Event') + '</span>';
}

function renderPaymentSummaryCell(p) {
	if (p.paymentType === 'Monthly') {
		return '<span class="vtype-pill pay-badge-monthly mb-1"><i class="ti ti-calendar-repeat"></i>Monthly</span>'
			+ '<div class="small"><span class="text-muted">Setup:</span> <strong class="text-dark">' + formatINR(p.setupCost) + '</strong></div>'
			+ '<div class="small"><span class="text-muted">Monthly:</span> <strong class="text-primary">' + formatINR(p.monthlyAmount) + '/mo</strong></div>';
	}
	var due = Math.max(0, (Number(p.totalAmount) || 0) - (Number(p.paidAmount) || 0));
	var dueClass = due > 0 ? 'text-danger' : 'text-success';
	var dueText = due > 0 ? formatINR(due) : 'Settled';
	return '<span class="vtype-pill pay-badge-onetime mb-1"><i class="ti ti-cash"></i>One Time</span>'
		+ '<div class="small"><span class="text-muted">Total:</span> <strong class="text-dark">' + formatINR(p.totalAmount) + '</strong></div>'
		+ '<div class="small"><span class="text-muted">Due:</span> <strong class="' + dueClass + '">' + dueText + '</strong></div>';
}

function updateProjectStats() {
	document.getElementById('statTotalProjects').textContent     = projectsList.length;
	document.getElementById('statActiveProjects').textContent    = projectsList.filter(function (p) { return p.status === 'Active'; }).length;
	document.getElementById('statPlannedProjects').textContent   = projectsList.filter(function (p) { return p.status === 'Planned' || p.status === 'On Hold'; }).length;
	document.getElementById('statCompletedProjects').textContent = projectsList.filter(function (p) { return p.status === 'Completed'; }).length;
}

function renderProjectsTable() {
	updateProjectStats();

	var query          = document.getElementById('projectSearchInput').value.trim().toLowerCase();
	var eventVal       = document.getElementById('eventFilter').value;
	var vendorTypeVal  = document.getElementById('vendorTypeFilter').value;
	var paymentTypeVal = document.getElementById('paymentTypeFilter').value;
	var serviceVal     = document.getElementById('serviceFilter').value;
	var stateVal       = document.getElementById('stateFilter').value;
	var status         = document.getElementById('statusFilter').value;
	var sortBy         = document.getElementById('sortFilter').value;

	var filtered = projectsList.filter(function (p) {
		var svcs = Array.isArray(p.services) ? p.services : [];
		var matchesSearch = p.projectName.toLowerCase().includes(query)
			|| p.projectCode.toLowerCase().includes(query)
			|| (p.eventName || '').toLowerCase().includes(query)
			|| (p.clientOrg || '').toLowerCase().includes(query)
			|| (p.vendorType || '').toLowerCase().includes(query)
			|| (p.paymentType || '').toLowerCase().includes(query)
			|| (p.state || '').toLowerCase().includes(query)
			|| (p.district || '').toLowerCase().includes(query)
			|| (p.taluka || '').toLowerCase().includes(query)
			|| svcs.some(function (s) { return s.toLowerCase().includes(query); });
		var matchesEvent   = eventVal === 'ALL' || p.eventName === eventVal;
		var matchesVType   = vendorTypeVal === 'ALL' || p.vendorType === vendorTypeVal;
		var matchesPayType = paymentTypeVal === 'ALL' || p.paymentType === paymentTypeVal;
		var matchesService = serviceVal === 'ALL' || svcs.indexOf(serviceVal) !== -1;
		var matchesState   = stateVal === 'ALL' || p.state === stateVal;
		var matchesStatus  = status === 'ALL' || p.status === status;
		return matchesSearch && matchesEvent && matchesVType && matchesPayType && matchesService && matchesState && matchesStatus;
	});

	if (sortBy === 'ASC') {
		filtered.sort(function (a, b) { return a.projectName.localeCompare(b.projectName); });
	} else if (sortBy === 'DESC') {
		filtered.sort(function (a, b) { return b.projectName.localeCompare(a.projectName); });
	} else if (sortBy === 'START_ASC') {
		filtered.sort(function (a, b) { return (a.startDate || '').localeCompare(b.startDate || ''); });
	}

	var tbody = document.getElementById('projectsTableBody');
	if (!filtered.length) {
		tbody.innerHTML = '<tr><td colspan="10" class="text-center text-muted py-4">No projects found.</td></tr>';
		return;
	}

	tbody.innerHTML = filtered.map(function (p) {
		return '<tr>'
			+ '<td><div class="form-check form-check-md"><input class="form-check-input row-check" type="checkbox"></div></td>'
			+ '<td><div class="d-flex align-items-center gap-2">'
			+ '<span class="prj-icon-badge"><i class="ti ti-briefcase"></i></span>'
			+ '<div><a href="javascript:void(0);" class="fw-semibold text-dark d-block" onclick="openViewProject(' + p.id + ')">' + escapeHtml(p.projectName) + '</a>'
			+ '<span class="prj-code-tag">' + escapeHtml(p.projectCode) + '</span></div>'
			+ '</div></td>'
			+ '<td><span class="event-link-pill"><i class="ti ti-calendar-event"></i>' + escapeHtml(p.eventName) + '</span></td>'
			+ '<td><div class="fw-medium mb-1">' + escapeHtml(p.clientOrg) + '</div>'
			+ renderVendorTypeBadge(p.vendorType) + '</td>'
			+ '<td><div class="fw-medium">' + escapeHtml(p.taluka || '-') + ', ' + escapeHtml(p.district || '-') + '</div>'
			+ '<small class="text-muted">' + escapeHtml(p.state || '-') + '</small></td>'
			+ '<td><div class="fw-medium">' + escapeHtml(formatShortDate(p.startDate)) + '</div>'
			+ '<small class="text-muted">to ' + escapeHtml(formatShortDate(p.endDate)) + '</small></td>'
			+ '<td>' + renderPaymentSummaryCell(p) + '</td>'
			+ '<td>' + renderServicePills(p.services, 2) + '</td>'
			+ '<td>' + renderStatusBadge(p.status) + '</td>'
			+ '<td class="text-end"><div class="d-inline-flex align-items-center gap-1">'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-view" title="View Details" onclick="openViewProject(' + p.id + ')"><i class="ti ti-eye"></i></a>'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-edit" title="Edit Project" onclick="openEditProject(' + p.id + ')"><i class="ti ti-edit"></i></a>'
			+ '<a href="javascript:void(0);" class="action-btn action-btn-delete" title="Delete Project" onclick="openDeleteProject(' + p.id + ')"><i class="ti ti-trash"></i></a>'
			+ '</div></td>'
			+ '</tr>';
	}).join('');
}

function openViewProject(id) {
	var p = projectsList.find(function (item) { return item.id === id; });
	if (!p) return;

	activeDetailProjectId = id;

	var heroBadgeClass = p.status === 'Active' ? 'bg-success'
		: (p.status === 'Planned' ? 'bg-info'
		: (p.status === 'On Hold' ? 'bg-warning text-dark'
		: (p.status === 'Completed' ? 'bg-secondary' : 'bg-danger')));

	var paymentTilesHtml = '';
	if (p.paymentType === 'Monthly') {
		paymentTilesHtml =
			'<div class="col-md-4"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-credit-card"></i></span><div><span class="detail-tile-label">Payment Type</span><span class="detail-tile-val">Monthly</span></div></div></div>'
			+ '<div class="col-md-4"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-tool"></i></span><div><span class="detail-tile-label">Setup Cost (One-Time)</span><span class="detail-tile-val">' + formatINR(p.setupCost) + '</span></div></div></div>'
			+ '<div class="col-md-4"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-calendar-dollar"></i></span><div><span class="detail-tile-label">Monthly Amount</span><span class="detail-tile-val text-primary">' + formatINR(p.monthlyAmount) + ' / mo</span></div></div></div>';
	} else {
		var due = Math.max(0, (Number(p.totalAmount) || 0) - (Number(p.paidAmount) || 0));
		var dueColor = due > 0 ? 'text-danger' : 'text-success';
		paymentTilesHtml =
			'<div class="col-md-3"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-credit-card"></i></span><div><span class="detail-tile-label">Payment Type</span><span class="detail-tile-val">One Time</span></div></div></div>'
			+ '<div class="col-md-3"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-currency-rupee"></i></span><div><span class="detail-tile-label">Total Amount</span><span class="detail-tile-val">' + formatINR(p.totalAmount) + '</span></div></div></div>'
			+ '<div class="col-md-3"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-circle-check"></i></span><div><span class="detail-tile-label">Paid Amount</span><span class="detail-tile-val text-success">' + formatINR(p.paidAmount) + '</span></div></div></div>'
			+ '<div class="col-md-3"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-alert-circle"></i></span><div><span class="detail-tile-label">Due Balance</span><span class="detail-tile-val ' + dueColor + '">' + formatINR(due) + '</span></div></div></div>';
	}

	document.getElementById('viewProjectBody').innerHTML =
		'<div class="prj-detail-hero d-flex align-items-center justify-content-between flex-wrap gap-3">'
		+ '<div class="d-flex align-items-center gap-3">'
		+ '<div class="prj-detail-avatar"><i class="ti ti-briefcase"></i></div>'
		+ '<div>'
		+ '<h4 class="text-white fw-bold mb-1" style="font-size: 1.18rem;">' + escapeHtml(p.projectName) + '</h4>'
		+ '<div class="small" style="color: #cbd5e1;">' + escapeHtml(p.projectCode) + ' &bull; ' + escapeHtml(p.eventName) + '</div>'
		+ '</div>'
		+ '</div>'
		+ '<div class="d-flex align-items-center gap-2">'
		+ '<span class="badge ' + heroBadgeClass + ' px-3 py-2 rounded-pill">' + escapeHtml(p.status) + '</span>'
		+ '<button type="button" class="prj-close-btn" data-bs-dismiss="modal" aria-label="Close"><i class="ti ti-x"></i></button>'
		+ '</div>'
		+ '</div>'

		+ '<div class="p-3 px-4">'
		+ '<div class="row g-2">'
		+ '<div class="col-md-4"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-calendar-event"></i></span><div><span class="detail-tile-label">Linked Event</span><span class="detail-tile-val">' + escapeHtml(p.eventName) + '</span></div></div></div>'
		+ '<div class="col-md-4"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-building-store"></i></span><div><span class="detail-tile-label">Vendor Organization</span><span class="detail-tile-val">' + escapeHtml(p.clientOrg) + '</span></div></div></div>'
		+ '<div class="col-md-4"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-category"></i></span><div><span class="detail-tile-label">Vendor Type</span><span class="detail-tile-val">' + escapeHtml(p.vendorType || 'Event') + '</span></div></div></div>'
		+ '<div class="col-md-4"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-flag"></i></span><div><span class="detail-tile-label">State</span><span class="detail-tile-val">' + escapeHtml(p.state || '-') + '</span></div></div></div>'
		+ '<div class="col-md-4"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-map-2"></i></span><div><span class="detail-tile-label">District</span><span class="detail-tile-val">' + escapeHtml(p.district || '-') + '</span></div></div></div>'
		+ '<div class="col-md-4"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-compass"></i></span><div><span class="detail-tile-label">Taluka</span><span class="detail-tile-val">' + escapeHtml(p.taluka || '-') + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-calendar-stats"></i></span><div><span class="detail-tile-label">Project Schedule</span><span class="detail-tile-val">' + escapeHtml(formatShortDate(p.startDate)) + ' &rarr; ' + escapeHtml(formatShortDate(p.endDate)) + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-activity"></i></span><div><span class="detail-tile-label">Project Status</span><span class="detail-tile-val">' + escapeHtml(p.status) + '</span></div></div></div>'
		+ paymentTilesHtml
		+ '<div class="col-12"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-list-check"></i></span><div><span class="detail-tile-label">Services Provided</span><div class="mt-1">' + renderServicePills(p.services) + '</div></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-calendar-plus"></i></span><div><span class="detail-tile-label">Created At</span><span class="detail-tile-val">' + escapeHtml(p.createdAt || '-') + '</span></div></div></div>'
		+ '<div class="col-md-6"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-clock-edit"></i></span><div><span class="detail-tile-label">Updated At</span><span class="detail-tile-val">' + escapeHtml(p.updatedAt || '-') + '</span></div></div></div>'
		+ '<div class="col-12"><div class="detail-info-tile"><span class="detail-tile-icon"><i class="ti ti-history"></i></span><div><span class="detail-tile-label">Last Updated Fields</span><div class="detail-tile-val mt-1">' + renderUpdatedFieldBadges(p.lastUpdatedFields) + '</div></div></div></div>'
		+ '</div>'
		+ '</div>';

	new bootstrap.Modal(document.getElementById('view-project')).show();
}

function openEditProject(id) {
	var p = projectsList.find(function (item) { return item.id === id; });
	if (!p) return;

	populateVendorDropdowns();
	clearProjectValidationState('edit');
	document.getElementById('editProjectId').value = p.id;
	document.getElementById('editProjectSubtitle').textContent = 'Editing ' + p.projectName + ' (' + p.projectCode + ')';
	document.getElementById('editProjectName').value = p.projectName;
	document.getElementById('editProjectCode').value = p.projectCode;
	document.getElementById('editLinkedEvent').value = p.eventName || '';
	document.getElementById('editClientOrg').value = p.clientOrg || '';
	document.getElementById('editVendorType').value = p.vendorType || 'Event';
	document.getElementById('editStartDate').value = p.startDate || '';
	document.getElementById('editEndDate').value = p.endDate || '';
	document.getElementById('editProjectStatus').value = p.status;

	// Payment Type & conditional amounts
	document.getElementById('editPaymentType').value = p.paymentType || 'One Time';
	document.getElementById('editTotalAmount').value = p.paymentType === 'One Time' ? (p.totalAmount || '') : '';
	document.getElementById('editPaidAmount').value = p.paymentType === 'One Time' ? (p.paidAmount || 0) : '';
	document.getElementById('editSetupCost').value = p.paymentType === 'Monthly' ? (p.setupCost !== undefined ? p.setupCost : '') : '';
	document.getElementById('editMonthlyAmount').value = p.paymentType === 'Monthly' ? (p.monthlyAmount || '') : '';
	togglePaymentFields('edit');

	// Pre-populate cascading State -> District -> Taluka
	var stateEl = document.getElementById('editProjectState');
	ensureOptionExists(stateEl, p.state);
	stateEl.value = p.state || '';
	populateDistrictsFor('edit', p.state, p.district);
	populateTalukasFor('edit', p.state, p.district, p.taluka);

	// Pre-select Wari Services
	setSelectedServices('edit', p.services || []);

	new bootstrap.Modal(document.getElementById('edit-project')).show();
}

function openDeleteProject(id) {
	var p = projectsList.find(function (item) { return item.id === id; });
	if (!p) return;
	pendingDeleteProjectId = id;
	document.getElementById('deleteProjectName').textContent = p.projectName;
	new bootstrap.Modal(document.getElementById('delete-modal')).show();
}

function resetProjectFilters() {
	document.getElementById('projectSearchInput').value = '';
	document.getElementById('eventFilter').value = 'ALL';
	document.getElementById('vendorTypeFilter').value = 'ALL';
	document.getElementById('paymentTypeFilter').value = 'ALL';
	document.getElementById('serviceFilter').value = 'ALL';
	document.getElementById('stateFilter').value = 'ALL';
	document.getElementById('statusFilter').value = 'ALL';
	document.getElementById('sortFilter').value = 'RECENT';
	renderProjectsTable();
}

function escapeHtml(str) {
	return String(str)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}
