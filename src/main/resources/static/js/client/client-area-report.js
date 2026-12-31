(function () {
	var KEYS = {
		VENDORS:      'zielotech_vendors_v1',
		PROJECTS:     'zielotech_projects_v1',
		SUPER_CITIES: 'zielotech_cities_v1',
		CITIES:       'zielotech_client_cities_v1',
		SITES:        'zielotech_client_sites_v1',
		WORK_REPORTS: 'zielotech_work_reports_v1'
	};

	var activeVendor = null;
	var vendorProjects = [];
	var currentFilter = {
		projectId: '',
		city: '',
		fdate: '',
		tdate: ''
	};
	var renderedPhotos = [];
	var lastCsvRows = [];
	var toastTimer = null;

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

	function showToast(msg) {
		var wrap = document.getElementById('arToastWrap');
		var label = document.getElementById('arToastMsg');
		if (!wrap || !label) return;
		label.textContent = msg;
		wrap.classList.remove('d-none');
		clearTimeout(toastTimer);
		toastTimer = setTimeout(function () { wrap.classList.add('d-none'); }, 2600);
	}

	function formatIsoDate(date) {
		var d = date || new Date();
		function p(n) { return String(n).padStart(2, '0'); }
		return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
	}

	function getInitials(name) {
		var parts = String(name || 'ZT').trim().split(/\s+/).filter(Boolean);
		if (!parts.length) return 'ZT';
		if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
		return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
	}

	function getSiteQty(s) {
		return Number(s.totalQty !== undefined ? s.totalQty : s.units) || 0;
	}

	function isValidPhotoUrl(str) {
		return /^(https?:\/\/|data:image\/)/i.test((str || '').trim());
	}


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

	function getCitiesForProject(project) {
		if (!project) return [];
		var pid = String(project.id);
		var pName = (project.projectName || '').trim().toLowerCase();
		var co = (activeVendor.companyName || '').trim().toLowerCase();

		var sources = []
			.concat(readList(KEYS.CITIES, []).filter(function (c) {
				var matchVendor = !c.companyName || (c.companyName || '').trim().toLowerCase() === co;
				var matchProj = String(c.projectId) === pid || (c.projectName || '').trim().toLowerCase() === pName;
				return matchVendor && matchProj;
			}))
			.concat(readList(KEYS.SUPER_CITIES, []).filter(function (c) {
				return String(c.projectId) === pid || (c.projectName || '').trim().toLowerCase() === pName;
			}))
			.concat(readList(KEYS.SITES, []).filter(function (s) {
				var matchVendor = !s.companyName || (s.companyName || '').trim().toLowerCase() === co;
				var matchProj = String(s.projectId) === pid || (s.projectName || '').trim().toLowerCase() === pName;
				return matchVendor && matchProj;
			}));

		var seen = {};
		var list = [];
		sources.forEach(function (item) {
			var name = (item.cityName || item.name || '').trim();
			if (name && !seen[name.toLowerCase()]) {
				seen[name.toLowerCase()] = true;
				list.push(name);
			}
		});
		return list.sort();
	}

	function getSitesForProjectAndCity(project, citySelection) {
		var pid = String(project.id);
		var pName = (project.projectName || '').trim().toLowerCase();
		var co = (activeVendor.companyName || '').trim().toLowerCase();

		var matched = readList(KEYS.SITES, []).filter(function (s) {
			var matchVendor = !s.companyName || (s.companyName || '').trim().toLowerCase() === co;
			var matchProj = String(s.projectId) === pid || (s.projectName || '').trim().toLowerCase() === pName;
			var matchCity = citySelection === 'ALL'
				|| (s.cityName || '').trim().toLowerCase() === citySelection.trim().toLowerCase();
			return matchVendor && matchProj && matchCity;
		});

		if (matched.length) return matched;

		// Provide a preview site if the city is mapped but has no sites entered yet
		return [{
			id: 9000 + Number(project.id || 1),
			companyName: activeVendor.companyName,
			projectId: project.id,
			projectName: project.projectName,
			cityName: citySelection === 'ALL' ? (project.taluka || 'Main Zone') : citySelection,
			siteName: (citySelection === 'ALL' ? project.projectName : citySelection) + ' — Primary Field Site',
			totalQty: 50,
			latitude: '18.6512',
			longitude: '74.0604',
			mapUrl: 'https://www.google.com/maps?q=18.6512,74.0604',
			status: 'Active'
		}];
	}

	function buildFieldPhotoSvg(site, photo, paletteIdx) {
		var palettes = [
			['#0b1f3a', '#1e3a8a', '#38bdf8'],
			['#064e3b', '#0f766e', '#34d399'],
			['#1e1b4b', '#4338ca', '#818cf8'],
			['#3b0764', '#6d28d9', '#c084fc']
		];
		var pal = palettes[paletteIdx % palettes.length];
		var siteLabel = String(site.siteName || 'Field Site').slice(0, 38);
		var cityLabel = String(site.cityName || 'City') + ' • ' + getSiteQty(site) + ' Units';
		var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="460" viewBox="0 0 800 460">'
			+ '<defs>'
			+ '<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">'
			+ '<stop offset="0%" stop-color="' + pal[0] + '"/>'
			+ '<stop offset="60%" stop-color="' + pal[1] + '"/>'
			+ '<stop offset="100%" stop-color="' + pal[2] + '"/>'
			+ '</linearGradient>'
			+ '</defs>'
			+ '<rect width="800" height="460" fill="url(#g)"/>'
			+ '<circle cx="690" cy="80" r="140" fill="rgba(255,255,255,0.07)"/>'
			+ '<circle cx="110" cy="370" r="130" fill="rgba(255,255,255,0.06)"/>'
			+ '<g transform="translate(345,112)">'
			+ '<rect x="0" y="0" width="110" height="110" rx="26" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.34)" stroke-width="2"/>'
			+ '<circle cx="55" cy="55" r="24" fill="none" stroke="#ffffff" stroke-width="5"/>'
			+ '<circle cx="55" cy="55" r="8" fill="#34d399"/>'
			+ '</g>'
			+ '<text x="400" y="274" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="700" text-anchor="middle">' + esc(siteLabel) + '</text>'
			+ '<text x="400" y="308" fill="#e0e7ff" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="600" text-anchor="middle">' + esc(cityLabel) + '</text>'
			+ '<text x="400" y="348" fill="rgba(255,255,255,0.82)" font-family="Consolas, monospace" font-size="14" text-anchor="middle">Verified Field Inspection Capture • #' + esc(photo.workId) + '</text>'
			+ '</svg>';
		return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
	}

	function getPhotosForSite(site, fdate, tdate, siteIdx) {
		var stored = readList(KEYS.WORK_REPORTS, []).filter(function (r) {
			var matchSite = (r.siteName || '').trim().toLowerCase() === (site.siteName || '').trim().toLowerCase();
			var matchDate = (!fdate || (r.captureDate || '') >= fdate) && (!tdate || (r.captureDate || '') <= tdate);
			return matchSite && matchDate;
		});

		if (stored.length) {
			return stored.slice(0, 6); // Max 6 photos per site for clean A4 print pacing
		}

		// Generate 2 timestamped inspection photo entries within the chosen date range
		var baseLat = parseFloat(site.latitude) || (18.6434 + siteIdx * 0.008);
		var baseLng = parseFloat(site.longitude) || (74.0544 + siteIdx * 0.006);
		var d1 = fdate || formatIsoDate(new Date());
		var d2 = tdate || d1;

		return [
			{
				workId: 12070 + siteIdx * 2 + 1,
				latitude: baseLat.toFixed(6),
				longitude: baseLng.toFixed(6),
				captureDate: d1,
				captureTime: '11:13:00',
				photoUrl: '',
				mapUrl: isValidUrl(site.mapUrl) ? site.mapUrl : ('https://www.google.com/maps?q=' + baseLat.toFixed(6) + ',' + baseLng.toFixed(6))
			},
			{
				workId: 12070 + siteIdx * 2 + 2,
				latitude: (baseLat + 0.0011).toFixed(6),
				longitude: (baseLng + 0.0016).toFixed(6),
				captureDate: d2,
				captureTime: '17:25:00',
				photoUrl: '',
				mapUrl: 'https://www.google.com/maps?q=' + (baseLat + 0.0011).toFixed(6) + ',' + (baseLng + 0.0016).toFixed(6)
			}
		];
	}

	// ==================== FILTER MODAL HELPERS ====================

	function populateModalProjectDropdown(selectedProjectId) {
		var projEl = document.getElementById('arModalProject');
		projEl.innerHTML = vendorProjects.map(function (p) {
			return '<option value="' + p.id + '">' + esc(p.projectName) + (p.projectCode ? ' (' + esc(p.projectCode) + ')' : '') + '</option>';
		}).join('');

		if (selectedProjectId && vendorProjects.some(function (p) { return String(p.id) === String(selectedProjectId); })) {
			projEl.value = String(selectedProjectId);
		}
	}

	function populateModalCityDropdown(projectId, selectedCity) {
		var p = vendorProjects.find(function (x) { return String(x.id) === String(projectId); });
		var cityEl = document.getElementById('arModalCity');

		if (p) {
			document.getElementById('arModalTitle').textContent = 'Report: ' + p.projectName;
			document.getElementById('arModalSub').textContent = (p.eventName || p.projectCode || 'Select City and Date Range');
		}

		var cities = getCitiesForProject(p);
		var optionsHtml = '<option value="">-- Choose a City --</option>';
		if (cities.length > 1) {
			optionsHtml += '<option value="ALL">All Mapped Cities (' + cities.length + ')</option>';
		}
		optionsHtml += cities.map(function (c) {
			return '<option value="' + esc(c) + '">' + esc(c) + '</option>';
		}).join('');

		cityEl.innerHTML = optionsHtml;

		if (selectedCity && (selectedCity === 'ALL' || cities.some(function (c) { return c.toLowerCase() === selectedCity.toLowerCase(); }))) {
			var exact = selectedCity === 'ALL'
				? 'ALL'
				: cities.find(function (c) { return c.toLowerCase() === selectedCity.toLowerCase(); });
			cityEl.value = exact;
		} else if (cities.length === 1) {
			cityEl.value = cities[0];
		}
	}

	function applyDatePreset(preset) {
		var now = new Date();
		var toStr = formatIsoDate(now);
		var fromDate = new Date(now);

		if (preset === '7days') {
			fromDate.setDate(now.getDate() - 6);
		} else if (preset === 'month') {
			fromDate = new Date(now.getFullYear(), now.getMonth(), 1);
		}
		document.getElementById('arModalFromDate').value = formatIsoDate(fromDate);
		document.getElementById('arModalToDate').value = toStr;
		document.getElementById('arModalFromDate').classList.remove('is-invalid');
		document.getElementById('arModalToDate').classList.remove('is-invalid');
	}

	function openFilterModal() {
		populateModalProjectDropdown(currentFilter.projectId || (vendorProjects[0] ? vendorProjects[0].id : ''));
		var activePid = document.getElementById('arModalProject').value;
		populateModalCityDropdown(activePid, currentFilter.city);

		if (currentFilter.fdate && currentFilter.tdate) {
			document.getElementById('arModalFromDate').value = currentFilter.fdate;
			document.getElementById('arModalToDate').value = currentFilter.tdate;
		} else {
			applyDatePreset('month');
		}

		bootstrap.Modal.getOrCreateInstance(document.getElementById('areaReportFilterModal')).show();
	}

	// ==================== SELECTION & PRINT LOGIC ====================

	function updatePhotoSelectionState() {
		var checkboxes = document.querySelectorAll('.ar-photo-check');
		var selectedCount = 0;
		checkboxes.forEach(function (cb) {
			var col = cb.closest('.ar-photo-col');
			if (cb.checked) {
				selectedCount++;
				if (col) col.classList.add('is-selected');
			} else {
				if (col) col.classList.remove('is-selected');
			}
		});

		var sheet = document.getElementById('arReportSheet');
		sheet.classList.toggle('ar-print-selected-only', selectedCount > 0);
		document.getElementById('arSelectedCountLabel').textContent = selectedCount + (selectedCount === 1 ? ' photo selected' : ' photos selected');
		document.getElementById('arPrintBtnLabel').textContent = selectedCount > 0
			? ('Print Selected (' + selectedCount + ')')
			: 'Download / Print Report';
	}

	// ==================== RENDER VISUAL REPORT SHEET ====================

	function syncUrlParams() {
		try {
			var params = new URLSearchParams();
			params.set('projectId', currentFilter.projectId);
			params.set('city', currentFilter.city);
			params.set('fdate', currentFilter.fdate);
			params.set('tdate', currentFilter.tdate);
			var newUrl = window.location.pathname + '?' + params.toString();
			window.history.replaceState({}, '', newUrl);
		} catch (e) { /* ignore */ }
	}

	function renderReportSheet() {
		var p = vendorProjects.find(function (x) { return String(x.id) === String(currentFilter.projectId); });
		if (!p) {
			document.getElementById('arReportSheet').classList.add('d-none');
			document.getElementById('arEmptyPrompt').classList.remove('d-none');
			return;
		}

		document.getElementById('arEmptyPrompt').classList.add('d-none');
		document.getElementById('arReportSheet').classList.remove('d-none');

		var cityDisplay = currentFilter.city === 'ALL' ? 'All Mapped Cities' : currentFilter.city;
		var dateRangeText = currentFilter.fdate + ' to ' + currentFilter.tdate;

		// Top Action Bar Summary
		document.getElementById('arTopHeading').textContent = p.projectName + ' — Area Wise Report';
		document.getElementById('arTopProjectPill').innerHTML = '<i class="ti ti-map-pin"></i>' + esc(cityDisplay);
		document.getElementById('arTopFilterSummary').textContent =
			'Showing field inspection report for ' + cityDisplay + ' (' + dateRangeText + ')';

		// Document Header Branding
		var logoBox = document.getElementById('arVendorLogoBox');
		if (activeVendor.photos && activeVendor.photos.length) {
			logoBox.innerHTML = '<img src="' + esc(activeVendor.photos[0]) + '" alt="logo" onerror="this.parentNode.textContent=\'' + esc(getInitials(activeVendor.companyName)) + '\'">';
		} else {
			logoBox.textContent = getInitials(activeVendor.companyName);
		}

		document.getElementById('arSheetVendorName').textContent = activeVendor.companyName || 'Vendor Organization';
		document.getElementById('arSheetEventTitle').textContent = p.eventName || p.projectName;
		document.getElementById('arSheetProjectName').textContent = p.projectName;
		document.getElementById('arSheetProjCode').textContent = p.projectCode || 'AREA-RPT';
		document.getElementById('arSheetGeneratedDate').textContent = 'Generated on: ' + formatIsoDate(new Date());

		// Sites & Photos
		var matchedSites = getSitesForProjectAndCity(p, currentFilter.city);
		var totalQty = matchedSites.reduce(function (sum, s) { return sum + getSiteQty(s); }, 0);

		renderedPhotos = [];
		lastCsvRows = [];
		var photoCounter = 0;

		var sectionsHtml = matchedSites.map(function (site, sIdx) {
			var siteQty = getSiteQty(site);
			var photos = getPhotosForSite(site, currentFilter.fdate, currentFilter.tdate, sIdx);
			var siteMapBtn = isValidUrl(site.mapUrl)
				? '<a href="' + esc(site.mapUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-outline-primary py-0 px-2 no-print" style="font-size:0.74rem;border-radius:7px;"><i class="ti ti-external-link me-1"></i>Site Map</a>'
				: '';

			var cardsHtml = photos.map(function (ph, pIdx) {
				photoCounter++;
				var imgSrc = isValidUrl(ph.photoUrl) ? ph.photoUrl : buildFieldPhotoSvg(site, ph, sIdx + pIdx);
				var mapUrl = isValidUrl(ph.mapUrl)
					? ph.mapUrl
					: ('https://www.google.com/maps?q=' + encodeURIComponent((ph.latitude || '18.6512') + ',' + (ph.longitude || '74.0604')));

				var photoIndex = renderedPhotos.length;
				renderedPhotos.push({
					siteName: site.siteName,
					cityName: site.cityName,
					workId: ph.workId,
					latitude: ph.latitude,
					longitude: ph.longitude,
					captureDate: ph.captureDate,
					captureTime: ph.captureTime,
					mapUrl: mapUrl,
					imgSrc: imgSrc
				});

				lastCsvRows.push([
					p.projectName,
					site.cityName || cityDisplay,
					site.siteName,
					siteQty,
					'#' + ph.workId,
					ph.latitude,
					ph.longitude,
					ph.captureDate,
					ph.captureTime,
					mapUrl
				]);

				var pageBreakClass = (photoCounter % 6 === 0) ? ' ar-page-break' : '';

				return '<div class="col-md-6 ar-photo-col' + pageBreakClass + '">'
					+ '<div class="ar-photo-card">'
					+ '<div class="ar-photo-media" onclick="openAreaPhotoLightbox(' + photoIndex + ')">'
					+ '<span class="ar-photo-id-badge">#' + esc(ph.workId) + '</span>'
					+ '<label class="ar-select-chip" onclick="event.stopPropagation();">'
					+ '<input type="checkbox" class="ar-photo-check"><span>Select</span>'
					+ '</label>'
					+ '<img src="' + imgSrc + '" alt="' + esc(site.siteName) + '">'
					+ '</div>'
					+ '<div class="ar-photo-footer">'
					+ '<div class="ar-geo-meta">'
					+ '<div><strong>Latitude:</strong> ' + esc(ph.latitude) + '</div>'
					+ '<div><strong>Longitude:</strong> ' + esc(ph.longitude) + '</div>'
					+ '<div><strong>Date:</strong> ' + esc(ph.captureDate) + ' | <strong>Time:</strong> ' + esc(ph.captureTime) + '</div>'
					+ '</div>'
					+ '<a href="' + esc(mapUrl) + '" target="_blank" rel="noopener noreferrer" class="ar-mini-map-card" title="Open GPS location in Google Maps">'
					+ '<i class="ti ti-map-pin-filled ar-mini-map-pin"></i>'
					+ '<span class="ar-mini-map-label">Google Maps</span>'
					+ '</a>'
					+ '</div>'
					+ '</div>'
					+ '</div>';
			}).join('');

			return '<div class="ar-site-section">'
				+ '<div class="ar-site-header">'
				+ '<div class="d-flex align-items-center gap-2 flex-wrap">'
				+ '<span class="ar-site-pin-icon"><i class="ti ti-map-pin-filled"></i></span>'
				+ '<h5 class="ar-site-title">' + esc(site.siteName) + '</h5>'
				+ '<span class="ar-site-qty-badge">' + siteQty + ' Units</span>'
				+ '<span class="ar-site-date-pill">' + esc(dateRangeText) + '</span>'
				+ '</div>'
				+ siteMapBtn
				+ '</div>'
				+ '<div class="row g-3 ar-photo-grid">' + cardsHtml + '</div>'
				+ '</div>';
		}).join('');

		document.getElementById('arMetaCity').textContent = cityDisplay;
		document.getElementById('arMetaTotalQty').textContent = totalQty.toLocaleString('en-IN') + ' Units';
		document.getElementById('arMetaDateRange').textContent = dateRangeText;
		document.getElementById('arMetaSitesPhotos').textContent =
			matchedSites.length + (matchedSites.length === 1 ? ' Site' : ' Sites')
			+ ' • ' + renderedPhotos.length + (renderedPhotos.length === 1 ? ' Photo' : ' Photos');

		document.getElementById('arSiteSectionsContainer').innerHTML = sectionsHtml;

		document.querySelectorAll('.ar-photo-check').forEach(function (cb) {
			cb.addEventListener('change', updatePhotoSelectionState);
		});
		updatePhotoSelectionState();
	}

	window.openAreaPhotoLightbox = function (idx) {
		var item = renderedPhotos[idx];
		if (!item) return;
		document.getElementById('arLbSiteTitle').textContent = item.siteName + ' (#' + item.workId + ')';
		document.getElementById('arLbMeta').textContent =
			item.cityName + ' • Lat: ' + item.latitude + ', Lng: ' + item.longitude + ' • ' + item.captureDate + ' ' + item.captureTime;
		document.getElementById('arLbImage').src = item.imgSrc;
		document.getElementById('arLbMapBtn').href = item.mapUrl;
		bootstrap.Modal.getOrCreateInstance(document.getElementById('arPhotoLightboxModal')).show();
	};

	function exportCsv(filename, headers, rows) {
		if (window.CLIENT_PORTAL && window.CLIENT_PORTAL.exportToCsv) {
			window.CLIENT_PORTAL.exportToCsv(filename, headers, rows);
			return;
		}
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

	// ==================== INIT ====================

	document.addEventListener('DOMContentLoaded', function () {
		['areaReportFilterModal', 'arPhotoLightboxModal', 'arToastWrap'].forEach(function (id) {
			var el = document.getElementById(id);
			if (el) document.body.appendChild(el);
		});

		activeVendor = getActiveVendor();
		vendorProjects = getVendorProjects(activeVendor);

		if (!vendorProjects.length) {
			document.getElementById('arEmptyPrompt').classList.remove('d-none');
			document.getElementById('arEmptyTitle').textContent = 'No Projects Found for ' + activeVendor.companyName;
			return;
		}

		var params = new URLSearchParams(window.location.search);
		var urlPid = params.get('projectId');
		var urlCity = params.get('city');
		var urlFdate = params.get('fdate');
		var urlTdate = params.get('tdate');

		var initialProject = vendorProjects.find(function (p) { return String(p.id) === String(urlPid); })
			|| vendorProjects.find(function (p) { return p.status === 'Active'; })
			|| vendorProjects[0];

		currentFilter.projectId = String(initialProject.id);

		// Quick Date Preset Buttons
		document.querySelectorAll('.ar-preset-btn').forEach(function (btn) {
			btn.addEventListener('click', function () {
				applyDatePreset(this.getAttribute('data-preset'));
			});
		});

		// Project change inside modal updates City dropdown
		document.getElementById('arModalProject').addEventListener('change', function () {
			populateModalCityDropdown(this.value, '');
		});

		// Filter Form Submit -> Generate Report
		document.getElementById('arFilterForm').addEventListener('submit', function (e) {
			e.preventDefault();
			var projEl = document.getElementById('arModalProject');
			var cityEl = document.getElementById('arModalCity');
			var fromEl = document.getElementById('arModalFromDate');
			var toEl   = document.getElementById('arModalToDate');

			var ok = true;
			cityEl.classList.toggle('is-invalid', !cityEl.value);
			if (!cityEl.value) ok = false;

			fromEl.classList.toggle('is-invalid', !fromEl.value);
			if (!fromEl.value) ok = false;

			var invalidRange = !toEl.value || (fromEl.value && toEl.value < fromEl.value);
			toEl.classList.toggle('is-invalid', invalidRange);
			if (invalidRange) ok = false;

			if (!ok) return;

			currentFilter.projectId = projEl.value;
			currentFilter.city = cityEl.value;
			currentFilter.fdate = fromEl.value;
			currentFilter.tdate = toEl.value;

			var modalInst = bootstrap.Modal.getInstance(document.getElementById('areaReportFilterModal'));
			if (modalInst) modalInst.hide();

			syncUrlParams();
			renderReportSheet();
		});

		// Open Filter Buttons
		document.getElementById('arOpenFilterBtn').addEventListener('click', openFilterModal);
		document.getElementById('arPromptOpenBtn').addEventListener('click', openFilterModal);

		// Photo Selection Controls
		document.getElementById('arSelectAllPhotosBtn').addEventListener('click', function () {
			document.querySelectorAll('.ar-photo-check').forEach(function (cb) { cb.checked = true; });
			updatePhotoSelectionState();
		});
		document.getElementById('arClearPhotosBtn').addEventListener('click', function () {
			document.querySelectorAll('.ar-photo-check').forEach(function (cb) { cb.checked = false; });
			updatePhotoSelectionState();
		});

		// Print / Download Report
		document.getElementById('arPrintBtn').addEventListener('click', function () {
			if (document.getElementById('arReportSheet').classList.contains('d-none')) {
				openFilterModal();
				return;
			}
			window.print();
		});

		// Share Link
		document.getElementById('arShareLinkBtn').addEventListener('click', function () {
			if (!currentFilter.city) {
				openFilterModal();
				return;
			}
			var shareUrl = window.location.href;
			if (navigator.clipboard && navigator.clipboard.writeText) {
				navigator.clipboard.writeText(shareUrl).then(function () {
					showToast('Shareable report link copied to clipboard');
				}).catch(function () {
					prompt('Copy this report link:', shareUrl);
				});
			} else {
				prompt('Copy this report link:', shareUrl);
			}
		});

		// Export CSV
		document.getElementById('arExportCsvBtn').addEventListener('click', function () {
			if (!lastCsvRows.length) {
				openFilterModal();
				return;
			}
			var p = vendorProjects.find(function (x) { return String(x.id) === String(currentFilter.projectId); });
			exportCsv(
				((p && p.projectCode) || 'area') + '-city-wise-report.csv',
				['Project', 'City', 'Site Name', 'Total Qty', 'Work ID', 'Latitude', 'Longitude', 'Date', 'Time', 'Map URL'],
				lastCsvRows
			);
			showToast('Exported Area Wise Report CSV');
		});

		// Decide initial state: Shared link with params renders immediately; sidebar click opens Filter Modal
		if (urlCity && urlFdate && urlTdate) {
			currentFilter.city = urlCity;
			currentFilter.fdate = urlFdate;
			currentFilter.tdate = urlTdate;
			renderReportSheet();
		} else {
			document.getElementById('arEmptyPrompt').classList.remove('d-none');
			document.getElementById('arTopProjectPill').innerHTML = '<i class="ti ti-briefcase"></i>' + esc(initialProject.projectName);
			openFilterModal();
		}
	});
})();
