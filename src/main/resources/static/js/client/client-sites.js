(function () {
	var PROJECTS_KEY = 'zielotech_projects_v1';
	var CLIENT_CITIES_KEY = 'zielotech_client_cities_v1';
	var MASTER_CITIES_KEY = 'zielotech_cities_v1';
	var SITES_KEY = 'zielotech_client_sites_v1';
	var VENDORS_KEY = 'zielotech_vendors_v1';

	var activeVendor = null;
	var vendorProjects = [];
	var allSites = [];
	var toastTimer = null;

	var DEFAULT_MASTER_CITIES = [
		{ id: 1, projectId: 1, projectName: 'Bhima Koregaon Core Zone Sanitation', cityName: 'Koregaon Bhima', state: 'Maharashtra', district: 'Pune', taluka: 'Shirur', status: 'Active' },
		{ id: 2, projectId: 2, projectName: 'Alandi Palkhi Route Units',           cityName: 'Alandi',         state: 'Maharashtra', district: 'Pune', taluka: 'Khed',   status: 'Active' },
		{ id: 3, projectId: 3, projectName: 'Haveli Block School & Office Audit',  cityName: 'Wagholi',        state: 'Maharashtra', district: 'Pune', taluka: 'Haveli', status: 'Active' }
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

	function showToast(msg) {
		var wrap = document.getElementById('csToastWrap');
		var label = document.getElementById('csToastMsg');
		if (!wrap || !label) return;
		label.textContent = msg;
		wrap.classList.remove('d-none');
		clearTimeout(toastTimer);
		toastTimer = setTimeout(function () { wrap.classList.add('d-none'); }, 2600);
	}

	function isValidHttpUrl(str) {
		return /^https?:\/\/[^\s]+$/i.test((str || '').trim());
	}

	function extractLatLngFromUrl(url) {
		if (!url) return null;
		var m = String(url).match(/(?:[?&]q=|@)(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/);
		if (m) {
			var lat = parseFloat(m[1]);
			var lng = parseFloat(m[2]);
			if (!isNaN(lat) && !isNaN(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
				return { lat: lat.toFixed(6), lng: lng.toFixed(6) };
			}
		}
		return null;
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

	function getCitiesForProject(project) {
		if (!project) return [];
		var pid = String(project.id);
		var pName = (project.projectName || '').trim().toLowerCase();
		var co = (activeVendor.companyName || '').trim().toLowerCase();

		var clientCities = readList(CLIENT_CITIES_KEY, []).filter(function (c) {
			var matchVendor = !c.companyName || (c.companyName || '').trim().toLowerCase() === co;
			var matchProj = String(c.projectId) === pid || (c.projectName || '').trim().toLowerCase() === pName;
			return matchVendor && matchProj;
		});

		var inactiveCityNames = {};
		clientCities.forEach(function (c) {
			if (c.status === 'Inactive' && c.cityName) {
				inactiveCityNames[c.cityName.trim().toLowerCase()] = true;
			}
		});

		var masterStored = readList(MASTER_CITIES_KEY, null);
		var masterList = (masterStored && masterStored.length) ? masterStored : DEFAULT_MASTER_CITIES;
		var masterCities = masterList.filter(function (c) {
			var matchProj = String(c.projectId) === pid || (c.projectName || '').trim().toLowerCase() === pName;
			return matchProj && c.status !== 'Inactive';
		});

		var combined = clientCities.filter(function (c) { return c.status !== 'Inactive'; }).concat(masterCities);
		var seen = {};
		var unique = [];
		combined.forEach(function (c) {
			var name = (c.cityName || c.name || '').trim();
			var key = name.toLowerCase();
			if (name && !seen[key] && !inactiveCityNames[key]) {
				seen[key] = true;
				unique.push(name);
			}
		});
		return unique.sort();
	}

	function populateProjectDropdown() {
		vendorProjects = getProjectsForVendor(activeVendor);
		var projEl = document.getElementById('csProject');
		var prevForm = projEl.value;

		var opts = vendorProjects.map(function (p) {
			return '<option value="' + p.id + '">' + esc(p.projectName)
				+ (p.projectCode ? ' (' + esc(p.projectCode) + ')' : '') + '</option>';
		}).join('');

		projEl.innerHTML = '<option value="">Select Project</option>' + opts;

		if (prevForm && vendorProjects.some(function (p) { return String(p.id) === String(prevForm); })) {
			projEl.value = prevForm;
		}
	}

	function populateCitiesForSelectedProject(selectedCity) {
		var pid = document.getElementById('csProject').value;
		var cityEl = document.getElementById('csCity');
		var notice = document.getElementById('csNoCityNotice');
		var p = vendorProjects.find(function (x) { return String(x.id) === String(pid); });

		if (!p) {
			cityEl.innerHTML = '<option value="">Select Project first</option>';
			cityEl.disabled = true;
			notice.classList.add('d-none');
			return;
		}

		var cities = getCitiesForProject(p);
		if (selectedCity && cities.indexOf(selectedCity) === -1) {
			cities.unshift(selectedCity);
		}

		if (!cities.length) {
			cityEl.innerHTML = '<option value="">No cities available</option>';
			cityEl.disabled = true;
			notice.classList.remove('d-none');
			return;
		}

		notice.classList.add('d-none');
		cityEl.innerHTML = '<option value="">Select City</option>' + cities.map(function (name) {
			return '<option value="' + esc(name) + '">' + esc(name) + '</option>';
		}).join('');
		cityEl.disabled = false;
		if (selectedCity) cityEl.value = selectedCity;
	}

	function updateMapPreviewUI(modeLabel) {
		var url = document.getElementById('csMapUrl').value.trim();
		var previewBtn = document.getElementById('csPreviewMapBtn');
		var badge = document.getElementById('csMapModeBadge');

		if (isValidHttpUrl(url)) {
			previewBtn.href = url;
			previewBtn.classList.remove('d-none');
		} else {
			previewBtn.href = 'javascript:void(0);';
			previewBtn.classList.add('d-none');
		}

		if (modeLabel) {
			document.getElementById('csMapSource').value = modeLabel;
			badge.textContent = modeLabel;
			badge.classList.remove('mode-auto', 'mode-manual');
			badge.classList.add(modeLabel.indexOf('Auto') === 0 ? 'mode-auto' : 'mode-manual');
		} else if (!url) {
			document.getElementById('csMapSource').value = 'Manual';
			badge.textContent = 'Auto / Manual';
			badge.classList.remove('mode-auto', 'mode-manual');
		}
	}

	function detectAutoGpsLocation() {
		var btn = document.getElementById('csAutoGpsBtn');
		var helper = document.getElementById('csMapHelperText');

		if (!navigator.geolocation) {
			showToast('Geolocation is not supported in this browser. Paste URL manually.');
			return;
		}

		btn.disabled = true;
		btn.innerHTML = '<i class="ti ti-loader-2 fs-14"></i><span>Detecting GPS...</span>';

		navigator.geolocation.getCurrentPosition(
			function (pos) {
				var lat = pos.coords.latitude.toFixed(6);
				var lng = pos.coords.longitude.toFixed(6);
				var mapUrl = 'https://www.google.com/maps?q=' + lat + ',' + lng;

				document.getElementById('csLat').value = lat;
				document.getElementById('csLng').value = lng;
				document.getElementById('csMapUrl').value = mapUrl;
				document.getElementById('csMapUrl').classList.remove('is-invalid');
				document.getElementById('csMapUrl').classList.add('is-valid');
				document.getElementById('csMapUrlErr').classList.add('d-none');

				helper.textContent = 'Auto GPS captured: ' + lat + ', ' + lng;
				updateMapPreviewUI('Auto (GPS)');
				btn.disabled = false;
				btn.innerHTML = '<i class="ti ti-current-location fs-14"></i><span>Auto GPS Location</span>';
				showToast('GPS location captured');
			},
			function (err) {
				btn.disabled = false;
				btn.innerHTML = '<i class="ti ti-current-location fs-14"></i><span>Auto GPS Location</span>';
				var msg = err && err.code === 1
					? 'Location permission denied. Allow GPS or paste URL manually.'
					: 'Unable to fetch GPS. Try "Auto from Site & City" or paste URL manually.';
				helper.textContent = msg;
				showToast('Could not detect GPS location');
			},
			{ enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
		);
	}

	function buildAutoMapFromSiteAndCity() {
		var pid = document.getElementById('csProject').value;
		var city = document.getElementById('csCity').value.trim();
		var siteName = document.getElementById('csSiteName').value.trim();
		var p = vendorProjects.find(function (x) { return String(x.id) === String(pid); });

		if (!siteName && !city) {
			showToast('Select City or enter Site Name first');
			return;
		}

		var parts = [];
		if (siteName) parts.push(siteName);
		if (city) parts.push(city);
		if (p && p.taluka) parts.push(p.taluka);
		if (p && p.district) parts.push(p.district);
		if (p && p.state) parts.push(p.state);

		var query = parts.join(', ');
		var mapUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query);

		document.getElementById('csLat').value = '';
		document.getElementById('csLng').value = '';
		document.getElementById('csMapUrl').value = mapUrl;
		document.getElementById('csMapUrl').classList.remove('is-invalid');
		document.getElementById('csMapUrl').classList.add('is-valid');
		document.getElementById('csMapUrlErr').classList.add('d-none');
		document.getElementById('csMapHelperText').textContent = 'Auto map generated for: ' + query;
		updateMapPreviewUI('Auto (Search)');
		showToast('Map URL generated from Site & City');
	}

	function clearValidation() {
		['csProject', 'csCity', 'csSiteName', 'csTotalQty', 'csMapUrl'].forEach(function (id) {
			var el = document.getElementById(id);
			if (el) el.classList.remove('is-invalid', 'is-valid');
		});
		['csSiteNameErr', 'csTotalQtyErr', 'csMapUrlErr'].forEach(function (id) {
			var el = document.getElementById(id);
			if (el) el.classList.add('d-none');
		});
	}

	function resetSiteForm() {
		document.getElementById('csSiteForm').reset();
		document.getElementById('csMapSource').value = 'Manual';
		document.getElementById('csLat').value = '';
		document.getElementById('csLng').value = '';
		document.getElementById('csMapHelperText').textContent = 'Accepts any Google Maps URL (https://maps.google.com/... or https://maps.app.goo.gl/...)';
		populateCitiesForSelectedProject('');
		updateMapPreviewUI('');
		clearValidation();
	}

	function validateSiteForm() {
		var projEl = document.getElementById('csProject');
		var cityEl = document.getElementById('csCity');
		var nameEl = document.getElementById('csSiteName');
		var qtyEl  = document.getElementById('csTotalQty');
		var mapEl  = document.getElementById('csMapUrl');

		var ok = true;

		var badProj = !projEl.value;
		projEl.classList.toggle('is-invalid', badProj);
		projEl.classList.toggle('is-valid', !badProj);
		if (badProj) ok = false;

		var badCity = !cityEl.value;
		cityEl.classList.toggle('is-invalid', badCity);
		cityEl.classList.toggle('is-valid', !badCity);
		if (badCity) ok = false;

		var badName = nameEl.value.trim().length < 2;
		nameEl.classList.toggle('is-invalid', badName);
		nameEl.classList.toggle('is-valid', !badName);
		document.getElementById('csSiteNameErr').classList.toggle('d-none', !badName);
		if (badName) ok = false;

		var qtyVal = parseInt(qtyEl.value, 10);
		var badQty = isNaN(qtyVal) || qtyVal < 1;
		qtyEl.classList.toggle('is-invalid', badQty);
		qtyEl.classList.toggle('is-valid', !badQty);
		document.getElementById('csTotalQtyErr').classList.toggle('d-none', !badQty);
		if (badQty) ok = false;

		var badMap = !isValidHttpUrl(mapEl.value);
		mapEl.classList.toggle('is-invalid', badMap);
		mapEl.classList.toggle('is-valid', !badMap);
		document.getElementById('csMapUrlErr').classList.toggle('d-none', !badMap);
		if (badMap) ok = false;

		return ok;
	}

	document.addEventListener('DOMContentLoaded', function () {
		var toastEl = document.getElementById('csToastWrap');
		if (toastEl) document.body.appendChild(toastEl);

		activeVendor = getActiveVendor();
		document.getElementById('csVendorLabel').textContent = activeVendor.companyName || 'your organization';

		allSites = readList(SITES_KEY, []);
		populateProjectDropdown();
		populateCitiesForSelectedProject('');

		document.getElementById('csProject').addEventListener('change', function () {
			this.classList.remove('is-invalid');
			populateCitiesForSelectedProject('');
		});

		document.getElementById('csCity').addEventListener('change', function () {
			this.classList.remove('is-invalid');
		});

		document.getElementById('csSiteName').addEventListener('input', function () {
			this.classList.remove('is-invalid');
			document.getElementById('csSiteNameErr').classList.add('d-none');
		});

		document.getElementById('csTotalQty').addEventListener('input', function () {
			this.classList.remove('is-invalid');
			document.getElementById('csTotalQtyErr').classList.add('d-none');
		});

		document.getElementById('csMapUrl').addEventListener('input', function () {
			var parsed = extractLatLngFromUrl(this.value);
			document.getElementById('csLat').value = parsed ? parsed.lat : '';
			document.getElementById('csLng').value = parsed ? parsed.lng : '';
			this.classList.remove('is-invalid');
			document.getElementById('csMapUrlErr').classList.add('d-none');
			updateMapPreviewUI(this.value.trim() ? 'Manual' : '');
		});

		document.getElementById('csAutoGpsBtn').addEventListener('click', detectAutoGpsLocation);
		document.getElementById('csAutoSiteMapBtn').addEventListener('click', buildAutoMapFromSiteAndCity);
		document.getElementById('csResetBtn').addEventListener('click', resetSiteForm);

		window.addEventListener('storage', function (e) {
			if (e.key === PROJECTS_KEY || e.key === CLIENT_CITIES_KEY || e.key === MASTER_CITIES_KEY || e.key === SITES_KEY) {
				allSites = readList(SITES_KEY, []);
				populateProjectDropdown();
				populateCitiesForSelectedProject(document.getElementById('csCity').value);
			}
		});

		document.getElementById('csSiteForm').addEventListener('submit', function (e) {
			e.preventDefault();
			if (!validateSiteForm()) return;

			var pid = document.getElementById('csProject').value;
			var p = vendorProjects.find(function (x) { return String(x.id) === String(pid); });
			if (!p) return;

			var cityName = document.getElementById('csCity').value;
			var siteName = document.getElementById('csSiteName').value.trim();
			var totalQty = parseInt(document.getElementById('csTotalQty').value, 10) || 1;
			var mapUrl = document.getElementById('csMapUrl').value.trim();
			var mapSource = document.getElementById('csMapSource').value || 'Manual';
			var lat = document.getElementById('csLat').value;
			var lng = document.getElementById('csLng').value;

			if ((!lat || !lng) && mapUrl) {
				var extracted = extractLatLngFromUrl(mapUrl);
				if (extracted) {
					lat = extracted.lat;
					lng = extracted.lng;
				}
			}

			allSites = readList(SITES_KEY, []);
			var siteNum = String(allSites.length + 1).padStart(3, '0');
			allSites.unshift({
				id: Date.now(),
				companyName: activeVendor.companyName,
				projectId: p.id,
				projectName: p.projectName,
				cityName: cityName,
				siteCode: 'SITE-' + siteNum,
				siteName: siteName,
				totalQty: totalQty,
				units: totalQty,
				mapUrl: mapUrl,
				mapSource: mapSource,
				latitude: lat,
				longitude: lng,
				service: (p.services && p.services.length) ? p.services.join(', ') : 'General',
				incharge: p.supervisorName || '-',
				contactNo: p.supervisorContact || '-',
				status: 'Active',
				createdAt: formatNow()
			});

			writeList(SITES_KEY, allSites);
			resetSiteForm();
			showToast('Site "' + siteName + '" added as Active');
		});
	});
})();
