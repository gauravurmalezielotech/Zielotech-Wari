(function () {
	var SUPERADMIN_CITIES_KEY = 'zielotech_cities_v1';
	var PROJECTS_KEY = 'zielotech_projects_v1';
	var CLIENT_CITIES_KEY = 'zielotech_client_cities_v1';
	var VENDORS_KEY = 'zielotech_vendors_v1';
	var MANUAL_OPTION_VALUE = '__MANUAL__';

	var activeVendor = null;
	var vendorProjects = [];
	var clientCities = [];
	var isManualCityMode = false;
	var toastTimer = null;

	var DEFAULT_MASTER_CITIES = [
		{ id: 1, projectId: 1, projectName: 'Bhima Koregaon Core Zone Sanitation', cityName: 'Koregaon Bhima', state: 'Maharashtra', district: 'Pune', taluka: 'Shirur', status: 'Active' },
		{ id: 2, projectId: 2, projectName: 'Alandi Palkhi Route Units',           cityName: 'Alandi',         state: 'Maharashtra', district: 'Pune', taluka: 'Khed',   status: 'Active' },
		{ id: 3, projectId: 3, projectName: 'Haveli Block School & Office Audit',  cityName: 'Wagholi',        state: 'Maharashtra', district: 'Pune', taluka: 'Haveli', status: 'Inactive' }
	];

	function esc(str) {
		return String(str === undefined || str === null ? '' : str)
			.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
	}

	function readList(key, fallback) {
		try {
			var raw = localStorage.getItem(key);
			if (raw) {
				var parsed = JSON.parse(raw);
				if (Array.isArray(parsed)) return parsed;
			}
		} catch (e) { /* ignore */ }
		return fallback ? fallback.slice() : [];
	}

	function writeList(key, list) {
		try { localStorage.setItem(key, JSON.stringify(list)); } catch (e) { /* ignore */ }
	}

	function formatNow() {
		if (window.CLIENT_PORTAL && window.CLIENT_PORTAL.formatSqlDateTime) {
			return window.CLIENT_PORTAL.formatSqlDateTime();
		}
		var d = new Date();
		function p(n) { return String(n).padStart(2, '0'); }
		return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate())
			+ ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
	}

	function formatDisplayDateTime(date) {
		var d = date || new Date();
		var datePart = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
		var timePart = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
		return datePart + ', ' + timePart;
	}

	function showToast(msg) {
		var wrap = document.getElementById('ccToastWrap');
		var label = document.getElementById('ccToastMsg');
		if (!wrap || !label) return;
		label.textContent = msg;
		wrap.classList.remove('d-none');
		clearTimeout(toastTimer);
		toastTimer = setTimeout(function () { wrap.classList.add('d-none'); }, 2800);
	}

	function getActiveVendor() {
		if (window.CLIENT_PORTAL && window.CLIENT_PORTAL.resolveActiveVendor) {
			return window.CLIENT_PORTAL.resolveActiveVendor();
		}
		var vendors = readList(VENDORS_KEY, []);
		return vendors[0] || { id: 1, companyName: 'BrightWave Supplies', clientName: 'Vendor Admin' };
	}

	function getProjectsForVendor(vendor) {
		if (window.CLIENT_PORTAL && window.CLIENT_PORTAL.getVendorProjects) {
			return window.CLIENT_PORTAL.getVendorProjects(vendor);
		}
		var co = (vendor.companyName || '').trim().toLowerCase();
		return readList(PROJECTS_KEY, []).filter(function (p) {
			return (p.clientOrg || '').trim().toLowerCase() === co;
		});
	}

	function getMasterCities() {
		var stored = readList(SUPERADMIN_CITIES_KEY, null);
		return (stored && stored.length) ? stored : DEFAULT_MASTER_CITIES.slice();
	}

	function getMasterCitiesForProject(project) {
		if (!project) return [];
		var allMasterCities = getMasterCities();
		var targetId = String(project.id);
		var targetName = (project.projectName || '').trim().toLowerCase();

		return allMasterCities.filter(function (c) {
			var matchId = c.projectId !== undefined && c.projectId !== null && String(c.projectId) === targetId;
			var matchName = (c.projectName || '').trim().toLowerCase() === targetName;
			return matchId || matchName;
		});
	}

	function syncCityToMasterList(project, cityName, stateVal, districtVal, talukaVal) {
		var masterCities = getMasterCities();
		var targetId = String(project.id);
		var targetProjName = (project.projectName || '').trim().toLowerCase();
		var lowerCity = cityName.trim().toLowerCase();

		var exists = masterCities.some(function (c) {
			var matchProj = (c.projectId !== undefined && c.projectId !== null && String(c.projectId) === targetId)
				|| (c.projectName || '').trim().toLowerCase() === targetProjName;
			var matchCity = (c.cityName || c.name || '').trim().toLowerCase() === lowerCity;
			return matchProj && matchCity;
		});

		if (exists) return false;

		var nowDisplay = formatDisplayDateTime(new Date());
		masterCities.unshift({
			id: Date.now() + 1,
			projectId: project.id,
			projectName: project.projectName,
			state: stateVal || project.state || '',
			district: districtVal || project.district || '',
			taluka: talukaVal || project.taluka || '',
			cityName: cityName.trim(),
			status: 'Active',
			addedBy: activeVendor.companyName || 'Vendor',
			createdAt: nowDisplay,
			updatedAt: nowDisplay,
			lastUpdatedFields: []
		});

		writeList(SUPERADMIN_CITIES_KEY, masterCities);
		return true;
	}

	function getVendorMappedCities() {
		var co = (activeVendor.companyName || '').trim().toLowerCase();
		return clientCities.filter(function (c) {
			return !c.companyName || (c.companyName || '').trim().toLowerCase() === co;
		});
	}

	function isCityAlreadyAdded(projectId, cityName) {
		var lowerCity = (cityName || '').trim().toLowerCase();
		return getVendorMappedCities().some(function (c) {
			return String(c.projectId) === String(projectId)
				&& (c.cityName || '').trim().toLowerCase() === lowerCity;
		});
	}

	function setCityInputMode(manual, shouldFocus) {
		isManualCityMode = Boolean(manual);

		var selectEl = document.getElementById('ccCitySelect');
		var manualWrap = document.getElementById('ccManualCityWrap');
		var manualInput = document.getElementById('ccManualCityName');
		var toggleBtn = document.getElementById('ccToggleManualBtn');
		var fieldLabel = document.getElementById('ccCityFieldLabel');

		selectEl.classList.toggle('d-none', isManualCityMode);
		manualWrap.classList.toggle('d-none', !isManualCityMode);

		if (isManualCityMode) {
			toggleBtn.classList.add('is-manual');
			toggleBtn.innerHTML = '<i class="ti ti-list"></i><span>Select from Dropdown</span>';
			fieldLabel.setAttribute('for', 'ccManualCityName');
			if (shouldFocus) manualInput.focus();
		} else {
			toggleBtn.classList.remove('is-manual');
			toggleBtn.innerHTML = '<i class="ti ti-pencil-plus"></i><span>Type Manually</span>';
			fieldLabel.setAttribute('for', 'ccCitySelect');
			manualInput.value = '';
		}

		selectEl.classList.remove('is-invalid', 'is-valid');
		manualInput.classList.remove('is-invalid', 'is-valid');
		document.getElementById('ccCitySelectErr').classList.add('d-none');
	}

	function populateProjectDropdown() {
		vendorProjects = getProjectsForVendor(activeVendor);
		var projEl = document.getElementById('ccProject');
		var noProjNotice = document.getElementById('ccNoProjectsNotice');
		var prevFormVal = projEl.value;

		noProjNotice.classList.toggle('d-none', vendorProjects.length > 0);

		var optionsHtml = vendorProjects.map(function (p) {
			return '<option value="' + p.id + '">' + esc(p.projectName)
				+ (p.projectCode ? ' (' + esc(p.projectCode) + ')' : '') + '</option>';
		}).join('');

		projEl.innerHTML = '<option value="">Select Project</option>' + optionsHtml;

		if (prevFormVal && vendorProjects.some(function (p) { return String(p.id) === String(prevFormVal); })) {
			projEl.value = prevFormVal;
		}
	}

	function handleProjectSelection() {
		var pid = document.getElementById('ccProject').value;
		var citySelect = document.getElementById('ccCitySelect');
		var noCitiesNotice = document.getElementById('ccNoCitiesNotice');
		var toggleBtn = document.getElementById('ccToggleManualBtn');
		var p = vendorProjects.find(function (x) { return String(x.id) === String(pid); });

		if (!p) {
			document.getElementById('ccState').value = '';
			document.getElementById('ccDistrict').value = '';
			document.getElementById('ccTaluka').value = '';
			toggleBtn.classList.add('d-none');
			setCityInputMode(false, false);
			citySelect.innerHTML = '<option value="">Select Project first</option>';
			citySelect.disabled = true;
			noCitiesNotice.classList.add('d-none');
			return;
		}

		document.getElementById('ccState').value = p.state || '';
		document.getElementById('ccDistrict').value = p.district || '';
		document.getElementById('ccTaluka').value = p.taluka || '';

		var availableCities = getMasterCitiesForProject(p);
		toggleBtn.classList.remove('d-none');

		var cityOptions = availableCities.map(function (c) {
			var name = c.cityName || c.name || '';
			var addedTag = isCityAlreadyAdded(p.id, name) ? ' [Added]' : '';
			return '<option value="' + esc(name) + '">' + esc(name) + addedTag + '</option>';
		}).join('');

		citySelect.innerHTML = '<option value="">Select City</option>'
			+ cityOptions
			+ '<option value="' + MANUAL_OPTION_VALUE + '">+ Enter New City Manually...</option>';
		citySelect.disabled = false;

		if (!availableCities.length) {
			noCitiesNotice.classList.remove('d-none');
			setCityInputMode(true, false);
		} else {
			noCitiesNotice.classList.add('d-none');
			setCityInputMode(false, false);
		}
	}

	function syncLocationFromSelectedCity() {
		var pid = document.getElementById('ccProject').value;
		var cityName = document.getElementById('ccCitySelect').value;
		var p = vendorProjects.find(function (x) { return String(x.id) === String(pid); });
		if (!p) return;

		var matchedCity = getMasterCitiesForProject(p).find(function (c) {
			return ((c.cityName || c.name || '').trim().toLowerCase()) === cityName.trim().toLowerCase();
		});

		document.getElementById('ccState').value = (matchedCity && matchedCity.state) || p.state || '';
		document.getElementById('ccDistrict').value = (matchedCity && matchedCity.district) || p.district || '';
		document.getElementById('ccTaluka').value = (matchedCity && matchedCity.taluka) || p.taluka || '';
	}

	function clearValidation() {
		['ccProject', 'ccCitySelect', 'ccManualCityName'].forEach(function (id) {
			var el = document.getElementById(id);
			if (el) el.classList.remove('is-invalid', 'is-valid');
		});
		document.getElementById('ccCitySelectErr').classList.add('d-none');
	}

	function resetCityForm() {
		document.getElementById('ccCityForm').reset();
		document.getElementById('ccManualCityName').value = '';
		handleProjectSelection();
		clearValidation();
	}

	document.addEventListener('DOMContentLoaded', function () {
		var toastEl = document.getElementById('ccToastWrap');
		if (toastEl) document.body.appendChild(toastEl);

		activeVendor = getActiveVendor();
		document.getElementById('ccVendorLabel').textContent = activeVendor.companyName || 'your organization';

		clientCities = readList(CLIENT_CITIES_KEY, []);
		populateProjectDropdown();
		handleProjectSelection();

		document.getElementById('ccProject').addEventListener('change', function () {
			clearValidation();
			handleProjectSelection();
		});

		document.getElementById('ccCitySelect').addEventListener('change', function () {
			if (this.value === MANUAL_OPTION_VALUE) {
				this.value = '';
				setCityInputMode(true, true);
				return;
			}
			this.classList.remove('is-invalid');
			document.getElementById('ccCitySelectErr').classList.add('d-none');
			syncLocationFromSelectedCity();
		});

		document.getElementById('ccManualCityName').addEventListener('input', function () {
			this.classList.remove('is-invalid');
			document.getElementById('ccCitySelectErr').classList.add('d-none');
		});

		document.getElementById('ccToggleManualBtn').addEventListener('click', function () {
			setCityInputMode(!isManualCityMode, true);
		});

		document.getElementById('ccResetBtn').addEventListener('click', resetCityForm);

		window.addEventListener('storage', function (e) {
			if (e.key === PROJECTS_KEY || e.key === SUPERADMIN_CITIES_KEY || e.key === CLIENT_CITIES_KEY) {
				clientCities = readList(CLIENT_CITIES_KEY, []);
				populateProjectDropdown();
				handleProjectSelection();
			}
		});

		document.getElementById('ccCityForm').addEventListener('submit', function (e) {
			e.preventDefault();
			var projEl = document.getElementById('ccProject');
			var citySelectEl = document.getElementById('ccCitySelect');
			var manualInputEl = document.getElementById('ccManualCityName');
			var cityErrEl = document.getElementById('ccCitySelectErr');

			var pid = projEl.value;
			var p = vendorProjects.find(function (x) { return String(x.id) === String(pid); });
			var ok = true;

			projEl.classList.toggle('is-invalid', !p);
			projEl.classList.toggle('is-valid', Boolean(p));
			if (!p) ok = false;

			var cityName = isManualCityMode
				? manualInputEl.value.trim()
				: (citySelectEl.value === MANUAL_OPTION_VALUE ? '' : citySelectEl.value.trim());

			var alreadyAdded = p && cityName && isCityAlreadyAdded(p.id, cityName);
			var badCity = false;
			var errMsg = '';

			if (isManualCityMode) {
				if (cityName.length < 2) {
					badCity = true;
					errMsg = 'Please enter a valid city name (at least 2 characters).';
				} else if (alreadyAdded) {
					badCity = true;
					errMsg = 'This city is already added for the selected project.';
				}
				manualInputEl.classList.toggle('is-invalid', badCity);
				manualInputEl.classList.toggle('is-valid', !badCity);
			} else {
				if (!cityName) {
					badCity = true;
					errMsg = 'Please select a city or click "Type Manually" to add a new one.';
				} else if (alreadyAdded) {
					badCity = true;
					errMsg = 'This city is already added for the selected project.';
				}
				citySelectEl.classList.toggle('is-invalid', badCity);
				citySelectEl.classList.toggle('is-valid', !badCity);
			}

			cityErrEl.textContent = errMsg;
			cityErrEl.classList.toggle('d-none', !badCity);
			if (badCity) ok = false;

			if (!ok) return;

			var stateVal = document.getElementById('ccState').value || p.state || '';
			var districtVal = document.getElementById('ccDistrict').value || p.district || '';
			var talukaVal = document.getElementById('ccTaluka').value || p.taluka || '';

			// 1. Save to Client's mapped cities list
			clientCities.unshift({
				id: Date.now(),
				companyName: activeVendor.companyName,
				projectId: p.id,
				projectName: p.projectName,
				projectCode: p.projectCode || '',
				state: stateVal,
				district: districtVal,
				taluka: talukaVal,
				cityName: cityName,
				status: 'Active',
				createdAt: formatNow()
			});
			writeList(CLIENT_CITIES_KEY, clientCities);

			// 2. Sync to master cities list so it reflects in both portals next time
			var addedToMaster = syncCityToMasterList(p, cityName, stateVal, districtVal, talukaVal);

			resetCityForm();
			showToast(
				addedToMaster
					? '"' + cityName + '" added & synced to dropdowns'
					: '"' + cityName + '" added as Active'
			);
		});
	});
})();
