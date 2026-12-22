<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>

<%-- 1. Header --%>
<jsp:include page="/WEB-INF/views/fragments/header.jsp">
	<jsp:param name="pageTitle" value="My Profile" />
</jsp:include>

<%-- 2. Top Bar --%>
<jsp:include page="/WEB-INF/views/fragments/topbar.jsp" />

<%-- 3. Left Sidebar (highlights 'Profile Management') --%>
<jsp:include page="/WEB-INF/views/fragments/sidebar-superadmin.jsp">
	<jsp:param name="activeMenu" value="profile" />
</jsp:include>

<style>
	/* Corporate Profile Hero & Cards (Matches ZP, Vendor, User & Role Theme) */
	.profile-hero-card {
		border: none;
		border-radius: 16px;
		overflow: hidden;
		box-shadow: 0 10px 28px rgba(15, 23, 42, 0.08);
	}
	.profile-hero-banner {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4338ca 100%);
		padding: 22px 26px;
		color: #ffffff;
	}
	.profile-avatar-wrap {
		position: relative;
		width: 84px;
		height: 84px;
		border-radius: 18px;
		background: #ffffff;
		padding: 4px;
		box-shadow: 0 10px 24px rgba(0, 0, 0, 0.22);
		flex-shrink: 0;
	}
	.profile-avatar-wrap img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		border-radius: 14px;
	}
	.profile-avatar-remove {
		position: absolute;
		top: -6px;
		right: -6px;
		width: 24px;
		height: 24px;
		border-radius: 50%;
		border: 2px solid #ffffff;
		background: #dc2626;
		color: #ffffff;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 13px;
		cursor: pointer;
		padding: 0;
		line-height: 1;
	}
	.profile-avatar-remove:hover {
		background: #b91c1c;
	}
	.profile-role-chip {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-size: 0.75rem;
		font-weight: 600;
		padding: 4px 11px;
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.14);
		border: 1px solid rgba(255, 255, 255, 0.24);
		color: #e0e7ff;
	}
	.profile-form-card {
		border: 1px solid #e2e8f0;
		border-radius: 14px;
		box-shadow: 0 6px 20px rgba(15, 23, 42, 0.04);
	}
	.profile-form-card .form-label {
		font-size: 0.79rem;
		font-weight: 600;
		color: #334155;
		margin-bottom: 5px;
	}
	.profile-form-card .form-control {
		font-size: 0.88rem;
		padding: 9px 12px;
		border-radius: 9px;
		border-color: #cbd5e1;
	}
	.profile-form-card .input-group .form-control {
		border-top-right-radius: 0;
		border-bottom-right-radius: 0;
	}
	.profile-form-card .input-group .input-group-text {
		border-top-right-radius: 9px;
		border-bottom-right-radius: 9px;
		border-color: #cbd5e1;
		cursor: pointer;
	}
	.profile-form-card .invalid-feedback {
		font-size: 0.73rem;
		margin-top: 3px;
	}
	.profile-form-card #phone,
    .profile-form-card input[type="tel"] {
	padding-left: 12px !important;
    }
   	
	.account-meta-tile {
		background: #f8fafc;
		border: 1px solid #e2e8f0;
		border-radius: 10px;
		padding: 11px 13px;
		display: flex;
		align-items: center;
		gap: 11px;
	}
	.account-meta-icon {
		width: 36px;
		height: 36px;
		border-radius: 9px;
		background: #eef2ff;
		color: #4338ca;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 17px;
		flex-shrink: 0;
	}
	.account-meta-label {
		font-size: 0.7rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: #64748b;
		display: block;
		line-height: 1.1;
		margin-bottom: 2px;
	}
	.account-meta-val {
		font-size: 0.88rem;
		font-weight: 700;
		color: #0f172a;
		display: block;
		word-break: break-word;
	}
</style>

<!-- Page Wrapper (closed in footer.jsp) -->
<div class="page-wrapper">
	<div class="content">

		<!-- Page Header -->
		<div class="page-header">
			<div class="add-item d-flex">
				<div class="page-title">
					<h4 class="fw-bold">My Profile</h4>
					<h6>View and update your personal account information</h6>
				</div>
			</div>
			<div class="page-btn">
				<a href="/superadmin/dashboard" class="btn btn-light border">
					<i class="ti ti-arrow-left me-1"></i>Back to Dashboard
				</a>
			</div>
		</div>
		<!-- /Page Header -->

		<!-- Save Success Alert -->
		<div id="profileAlert" class="alert alert-success alert-dismissible fade d-none align-items-center mb-3" role="alert">
			<i class="ti ti-circle-check fs-18 me-2"></i>
			<span id="profileAlertText">Profile updated successfully.</span>
			<button type="button" class="btn-close" onclick="hideProfileAlert()" aria-label="Close"></button>
		</div>

		<!-- Logged-In User Hero Banner -->
		<div class="card profile-hero-card mb-4">
			<div class="profile-hero-banner d-flex align-items-center justify-content-between flex-wrap gap-3">
				<div class="d-flex align-items-center gap-3">
					<div class="profile-avatar-wrap">
						<img id="profileAvatarPreview"
							 src="${not empty userProfile.avatar ? userProfile.avatar : '/assets/img/profiles/avator1.jpg'}"
							 alt="User Avatar"
							 onerror="this.src='/assets/img/profiles/avator1.jpg'">
						<button type="button" class="profile-avatar-remove" id="removeAvatarBtn" title="Reset Image">
							<i class="ti ti-x"></i>
						</button>
					</div>
					<div>
						<h4 class="text-white fw-bold mb-1" id="heroFullName">
							${not empty userProfile.firstName ? userProfile.firstName : 'Super'} ${not empty userProfile.lastName ? userProfile.lastName : 'Admin'}
						</h4>
						<div class="small mb-2" style="color: #cbd5e1;">
							<i class="ti ti-at me-1"></i><span id="heroUsername">${not empty userProfile.username ? userProfile.username : 'superadmin'}</span>
							&nbsp;&bull;&nbsp;
							<i class="ti ti-mail me-1"></i><span id="heroEmail">${not empty userProfile.email ? userProfile.email : 'admin@zielotech.com'}</span>
						</div>
						<div class="d-flex flex-wrap gap-2">
							<span class="profile-role-chip"><i class="ti ti-shield-lock"></i>${not empty userProfile.role ? userProfile.role : 'Superadmin'}</span>
							<span class="profile-role-chip"><i class="ti ti-layout-grid"></i>${not empty userProfile.portal ? userProfile.portal : 'Superadmin Portal'}</span>
							<span class="badge bg-success rounded-pill px-3 d-inline-flex align-items-center">
								<i class="ti ti-point-filled me-1"></i>${not empty userProfile.status ? userProfile.status : 'Active'}
							</span>
						</div>
					</div>
				</div>

				<div class="d-flex flex-column align-items-sm-end gap-1">
					<label class="btn btn-light btn-sm fw-semibold mb-0" style="cursor: pointer;">
						<i class="ti ti-camera me-1"></i>Change Image
						<input type="file" id="profileImageInput" accept="image/png, image/jpeg" class="d-none">
					</label>
					<small style="color: #cbd5e1; font-size: 11px;">JPG or PNG, max 2 MB</small>
					<small id="avatarErrorMsg" class="text-warning fw-semibold d-none" style="font-size: 11px;"></small>
				</div>
			</div>
		</div>
		<!-- /Logged-In User Hero Banner -->

		<!-- Main Profile Grid -->
		<div class="row g-3">
			<!-- Left: Basic Information Form -->
			<div class="col-lg-8">
				<div class="card profile-form-card h-100 mb-0">
					<div class="card-header bg-white border-bottom py-3">
						<h5 class="mb-0 fw-bold">
							<i class="ti ti-user text-primary me-2"></i>Basic Information
						</h5>
					</div>
					<div class="card-body">
						<form id="profileForm" novalidate>
							<div class="row g-3">
								<!-- First Name -->
								<div class="col-md-6">
									<label class="form-label" for="firstName">First Name <span class="text-danger">*</span></label>
									<input type="text" id="firstName" name="firstName" class="form-control"
										   value="${not empty userProfile.firstName ? userProfile.firstName : 'Super'}"
										   placeholder="Enter first name" required>
									<div class="invalid-feedback" id="firstNameError">First Name is required (letters only).</div>
								</div>

								<!-- Last Name -->
								<div class="col-md-6">
									<label class="form-label" for="lastName">Last Name <span class="text-danger">*</span></label>
									<input type="text" id="lastName" name="lastName" class="form-control"
										   value="${not empty userProfile.lastName ? userProfile.lastName : 'Admin'}"
										   placeholder="Enter last name" required>
									<div class="invalid-feedback" id="lastNameError">Last Name is required (letters only).</div>
								</div>

								<!-- Email -->
								<div class="col-md-6">
									<label class="form-label" for="email">Email <span class="text-danger">*</span></label>
									<input type="email" id="email" name="email" class="form-control"
										   value="${not empty userProfile.email ? userProfile.email : 'admin@zielotech.com'}"
										   placeholder="name@zielotech.com" required>
									<div class="invalid-feedback" id="emailError">Enter a valid email address.</div>
								</div>

								<!-- Phone Number -->
								<div class="col-md-6">
									<label class="form-label" for="phone">Phone Number <span class="text-danger">*</span></label>
									<input type="tel" id="phone" name="phone" class="form-control"
										   value="${not empty userProfile.phone ? userProfile.phone : '+91 9823456701'}"
										   placeholder="9876543210 or +91 9876543210" maxlength="15" required>
									<div class="invalid-feedback" id="phoneError">Enter a valid 10-digit mobile number.</div>
								</div>

								<!-- User Name -->
								<div class="col-md-6">
									<label class="form-label" for="username">User Name <span class="text-danger">*</span></label>
									<input type="text" id="username" name="username" class="form-control"
										   value="${not empty userProfile.username ? userProfile.username : 'superadmin'}"
										   placeholder="Enter username" required>
									<div class="invalid-feedback" id="usernameError">Use 3-30 characters (letters, numbers, . _ -).</div>
								</div>

								<!-- Password -->
								<div class="col-md-6">
									<label class="form-label" for="password">New Password <span class="text-muted fw-normal">(Optional)</span></label>
									<div class="input-group has-validation">
										<input type="password" id="password" name="password" class="form-control border-end-0"
											   placeholder="Leave blank to keep current password" minlength="6">
										<button type="button" class="input-group-text bg-white border-start-0" onclick="toggleProfilePassword('password', this)">
											<i class="ti ti-eye-off"></i>
										</button>
										<div class="invalid-feedback" id="passwordError">Password must be at least 6 characters.</div>
									</div>
								</div>

								<!-- Actions -->
								<div class="col-12 d-flex justify-content-end gap-2 pt-2 border-top mt-3">
									<button type="button" id="cancelProfileBtn" class="btn btn-light border px-3">Cancel</button>
									<button type="submit" class="btn btn-primary px-4">
										<i class="ti ti-device-floppy me-1"></i>Save Changes
									</button>
								</div>
							</div>
						</form>
					</div>
				</div>
			</div>

			<!-- Right: Logged-In Account Summary -->
			<div class="col-lg-4">
				<div class="card profile-form-card h-100 mb-0">
					<div class="card-header bg-white border-bottom py-3">
						<h5 class="mb-0 fw-bold">
							<i class="ti ti-shield-check text-primary me-2"></i>Account Details
						</h5>
					</div>
					<div class="card-body d-flex flex-column gap-2">
						<div class="account-meta-tile">
							<span class="account-meta-icon"><i class="ti ti-shield-lock"></i></span>
							<div>
								<span class="account-meta-label">Assigned Role</span>
								<span class="account-meta-val">${not empty userProfile.role ? userProfile.role : 'Superadmin'}</span>
							</div>
						</div>

						<div class="account-meta-tile">
							<span class="account-meta-icon"><i class="ti ti-layout-grid"></i></span>
							<div>
								<span class="account-meta-label">Active Portal</span>
								<span class="account-meta-val">${not empty userProfile.portal ? userProfile.portal : 'Superadmin Portal'}</span>
							</div>
						</div>

						<div class="account-meta-tile">
							<span class="account-meta-icon"><i class="ti ti-phone"></i></span>
							<div>
								<span class="account-meta-label">Registered Mobile</span>
								<span class="account-meta-val" id="summaryPhone">${not empty userProfile.phone ? userProfile.phone : '+91 9823456701'}</span>
							</div>
						</div>

						<div class="account-meta-tile">
							<span class="account-meta-icon"><i class="ti ti-activity"></i></span>
							<div>
								<span class="account-meta-label">Account Status</span>
								<span class="account-meta-val text-success">${not empty userProfile.status ? userProfile.status : 'Active'}</span>
							</div>
						</div>

						<div class="mt-auto pt-2">
							<a href="/portals" class="btn btn-outline-primary w-100 btn-sm mb-2">
								<i class="ti ti-switch-horizontal me-1"></i>Switch Portal
							</a>
							<a href="/login" class="btn btn-outline-danger w-100 btn-sm">
								<i class="ti ti-logout me-1"></i>Logout
							</a>
						</div>
					</div>
				</div>
			</div>
		</div>
		<!-- /Main Profile Grid -->

	</div>

	<!-- Page Script -->
	<script src="/js/superadmin/profile.js" defer></script>

<%-- 4. Footer --%>
<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />
