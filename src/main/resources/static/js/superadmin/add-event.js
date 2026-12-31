(function () {
	var API_BASE = '/api/superadmin/events';
	var EVENTS_CACHE_KEY = 'zielotech_events_cache_v1';
	var PHONE_REGEX = /^(?:\+91|91)?[6-9]\d{9}$/;
	var CODE_REGEX = /^[A-Za-z0-9_-]{3,24}$/;

	var existingEvents = [];
	var toastTimer = null;

	function getAuthHeaders(isJson) {
		var headers = {};
		var token = sessionStorage.getItem('accessToken');
		if (token) headers['Authorization'] = 'Bearer ' + token;
		if (isJson) headers['Content-Type'] = 'application/json';
		return headers;
	}

	function handleUnauthorized(response) {
		if (response.status === 401) {
			sessionStorage.clear();
			window.location.replace('/login');
			return true;
		}
		return false;
	}

	function showToast(msg) {
		var wrap = document.getElementById('aeToastWrap');
		var label = document.getElementById('aeToastMsg');
		if (!wrap || !label) return;
		label.textContent = msg;
		wrap.classList.remove('d-none');
		clearTimeout(toastTimer);
		toastTimer = setTimeout(function () { wrap.classList.add('d-none'); }, 3000);
	}

	function generateNextEventCode() {
		var year = new Date().getFullYear();
		var prefix = 'EVT-' + year + '-';
		var maxSeq = 0;
		existingEvents.forEach(function (e) {
			var code = (e.eventCode || '').toUpperCase();
			if (code.indexOf(prefix) === 0) {
				var num = parseInt(code.substring(prefix.length), 10);
				if (!isNaN(num) && num > maxSeq) maxSeq = num;
			}
		});
		return prefix + String(maxSeq + 1).padStart(3, '0');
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

	function validateEventName() {
		var inputEl = document.getElementById('addEventName');
		var val = inputEl.value.trim();
		if (val.length < 3) {
			return setFieldValidity(inputEl, 'addEventNameError', false, 'Event Name must be at least 3 characters.');
		}
		var dup = existingEvents.some(function (e) {
			return (e.eventName || '').toLowerCase() === val.toLowerCase();
		});
		if (dup) {
			return setFieldValidity(inputEl, 'addEventNameError', false, 'An event with this name already exists.');
		}
		return setFieldValidity(inputEl, 'addEventNameError', true, '');
	}

	function validateEventCode() {
		var inputEl = document.getElementById('addEventCode');
		var val = inputEl.value.trim().toUpperCase();
		if (!val || !CODE_REGEX.test(val)) {
			return setFieldValidity(inputEl, 'addEventCodeError', false, 'Use 3-24 chars (A-Z, 0-9, -, _).');
		}
		var dup = existingEvents.some(function (e) {
			return (e.eventCode || '').toUpperCase() === val;
		});
		if (dup) {
			return setFieldValidity(inputEl, 'addEventCodeError', false, 'This Event Code is already used.');
		}
		return setFieldValidity(inputEl, 'addEventCodeError', true, '');
	}

	function validateOptionalContact() {
		var inputEl = document.getElementById('addContactNo');
		var raw = inputEl.value.trim();
		if (!raw) {
			inputEl.classList.remove('is-valid', 'is-invalid');
			return true;
		}
		var cleaned = raw.replace(/[\s\-]/g, '');
		return setFieldValidity(inputEl, 'addContactNoError', PHONE_REGEX.test(cleaned), 'Enter a valid 10-digit mobile number.');
	}

	function clearValidation() {
		['addEventName', 'addEventCode', 'addContactNo'].forEach(function (id) {
			var el = document.getElementById(id);
			if (el) el.classList.remove('is-valid', 'is-invalid');
		});
	}

	async function loadExistingEvents() {
		try {
			var response = await fetch(API_BASE, {
				method: 'GET',
				headers: getAuthHeaders(false),
				credentials: 'same-origin'
			});
			if (handleUnauthorized(response)) return;
			var result = await response.json();
			if (response.ok && result.success && result.data && Array.isArray(result.data.events)) {
				existingEvents = result.data.events;
				try { localStorage.setItem(EVENTS_CACHE_KEY, JSON.stringify(existingEvents)); } catch (e) { /* ignore */ }
			}
		} catch (e) {
			try {
				var cached = JSON.parse(localStorage.getItem(EVENTS_CACHE_KEY) || '[]');
				if (Array.isArray(cached)) existingEvents = cached;
			} catch (err) { /* ignore */ }
		}

		var codeInput = document.getElementById('addEventCode');
		if (!codeInput.value.trim()) {
			codeInput.value = generateNextEventCode();
		}
	}

	document.addEventListener('DOMContentLoaded', function () {
		var toastEl = document.getElementById('aeToastWrap');
		if (toastEl) document.body.appendChild(toastEl);

		loadExistingEvents();

		document.getElementById('addEventName').addEventListener('input', validateEventName);
		document.getElementById('addEventCode').addEventListener('input', function () {
			this.value = this.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '');
			validateEventCode();
		});
		document.getElementById('addContactNo').addEventListener('input', function () {
			this.value = this.value.replace(/[^0-9+\-\s]/g, '');
			validateOptionalContact();
		});

		document.getElementById('aeResetBtn').addEventListener('click', function () {
			document.getElementById('addEventForm').reset();
			clearValidation();
			document.getElementById('addEventCode').value = generateNextEventCode();
			document.getElementById('aeSuccessBanner').classList.add('d-none');
		});

		document.getElementById('addEventForm').addEventListener('submit', async function (e) {
			e.preventDefault();
			if (!validateEventName() || !validateEventCode() || !validateOptionalContact()) return;

			var saveBtn = document.getElementById('aeSaveBtn');
			saveBtn.disabled = true;

			var payload = {
				eventName: document.getElementById('addEventName').value.trim(),
				eventCode: document.getElementById('addEventCode').value.trim().toUpperCase(),
				coordinator: document.getElementById('addCoordinator').value.trim(),
				contactNo: document.getElementById('addContactNo').value.trim(),
				status: document.getElementById('addEventStatus').value,
				description: document.getElementById('addDescription').value.trim()
			};

			try {
				var response = await fetch(API_BASE, {
					method: 'POST',
					headers: getAuthHeaders(true),
					credentials: 'same-origin',
					body: JSON.stringify(payload)
				});
				if (handleUnauthorized(response)) return;

				var result = await response.json();
				if (!response.ok || !result.success) {
					var msg = (result && result.message) ? result.message : 'Failed to create event.';
					var lower = msg.toLowerCase();
					if (lower.includes('name')) setFieldValidity(document.getElementById('addEventName'), 'addEventNameError', false, msg);
					else if (lower.includes('code')) setFieldValidity(document.getElementById('addEventCode'), 'addEventCodeError', false, msg);
					else if (lower.includes('contact') || lower.includes('mobile')) setFieldValidity(document.getElementById('addContactNo'), 'addContactNoError', false, msg);
					else alert(msg);
					return;
				}

				await loadExistingEvents();
				var created = (result.data && (result.data.event || result.data))
					|| existingEvents.find(function (ev) { return (ev.eventCode || '').toUpperCase() === payload.eventCode; });

				document.getElementById('addEventForm').reset();
				clearValidation();
				document.getElementById('addEventCode').value = generateNextEventCode();

				var banner = document.getElementById('aeSuccessBanner');
				document.getElementById('aeSuccessText').textContent = '"' + payload.eventName + '" (' + payload.eventCode + ') created successfully.';
				var openBtn = document.getElementById('aeGoDetailsBtn');
				openBtn.href = (created && created.id)
					? ('/superadmin/events/view?id=' + encodeURIComponent(created.id))
					: '/superadmin/events';

				banner.classList.remove('d-none');
				banner.classList.add('d-flex');
				showToast('Event "' + payload.eventName + '" saved');
			} catch (err) {
				console.error('Create event failed:', err);
				alert('Unable to connect to server. Please try again.');
			} finally {
				saveBtn.disabled = false;
			}
		});
	});
})();
