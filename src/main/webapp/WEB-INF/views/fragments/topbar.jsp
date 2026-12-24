<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<script>
    if (!sessionStorage.getItem('accessToken')) {
        window.location.replace('/login');
    }
</script>
<!-- Header / Top Bar -->
<div class="header">
	<div class="main-header">

		<!-- Logo -->
		<div class="header-left active">
			<a href="/superadmin/dashboard" class="logo logo-normal">
				<img src="/assets/img/logo-zielotech.png" alt="Zielotech">
			</a>
			<a href="/superadmin/dashboard" class="logo logo-white">
				<img src="/assets/img/logo-zielotech.png" alt="Zielotech">
			</a>
			<a href="/superadmin/dashboard" class="logo-small">
				<img src="/assets/img/logo-zielotech.png" alt="Zielotech">
			</a>
			<a href="/superadmin/dashboard" class="logo-small-white">
				<img src="/assets/img/logo-zielotech.png" alt="Zielotech">
			</a>
		</div>
		<!-- /Logo -->

		<a id="mobile_btn" class="mobile_btn" href="#sidebar">
			<span class="bar-icon">
				<span></span>
				<span></span>
				<span></span>
			</span>
		</a>

		<!-- Header Menu -->
		<ul class="nav user-menu">

			<!-- Search -->
			<li class="nav-item nav-searchinputs">
				<div class="top-nav-search">
					<a href="javascript:void(0);" class="responsive-search">
						<i class="fa fa-search"></i>
					</a>
					<form action="#" class="dropdown">
						<div class="searchinputs input-group dropdown-toggle" id="dropdownMenuClickable" data-bs-toggle="dropdown" data-bs-auto-close="outside">
							<input type="text" placeholder="Search">
							<div class="search-addon">
								<span><i class="ti ti-search"></i></span>
							</div>
							<span class="input-group-text">
								<kbd class="d-flex align-items-center">
									<img src="/assets/img/icons/command.svg" alt="img" class="me-1">K
								</kbd>
							</span>
						</div>
						<div class="dropdown-menu search-dropdown" aria-labelledby="dropdownMenuClickable">
						
							<div class="search-info">
							<br>
								<h6><span><i data-feather="search" class="feather-16"></i></span>Quick Links</h6>
								<br>
								<ul class="search-tags">
									<li><a href="/superadmin/users">Users</a></li>
									<li><a href="/superadmin/clients">Clients</a></li>
									<li><a href="/superadmin/zp">ZP Management</a></li>
								</ul>
							</div>
						</div>
					</form>
				</div>
			</li>
			<!-- /Search -->

			<!-- Switch Portal -->
			<!-- <li class="nav-item nav-item-box">
				<a href="/portals" title="Switch Portal"><i class="ti ti-layout-grid"></i></a>
			</li> -->

			<!-- Notifications -->
			<li class="nav-item nav-item-box">
				<a href="/superadmin/notifications" title="Notifications"><i class="ti ti-bell"></i></a>
			</li>

			<!-- Settings -->
			<li class="nav-item nav-item-box">
				<a href="/superadmin/settings" title="Settings"><i class="ti ti-settings"></i></a>
			</li>

			<!-- Profile Dropdown -->
			<!-- Profile Dropdown -->
			<li class="nav-item dropdown has-arrow main-drop profile-nav">
				<a href="javascript:void(0);" class="nav-link userset" data-bs-toggle="dropdown">
					<span class="user-info p-0">
						<span class="user-letter">
							<img src="/assets/img/profiles/avator1.jpg" alt="Profile" class="img-fluid">
						</span>
					</span>
				</a>
				<div class="dropdown-menu menu-drop-user">
					<div class="profileset d-flex align-items-center">
						<span class="user-img me-2">
							<img src="/assets/img/profiles/avator1.jpg" alt="Profile">
						</span>
						<div>
							<h6 class="fw-medium" id="headerUserName">Super Admin</h6>
							<p id="headerUserPortal">System Administrator</p>
						</div>
					</div>
					<a class="dropdown-item" href="/superadmin/profile"><i class="ti ti-user-circle me-2"></i>My Profile</a>
<!-- 					<a class="dropdown-item" href="/portals"><i class="ti ti-layout-grid me-2"></i>Switch Portal</a> -->
					<a class="dropdown-item" href="/superadmin/settings"><i class="ti ti-settings-2 me-2"></i>Settings</a>
					<hr class="my-2">
					<a class="dropdown-item logout js-logout-btn" href="javascript:void(0);"><i class="ti ti-logout me-2"></i>Logout</a>
				</div>
			</li>
		</ul>
		<!-- /Header Menu -->

		<!-- Mobile Menu -->
		<div class="dropdown mobile-user-menu">
			<a href="javascript:void(0);" class="nav-link dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
				<i class="fa fa-ellipsis-v"></i>
			</a>
			<div class="dropdown-menu dropdown-menu-right">
				<a class="dropdown-item" href="/superadmin/profile">My Profile</a>
				<a class="dropdown-item" href="/portals">Switch Portal</a>
				<a class="dropdown-item" href="/superadmin/settings">Settings</a>
				<a class="dropdown-item js-logout-btn" href="javascript:void(0);">Logout</a>
			</div>
		</div>
		<!-- /Mobile Menu -->
	</div>
</div>
<!-- /Header / Top Bar -->

<script>
document.addEventListener('DOMContentLoaded', async function () {
	// 1. Load logged-in user details from /api/auth/me
	const accessToken = sessionStorage.getItem('accessToken');
	try {
		const res = await fetch('/api/auth/me', {
			method: 'GET',
			headers: accessToken ? { 'Authorization': 'Bearer ' + accessToken } : {},
			credentials: 'same-origin'
		});

		if (res.ok) {
			const result = await res.json();
			const fullName = result?.data?.user?.fullName;
			const activePortal = result?.data?.activePortal;

			const nameEl = document.getElementById('headerUserName');
			if (fullName && nameEl) {
				nameEl.textContent = fullName;
			}

			const portalEl = document.getElementById('headerUserPortal');
			if (activePortal && portalEl) {
				portalEl.textContent = activePortal + ' Portal';
			}
		}
	} catch (err) {
		console.error('Failed to fetch user profile:', err);
	}

	// 2. Wire both Desktop and Mobile Logout links to POST /api/auth/logout
	document.querySelectorAll('.js-logout-btn').forEach(function (btn) {
		btn.addEventListener('click', async function (e) {
			e.preventDefault();
			try {
				await fetch('/api/auth/logout', {
					method: 'POST',
					credentials: 'same-origin'
				});
			} finally {
				sessionStorage.clear();
				window.location.href = '/login';
			}
		});
	});
});
</script>