var MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB
var DEFAULT_AVATAR = '/assets/img/profiles/avator1.jpg';

var NAME_REGEX = /^[a-zA-Z\s]{2,40}$/;
var EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
var PHONE_REGEX = /^(?:\+91|91)?[6-9]\d{9}$/;
var USERNAME_REGEX = /^[a-zA-Z0-9._-]{3,30}$/;

// Snapshot initial values so Cancel restores original logged-in user data
var initialProfileState = {};

document.addEventListener('DOMContentLoaded', function () {
	captureInitialState();
	bindProfileValidation();

	// Profile Image Upload Preview
	document.getElementById('profileImageInput').addEventListener('change', function () {
		handleAvatarUpload(this);
	});

	// Remove / Reset Avatar
	document.getElementById('removeAvatarBtn').addEventListener('click', function () {
		document.getElementById('profileAvatarPreview').src = DEFAULT_AVATAR;
		document.getElementById('profileImageInput').value = '';
		hideAvatarError();
	});

	// Cancel Button restores original values
	document.getElementById('cancelProfileBtn').addEventListener('click', function () {
		restoreInitialState();
		clearProfileValidation();
		hideAvatarError();
		hideProfileAlert();
	});

	// Save Changes Submit
	document.getElementById('profileForm').addEventListener('submit', function (e) {
		e.preventDefault();
		if (!validateProfileForm()) {
			return;
		}

		var firstName = document.getElementById('firstName').value.trim();
		var lastName = document.getElementById('lastName').value.trim();
		var email = document.getElementById('email').value.trim().toLowerCase();
		var phone = document.getElementById('phone').value.trim();
		var username = document.getElementById('username').value.trim();

		// Update Hero Banner & Account Summary immediately
		document.getElementById('heroFullName').textContent = firstName + ' ' + lastName;
		document.getElementById('heroUsername').textContent = username;
		document.getElementById('heroEmail').textContent = email;
		document.getElementById('summaryPhone').textContent = phone;

		// Sync new saved baseline & clear password field
		document.getElementById('password').value = '';
		document.getElementById('password').classList.remove('is-valid', 'is-invalid');
		captureInitialState();

		showProfileAlert('Profile details updated successfully.');
	});
});

// ==================== STATE SNAPSHOT ====================

function captureInitialState() {
	initialProfileState = {
		firstName: document.getElementById('firstName').value,
		lastName:  document.getElementById('lastName').value,
		email:     document.getElementById('email').value,
		phone:     document.getElementById('phone').value,
		username:  document.getElementById('username').value,
		avatar:    document.getElementById('profileAvatarPreview').src
	};
}

function restoreInitialState() {
	document.getElementById('firstName').value = initialProfileState.firstName;
	document.getElementById('lastName').value  = initialProfileState.lastName;
	document.getElementById('email').value     = initialProfileState.email;
	document.getElementById('phone').value     = initialProfileState.phone;
	document.getElementById('username').value  = initialProfileState.username;
	document.getElementById('password').value  = '';
	document.getElementById('profileAvatarPreview').src = initialProfileState.avatar;
}

// ==================== AVATAR UPLOAD ====================

function handleAvatarUpload(input) {
	hideAvatarError();
	var file = input.files && input.files[0];
	if (!file) return;

	if (!/^image\/(jpeg|png)$/i.test(file.type)) {
		showAvatarError('Only JPG and PNG formats are allowed.');
		input.value = '';
		return;
	}
	if (file.size > MAX_AVATAR_BYTES) {
		showAvatarError('Image must be below 2 MB.');
		input.value = '';
		return;
	}

	var reader = new FileReader();
	reader.onload = function (e) {
		document.getElementById('profileAvatarPreview').src = e.target.result;
	};
	reader.readAsDataURL(file);
}

function showAvatarError(msg) {
	var el = document.getElementById('avatarErrorMsg');
	el.textContent = msg;
	el.classList.remove('d-none');
}

function hideAvatarError() {
	var el = document.getElementById('avatarErrorMsg');
	el.textContent = '';
	el.classList.add('d-none');
}

// ==================== VALIDATION ====================

function bindProfileValidation() {
	var firstName = document.getElementById('firstName');
	var lastName = document.getElementById('lastName');
	var email = document.getElementById('email');
	var phone = document.getElementById('phone');
	var username = document.getElementById('username');
	var password = document.getElementById('password');

	firstName.addEventListener('input', function () {
		this.value = this.value.replace(/[^a-zA-Z\s]/g, '');
		validateNameField('firstName', 'First Name');
	});

	lastName.addEventListener('input', function () {
		this.value = this.value.replace(/[^a-zA-Z\s]/g, '');
		validateNameField('lastName', 'Last Name');
	});

	email.addEventListener('input', validateEmailField);
	email.addEventListener('blur', validateEmailField);

	phone.addEventListener('input', function () {
		this.value = this.value.replace(/[^0-9+\-\s]/g, '');
		validatePhoneField();
	});
	phone.addEventListener('blur', validatePhoneField);

	username.addEventListener('input', validateUsernameField);
	username.addEventListener('blur', validateUsernameField);

	password.addEventListener('input', validatePasswordField);
}

function setValidity(inputEl, errorElId, isValid, message) {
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

function validateNameField(id, label) {
	var inputEl = document.getElementById(id);
	var val = inputEl.value.trim();
	if (!val) return setValidity(inputEl, id + 'Error', false, label + ' is required.');
	if (!NAME_REGEX.test(val)) return setValidity(inputEl, id + 'Error', false, label + ' must contain 2-40 alphabetic characters.');
	return setValidity(inputEl, id + 'Error', true, '');
}

function validateEmailField() {
	var inputEl = document.getElementById('email');
	var val = inputEl.value.trim();
	if (!val) return setValidity(inputEl, 'emailError', false, 'Email is required.');
	if (val.indexOf('..') !== -1 || !EMAIL_REGEX.test(val)) {
		return setValidity(inputEl, 'emailError', false, 'Enter a valid email address (e.g. name@zielotech.com).');
	}
	return setValidity(inputEl, 'emailError', true, '');
}

function validatePhoneField() {
	var inputEl = document.getElementById('phone');
	var raw = inputEl.value.trim();
	if (!raw) return setValidity(inputEl, 'phoneError', false, 'Phone Number is required.');

	var cleaned = raw.replace(/[\s\-]/g, '');
	if (!PHONE_REGEX.test(cleaned)) {
		return setValidity(inputEl, 'phoneError', false, 'Enter a valid 10-digit mobile number (starts with 6-9).');
	}
	return setValidity(inputEl, 'phoneError', true, '');
}

function validateUsernameField() {
	var inputEl = document.getElementById('username');
	var val = inputEl.value.trim();
	if (!val) return setValidity(inputEl, 'usernameError', false, 'User Name is required.');
	if (!USERNAME_REGEX.test(val)) {
		return setValidity(inputEl, 'usernameError', false, 'Use 3-30 characters (letters, numbers, . _ - only).');
	}
	return setValidity(inputEl, 'usernameError', true, '');
}

function validatePasswordField() {
	var inputEl = document.getElementById('password');
	var val = inputEl.value;
	if (!val) {
		inputEl.classList.remove('is-valid', 'is-invalid');
		return true;
	}
	if (val.length < 6) {
		return setValidity(inputEl, 'passwordError', false, 'Password must be at least 6 characters.');
	}
	return setValidity(inputEl, 'passwordError', true, '');
}

function validateProfileForm() {
	var okFirst = validateNameField('firstName', 'First Name');
	var okLast  = validateNameField('lastName', 'Last Name');
	var okEmail = validateEmailField();
	var okPhone = validatePhoneField();
	var okUser  = validateUsernameField();
	var okPwd   = validatePasswordField();
	return okFirst && okLast && okEmail && okPhone && okUser && okPwd;
}

function clearProfileValidation() {
	['firstName', 'lastName', 'email', 'phone', 'username', 'password'].forEach(function (id) {
		var el = document.getElementById(id);
		if (el) el.classList.remove('is-valid', 'is-invalid');
	});
}

// ==================== UI UTILITIES ====================

function toggleProfilePassword(inputId, btn) {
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

function showProfileAlert(msg) {
	var alertEl = document.getElementById('profileAlert');
	document.getElementById('profileAlertText').textContent = msg;
	alertEl.classList.remove('d-none');
	alertEl.classList.add('d-flex', 'show');
}

function hideProfileAlert() {
	var alertEl = document.getElementById('profileAlert');
	alertEl.classList.remove('d-flex', 'show');
	alertEl.classList.add('d-none');
}
