(function () {
	var KEYS = {
		VENDORS:      'zielotech_vendors_v1',
		PROJECTS:     'zielotech_projects_v1',
		SUPER_CITIES: 'zielotech_cities_v1',
		CITIES:       'zielotech_client_cities_v1',
		SITES:        'zielotech_client_sites_v1',
		WORK_REPORTS: 'zielotech_work_reports_v1',
		FEEDBACK:     'zielotech_vendor_feedback_v1'
	};

	var PAGE_SIZE = 10;
	var currentPage = 1;
	var viewMode = 'TABLE';

	var activeVendor = null;
	var vendorProjects = [];
	var allReports = [];
	var stagedPhotos = []; // [{ src, assignedTime, stepSec }]
	var editModalPhotoData = '';
	var activeViewRecordId = null;
	var pendingDeleteId = null;
	var toastTimer = null;

	// Baseline selected values on the Upload Form for tracking spelling edits
	var selectedBaseline = {
		projectId: '',
		projectName: '',
		cityName: '',
		siteName: ''
	};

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
		try {
			localStorage.setItem(key, JSON.stringify(list));
			return true;
		} catch (e) {
			showToast('Storage full! Remove older photos or upload smaller images.');
			return false;
		}
	}

	function showToast(msg) {
		var wrap = document.getElementById('upToastWrap');
		var label = document.getElementById('upToastMsg');
		if (!wrap || !label) return;
		label.textContent = msg;
		wrap.classList.remove('d-none');
		clearTimeout(toastTimer);
		toastTimer = setTimeout(function () { wrap.classList.add('d-none'); }, 3200);
	}

	function pad2(n) { return String(n).padStart(2, '0'); }

	// Returns current Indian Standard Time (Asia/Kolkata) date & time strings
	function getIstDateTimeParts(dateObj) {
		var d = dateObj || new Date();
		try {
			var fmt = new Intl.DateTimeFormat('en-GB', {
				timeZone: 'Asia/Kolkata',
				year: 'numeric',
				month: '2-digit',
				day: '2-digit',
				hour: '2-digit',
				minute: '2-digit',
				second: '2-digit',
				hour12: false
			});
			var parts = {};
			fmt.formatToParts(d).forEach(function (p) { parts[p.type] = p.value; });
			var hh = parts.hour === '24' ? '00' : parts.hour;
			return {
				date: parts.year + '-' + parts.month + '-' + parts.day,
				time: hh + ':' + parts.minute + ':' + parts.second
			};
		} catch (e) {
			return {
				date: d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()),
				time: pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds())
			};
		}
	}

	function getTodayIso() { return getIstDateTimeParts().date; }
	function getNowTimeIso() { return getIstDateTimeParts().time; }
	function getNowTimestamp() {
		var p = getIstDateTimeParts();
		return p.date + ' ' + p.time;
	}

	function formatDisplayDateTime(date) {
		var d = date || new Date();
		var datePart = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
		var timePart = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
		return datePart + ', ' + timePart;
	}

	function secondsToTimeStr(totalSeconds) {
		var sec = ((Math.floor(totalSeconds) % 86400) + 86400) % 86400;
		var h = Math.floor(sec / 3600);
		var m = Math.floor((sec % 3600) / 60);
		var s = sec % 60;
		return pad2(h) + ':' + pad2(m) + ':' + pad2(s);
	}

	function normalizeTimeStr(timeStr) {
		var raw = (timeStr || '').trim();
		if (!raw) return '';
		var parts = raw.split(':');
		var h = Math.min(23, Math.max(0, parseInt(parts[0], 10) || 0));
		var m = Math.min(59, Math.max(0, parseInt(parts[1], 10) || 0));
		var s = Math.min(59, Math.max(0, parseInt(parts[2], 10) || 0));
		return pad2(h) + ':' + pad2(m) + ':' + pad2(s);
	}

	function addSecondsToTime(timeStr, deltaSec) {
		var norm = normalizeTimeStr(timeStr);
		if (!norm) return getNowTimeIso();
		var p = norm.split(':');
		var total = (parseInt(p[0], 10) * 3600) + (parseInt(p[1], 10) * 60) + parseInt(p[2], 10) + (Number(deltaSec) || 0);
		return secondsToTimeStr(total);
	}

	function randomStepSeconds() {
		return Math.random() < 0.5 ? 2 : 3;
	}

	function isValidHttpUrl(str) {
		return /^https?:\/\/[^\s]+$/i.test((str || '').trim());
	}

	function isValidPhotoSrc(str) {
		var s = (str || '').trim();
		return /^https?:\/\/[^\s]+$/i.test(s) || /^data:image\/[a-zA-Z+]+;base64,/i.test(s) || /^data:image\/svg\+xml/i.test(s);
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

	function buildFallbackPhotoSvg(r) {
		var siteTxt = String(r.siteName || 'Field Site').slice(0, 36);
		var coordTxt = 'GPS: ' + (r.latitude || '-') + ', ' + (r.longitude || '-');
		var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="760" height="440" viewBox="0 0 760 440">'
			+ '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0b1f3a"/><stop offset="100%" stop-color="#4338ca"/></linearGradient></defs>'
			+ '<rect width="760" height="440" fill="url(#g)"/>'
			+ '<text x="380" y="195" fill="#ffffff" font-family="Segoe UI, Arial" font-size="24" font-weight="700" text-anchor="middle">' + esc(siteTxt) + '</text>'
			+ '<text x="380" y="232" fill="#a5b4fc" font-family="Consolas, monospace" font-size="16" text-anchor="middle">' + esc(coordTxt) + '</text>'
			+ '<text x="380" y="268" fill="#34d399" font-family="Segoe UI, Arial" font-size="14" text-anchor="middle">Work #' + esc(r.workId) + ' • ' + esc(r.captureDate || '') + ' ' + esc(r.captureTime || '') + '</text>'
			+ '</svg>';
		return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
	}

	// ==================== MASTER SYNC ENGINE (SUPERADMIN + CLIENT) ====================

	function syncMasterNames(opts) {
		var oldProj = (opts.oldProjectName || '').trim();
		var newProj = (opts.newProjectName || '').trim();
		var oldProjLower = oldProj.toLowerCase();
		var projChanged = Boolean(oldProj && newProj && newProj !== oldProj);

		var oldCity = (opts.oldCityName || '').trim();
		var newCity = (opts.newCityName || '').trim();
		var oldCityLower = oldCity.toLowerCase();
		var cityChanged = Boolean(oldCity && newCity && newCity !== oldCity);

		var oldSite = (opts.oldSiteName || '').trim();
		var newSite = (opts.newSiteName || '').trim();
		var oldSiteLower = oldSite.toLowerCase();
		var siteChanged = Boolean(oldSite && newSite && newSite !== oldSite);

		var syncedLabels = [];
		if (!projChanged && !cityChanged && !siteChanged) return syncedLabels;

		var pidStr = opts.projectId ? String(opts.projectId) : '';
		var nowDisplay = formatDisplayDateTime(new Date());
		var nowSql = getNowTimestamp();

		function belongsToProject(item) {
			if (pidStr && item.projectId !== undefined && item.projectId !== null && String(item.projectId) === pidStr) {
				return true;
			}
			var pNameLower = (item.projectName || '').trim().toLowerCase();
			return (oldProjLower && pNameLower === oldProjLower)
				|| (newProj && pNameLower === newProj.toLowerCase());
		}

		if (projChanged) {
			var projectsList = readList(KEYS.PROJECTS, []);
			var pMod = false;
			projectsList.forEach(function (p) {
				var match = (pidStr && String(p.id) === pidStr)
					|| (oldProjLower && (p.projectName || '').trim().toLowerCase() === oldProjLower);
				if (match) {
					p.projectName = newProj;
					p.updatedAt = nowSql;
					pMod = true;
				}
			});
			if (pMod) writeList(KEYS.PROJECTS, projectsList);
			syncedLabels.push('Project Name');
		}

		if (projChanged || cityChanged) {
			var superCities = readList(KEYS.SUPER_CITIES, []);
			var scMod = false;
			superCities.forEach(function (c) {
				if (!belongsToProject(c)) return;
				if (projChanged) {
					c.projectName = newProj;
					c.updatedAt = nowDisplay;
					scMod = true;
				}
				if (cityChanged) {
					var cNameLower = (c.cityName || c.name || '').trim().toLowerCase();
					if (cNameLower === oldCityLower) {
						c.cityName = newCity;
						if (c.name !== undefined) c.name = newCity;
						c.updatedAt = nowDisplay;
						scMod = true;
					}
				}
			});
			if (scMod) writeList(KEYS.SUPER_CITIES, superCities);
		}

		if (projChanged || cityChanged) {
			var clientCities = readList(KEYS.CITIES, []);
			var ccMod = false;
			clientCities.forEach(function (c) {
				if (!belongsToProject(c)) return;
				if (projChanged) {
					c.projectName = newProj;
					c.updatedAt = nowSql;
					ccMod = true;
				}
				if (cityChanged && (c.cityName || '').trim().toLowerCase() === oldCityLower) {
					c.cityName = newCity;
					c.updatedAt = nowSql;
					ccMod = true;
				}
			});
			if (ccMod) writeList(KEYS.CITIES, clientCities);
			if (cityChanged) syncedLabels.push('City Name');
		}

		if (projChanged || cityChanged || siteChanged) {
			var sitesList = readList(KEYS.SITES, []);
			var sMod = false;
			sitesList.forEach(function (s) {
				if (!belongsToProject(s)) return;
				if (projChanged) {
					s.projectName = newProj;
					s.updatedAt = nowSql;
					sMod = true;
				}
				var curCityLower = (s.cityName || '').trim().toLowerCase();
				var inTargetCity = !oldCityLower || curCityLower === oldCityLower || (newCity && curCityLower === newCity.toLowerCase());
				if (cityChanged && curCityLower === oldCityLower) {
					s.cityName = newCity;
					s.updatedAt = nowSql;
					sMod = true;
				}
				if (siteChanged && inTargetCity && (s.siteName || '').trim().toLowerCase() === oldSiteLower) {
					s.siteName = newSite;
					s.updatedAt = nowSql;
					sMod = true;
				}
			});
			if (sMod) writeList(KEYS.SITES, sitesList);
			if (siteChanged) syncedLabels.push('Site Name');
		}

		var wrMod = false;
		allReports.forEach(function (r) {
			if (!belongsToProject(r)) return;
			if (projChanged) {
				r.projectName = newProj;
				wrMod = true;
			}
			var curCityLower = (r.cityName || '').trim().toLowerCase();
			var inTargetCity = !oldCityLower || curCityLower === oldCityLower || (newCity && curCityLower === newCity.toLowerCase());
			if (cityChanged && curCityLower === oldCityLower) {
				r.cityName = newCity;
				wrMod = true;
			}
			if (siteChanged && inTargetCity && (r.siteName || '').trim().toLowerCase() === oldSiteLower) {
				r.siteName = newSite;
				wrMod = true;
			}
		});
		if (wrMod) writeList(KEYS.WORK_REPORTS, allReports);

		if (siteChanged) {
			var fbList = readList(KEYS.FEEDBACK, []);
			var fbMod = false;
			fbList.forEach(function (f) {
				if ((f.siteName || '').trim().toLowerCase() === oldSiteLower) {
					f.siteName = newSite;
					fbMod = true;
				}
			});
			if (fbMod) writeList(KEYS.FEEDBACK, fbList);
		}

		if (projChanged && window.CLIENT_PORTAL && window.CLIENT_PORTAL.refreshAreaWiseSidebar) {
			window.CLIENT_PORTAL.refreshAreaWiseSidebar();
		}

		return syncedLabels;
	}

	// ==================== VENDOR, PROJECT, CITY & SITE LOOKUPS ====================

	function getActiveVendor() {
		if (window.CLIENT_PORTAL && window.CLIENT_PORTAL.resolveActiveVendor) {
			return window.CLIENT_PORTAL.resolveActiveVendor();
		}
		var vendors = readList(KEYS.VENDORS, []);
		return vendors[0] || { id: 1, companyName: 'BrightWave Supplies', clientName: 'Vendor Admin' };
	}

	function getVendorProjects(vendor) {
		if (window.CLIENT_PORTAL && window.CLIENT_PORTAL.getVendorProjects) {
			return window.CLIENT_PORTAL.getVendorProjects(vendor);
		}
		var co = (vendor.companyName || '').trim().toLowerCase();
		return readList(KEYS.PROJECTS, []).filter(function (p) {
			return (p.clientOrg || '').trim().toLowerCase() === co;
		});
	}

	function getVendorReports() {
		var co = (activeVendor.companyName || '').trim().toLowerCase();
		return allReports.filter(function (r) {
			return !r.companyName || (r.companyName || '').trim().toLowerCase() === co;
		});
	}

	function findProjectByNameOrId(val) {
		if (!val) return null;
		var str = String(val).trim().toLowerCase();
		return vendorProjects.find(function (p) {
			return String(p.id) === String(val) || (p.projectName || '').trim().toLowerCase() === str;
		}) || null;
	}

	function getCitiesForProject(project) {
		var co = (activeVendor.companyName || '').trim().toLowerCase();
		var pid = project ? String(project.id) : '';
		var pName = project ? (project.projectName || '').trim().toLowerCase() : '';

		var list = []
			.concat(readList(KEYS.CITIES, []).filter(function (c) {
				var mv = !c.companyName || (c.companyName || '').trim().toLowerCase() === co;
				var mp = !project || String(c.projectId) === pid || (c.projectName || '').trim().toLowerCase() === pName;
				return mv && mp;
			}))
			.concat(readList(KEYS.SUPER_CITIES, []).filter(function (c) {
				return !project || String(c.projectId) === pid || (c.projectName || '').trim().toLowerCase() === pName;
			}))
			.concat(readList(KEYS.SITES, []).filter(function (s) {
				var mv = !s.companyName || (s.companyName || '').trim().toLowerCase() === co;
				var mp = !project || String(s.projectId) === pid || (s.projectName || '').trim().toLowerCase() === pName;
				return mv && mp;
			}));

		var seen = {};
		var result = [];
		list.forEach(function (item) {
			var name = (item.cityName || item.name || '').trim();
			if (name && !seen[name.toLowerCase()]) {
				seen[name.toLowerCase()] = true;
				result.push(name);
			}
		});
		return result.sort();
	}

	function getSitesForProjectAndCity(project, cityName) {
		var co = (activeVendor.companyName || '').trim().toLowerCase();
		var pid = project ? String(project.id) : '';
		var pName = project ? (project.projectName || '').trim().toLowerCase() : '';
		var cLower = (cityName || '').trim().toLowerCase();

		return readList(KEYS.SITES, []).filter(function (s) {
			var mv = !s.companyName || (s.companyName || '').trim().toLowerCase() === co;
			var mp = !project || String(s.projectId) === pid || (s.projectName || '').trim().toLowerCase() === pName;
			var mc = !cLower || (s.cityName || '').trim().toLowerCase() === cLower;
			return mv && mp && mc;
		});
	}

	function getNextWorkId() {
		var maxId = 12078;
		allReports.forEach(function (r) {
			var num = parseInt(r.workId, 10);
			if (!isNaN(num) && num > maxId) maxId = num;
		});
		return maxId + 1;
	}

	// ==================== SPELLING CHANGE TRACKING (UPLOAD FORM) ====================

	function updateNameChangeIndicators() {
		var pVal = document.getElementById('upProjectEdit').value.trim();
		var cVal = document.getElementById('upCityEdit').value.trim();
		var sVal = document.getElementById('upSiteEdit').value.trim();

		var pEdited = Boolean(selectedBaseline.projectName && pVal && pVal !== selectedBaseline.projectName);
		var cEdited = Boolean(selectedBaseline.cityName && cVal && cVal !== selectedBaseline.cityName);
		var sEdited = Boolean(selectedBaseline.siteName && sVal && sVal !== selectedBaseline.siteName);

		document.getElementById('upProjectBox').classList.toggle('is-edited', pEdited);
		document.getElementById('upProjectChangedTag').classList.toggle('d-none', !pEdited);

		document.getElementById('upCityBox').classList.toggle('is-edited', cEdited);
		document.getElementById('upCityChangedTag').classList.toggle('d-none', !cEdited);

		document.getElementById('upSiteBox').classList.toggle('is-edited', sEdited);
		document.getElementById('upSiteChangedTag').classList.toggle('d-none', !sEdited);

		var editedNames = [];
		if (pEdited) editedNames.push('Project Name');
		if (cEdited) editedNames.push('City Name');
		if (sEdited) editedNames.push('Site Name');

		var bar = document.getElementById('upNameSyncBar');
		if (editedNames.length) {
			document.getElementById('upSyncSummaryText').textContent = editedNames.join(', ') + ' spelling modified';
			bar.classList.remove('d-none');
		} else {
			bar.classList.add('d-none');
		}
	}

	function applyFormSpellingSync(showFeedback) {
		var nextProj = document.getElementById('upProjectEdit').value.trim();
		var nextCity = document.getElementById('upCityEdit').value.trim();
		var nextSite = document.getElementById('upSiteEdit').value.trim();

		var synced = syncMasterNames({
			projectId: selectedBaseline.projectId,
			oldProjectName: selectedBaseline.projectName,
			newProjectName: nextProj,
			oldCityName: selectedBaseline.cityName,
			newCityName: nextCity,
			oldSiteName: selectedBaseline.siteName,
			newSiteName: nextSite
		});

		if (!synced.length) return synced;

		var keepPid = selectedBaseline.projectId;
		if (nextProj) selectedBaseline.projectName = nextProj;
		if (nextCity) selectedBaseline.cityName = nextCity;
		if (nextSite) selectedBaseline.siteName = nextSite;

		populateProjectDropdowns(keepPid);
		populateFormCities(selectedBaseline.cityName);
		populateFormSites(selectedBaseline.siteName);
		populateFilterCityDropdown();
		updateNameChangeIndicators();
		renderRecords();

		if (showFeedback) {
			showToast('Updated ' + synced.join(', ') + ' across Superadmin & Client portals');
		}
		return synced;
	}

	// ==================== CASCADING DROPDOWNS ====================

	function populateProjectDropdowns(forceFormProjectId) {
		vendorProjects = getVendorProjects(activeVendor);
		var formProj = document.getElementById('upProject');
		var filterProj = document.getElementById('upFilterProject');
		var prevForm = forceFormProjectId !== undefined ? String(forceFormProjectId) : formProj.value;
		var prevFilter = filterProj.value || 'ALL';

		var opts = vendorProjects.map(function (p) {
			return '<option value="' + p.id + '">' + esc(p.projectName) + (p.projectCode ? ' (' + esc(p.projectCode) + ')' : '') + '</option>';
		}).join('');

		formProj.innerHTML = '<option value="">Select Project</option>' + opts;
		filterProj.innerHTML = '<option value="ALL">All Projects</option>' + opts;

		if (prevForm && vendorProjects.some(function (p) { return String(p.id) === String(prevForm); })) {
			formProj.value = prevForm;
		}
		if (prevFilter !== 'ALL' && vendorProjects.some(function (p) { return String(p.id) === String(prevFilter); })) {
			filterProj.value = prevFilter;
		}
	}

	function populateFormCities(selectedCity) {
		var pid = document.getElementById('upProject').value;
		var cityEl = document.getElementById('upCity');
		var p = findProjectByNameOrId(pid);

		if (!p) {
			cityEl.innerHTML = '<option value="">Select Project first</option>';
			cityEl.disabled = true;
			populateFormSites('');
			return;
		}

		var cities = getCitiesForProject(p);
		if (selectedCity && !cities.some(function (c) { return c.toLowerCase() === selectedCity.toLowerCase(); })) {
			cities.unshift(selectedCity);
		}

		cityEl.innerHTML = '<option value="">Select City</option>' + cities.map(function (c) {
			return '<option value="' + esc(c) + '">' + esc(c) + '</option>';
		}).join('');
		cityEl.disabled = false;

		if (selectedCity) {
			var exact = cities.find(function (c) { return c.toLowerCase() === selectedCity.toLowerCase(); });
			cityEl.value = exact || selectedCity;
		}
	}

	function populateFormSites(selectedSiteName) {
		var pid = document.getElementById('upProject').value;
		var city = document.getElementById('upCity').value;
		var siteEl = document.getElementById('upSite');
		var p = findProjectByNameOrId(pid);

		if (!p || !city) {
			siteEl.innerHTML = '<option value="">Select City first</option>';
			siteEl.disabled = true;
			return;
		}

		var sitesList = getSitesForProjectAndCity(p, city);
		var names = sitesList.map(function (s) { return s.siteName; }).filter(Boolean);

		if (selectedSiteName && !names.some(function (n) { return n.toLowerCase() === selectedSiteName.toLowerCase(); })) {
			names.unshift(selectedSiteName);
		}

		if (!names.length) {
			siteEl.innerHTML = '<option value="">No sites in this city</option>';
			siteEl.disabled = true;
			return;
		}

		siteEl.innerHTML = '<option value="">Select Site</option>' + names.map(function (name) {
			return '<option value="' + esc(name) + '">' + esc(name) + '</option>';
		}).join('');
		siteEl.disabled = false;

		if (selectedSiteName) {
			var exact = names.find(function (n) { return n.toLowerCase() === selectedSiteName.toLowerCase(); });
			siteEl.value = exact || selectedSiteName;
		}
	}

	function populateFilterCityDropdown() {
		var pid = document.getElementById('upFilterProject').value;
		var cityEl = document.getElementById('upFilterCity');
		var prev = cityEl.value || 'ALL';

		var seen = {};
		getVendorReports().forEach(function (r) {
			if (pid !== 'ALL' && String(r.projectId) !== String(pid)) return;
			var name = (r.cityName || '').trim();
			if (name) seen[name.toLowerCase()] = name;
		});

		var names = Object.keys(seen).map(function (k) { return seen[k]; }).sort();
		cityEl.innerHTML = '<option value="ALL">All Cities</option>' + names.map(function (n) {
			return '<option value="' + esc(n) + '">' + esc(n) + '</option>';
		}).join('');
		cityEl.value = names.indexOf(prev) !== -1 ? prev : 'ALL';
	}

	// ==================== SHARED GEO-LOCATION HELPERS ====================

	function clearCoordInvalid(latId, lngId) {
		var latEl = document.getElementById(latId);
		var lngEl = document.getElementById(lngId);
		var latVal = parseFloat(latEl.value);
		var lngVal = parseFloat(lngEl.value);
		if (!isNaN(latVal) && Math.abs(latVal) <= 90) {
			latEl.classList.remove('is-invalid');
		}
		if (!isNaN(lngVal) && Math.abs(lngVal) <= 180) {
			lngEl.classList.remove('is-invalid');
		}
	}

	function updateMapLinkFor(urlInputId, linkId) {
		var url = document.getElementById(urlInputId).value.trim();
		var link = document.getElementById(linkId);
		if (isValidHttpUrl(url)) {
			link.href = url;
			link.classList.remove('d-none');
		} else {
			link.href = 'javascript:void(0);';
			link.classList.add('d-none');
		}
	}

	function syncMapFromLatLngFor(latId, lngId, urlId, linkId) {
		clearCoordInvalid(latId, lngId);
		var lat = parseFloat(document.getElementById(latId).value);
		var lng = parseFloat(document.getElementById(lngId).value);
		if (!isNaN(lat) && !isNaN(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
			document.getElementById(urlId).value = 'https://www.google.com/maps?q=' + lat.toFixed(6) + ',' + lng.toFixed(6);
		}
		updateMapLinkFor(urlId, linkId);
	}

	function captureGpsFor(btnId, latId, lngId, urlId, linkId) {
		var btn = document.getElementById(btnId);
		if (!navigator.geolocation) {
			showToast('GPS is not supported in this browser');
			return;
		}
		btn.disabled = true;
		btn.innerHTML = '<i class="ti ti-loader-2 fs-14"></i><span>Locating...</span>';

		navigator.geolocation.getCurrentPosition(
			function (pos) {
				var lat = pos.coords.latitude.toFixed(6);
				var lng = pos.coords.longitude.toFixed(6);
				document.getElementById(latId).value = lat;
				document.getElementById(lngId).value = lng;
				clearCoordInvalid(latId, lngId);
				document.getElementById(urlId).value = 'https://www.google.com/maps?q=' + lat + ',' + lng;
				updateMapLinkFor(urlId, linkId);
				btn.disabled = false;
				btn.innerHTML = '<i class="ti ti-current-location fs-14"></i><span>Auto GPS</span>';
				showToast('GPS coordinates captured');
			},
			function () {
				btn.disabled = false;
				btn.innerHTML = '<i class="ti ti-current-location fs-14"></i><span>Auto GPS</span>';
				showToast('Unable to get GPS. Enter Latitude & Longitude manually.');
			},
			{ enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
		);
	}

	function applySiteLocationTo(projectObj, cityName, siteName, latId, lngId, urlId, linkId, silent) {
		if (!siteName) {
			if (!silent) showToast('Select or enter a Site Name first');
			return;
		}
		var matches = getSitesForProjectAndCity(projectObj, cityName);
		var siteObj = matches.find(function (s) {
			return (s.siteName || '').trim().toLowerCase() === siteName.trim().toLowerCase();
		});
		if (!siteObj) {
			if (!silent) showToast('No saved GPS found for "' + siteName + '"');
			return;
		}

		var lat = siteObj.latitude || '';
		var lng = siteObj.longitude || '';
		var url = siteObj.mapUrl || '';

		if ((!lat || !lng) && url) {
			var parsed = extractLatLngFromUrl(url);
			if (parsed) {
				lat = parsed.lat;
				lng = parsed.lng;
			}
		}

		if (lat) document.getElementById(latId).value = lat;
		if (lng) document.getElementById(lngId).value = lng;
		clearCoordInvalid(latId, lngId);

		if (url) {
			document.getElementById(urlId).value = url;
		} else if (lat && lng) {
			document.getElementById(urlId).value = 'https://www.google.com/maps?q=' + lat + ',' + lng;
		}
		updateMapLinkFor(urlId, linkId);
		if (!silent) showToast('Loaded location from site record');
	}

	// ==================== PHOTO COMPRESSION & +2-3s STAGGER ====================

	function compressImageFile(file, callback) {
		var reader = new FileReader();
		reader.onload = function (ev) {
			var img = new Image();
			img.onload = function () {
				var maxW = 900;
				var maxH = 700;
				var w = img.width;
				var h = img.height;
				var ratio = Math.min(maxW / w, maxH / h, 1);
				var canvas = document.createElement('canvas');
				canvas.width = Math.round(w * ratio);
				canvas.height = Math.round(h * ratio);
				var ctx = canvas.getContext('2d');
				ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
				var dataUrl = canvas.toDataURL('image/jpeg', 0.74);

				callback({
					src: dataUrl,
					assignedTime: '',
					stepSec: randomStepSeconds()
				});
			};
			img.onerror = function () {
				callback({
					src: ev.target.result,
					assignedTime: '',
					stepSec: randomStepSeconds()
				});
			};
			img.src = ev.target.result;
		};
		reader.readAsDataURL(file);
	}

	// Recomputes each staged photo's time starting from Capture Time with +2 to +3 sec increments
	function recomputeStagedTimes() {
		var baseTime = normalizeTimeStr(document.getElementById('upTime').value) || getNowTimeIso();
		var running = baseTime;
		stagedPhotos.forEach(function (item, idx) {
			if (idx > 0) {
				running = addSecondsToTime(running, item.stepSec);
			}
			item.assignedTime = running;
		});

		var hintEl = document.getElementById('upTimeHint');
		if (hintEl) {
			hintEl.innerHTML = stagedPhotos.length > 1
				? ('<i class="ti ti-clock text-primary me-1"></i>Start: <strong>' + esc(baseTime) + '</strong> (+2–3s increment across ' + stagedPhotos.length + ' photos)')
				: '<i class="ti ti-clock text-primary me-1"></i>Multiple photos increment by +2–3 sec each';
		}
	}

	function renderStagedPreviews() {
		recomputeStagedTimes();
		var grid = document.getElementById('upPreviewGrid');
		if (!stagedPhotos.length) {
			grid.innerHTML = '';
			return;
		}

		grid.innerHTML = stagedPhotos.map(function (item, idx) {
			return '<div class="up-preview-item">'
				+ '<div class="up-preview-img-wrap">'
				+ '<span class="up-preview-seq">#' + (idx + 1) + '</span>'
				+ '<button type="button" class="up-preview-remove" title="Remove photo" onclick="removeStagedPhoto(' + idx + ')">&times;</button>'
				+ '<img src="' + item.src + '" alt="Preview ' + (idx + 1) + '">'
				+ '</div>'
				+ '<div class="up-preview-meta">'
				+ '<span class="up-time-pill"><i class="ti ti-clock"></i>Time</span>'
				+ '<span class="up-preview-time">' + esc(item.assignedTime) + '</span>'
				+ '</div>'
				+ '</div>';
		}).join('');
	}

	window.removeStagedPhoto = function (idx) {
		stagedPhotos.splice(idx, 1);
		renderStagedPreviews();
	};

	function handleSelectedFiles(fileList) {
		var files = Array.prototype.slice.call(fileList || []).filter(function (f) {
			return f && f.type && f.type.indexOf('image/') === 0;
		});
		if (!files.length) return;

		document.getElementById('upDropzone').classList.remove('is-invalid');
		document.getElementById('upPhotoErr').classList.add('d-none');

		var idx = 0;
		function processNext() {
			if (idx >= files.length) {
				renderStagedPreviews();
				return;
			}
			var file = files[idx++];
			compressImageFile(file, function (entry) {
				stagedPhotos.push(entry);
				renderStagedPreviews();
				processNext();
			});
		}
		processNext();
	}

	// ==================== UPLOAD FORM VALIDATION & RESET ====================

	function setDefaultDateTime() {
		document.getElementById('upDate').value = getTodayIso();
		document.getElementById('upTime').value = getNowTimeIso();
		renderStagedPreviews();
	}

	function clearUploadValidation() {
		['upProjectEdit', 'upCityEdit', 'upSiteEdit', 'upLat', 'upLng', 'upDate', 'upTime', 'upDropzone'].forEach(function (id) {
			var el = document.getElementById(id);
			if (el) el.classList.remove('is-invalid', 'is-valid');
		});
		['upProjectErr', 'upCityErr', 'upSiteErr', 'upPhotoErr'].forEach(function (id) {
			var el = document.getElementById(id);
			if (el) el.classList.add('d-none');
		});
	}

	function resetUploadForm() {
		document.getElementById('upPhotoForm').reset();
		selectedBaseline = { projectId: '', projectName: '', cityName: '', siteName: '' };
		stagedPhotos = [];
		setDefaultDateTime();
		populateFormCities('');
		updateMapLinkFor('upMapUrl', 'upPreviewMapLink');
		updateNameChangeIndicators();
		clearUploadValidation();
	}

	function validateUploadForm() {
		var projEdit = document.getElementById('upProjectEdit');
		var cityEdit = document.getElementById('upCityEdit');
		var siteEdit = document.getElementById('upSiteEdit');
		var latEl  = document.getElementById('upLat');
		var lngEl  = document.getElementById('upLng');
		var dateEl = document.getElementById('upDate');
		var timeEl = document.getElementById('upTime');
		var urlEl  = document.getElementById('upPhotoUrlInput');
		var dzEl   = document.getElementById('upDropzone');

		var ok = true;

		var badProj = projEdit.value.trim().length < 2;
		projEdit.classList.toggle('is-invalid', badProj);
		projEdit.classList.toggle('is-valid', !badProj);
		document.getElementById('upProjectErr').classList.toggle('d-none', !badProj);
		if (badProj) ok = false;

		var badCity = cityEdit.value.trim().length < 2;
		cityEdit.classList.toggle('is-invalid', badCity);
		cityEdit.classList.toggle('is-valid', !badCity);
		document.getElementById('upCityErr').classList.toggle('d-none', !badCity);
		if (badCity) ok = false;

		var badSite = siteEdit.value.trim().length < 2;
		siteEdit.classList.toggle('is-invalid', badSite);
		siteEdit.classList.toggle('is-valid', !badSite);
		document.getElementById('upSiteErr').classList.toggle('d-none', !badSite);
		if (badSite) ok = false;

		[dateEl, timeEl].forEach(function (el) {
			var bad = !el.value;
			el.classList.toggle('is-invalid', bad);
			el.classList.toggle('is-valid', !bad);
			if (bad) ok = false;
		});

		var latVal = parseFloat(latEl.value);
		var badLat = isNaN(latVal) || Math.abs(latVal) > 90;
		latEl.classList.toggle('is-invalid', badLat);
		latEl.classList.toggle('is-valid', !badLat);
		if (badLat) ok = false;

		var lngVal = parseFloat(lngEl.value);
		var badLng = isNaN(lngVal) || Math.abs(lngVal) > 180;
		lngEl.classList.toggle('is-invalid', badLng);
		lngEl.classList.toggle('is-valid', !badLng);
		if (badLng) ok = false;

		var hasPhoto = stagedPhotos.length > 0 || isValidPhotoSrc(urlEl.value);
		dzEl.classList.toggle('is-invalid', !hasPhoto);
		document.getElementById('upPhotoErr').classList.toggle('d-none', hasPhoto);
		if (!hasPhoto) ok = false;

		return ok;
	}

	// ==================== EDIT ALL FIELDS MODAL ====================

	function populateEditDatalists(projectNameVal, cityNameVal) {
		var pNames = [];
		var pSeen = {};
		vendorProjects.forEach(function (p) {
			if (p.projectName && !pSeen[p.projectName.toLowerCase()]) {
				pSeen[p.projectName.toLowerCase()] = true;
				pNames.push(p.projectName);
			}
		});
		allReports.forEach(function (r) {
			if (r.projectName && !pSeen[r.projectName.toLowerCase()]) {
				pSeen[r.projectName.toLowerCase()] = true;
				pNames.push(r.projectName);
			}
		});
		document.getElementById('edProjectList').innerHTML = pNames.map(function (n) {
			return '<option value="' + esc(n) + '">';
		}).join('');

		var matchedProj = findProjectByNameOrId(projectNameVal);
		var cities = getCitiesForProject(matchedProj);
		document.getElementById('edCityList').innerHTML = cities.map(function (n) {
			return '<option value="' + esc(n) + '">';
		}).join('');

		var sitesList = getSitesForProjectAndCity(matchedProj, cityNameVal);
		var sSeen = {};
		var sNames = [];
		sitesList.forEach(function (s) {
			if (s.siteName && !sSeen[s.siteName.toLowerCase()]) {
				sSeen[s.siteName.toLowerCase()] = true;
				sNames.push(s.siteName);
			}
		});
		document.getElementById('edSiteList').innerHTML = sNames.map(function (n) {
			return '<option value="' + esc(n) + '">';
		}).join('');
	}

	function clearEditModalValidation() {
		['edProjectName', 'edCityName', 'edSiteName', 'edLat', 'edLng', 'edDate', 'edTime'].forEach(function (id) {
			var el = document.getElementById(id);
			if (el) el.classList.remove('is-invalid', 'is-valid');
		});
	}

	function validateEditModalForm() {
		var ok = true;
		['edProjectName', 'edCityName', 'edSiteName'].forEach(function (id) {
			var el = document.getElementById(id);
			var bad = el.value.trim().length < 2;
			el.classList.toggle('is-invalid', bad);
			el.classList.toggle('is-valid', !bad);
			if (bad) ok = false;
		});

		['edDate', 'edTime'].forEach(function (id) {
			var el = document.getElementById(id);
			var bad = !el.value;
			el.classList.toggle('is-invalid', bad);
			el.classList.toggle('is-valid', !bad);
			if (bad) ok = false;
		});

		var latEl = document.getElementById('edLat');
		var latVal = parseFloat(latEl.value);
		var badLat = isNaN(latVal) || Math.abs(latVal) > 90;
		latEl.classList.toggle('is-invalid', badLat);
		latEl.classList.toggle('is-valid', !badLat);
		if (badLat) ok = false;

		var lngEl = document.getElementById('edLng');
		var lngVal = parseFloat(lngEl.value);
		var badLng = isNaN(lngVal) || Math.abs(lngVal) > 180;
		lngEl.classList.toggle('is-invalid', badLng);
		lngEl.classList.toggle('is-valid', !badLng);
		if (badLng) ok = false;

		return ok;
	}

	// ==================== KPIs, TABLE & GALLERY RENDER ====================

	function updateKpis(vendorReports) {
		var today = getTodayIso();
		var todayCount = vendorReports.filter(function (r) { return (r.captureDate || '') === today; }).length;
		var uniqueSites = new Set(vendorReports.map(function (r) { return (r.siteName || '').toLowerCase(); }).filter(Boolean));
		var uniqueCities = new Set(vendorReports.map(function (r) { return (r.cityName || '').toLowerCase(); }).filter(Boolean));

		document.getElementById('kpiUpTotal').textContent = vendorReports.length;
		document.getElementById('kpiUpToday').textContent = todayCount;
		document.getElementById('kpiUpSites').textContent = uniqueSites.size;
		document.getElementById('kpiUpCities').textContent = uniqueCities.size;
	}

	function renderRecords() {
		var vendorReports = getVendorReports();
		updateKpis(vendorReports);

		var q = document.getElementById('upSearch').value.trim().toLowerCase();
		var pid = document.getElementById('upFilterProject').value;
		var city = document.getElementById('upFilterCity').value;
		var dateVal = document.getElementById('upFilterDate').value;

		var hasFilter = Boolean(q) || pid !== 'ALL' || city !== 'ALL' || Boolean(dateVal);
		var clearBtn = document.getElementById('upClearFilterBtn');
		clearBtn.classList.toggle('d-none', !hasFilter);
		clearBtn.classList.toggle('d-inline-flex', hasFilter);

		var filtered = vendorReports.filter(function (r) {
			var matchQ = String(r.workId || '').toLowerCase().includes(q)
				|| ('#' + (r.workId || '')).toLowerCase().includes(q)
				|| (r.projectName || '').toLowerCase().includes(q)
				|| (r.cityName || '').toLowerCase().includes(q)
				|| (r.siteName || '').toLowerCase().includes(q)
				|| (r.locationNote || '').toLowerCase().includes(q);
			var matchP = pid === 'ALL' || String(r.projectId) === String(pid);
			var matchC = city === 'ALL' || (r.cityName || '').toLowerCase() === city.toLowerCase();
			var matchD = !dateVal || (r.captureDate || '') === dateVal;
			return matchQ && matchP && matchC && matchD;
		});

		document.getElementById('upCountPill').textContent = filtered.length;

		var totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
		if (currentPage > totalPages) currentPage = totalPages;
		var startIdx = (currentPage - 1) * PAGE_SIZE;
		var pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);

		document.getElementById('upPageLabel').textContent = 'Page ' + currentPage + ' of ' + totalPages;
		document.getElementById('upPrevPageBtn').disabled = currentPage <= 1;
		document.getElementById('upNextPageBtn').disabled = currentPage >= totalPages;
		document.getElementById('upShowingText').textContent = filtered.length
			? ('Showing ' + (startIdx + 1) + ' to ' + Math.min(startIdx + pageItems.length, filtered.length) + ' of ' + filtered.length + ' photo logs')
			: 'Showing 0 photo logs';

		var tableWrap = document.getElementById('upTableWrap');
		var galleryWrap = document.getElementById('upGalleryWrap');

		if (viewMode === 'GALLERY') {
			tableWrap.classList.add('d-none');
			galleryWrap.classList.remove('d-none');
			var gBody = document.getElementById('upGalleryBody');
			if (!pageItems.length) {
				gBody.innerHTML = '<div class="col-12 text-center py-5 text-muted">'
					+ '<i class="ti ti-photo-off fs-28 d-block mb-2 opacity-50"></i>'
					+ '<div class="fw-medium">No uploaded photos found</div>'
					+ '<small>Use the form above to upload your first geo-tagged site photo.</small></div>';
				return;
			}

			gBody.innerHTML = pageItems.map(function (r) {
				var imgSrc = isValidPhotoSrc(r.photoUrl) ? r.photoUrl : buildFallbackPhotoSvg(r);
				var rid = String(r.id || r.workId);
				return '<div class="col-xl-3 col-lg-4 col-md-6">'
					+ '<div class="up-gallery-card">'
					+ '<div class="up-gallery-thumb" onclick="openUploadPhotoDetail(\'' + esc(rid) + '\')">'
					+ '<img src="' + imgSrc + '" alt="Work #' + esc(r.workId) + '">'
					+ '<span class="up-gallery-float-id">#' + esc(r.workId) + '</span>'
					+ '<span class="up-gallery-float-time">' + esc(r.captureDate || '') + ' ' + esc(r.captureTime || '') + '</span>'
					+ '</div>'
					+ '<div class="p-3 d-flex flex-column flex-fill">'
					+ '<div class="fw-bold text-dark small text-truncate">' + esc(r.siteName || '-') + '</div>'
					+ '<div class="text-muted text-truncate mb-2" style="font-size:0.73rem;">' + esc(r.projectName || '-') + '</div>'
					+ '<div class="mb-2"><span class="up-city-chip"><i class="ti ti-map-pin"></i>' + esc(r.cityName || '-') + '</span></div>'
					+ '<div class="mt-auto pt-2 border-top d-flex align-items-center justify-content-between gap-1">'
					+ '<small class="text-muted font-monospace" style="font-size:0.69rem;">' + esc(r.latitude || '-') + ', ' + esc(r.longitude || '-') + '</small>'
					+ '<div class="d-inline-flex gap-1">'
					+ '<a href="javascript:void(0);" class="action-btn action-btn-edit" title="Edit All Fields" onclick="editUploadPhoto(\'' + esc(rid) + '\')"><i class="ti ti-edit"></i></a>'
					+ '<a href="javascript:void(0);" class="action-btn action-btn-delete" title="Delete" onclick="openDeleteUploadPhoto(\'' + esc(rid) + '\')"><i class="ti ti-trash"></i></a>'
					+ '</div></div></div></div></div>';
			}).join('');
			return;
		}

		galleryWrap.classList.add('d-none');
		tableWrap.classList.remove('d-none');
		var tbody = document.getElementById('upTableBody');

		if (!pageItems.length) {
			tbody.innerHTML = '<tr><td colspan="7" class="text-center py-5 text-muted">'
				+ '<i class="ti ti-photo-off fs-28 d-block mb-2 opacity-50"></i>'
				+ '<div class="fw-medium">No uploaded site photos found</div>'
				+ '<small>Upload a photo above — it will automatically appear here, in View Reports, and in Area Wise Report.</small>'
				+ '</td></tr>';
			return;
		}

		tbody.innerHTML = pageItems.map(function (r) {
			var imgSrc = isValidPhotoSrc(r.photoUrl) ? r.photoUrl : buildFallbackPhotoSvg(r);
			var rid = String(r.id || r.workId);
			var mapUrl = isValidHttpUrl(r.mapUrl)
				? r.mapUrl
				: ((r.latitude && r.longitude) ? ('https://www.google.com/maps?q=' + r.latitude + ',' + r.longitude) : '');

			return '<tr>'
				+ '<td><span class="up-work-id">#' + esc(r.workId) + '</span></td>'
				+ '<td><div class="up-table-thumb" onclick="openUploadPhotoDetail(\'' + esc(rid) + '\')" title="Click to preview">'
				+ '<img src="' + imgSrc + '" alt="Photo"></div></td>'
				+ '<td><div class="fw-bold text-dark small">' + esc(r.projectName || '-') + '</div>'
				+ '<span class="up-city-chip mt-1"><i class="ti ti-map-pin"></i>' + esc(r.cityName || '-') + '</span></td>'
				+ '<td><div class="fw-bold text-dark small">' + esc(r.siteName || '-') + '</div>'
				+ (r.locationNote ? '<small class="text-muted d-block">' + esc(r.locationNote) + '</small>' : '') + '</td>'
				+ '<td><div class="font-monospace small text-dark">' + esc(r.latitude || '-') + ', ' + esc(r.longitude || '-') + '</div>'
				+ (mapUrl ? '<a href="' + esc(mapUrl) + '" target="_blank" rel="noopener noreferrer" class="up-map-link mt-1"><i class="ti ti-map-pin-filled"></i>Map</a>' : '') + '</td>'
				+ '<td><div class="fw-bold text-dark small">' + esc(r.captureDate || '-') + '</div>'
				+ '<small class="text-primary fw-semibold">' + esc(r.captureTime || '') + '</small></td>'
				+ '<td class="text-end"><div class="d-inline-flex align-items-center gap-1">'
				+ '<a href="javascript:void(0);" class="action-btn action-btn-view" title="View Details" onclick="openUploadPhotoDetail(\'' + esc(rid) + '\')"><i class="ti ti-eye"></i></a>'
				+ '<a href="javascript:void(0);" class="action-btn action-btn-edit" title="Edit All Fields" onclick="editUploadPhoto(\'' + esc(rid) + '\')"><i class="ti ti-edit"></i></a>'
				+ '<a href="javascript:void(0);" class="action-btn action-btn-delete" title="Delete" onclick="openDeleteUploadPhoto(\'' + esc(rid) + '\')"><i class="ti ti-trash"></i></a>'
				+ '</div></td>'
				+ '</tr>';
		}).join('');
	}

	// ==================== VIEW, EDIT & DELETE HANDLERS ====================

	function findReportByKey(rid) {
		return allReports.find(function (r) {
			return String(r.id || r.workId) === String(rid);
		}) || null;
	}

	window.openUploadPhotoDetail = function (rid) {
		var r = findReportByKey(rid);
		if (!r) return;
		activeViewRecordId = rid;

		var imgSrc = isValidPhotoSrc(r.photoUrl) ? r.photoUrl : buildFallbackPhotoSvg(r);
		var mapUrl = isValidHttpUrl(r.mapUrl)
			? r.mapUrl
			: ((r.latitude && r.longitude) ? ('https://www.google.com/maps?q=' + r.latitude + ',' + r.longitude) : '');

		document.getElementById('uvModalTitle').textContent = r.siteName || 'Site Photo Details';
		document.getElementById('uvModalSub').textContent = (r.projectName || '-') + ' • ' + (r.cityName || '-');
		document.getElementById('uvModalWorkId').textContent = '#' + r.workId;
		document.getElementById('uvModalImg').src = imgSrc;
		document.getElementById('uvProject').textContent = r.projectName || '-';
		document.getElementById('uvCity').textContent = r.cityName || '-';
		document.getElementById('uvSite').textContent = r.siteName || '-';
		document.getElementById('uvCoords').textContent = (r.latitude || '-') + ', ' + (r.longitude || '-');
		document.getElementById('uvDateTime').textContent = (r.captureDate || '-') + ' ' + (r.captureTime || '');
		document.getElementById('uvSubmitted').textContent = r.submittedAt || '-';
		document.getElementById('uvNote').textContent = r.locationNote || 'No additional remarks';

		var mapBtn = document.getElementById('uvOpenMapBtn');
		if (mapUrl) {
			mapBtn.href = mapUrl;
			mapBtn.classList.remove('d-none');
		} else {
			mapBtn.classList.add('d-none');
		}

		bootstrap.Modal.getOrCreateInstance(document.getElementById('upViewPhotoModal')).show();
	};

	window.editUploadPhoto = function (rid) {
		var r = findReportByKey(rid);
		if (!r) return;

		clearEditModalValidation();
		document.getElementById('edRecordId').value = String(r.id || r.workId);
		document.getElementById('edModalTitle').textContent = 'Edit Photo Record #' + r.workId;
		document.getElementById('edModalWorkId').textContent = '#' + r.workId;
		document.getElementById('edSyncMasterCheck').checked = true;

		document.getElementById('edProjectName').value = r.projectName || '';
		document.getElementById('edCityName').value = r.cityName || '';
		document.getElementById('edSiteName').value = r.siteName || '';
		document.getElementById('edLat').value = r.latitude || '';
		document.getElementById('edLng').value = r.longitude || '';
		document.getElementById('edMapUrl').value = r.mapUrl || '';
		document.getElementById('edLocationNote').value = r.locationNote || '';
		document.getElementById('edDate').value = r.captureDate || getTodayIso();
		document.getElementById('edTime').value = r.captureTime || getNowTimeIso();

		editModalPhotoData = isValidPhotoSrc(r.photoUrl) ? r.photoUrl : '';
		document.getElementById('edPhotoUrl').value = isValidHttpUrl(r.photoUrl) ? r.photoUrl : '';
		document.getElementById('edPhotoPreviewImg').src = editModalPhotoData || buildFallbackPhotoSvg(r);

		populateEditDatalists(r.projectName || '', r.cityName || '');
		updateMapLinkFor('edMapUrl', 'edPreviewMapLink');

		bootstrap.Modal.getOrCreateInstance(document.getElementById('upEditPhotoModal')).show();
	};

	window.openDeleteUploadPhoto = function (rid) {
		var r = findReportByKey(rid);
		if (!r) return;
		pendingDeleteId = rid;
		document.getElementById('upDeleteLabel').textContent = '#' + r.workId + ' (' + (r.siteName || 'Site') + ')';
		bootstrap.Modal.getOrCreateInstance(document.getElementById('upDeleteModal')).show();
	};

	// ==================== INIT ====================

	document.addEventListener('DOMContentLoaded', function () {
		['upEditPhotoModal', 'upViewPhotoModal', 'upDeleteModal', 'upToastWrap'].forEach(function (id) {
			var el = document.getElementById(id);
			if (el) document.body.appendChild(el);
		});

		activeVendor = getActiveVendor();
		document.getElementById('upVendorLabel').textContent = activeVendor.companyName || 'your organization';

		allReports = readList(KEYS.WORK_REPORTS, []);
		populateProjectDropdowns();
		populateFilterCityDropdown();
		setDefaultDateTime();
		renderRecords();

		// Cascading selects automatically fill the editable spelling boxes below them
		document.getElementById('upProject').addEventListener('change', function () {
			var p = findProjectByNameOrId(this.value);
			selectedBaseline.projectId = p ? String(p.id) : '';
			selectedBaseline.projectName = p ? p.projectName : '';
			selectedBaseline.cityName = '';
			selectedBaseline.siteName = '';

			var projEdit = document.getElementById('upProjectEdit');
			projEdit.value = selectedBaseline.projectName;
			projEdit.classList.remove('is-invalid');
			document.getElementById('upProjectErr').classList.add('d-none');

			document.getElementById('upCityEdit').value = '';
			document.getElementById('upSiteEdit').value = '';

			populateFormCities('');
			populateFormSites('');
			updateNameChangeIndicators();
		});

		document.getElementById('upCity').addEventListener('change', function () {
			selectedBaseline.cityName = this.value || '';
			selectedBaseline.siteName = '';

			var cityEdit = document.getElementById('upCityEdit');
			cityEdit.value = selectedBaseline.cityName;
			cityEdit.classList.remove('is-invalid');
			document.getElementById('upCityErr').classList.add('d-none');

			document.getElementById('upSiteEdit').value = '';

			populateFormSites('');
			updateNameChangeIndicators();
		});

		document.getElementById('upSite').addEventListener('change', function () {
			selectedBaseline.siteName = this.value || '';

			var siteEdit = document.getElementById('upSiteEdit');
			siteEdit.value = selectedBaseline.siteName;
			siteEdit.classList.remove('is-invalid');
			document.getElementById('upSiteErr').classList.add('d-none');

			var p = findProjectByNameOrId(selectedBaseline.projectId || document.getElementById('upProjectEdit').value);
			applySiteLocationTo(p, selectedBaseline.cityName, selectedBaseline.siteName, 'upLat', 'upLng', 'upMapUrl', 'upPreviewMapLink', true);
			updateNameChangeIndicators();
		});

		// Direct spelling edit inputs
		['upProjectEdit', 'upCityEdit', 'upSiteEdit'].forEach(function (id) {
			document.getElementById(id).addEventListener('input', function () {
				this.classList.remove('is-invalid');
				var errId = id.replace('Edit', 'Err');
				var errEl = document.getElementById(errId);
				if (errEl) errEl.classList.add('d-none');
				updateNameChangeIndicators();
			});
		});

		document.getElementById('upSaveNamesNowBtn').addEventListener('click', function () {
			var pVal = document.getElementById('upProjectEdit').value.trim();
			var cVal = document.getElementById('upCityEdit').value.trim();
			var sVal = document.getElementById('upSiteEdit').value.trim();

			if ((selectedBaseline.projectName && pVal.length < 2)
				|| (selectedBaseline.cityName && cVal.length < 2)
				|| (selectedBaseline.siteName && sVal.length < 2)) {
				showToast('Names must be at least 2 characters long');
				return;
			}
			applyFormSpellingSync(true);
		});

		document.getElementById('upRevertNamesBtn').addEventListener('click', function () {
			document.getElementById('upProjectEdit').value = selectedBaseline.projectName;
			document.getElementById('upCityEdit').value = selectedBaseline.cityName;
			document.getElementById('upSiteEdit').value = selectedBaseline.siteName;
			updateNameChangeIndicators();
			showToast('Reverted spelling edits');
		});

		// Coordinates & Map URL sync
		document.getElementById('upLat').addEventListener('input', function () {
			syncMapFromLatLngFor('upLat', 'upLng', 'upMapUrl', 'upPreviewMapLink');
		});
		document.getElementById('upLng').addEventListener('input', function () {
			syncMapFromLatLngFor('upLat', 'upLng', 'upMapUrl', 'upPreviewMapLink');
		});
		document.getElementById('upMapUrl').addEventListener('input', function () {
			var parsed = extractLatLngFromUrl(this.value);
			if (parsed) {
				document.getElementById('upLat').value = parsed.lat;
				document.getElementById('upLng').value = parsed.lng;
				clearCoordInvalid('upLat', 'upLng');
			}
			updateMapLinkFor('upMapUrl', 'upPreviewMapLink');
		});

		document.getElementById('upAutoGpsBtn').addEventListener('click', function () {
			captureGpsFor('upAutoGpsBtn', 'upLat', 'upLng', 'upMapUrl', 'upPreviewMapLink');
		});
		document.getElementById('upSyncSiteLocBtn').addEventListener('click', function () {
			var p = findProjectByNameOrId(selectedBaseline.projectId || document.getElementById('upProjectEdit').value);
			var cName = selectedBaseline.cityName || document.getElementById('upCityEdit').value;
			var sName = selectedBaseline.siteName || document.getElementById('upSiteEdit').value;
			applySiteLocationTo(p, cName, sName, 'upLat', 'upLng', 'upMapUrl', 'upPreviewMapLink', false);
		});

		// Capture Time controls (+2-3s stagger preview update)
		document.getElementById('upTime').addEventListener('input', function () {
			this.classList.remove('is-invalid');
			renderStagedPreviews();
		});
		document.getElementById('upTime').addEventListener('change', function () {
			this.classList.remove('is-invalid');
			renderStagedPreviews();
		});
		document.getElementById('upSetNowBtn').addEventListener('click', setDefaultDateTime);

		// Dropzone & File Input
		var dropzone = document.getElementById('upDropzone');
		var fileInput = document.getElementById('upFileInput');

		dropzone.addEventListener('click', function () { fileInput.click(); });
		fileInput.addEventListener('change', function () {
			handleSelectedFiles(this.files);
			this.value = '';
		});
		dropzone.addEventListener('dragover', function (e) {
			e.preventDefault();
			dropzone.classList.add('is-dragover');
		});
		dropzone.addEventListener('dragleave', function () {
			dropzone.classList.remove('is-dragover');
		});
		dropzone.addEventListener('drop', function (e) {
			e.preventDefault();
			dropzone.classList.remove('is-dragover');
			handleSelectedFiles(e.dataTransfer.files);
		});

		document.getElementById('upPhotoUrlInput').addEventListener('input', function () {
			if (isValidPhotoSrc(this.value)) {
				dropzone.classList.remove('is-invalid');
				document.getElementById('upPhotoErr').classList.add('d-none');
			}
		});

		document.getElementById('upResetBtn').addEventListener('click', resetUploadForm);

		// Upload Form Submit
		document.getElementById('upPhotoForm').addEventListener('submit', function (e) {
			e.preventDefault();
			if (!validateUploadForm()) return;

			var syncedNames = applyFormSpellingSync(false);
			recomputeStagedTimes();

			var projectName = document.getElementById('upProjectEdit').value.trim();
			var projObj = findProjectByNameOrId(selectedBaseline.projectId || projectName);
			var projectId = projObj ? projObj.id : selectedBaseline.projectId;
			var cityName = document.getElementById('upCityEdit').value.trim();
			var siteName = document.getElementById('upSiteEdit').value.trim();

			var lat = parseFloat(document.getElementById('upLat').value).toFixed(6);
			var lng = parseFloat(document.getElementById('upLng').value).toFixed(6);
			var mapUrl = document.getElementById('upMapUrl').value.trim() || ('https://www.google.com/maps?q=' + lat + ',' + lng);
			var note = document.getElementById('upLocationNote').value.trim();
			var captureDate = document.getElementById('upDate').value;
			var baseTime = normalizeTimeStr(document.getElementById('upTime').value) || getNowTimeIso();
			var manualPhotoUrl = document.getElementById('upPhotoUrlInput').value.trim();

			var itemsToSave = stagedPhotos.length
				? stagedPhotos.slice()
				: [{
					src: manualPhotoUrl,
					assignedTime: baseTime,
					stepSec: 0
				}];

			var nextWid = getNextWorkId();
			var nowParts = getIstDateTimeParts();
			var runningSubmittedTime = nowParts.time;

			itemsToSave.forEach(function (item, i) {
				if (i > 0) {
					runningSubmittedTime = addSecondsToTime(runningSubmittedTime, item.stepSec || randomStepSeconds());
				}
				allReports.unshift({
					id: Date.now() + i,
					workId: nextWid + i,
					companyName: activeVendor.companyName,
					projectId: projectId,
					projectName: projectName,
					cityName: cityName,
					siteName: siteName,
					latitude: lat,
					longitude: lng,
					mapUrl: mapUrl,
					locationNote: note,
					photoUrl: item.src,
					captureDate: captureDate,
					captureTime: item.assignedTime,
					submittedAt: nowParts.date + ' ' + runningSubmittedTime
				});
			});

			if (!writeList(KEYS.WORK_REPORTS, allReports)) return;
			resetUploadForm();
			populateProjectDropdowns();
			populateFilterCityDropdown();
			renderRecords();

			var msg = itemsToSave.length + (itemsToSave.length === 1 ? ' photo uploaded' : ' photos uploaded (+2–3s staggered)');
			if (syncedNames.length) {
				msg += ' & ' + syncedNames.join(', ') + ' synced';
			}
			showToast(msg);
		});

		// ==================== EDIT MODAL EVENTS ====================

		document.getElementById('edProjectName').addEventListener('input', function () {
			this.classList.remove('is-invalid');
			populateEditDatalists(this.value, document.getElementById('edCityName').value);
		});
		document.getElementById('edCityName').addEventListener('input', function () {
			this.classList.remove('is-invalid');
			populateEditDatalists(document.getElementById('edProjectName').value, this.value);
		});
		document.getElementById('edSiteName').addEventListener('input', function () {
			this.classList.remove('is-invalid');
		});

		document.getElementById('edLat').addEventListener('input', function () {
			syncMapFromLatLngFor('edLat', 'edLng', 'edMapUrl', 'edPreviewMapLink');
		});
		document.getElementById('edLng').addEventListener('input', function () {
			syncMapFromLatLngFor('edLat', 'edLng', 'edMapUrl', 'edPreviewMapLink');
		});
		document.getElementById('edMapUrl').addEventListener('input', function () {
			var parsed = extractLatLngFromUrl(this.value);
			if (parsed) {
				document.getElementById('edLat').value = parsed.lat;
				document.getElementById('edLng').value = parsed.lng;
				clearCoordInvalid('edLat', 'edLng');
			}
			updateMapLinkFor('edMapUrl', 'edPreviewMapLink');
		});

		document.getElementById('edAutoGpsBtn').addEventListener('click', function () {
			captureGpsFor('edAutoGpsBtn', 'edLat', 'edLng', 'edMapUrl', 'edPreviewMapLink');
		});
		document.getElementById('edSyncSiteLocBtn').addEventListener('click', function () {
			var pObj = findProjectByNameOrId(document.getElementById('edProjectName').value);
			applySiteLocationTo(
				pObj,
				document.getElementById('edCityName').value,
				document.getElementById('edSiteName').value,
				'edLat', 'edLng', 'edMapUrl', 'edPreviewMapLink',
				false
			);
		});
		document.getElementById('edSetNowBtn').addEventListener('click', function () {
			document.getElementById('edDate').value = getTodayIso();
			document.getElementById('edTime').value = getNowTimeIso();
		});

		document.getElementById('edReplaceFileBtn').addEventListener('click', function () {
			document.getElementById('edFileInput').click();
		});
		document.getElementById('edFileInput').addEventListener('change', function () {
			var file = this.files && this.files[0];
			this.value = '';
			if (!file || file.type.indexOf('image/') !== 0) return;
			compressImageFile(file, function (entry) {
				editModalPhotoData = entry.src;
				document.getElementById('edPhotoUrl').value = '';
				document.getElementById('edPhotoPreviewImg').src = entry.src;
			});
		});
		document.getElementById('edPhotoUrl').addEventListener('input', function () {
			var val = this.value.trim();
			if (isValidPhotoSrc(val)) {
				editModalPhotoData = val;
				document.getElementById('edPhotoPreviewImg').src = val;
			}
		});

		document.getElementById('edPhotoForm').addEventListener('submit', function (e) {
			e.preventDefault();
			if (!validateEditModalForm()) return;

			var rid = document.getElementById('edRecordId').value;
			var target = findReportByKey(rid);
			if (!target) return;

			var oldProjName = target.projectName || '';
			var oldCityName = target.cityName || '';
			var oldSiteName = target.siteName || '';

			var nextProjName = document.getElementById('edProjectName').value.trim();
			var nextCity     = document.getElementById('edCityName').value.trim();
			var nextSite     = document.getElementById('edSiteName').value.trim();
			var nextLat      = parseFloat(document.getElementById('edLat').value).toFixed(6);
			var nextLng      = parseFloat(document.getElementById('edLng').value).toFixed(6);
			var nextMapUrl   = document.getElementById('edMapUrl').value.trim() || ('https://www.google.com/maps?q=' + nextLat + ',' + nextLng);
			var nextNote     = document.getElementById('edLocationNote').value.trim();
			var nextDate     = document.getElementById('edDate').value;
			var nextTime     = normalizeTimeStr(document.getElementById('edTime').value);

			var manualPhotoUrl = document.getElementById('edPhotoUrl').value.trim();
			var nextPhoto = isValidPhotoSrc(manualPhotoUrl) ? manualPhotoUrl : (editModalPhotoData || target.photoUrl);

			var updatedFields = [];
			if (oldProjName !== nextProjName) updatedFields.push('Project');
			if (oldCityName !== nextCity)     updatedFields.push('City');
			if (oldSiteName !== nextSite)     updatedFields.push('Site');
			if (String(target.latitude || '') !== nextLat || String(target.longitude || '') !== nextLng) updatedFields.push('Lat/Long');
			if ((target.mapUrl || '') !== nextMapUrl) updatedFields.push('Location URL');
			if ((target.captureDate || '') !== nextDate || (target.captureTime || '') !== nextTime) updatedFields.push('Date/Time');
			if ((target.locationNote || '') !== nextNote) updatedFields.push('Remarks');
			if ((target.photoUrl || '') !== nextPhoto) updatedFields.push('Photo');

			var syncMaster = document.getElementById('edSyncMasterCheck').checked;
			var syncedMasterFields = [];
			if (syncMaster) {
				syncedMasterFields = syncMasterNames({
					projectId: target.projectId,
					oldProjectName: oldProjName,
					newProjectName: nextProjName,
					oldCityName: oldCityName,
					newCityName: nextCity,
					oldSiteName: oldSiteName,
					newSiteName: nextSite
				});
			}

			var matchedProj = findProjectByNameOrId(nextProjName);
			target.projectId = matchedProj ? matchedProj.id : target.projectId;
			target.projectName = nextProjName;
			target.cityName = nextCity;
			target.siteName = nextSite;
			target.latitude = nextLat;
			target.longitude = nextLng;
			target.mapUrl = nextMapUrl;
			target.locationNote = nextNote;
			target.captureDate = nextDate;
			target.captureTime = nextTime;
			target.photoUrl = nextPhoto;
			target.updatedAt = getNowTimestamp();

			if (!writeList(KEYS.WORK_REPORTS, allReports)) return;

			var editInst = bootstrap.Modal.getInstance(document.getElementById('upEditPhotoModal'));
			if (editInst) editInst.hide();

			populateProjectDropdowns();
			populateFilterCityDropdown();
			renderRecords();

			var toastMsg = updatedFields.length
				? ('Updated #' + target.workId + ': ' + updatedFields.join(', '))
				: ('Saved #' + target.workId + ' (no changes)');
			if (syncedMasterFields.length) {
				toastMsg += ' (Synced to Superadmin)';
			}
			showToast(toastMsg);
		});

		document.getElementById('uvEditFromModalBtn').addEventListener('click', function () {
			if (!activeViewRecordId) return;
			var inst = bootstrap.Modal.getInstance(document.getElementById('upViewPhotoModal'));
			if (inst) inst.hide();
			window.editUploadPhoto(activeViewRecordId);
		});

		// Table / Gallery Switcher
		document.getElementById('upTableViewBtn').addEventListener('click', function () {
			viewMode = 'TABLE';
			this.classList.add('active');
			document.getElementById('upGridViewBtn').classList.remove('active');
			renderRecords();
		});
		document.getElementById('upGridViewBtn').addEventListener('click', function () {
			viewMode = 'GALLERY';
			this.classList.add('active');
			document.getElementById('upTableViewBtn').classList.remove('active');
			renderRecords();
		});

		// Filters & Pagination
		document.getElementById('upSearch').addEventListener('input', function () { currentPage = 1; renderRecords(); });
		document.getElementById('upFilterProject').addEventListener('change', function () {
			currentPage = 1;
			populateFilterCityDropdown();
			renderRecords();
		});
		document.getElementById('upFilterCity').addEventListener('change', function () { currentPage = 1; renderRecords(); });
		document.getElementById('upFilterDate').addEventListener('change', function () { currentPage = 1; renderRecords(); });
		document.getElementById('upClearFilterBtn').addEventListener('click', function () {
			document.getElementById('upSearch').value = '';
			document.getElementById('upFilterProject').value = 'ALL';
			document.getElementById('upFilterDate').value = '';
			populateFilterCityDropdown();
			document.getElementById('upFilterCity').value = 'ALL';
			currentPage = 1;
			renderRecords();
		});

		document.getElementById('upPrevPageBtn').addEventListener('click', function () {
			if (currentPage > 1) { currentPage--; renderRecords(); }
		});
		document.getElementById('upNextPageBtn').addEventListener('click', function () {
			currentPage++;
			renderRecords();
		});

		document.getElementById('upConfirmDeleteBtn').addEventListener('click', function () {
			if (pendingDeleteId !== null) {
				allReports = allReports.filter(function (r) {
					return String(r.id || r.workId) !== String(pendingDeleteId);
				});
				pendingDeleteId = null;
				writeList(KEYS.WORK_REPORTS, allReports);
				var inst = bootstrap.Modal.getInstance(document.getElementById('upDeleteModal'));
				if (inst) inst.hide();
				populateFilterCityDropdown();
				renderRecords();
				showToast('Photo record deleted');
			}
		});

		window.addEventListener('storage', function (e) {
			if (Object.values(KEYS).indexOf(e.key) !== -1) {
				allReports = readList(KEYS.WORK_REPORTS, []);
				populateProjectDropdowns();
				populateFilterCityDropdown();
				renderRecords();
			}
		});
	});
})();
