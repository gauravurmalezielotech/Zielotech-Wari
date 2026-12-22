var PHONE_REGEX = /^(?:\+91|91)?[6-9]\d{9}$/;
var EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
var INDIA_PIN_REGEX = /^[1-9]\d{5}$/;
var URL_REGEX = /^(https?:\/\/)?([\w\-]+\.)+[a-zA-Z]{2,}(\/\S*)?$/;

var DEFAULT_MASTER_LOGO = '/assets/img/logo-zielotech.png';
var MAX_LOGO_BYTES = 5 * 1024 * 1024; // 5 MB

var activeDevices = [
	{ id: 1, device: 'Chrome 131 on Windows 11', location: 'Pune, Maharashtra', ip: '103.48.192.14', lastActive: 'Active Now', current: true },
	{ id: 2, device: 'Edge on Windows Laptop',   location: 'Pimpri-Chinchwad, IN', ip: '103.48.194.82', lastActive: '2 hours ago', current: false },
	{ id: 3, device: 'Android Mobile App',       location: 'Pune, Maharashtra', ip: '152.58.11.49',  lastActive: 'Yesterday, 6:15 PM', current: false }
];

var companySnapshot = {};
var hasCustomDarkOverride = false;

document.addEventListener('DOMContentLoaded', function () {
	[
		'change-password-modal', 'two-fa-modal', 'phone-verify-modal',
		'email-verify-modal', 'session-policy-modal', 'devices-modal',
		'deactivate-account-modal', 'google-captcha', 'google-analytics',
		'configure-google-map', 'google-adsense'
	].forEach(function (id) {
		var el = document.getElementById(id);
		if (el) document.body.appendChild(el);
	});

	updateSecurityScore();
	renderDevicesTable();
	initCompanyBranding();
	initAppearanceSettings();


	// Support deep-linking via ?tab=company or ?tab=integrations
/*	var params = new URLSearchParams(window.location.search);
	var initialTab = params.get('tab');
	if (initialTab === 'company' || initialTab === 'integrations') {
		switchSettingsTab(initialTab);
	}
	if (initialTab === 'company' || initialTab === 'appearance' || initialTab === 'integrations') {
		switchSettingsTab(initialTab);
	}*/
	var params = new URLSearchParams(window.location.search);
	var initialTab = params.get('tab');
	if (initialTab === 'company' || initialTab === 'appearance' || initialTab === 'integrations') {
		switchSettingsTab(initialTab);
	}


	// Keep Security Captcha toggle and Integrations Captcha toggle in sync
	var secCaptcha = document.getElementById('toggleCaptchaSecurity');
	var intCaptcha = document.getElementById('intCaptchaToggle');

	secCaptcha.addEventListener('change', function () {
		intCaptcha.checked = this.checked;
		updateSecurityScore();
		showSettingsAlert('Google reCAPTCHA protection ' + (this.checked ? 'enabled.' : 'disabled.'));
	});
	intCaptcha.addEventListener('change', function () {
		secCaptcha.checked = this.checked;
		updateSecurityScore();
	});

	document.getElementById('toggle2FA').addEventListener('change', function () {
		updateSecurityScore();
		showSettingsAlert('Two-Factor Authentication ' + (this.checked ? 'enabled.' : 'disabled.'));
	});

	// Password Strength Meter & Form Submit
	document.getElementById('newPwd').addEventListener('input', updatePasswordStrength);
	document.getElementById('changePasswordForm').addEventListener('submit', function (e) {
		e.preventDefault();
		if (!validateChangePassword()) return;

		var now = new Date();
		var formatted = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
			+ ', ' + now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

		document.getElementById('lastPwdChangedText').textContent = formatted;
		this.reset();
		clearChangePasswordState();
		bootstrap.Modal.getInstance(document.getElementById('change-password-modal')).hide();
		showSettingsAlert('Password updated successfully.');
	});

	// 2FA Configure Submit
	document.getElementById('twoFaForm').addEventListener('submit', function (e) {
		e.preventDefault();
		var method = document.getElementById('twoFaMethodSelect').value;
		document.getElementById('twoFaMethodBadge').textContent = method;
		document.getElementById('toggle2FA').checked = true;
		updateSecurityScore();
		bootstrap.Modal.getInstance(document.getElementById('two-fa-modal')).hide();
		showSettingsAlert('2FA configured using ' + method + '.');
	});

	// Phone Verification Form
	var secPhone = document.getElementById('secPhoneInput');
	secPhone.addEventListener('input', function () {
		this.value = this.value.replace(/[^0-9+\-\s]/g, '');
		validateSecPhone();
	});
	document.getElementById('phoneVerifyForm').addEventListener('submit', function (e) {
		e.preventDefault();
		if (!validateSecPhone()) return;
		document.getElementById('secVerifiedPhone').textContent = secPhone.value.trim();
		bootstrap.Modal.getInstance(document.getElementById('phone-verify-modal')).hide();
		showSettingsAlert('Verified phone number updated.');
	});

	// Email Verification Form
	var secEmail = document.getElementById('secEmailInput');
	secEmail.addEventListener('input', validateSecEmail);
	document.getElementById('emailVerifyForm').addEventListener('submit', function (e) {
		e.preventDefault();
		if (!validateSecEmail()) return;
		document.getElementById('secVerifiedEmail').textContent = secEmail.value.trim().toLowerCase();
		bootstrap.Modal.getInstance(document.getElementById('email-verify-modal')).hide();
		showSettingsAlert('Verified email address updated.');
	});

	// Session Policy Form
	document.getElementById('sessionPolicyForm').addEventListener('submit', function (e) {
		e.preventDefault();
		var timeout = document.getElementById('sessionTimeoutSelect').value;
		var attempts = document.getElementById('maxAttemptsSelect').value;
		document.getElementById('sessionPolicySummary').innerHTML =
			'Auto-logout after <strong>' + escapeHtml(timeout) + '</strong> &bull; Lock after <strong>' + escapeHtml(attempts) + ' failed attempts</strong>';
		bootstrap.Modal.getInstance(document.getElementById('session-policy-modal')).hide();
		showSettingsAlert('Session & lockout policy saved.');
	});

	// Deactivate Account Confirm
	document.getElementById('confirmDeactivateBtn').addEventListener('click', function () {
		bootstrap.Modal.getInstance(document.getElementById('deactivate-account-modal')).hide();
		showSettingsAlert('Account deactivation request logged.');
	});

	// Integration Forms
	bindIntegrationForm('captchaForm', ['captchaSiteKey', 'captchaSecretKey'], 'google-captcha', 'statusCaptcha', 'intCaptchaToggle', 'Google Captcha');
	bindIntegrationForm('analyticsForm', ['analyticsKey'], 'google-analytics', 'statusAnalytics', 'intAnalyticsToggle', 'Google Analytics');
	bindIntegrationForm('mapForm', ['googleMapId'], 'configure-google-map', 'statusMap', 'intMapToggle', 'Google Map');
	bindIntegrationForm('adsenseForm', ['adsenseCode'], 'google-adsense', 'statusAdsense', 'intAdsenseToggle', 'Google Adsense');
});

// ==================== TAB SWITCHING & SCORE ====================

function switchSettingsTab(tab) {
	var panels = {
		security:     document.getElementById('tabPanelSecurity'),
		company:      document.getElementById('tabPanelCompany'),
		appearance:   document.getElementById('tabPanelAppearance'),
		integrations: document.getElementById('tabPanelIntegrations')
	};
	var navs = {
		security:     document.getElementById('navTabSecurity'),
		company:      document.getElementById('navTabCompany'),
		appearance:   document.getElementById('navTabAppearance'),
		integrations: document.getElementById('navTabIntegrations')
	};

	Object.keys(panels).forEach(function (key) {
		if (!panels[key] || !navs[key]) return;
		if (key === tab) {
			panels[key].classList.remove('d-none');
			navs[key].classList.add('active');
		} else {
			panels[key].classList.add('d-none');
			navs[key].classList.remove('active');
		}
	});
}


function updateSecurityScore() {
	var score = 60;
	if (document.getElementById('toggle2FA').checked) score += 25;
	if (document.getElementById('toggleCaptchaSecurity').checked) score += 15;
	document.getElementById('securityScoreText').textContent = score + '%';
}

// ==================== COMPANY & BRANDING (AUTO-RESIZER) ====================

function initCompanyBranding() {
	bindCompanyValidation();

	// Generate initial standard sizes from the default portal logo
	loadAndResizeMasterLogo(DEFAULT_MASTER_LOGO, false, function () {
		captureCompanySnapshot();
	});

	// Keep mini browser tab title synced with Company Name
	document.getElementById('compName').addEventListener('input', function () {
		var shortTitle = this.value.trim().split(/\s+/)[0] || 'Portal';
		document.getElementById('previewTabTitle').textContent = shortTitle;
	});

	document.getElementById('masterLogoInput').addEventListener('change', handleMasterLogoUpload);
	document.getElementById('darkLogoOverrideInput').addEventListener('change', handleDarkLogoOverride);

	document.getElementById('clearDarkOverrideBtn').addEventListener('click', function () {
		clearDarkLogoOverride();
		// Restore auto-pill dark preview from current header logo
		var currentHeader = document.getElementById('generatedHeaderLogo').value || document.getElementById('previewHeaderLogo').src;
		setDarkLogoDisplay(currentHeader, false);
	});

	document.getElementById('resetMasterLogoBtn').addEventListener('click', function () {
		document.getElementById('masterLogoInput').value = '';
		hideLogoError();
		clearDarkLogoOverride();
		loadAndResizeMasterLogo(DEFAULT_MASTER_LOGO, false);
		updateLogoStatus('Using default logo', 'badge bg-primary-transparent text-primary');
	});

	document.getElementById('cancelCompanyBtn').addEventListener('click', function () {
		restoreCompanySnapshot();
		clearCompanyValidation();
		hideLogoError();
		hideSettingsAlert();
	});

	document.getElementById('companySettingsForm').addEventListener('submit', function (e) {
		e.preventDefault();
		if (!validateCompanyForm()) return;

		// Apply the auto-resized favicon directly to the active browser tab preview
		var faviconData = document.getElementById('generatedFavicon').value;
		if (faviconData) {
			applyLiveFavicon(faviconData);
		}

		// Sync header short title
		var compName = document.getElementById('compName').value.trim();
		document.getElementById('previewTabTitle').textContent = compName.split(/\s+/)[0] || 'Portal';

		captureCompanySnapshot();
		showSettingsAlert('Company info & auto-resized brand assets saved (connect backend endpoint to persist permanently).');
	});
}

function handleMasterLogoUpload(e) {
	hideLogoError();
	var file = e.target.files && e.target.files[0];
	if (!file) return;

	if (!/^image\/(png|jpeg|svg\+xml|webp)$/i.test(file.type)) {
		showLogoError('Please upload a PNG, JPG, SVG, or WebP image file.');
		e.target.value = '';
		return;
	}
	if (file.size > MAX_LOGO_BYTES) {
		showLogoError('Master logo must be 5 MB or smaller.');
		e.target.value = '';
		return;
	}

	var reader = new FileReader();
	reader.onload = function (ev) {
		loadAndResizeMasterLogo(ev.target.result, true);
	};
	reader.readAsDataURL(file);
}

function loadAndResizeMasterLogo(src, showFeedback, onDone) {
	var img = new Image();
	img.onload = function () {
		var srcW = img.naturalWidth || 400;
		var srcH = img.naturalHeight || 120;

		try {
			// 1. Tightly fitted proportional Header Logo (max 220 x 44 px)
			var headerAsset = renderProportionalAsset(img, srcW, srcH, 220, 44);
			document.getElementById('previewHeaderLogo').src = headerAsset.dataUrl;
			document.getElementById('dlHeaderLogo').href = headerAsset.dataUrl;
			document.getElementById('generatedHeaderLogo').value = headerAsset.dataUrl;
			document.getElementById('metaHeaderLogo').textContent = headerAsset.width + ' × ' + headerAsset.height + ' px';

			// 2. Dark Header Preview (only replace if user has no custom white override)
			if (!hasCustomDarkOverride) {
				setDarkLogoDisplay(headerAsset.dataUrl, false);
			}

			// 3. Centered Square Company Icon (192 x 192 px)
			var iconUrl = renderSquareAsset(img, srcW, srcH, 192, 16);
			document.getElementById('previewCompanyIcon').src = iconUrl;
			document.getElementById('dlCompanyIcon').href = iconUrl;
			document.getElementById('generatedIconLogo').value = iconUrl;

			// 4. Centered Browser Favicon (32 x 32 px)
			var faviconUrl = renderSquareAsset(img, srcW, srcH, 32, 2);
			document.getElementById('previewFavicon').src = faviconUrl;
			document.getElementById('previewTabFavicon').src = faviconUrl;
			document.getElementById('dlFavicon').href = faviconUrl;
			document.getElementById('generatedFavicon').value = faviconUrl;

			if (showFeedback) {
				updateLogoStatus('Auto-resized from ' + srcW + ' × ' + srcH + ' px', 'badge bg-success-transparent text-success');
				showSettingsAlert('All 4 brand sizes generated from your master logo.');
			}
		} catch (err) {
			// Safe fallback if canvas export is restricted
			document.getElementById('previewHeaderLogo').src = src;
			document.getElementById('previewCompanyIcon').src = src;
			document.getElementById('previewFavicon').src = src;
			document.getElementById('previewTabFavicon').src = src;
			if (!hasCustomDarkOverride) {
				setDarkLogoDisplay(src, false);
			}
		}

		if (typeof onDone === 'function') onDone();
	};
	img.onerror = function () {
		if (showFeedback) {
			showLogoError('Could not read the selected image file. Please try another PNG or JPG.');
		}
		if (typeof onDone === 'function') onDone();
	};
	img.src = src;
}

function handleDarkLogoOverride(e) {
	hideLogoError();
	var file = e.target.files && e.target.files[0];
	if (!file) return;

	if (!/^image\/(png|svg\+xml|webp)$/i.test(file.type)) {
		showLogoError('Dark logo override should be a transparent PNG, SVG, or WebP.');
		e.target.value = '';
		return;
	}
	if (file.size > MAX_LOGO_BYTES) {
		showLogoError('Dark logo file must be 5 MB or smaller.');
		e.target.value = '';
		return;
	}

	var reader = new FileReader();
	reader.onload = function (ev) {
		var img = new Image();
		img.onload = function () {
			var srcW = img.naturalWidth || 400;
			var srcH = img.naturalHeight || 120;
			try {
				var asset = renderProportionalAsset(img, srcW, srcH, 220, 44);
				setDarkLogoDisplay(asset.dataUrl, true);
			} catch (err) {
				setDarkLogoDisplay(ev.target.result, true);
			}
			showSettingsAlert('Custom dark-mode logo applied.');
		};
		img.src = ev.target.result;
	};
	reader.readAsDataURL(file);
}

function setDarkLogoDisplay(dataUrl, isCustomOverride) {
	hasCustomDarkOverride = isCustomOverride;
	document.getElementById('previewDarkLogo').src = dataUrl;
	document.getElementById('dlDarkLogo').href = dataUrl;
	document.getElementById('generatedDarkLogo').value = dataUrl;

	var backdrop = document.getElementById('darkLogoBackdrop');
	var meta = document.getElementById('metaDarkLogo');
	var clearBtn = document.getElementById('clearDarkOverrideBtn');

	if (isCustomOverride) {
		backdrop.classList.remove('dark-auto-pill');
		meta.textContent = 'Custom white';
		clearBtn.classList.remove('d-none');
	} else {
		backdrop.classList.add('dark-auto-pill');
		meta.textContent = 'Auto pill';
		clearBtn.classList.add('d-none');
	}
}

function clearDarkLogoOverride() {
	hasCustomDarkOverride = false;
	document.getElementById('darkLogoOverrideInput').value = '';
	document.getElementById('clearDarkOverrideBtn').classList.add('d-none');
}

function renderProportionalAsset(img, srcW, srcH, maxW, maxH) {
	var ratio = Math.min(maxW / srcW, maxH / srcH, 1);
	// Upscale very tiny icons only up to maxH if ratio is huge? Keep capped smoothly at maxW x maxH
	var scale = Math.min(maxW / srcW, maxH / srcH);
	var targetW = Math.max(1, Math.round(srcW * (scale > 2 ? 2 : scale)));
	var targetH = Math.max(1, Math.round(srcH * (scale > 2 ? 2 : scale)));

	var canvas = document.createElement('canvas');
	canvas.width = targetW;
	canvas.height = targetH;
	var ctx = canvas.getContext('2d');
	ctx.imageSmoothingEnabled = true;
	ctx.imageSmoothingQuality = 'high';
	ctx.clearRect(0, 0, targetW, targetH);
	ctx.drawImage(img, 0, 0, targetW, targetH);

	return {
		dataUrl: canvas.toDataURL('image/png'),
		width: targetW,
		height: targetH
	};
}

function renderSquareAsset(img, srcW, srcH, size, padding) {
	var canvas = document.createElement('canvas');
	canvas.width = size;
	canvas.height = size;
	var ctx = canvas.getContext('2d');
	ctx.imageSmoothingEnabled = true;
	ctx.imageSmoothingQuality = 'high';
	ctx.clearRect(0, 0, size, size);

	var box = size - padding * 2;
	var ratio = Math.min(box / srcW, box / srcH);
	var drawW = Math.round(srcW * ratio);
	var drawH = Math.round(srcH * ratio);
	var x = Math.round((size - drawW) / 2);
	var y = Math.round((size - drawH) / 2);

	ctx.drawImage(img, x, y, drawW, drawH);
	return canvas.toDataURL('image/png');
}

function applyLiveFavicon(dataUrl) {
	var link = document.querySelector("link[rel*='icon']");
	if (!link) {
		link = document.createElement('link');
		link.rel = 'shortcut icon';
		document.head.appendChild(link);
	}
	link.type = 'image/png';
	link.href = dataUrl;
}

function updateLogoStatus(text, cssClass) {
	var el = document.getElementById('logoUploadStatus');
	el.textContent = text;
	el.className = cssClass;
}

function showLogoError(msg) {
	var el = document.getElementById('logoUploadError');
	el.textContent = msg;
	el.classList.remove('d-none');
}

function hideLogoError() {
	var el = document.getElementById('logoUploadError');
	el.textContent = '';
	el.classList.add('d-none');
}

function captureCompanySnapshot() {
	companySnapshot = {
		compName: document.getElementById('compName').value,
		compEmail: document.getElementById('compEmail').value,
		compPhoneInput: document.getElementById('compPhoneInput').value,
		compWebsite: document.getElementById('compWebsite').value,
		compFax: document.getElementById('compFax').value,
		compAddress: document.getElementById('compAddress').value,
		compCountry: document.getElementById('compCountry').value,
		compState: document.getElementById('compState').value,
		compCity: document.getElementById('compCity').value,
		compPostalCode: document.getElementById('compPostalCode').value,
		headerSrc: document.getElementById('previewHeaderLogo').src,
		headerMeta: document.getElementById('metaHeaderLogo').textContent,
		darkSrc: document.getElementById('previewDarkLogo').src,
		isDarkCustom: hasCustomDarkOverride,
		iconSrc: document.getElementById('previewCompanyIcon').src,
		faviconSrc: document.getElementById('previewFavicon').src,
		statusText: document.getElementById('logoUploadStatus').textContent,
		statusClass: document.getElementById('logoUploadStatus').className
	};
}

function restoreCompanySnapshot() {
	if (!companySnapshot.compName) return;
	document.getElementById('compName').value = companySnapshot.compName;
	document.getElementById('compEmail').value = companySnapshot.compEmail;
	document.getElementById('compPhoneInput').value = companySnapshot.compPhoneInput;
	document.getElementById('compWebsite').value = companySnapshot.compWebsite;
	document.getElementById('compFax').value = companySnapshot.compFax;
	document.getElementById('compAddress').value = companySnapshot.compAddress;
	document.getElementById('compCountry').value = companySnapshot.compCountry;
	document.getElementById('compState').value = companySnapshot.compState;
	document.getElementById('compCity').value = companySnapshot.compCity;
	document.getElementById('compPostalCode').value = companySnapshot.compPostalCode;

	document.getElementById('previewHeaderLogo').src = companySnapshot.headerSrc;
	document.getElementById('dlHeaderLogo').href = companySnapshot.headerSrc;
	document.getElementById('metaHeaderLogo').textContent = companySnapshot.headerMeta;
	setDarkLogoDisplay(companySnapshot.darkSrc, companySnapshot.isDarkCustom);
	document.getElementById('previewCompanyIcon').src = companySnapshot.iconSrc;
	document.getElementById('dlCompanyIcon').href = companySnapshot.iconSrc;
	document.getElementById('previewFavicon').src = companySnapshot.faviconSrc;
	document.getElementById('previewTabFavicon').src = companySnapshot.faviconSrc;
	document.getElementById('dlFavicon').href = companySnapshot.faviconSrc;
	document.getElementById('previewTabTitle').textContent = companySnapshot.compName.split(/\s+/)[0] || 'Portal';
	updateLogoStatus(companySnapshot.statusText, companySnapshot.statusClass);
}

// ==================== COMPANY FORM VALIDATION ====================

function bindCompanyValidation() {
	document.getElementById('compName').addEventListener('input', validateCompName);
	document.getElementById('compEmail').addEventListener('input', validateCompEmail);
	document.getElementById('compPhoneInput').addEventListener('input', function () {
		this.value = this.value.replace(/[^0-9+\-\s]/g, '');
		validateCompPhone();
	});
	document.getElementById('compWebsite').addEventListener('input', validateCompWebsite);
	document.getElementById('compAddress').addEventListener('input', validateCompAddress);
	document.getElementById('compCountry').addEventListener('change', function () {
		validateCompPostal();
	});
	document.getElementById('compState').addEventListener('input', function () {
		setFieldState(this, this.value.trim().length > 0);
	});
	document.getElementById('compCity').addEventListener('input', function () {
		setFieldState(this, this.value.trim().length > 0);
	});
	document.getElementById('compPostalCode').addEventListener('input', function () {
		if (document.getElementById('compCountry').value === 'India') {
			this.value = this.value.replace(/[^0-9]/g, '').slice(0, 6);
		}
		validateCompPostal();
	});
}

function validateCompName() {
	var el = document.getElementById('compName');
	return setFieldState(el, el.value.trim().length >= 2);
}

function validateCompEmail() {
	var el = document.getElementById('compEmail');
	var val = el.value.trim();
	return setFieldState(el, val.indexOf('..') === -1 && EMAIL_REGEX.test(val));
}

function validateCompPhone() {
	var el = document.getElementById('compPhoneInput');
	var cleaned = el.value.trim().replace(/[\s\-]/g, '');
	return setFieldState(el, PHONE_REGEX.test(cleaned));
}

function validateCompWebsite() {
	var el = document.getElementById('compWebsite');
	var val = el.value.trim();
	if (!val) {
		el.classList.remove('is-valid', 'is-invalid');
		return true;
	}
	return setFieldState(el, URL_REGEX.test(val));
}

function validateCompAddress() {
	var el = document.getElementById('compAddress');
	return setFieldState(el, el.value.trim().length >= 3);
}

function validateCompPostal() {
	var el = document.getElementById('compPostalCode');
	var country = document.getElementById('compCountry').value;
	var val = el.value.trim();
	var err = document.getElementById('compPostalCodeError');

	if (country === 'India') {
		err.textContent = 'Enter a valid 6-digit PIN code.';
		return setFieldState(el, INDIA_PIN_REGEX.test(val));
	}
	err.textContent = 'Enter a valid postal code.';
	return setFieldState(el, /^[a-zA-Z0-9\s\-]{3,10}$/.test(val));
}

function validateCompanyForm() {
	var okName = validateCompName();
	var okEmail = validateCompEmail();
	var okPhone = validateCompPhone();
	var okWeb = validateCompWebsite();
	var okAddr = validateCompAddress();
	var okState = setFieldState(document.getElementById('compState'), document.getElementById('compState').value.trim().length > 0);
	var okCity = setFieldState(document.getElementById('compCity'), document.getElementById('compCity').value.trim().length > 0);
	var okPin = validateCompPostal();

	return okName && okEmail && okPhone && okWeb && okAddr && okState && okCity && okPin;
}

function clearCompanyValidation() {
	['compName', 'compEmail', 'compPhoneInput', 'compWebsite', 'compAddress', 'compCountry', 'compState', 'compCity', 'compPostalCode'].forEach(function (id) {
		var el = document.getElementById(id);
		if (el) el.classList.remove('is-valid', 'is-invalid');
	});
}

// ==================== SECURITY VALIDATION ====================

function validateChangePassword() {
	var curr = document.getElementById('currentPwd');
	var next = document.getElementById('newPwd');
	var conf = document.getElementById('confirmPwd');

	var okCurr = setFieldState(curr, curr.value.trim().length > 0);
	var okNext = setFieldState(next, next.value.length >= 6);
	var okConf = setFieldState(conf, conf.value.length > 0 && conf.value === next.value);

	return okCurr && okNext && okConf;
}

function updatePasswordStrength() {
	var val = document.getElementById('newPwd').value;
	var fill = document.getElementById('pwdStrengthFill');
	var label = document.getElementById('pwdStrengthLabel');

	if (!val) {
		fill.style.width = '0%';
		label.textContent = '';
		return;
	}

	var score = 0;
	if (val.length >= 6) score++;
	if (val.length >= 10) score++;
	if (/[A-Z]/.test(val) && /[a-z]/.test(val)) score++;
	if (/[0-9]/.test(val)) score++;
	if (/[^a-zA-Z0-9]/.test(val)) score++;

	if (score <= 2) {
		fill.style.width = '33%';
		fill.style.backgroundColor = '#dc2626';
		label.textContent = 'Strength: Weak';
		label.className = 'text-danger';
	} else if (score <= 4) {
		fill.style.width = '66%';
		fill.style.backgroundColor = '#d97706';
		label.textContent = 'Strength: Moderate';
		label.className = 'text-warning';
	} else {
		fill.style.width = '100%';
		fill.style.backgroundColor = '#16a34a';
		label.textContent = 'Strength: Strong';
		label.className = 'text-success';
	}
}

function clearChangePasswordState() {
	['currentPwd', 'newPwd', 'confirmPwd'].forEach(function (id) {
		document.getElementById(id).classList.remove('is-valid', 'is-invalid');
	});
	document.getElementById('pwdStrengthFill').style.width = '0%';
	document.getElementById('pwdStrengthLabel').textContent = '';
}

function validateSecPhone() {
	var input = document.getElementById('secPhoneInput');
	var cleaned = input.value.trim().replace(/[\s\-]/g, '');
	return setFieldState(input, PHONE_REGEX.test(cleaned));
}

function validateSecEmail() {
	var input = document.getElementById('secEmailInput');
	var val = input.value.trim();
	return setFieldState(input, val.indexOf('..') === -1 && EMAIL_REGEX.test(val));
}

function setFieldState(el, isValid) {
	if (isValid) {
		el.classList.remove('is-invalid');
		el.classList.add('is-valid');
	} else {
		el.classList.remove('is-valid');
		el.classList.add('is-invalid');
	}
	return isValid;
}

// ==================== DEVICES & INTEGRATIONS ====================

function openDevicesModal() {
	renderDevicesTable();
	new bootstrap.Modal(document.getElementById('devices-modal')).show();
}

function renderDevicesTable() {
	document.getElementById('activeDeviceCount').textContent = activeDevices.length;
	var tbody = document.getElementById('devicesTableBody');

	tbody.innerHTML = activeDevices.map(function (d) {
		var actionHtml = d.current
			? '<span class="badge bg-success-transparent text-success">Current Device</span>'
			: '<button type="button" class="btn btn-outline-danger btn-xs py-1 px-2" onclick="revokeDevice(' + d.id + ')">Revoke</button>';

		return '<tr>'
			+ '<td class="fw-semibold text-dark">' + escapeHtml(d.device) + '</td>'
			+ '<td>' + escapeHtml(d.location) + '</td>'
			+ '<td><code class="text-dark">' + escapeHtml(d.ip) + '</code></td>'
			+ '<td>' + escapeHtml(d.lastActive) + '</td>'
			+ '<td class="text-end">' + actionHtml + '</td>'
			+ '</tr>';
	}).join('');
}

function revokeDevice(id) {
	activeDevices = activeDevices.filter(function (d) { return d.id !== id; });
	renderDevicesTable();
	showSettingsAlert('Device session revoked successfully.');
}

function bindIntegrationForm(formId, inputIds, modalId, badgeId, toggleId, label) {
	document.getElementById(formId).addEventListener('submit', function (e) {
		e.preventDefault();
		var allValid = true;
		inputIds.forEach(function (id) {
			var input = document.getElementById(id);
			if (!setFieldState(input, input.value.trim().length > 0)) {
				allValid = false;
			}
		});
		if (!allValid) return;

		var badge = document.getElementById(badgeId);
		badge.textContent = 'Connected';
		badge.className = 'badge bg-success-transparent text-success';

		document.getElementById(toggleId).checked = true;
		if (toggleId === 'intCaptchaToggle') {
			document.getElementById('toggleCaptchaSecurity').checked = true;
			updateSecurityScore();
		}

		bootstrap.Modal.getInstance(document.getElementById(modalId)).hide();
		showSettingsAlert(label + ' configuration saved.');
	});
}

// ==================== UTILITIES ====================

function toggleSecPwd(inputId, btn) {
	var input = document.getElementById(inputId);
	var icon = btn.querySelector('i');
	if (input.type === 'password') {
		input.type = 'text';
		icon.className = 'ti ti-eye';
	} else {
		input.type = 'password';
		icon.className = 'ti ti-eye-off';
	}
}

function showSettingsAlert(msg) {
	var el = document.getElementById('settingsAlert');
	document.getElementById('settingsAlertText').textContent = msg;
	el.classList.remove('d-none');
	el.classList.add('d-flex', 'show');
}

function hideSettingsAlert() {
	var el = document.getElementById('settingsAlert');
	el.classList.remove('d-flex', 'show');
	el.classList.add('d-none');
}

function escapeHtml(str) {
	return String(str)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}



function byId(id) {
	return document.getElementById(id);
}
function setVal(id, val) {
	var el = document.getElementById(id);
	if (el) el.value = val;
}
function setText(id, val) {
	var el = document.getElementById(id);
	if (el) el.textContent = val;
}

// ==================== APPEARANCE & COLOR STUDIO ====================

var draftAppearance = null;

function initAppearanceSettings() {
	if (!window.PortalAppearance || !byId('appearanceForm')) return;

	draftAppearance = window.PortalAppearance.get();
	syncAppearanceUI(draftAppearance);

	// Bind Custom Color Pickers (Theme Accent, Top Bar, Sidebar)
	bindCustomPalettePickers('accent');
	bindCustomPalettePickers('topbar');
	bindCustomPalettePickers('sidebar');

	// Font Family live preview
	var fontSelect = byId('appearanceFontFamily');
	if (fontSelect) {
		fontSelect.addEventListener('change', function () {
			draftAppearance.fontFamily = this.value;
			window.PortalAppearance.apply(draftAppearance);
		});
	}

	// Save Appearance permanently across all pages
	byId('appearanceForm').addEventListener('submit', function (e) {
		e.preventDefault();
		window.PortalAppearance.save(draftAppearance);
		showSettingsAlert('Appearance, layout, and custom color palette saved across all portal pages.');
	});

	// Cancel unsaved live preview
	if (byId('cancelAppearanceBtn')) {
		byId('cancelAppearanceBtn').addEventListener('click', function () {
			draftAppearance = window.PortalAppearance.get();
			syncAppearanceUI(draftAppearance);
			window.PortalAppearance.apply(draftAppearance);
			hideSettingsAlert();
		});
	}

	// Reset to Default
	if (byId('resetAppearanceBtn')) {
		byId('resetAppearanceBtn').addEventListener('click', function () {
			draftAppearance = window.PortalAppearance.reset();
			syncAppearanceUI(draftAppearance);
			showSettingsAlert('Appearance reset to default Corporate Indigo theme.');
		});
	}
}

function bindCustomPalettePickers(target) {
	var p1 = byId(target + 'Picker1');
	var p2 = byId(target + 'Picker2');

	if (p1) {
		p1.addEventListener('input', function () {
			draftAppearance[target + 'Preset'] = 'custom';
			draftAppearance[target + 'Color1'] = this.value;
			syncAppearanceUI(draftAppearance);
			window.PortalAppearance.apply(draftAppearance);
		});
	}
	if (p2) {
		p2.addEventListener('input', function () {
			draftAppearance[target + 'Preset'] = 'custom';
			draftAppearance[target + 'Mode'] = 'gradient';
			draftAppearance[target + 'Color2'] = this.value;
			syncAppearanceUI(draftAppearance);
			window.PortalAppearance.apply(draftAppearance);
		});
	}
}

function setAppOption(key, value) {
	if (!draftAppearance || !window.PortalAppearance) return;
	draftAppearance[key] = value;
	syncAppearanceUI(draftAppearance);
	window.PortalAppearance.apply(draftAppearance);
}

function selectAccentPreset(mode, presetKey) {
	if (!draftAppearance || !window.PortalAppearance) return;
	var map = (mode === 'gradient') ? window.PortalAppearance.ACCENT_GRADIENTS : window.PortalAppearance.ACCENT_SOLIDS;
	var preset = map[presetKey];
	if (!preset) return;

	draftAppearance.accentMode = mode;
	draftAppearance.accentPreset = presetKey;
	draftAppearance.accentColor1 = preset.c1;
	draftAppearance.accentColor2 = preset.c2 || preset.c1;

	syncAppearanceUI(draftAppearance);
	window.PortalAppearance.apply(draftAppearance);
}

function selectSurfacePreset(target, mode, presetKey) {
	if (!draftAppearance || !window.PortalAppearance) return;
	var map = (mode === 'gradient') ? window.PortalAppearance.SURFACE_GRADIENTS : window.PortalAppearance.SURFACE_SOLIDS;
	var preset = map[presetKey];
	if (!preset) return;

	draftAppearance[target + 'Mode'] = mode;
	draftAppearance[target + 'Preset'] = presetKey;
	draftAppearance[target + 'Color1'] = preset.c1;
	draftAppearance[target + 'Color2'] = preset.c2 || preset.c1;

	syncAppearanceUI(draftAppearance);
	window.PortalAppearance.apply(draftAppearance);
}

function setCustomMode(target, mode) {
	if (!draftAppearance || !window.PortalAppearance) return;
	draftAppearance[target + 'Mode'] = mode;
	draftAppearance[target + 'Preset'] = 'custom';
	if (mode === 'gradient' && draftAppearance[target + 'Color1'] === draftAppearance[target + 'Color2']) {
		draftAppearance[target + 'Color2'] = (target === 'accent') ? '#4338ca' : '#1e3a8a';
	}
	syncAppearanceUI(draftAppearance);
	window.PortalAppearance.apply(draftAppearance);
}

function syncAppearanceUI(prefs) {
	// 1. Theme Mode, Layout & Width
	document.querySelectorAll('[data-theme-mode]').forEach(function (btn) {
		btn.classList.toggle('active', btn.getAttribute('data-theme-mode') === prefs.theme);
	});
	document.querySelectorAll('[data-layout-opt]').forEach(function (card) {
		card.classList.toggle('active', card.getAttribute('data-layout-opt') === prefs.layout);
	});
	document.querySelectorAll('[data-width-opt]').forEach(function (btn) {
		btn.classList.toggle('active', btn.getAttribute('data-width-opt') === prefs.width);
	});

	// 2. Active Swatch Checkmarks (Theme, Topbar, Sidebar)
	document.querySelectorAll('[data-accent-preset]').forEach(function (btn) {
		var match = btn.getAttribute('data-accent-preset') === prefs.accentPreset;
		btn.classList.toggle('active', match);
		btn.innerHTML = match ? '<i class="ti ti-check"></i>' : '';
	});
	document.querySelectorAll('[data-topbar-preset]').forEach(function (btn) {
		var match = btn.getAttribute('data-topbar-preset') === prefs.topbarPreset;
		btn.classList.toggle('active', match);
		btn.innerHTML = match ? '<i class="ti ti-check"></i>' : '';
	});
	document.querySelectorAll('[data-sidebar-preset]').forEach(function (btn) {
		var match = btn.getAttribute('data-sidebar-preset') === prefs.sidebarPreset;
		btn.classList.toggle('active', match);
		btn.innerHTML = match ? '<i class="ti ti-check"></i>' : '';
	});

	// 3. Sync Custom Solid/Gradient Palette Boxes
	syncCustomBox('accent', prefs.accentMode, prefs.accentColor1, prefs.accentColor2, '135deg');
	syncCustomBox('topbar', prefs.topbarMode, prefs.topbarColor1, prefs.topbarColor2, '135deg');
	syncCustomBox('sidebar', prefs.sidebarMode, prefs.sidebarColor1, prefs.sidebarColor2, '180deg');

	// 4. Hero Badge Label & Font Dropdown
	var badgeLabel = 'Custom ' + (prefs.accentMode === 'gradient' ? 'Gradient' : 'Solid');
	if (prefs.accentPreset !== 'custom') {
		var map = (prefs.accentMode === 'gradient')
			? window.PortalAppearance.ACCENT_GRADIENTS
			: window.PortalAppearance.ACCENT_SOLIDS;
		if (map && map[prefs.accentPreset]) {
			badgeLabel = map[prefs.accentPreset].label + ' (' + (prefs.accentMode === 'gradient' ? 'Gradient' : 'Solid') + ')';
		}
	}
	if (byId('activeColorBadge')) {
		byId('activeColorBadge').innerHTML = '<i class="ti ti-brush me-1"></i>' + escapeHtml(badgeLabel);
	}
	setVal('appearanceFontFamily', prefs.fontFamily || 'Nunito');
}

function syncCustomBox(target, mode, c1, c2, angle) {
	var isGrad = (mode === 'gradient');
	var solidBtn = byId(target + 'ModeSolidBtn');
	var gradBtn = byId(target + 'ModeGradBtn');
	var p2Wrap = byId(target + 'Picker2Wrap');
	var preview = byId(target + 'LivePreview');

	if (solidBtn) solidBtn.classList.toggle('active', !isGrad);
	if (gradBtn) gradBtn.classList.toggle('active', isGrad);
	if (p2Wrap) p2Wrap.classList.toggle('d-none', !isGrad);

	setVal(target + 'Picker1', c1);
	setVal(target + 'Picker2', c2);
	setText(target + 'Hex1', String(c1 || '').toUpperCase());
	setText(target + 'Hex2', String(c2 || '').toUpperCase());

	if (preview) {
		preview.style.background = isGrad
			? 'linear-gradient(' + angle + ', ' + c1 + ', ' + c2 + ')'
			: c1;
	}
}
