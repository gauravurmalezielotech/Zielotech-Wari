<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>

<script>
	window.SERVER_VENDOR_CONTEXT = window.SERVER_VENDOR_CONTEXT || {
		vendorId: "${sessionScope.activeVendorId != null ? sessionScope.activeVendorId : ''}",
		companyName: "${sessionScope.activeVendorCompany != null ? sessionScope.activeVendorCompany : ''}",
		vendorName: "${sessionScope.loggedInUsername != null ? sessionScope.loggedInUsername : ''}"
	};
</script>

<!-- Client / Vendor Sidebar -->
<div class="sidebar" id="sidebar">
	<!-- Logo -->
	<div class="sidebar-logo">
		<a href="/client/dashboard" class="logo logo-normal">
			<img src="/assets/img/logo-zielotech.png" alt="Zielotech">
		</a>
		<a href="/client/dashboard" class="logo logo-white">
			<img src="/assets/img/logo-zielotech.png" alt="Zielotech">
		</a>
		<a href="/client/dashboard" class="logo-small">
			<img src="/assets/img/logo-zielotech.png" alt="Zielotech">
		</a>
		<a href="/client/dashboard" class="logo-small-white">
			<img src="/assets/img/logo-zielotech.png" alt="Zielotech">
		</a>
		<a id="toggle_btn" href="javascript:void(0);">
			<i data-feather="chevrons-left" class="feather-16"></i>
		</a>
	</div>
	<!-- /Logo -->

	<div class="sidebar-inner slimscroll">
		<div id="sidebar-menu" class="sidebar-menu">
			<ul>
				<li class="submenu-open">
					<h6 class="submenu-hdr">Main Menu</h6>
					<ul>
						<li class="${param.activeMenu == 'dashboard' ? 'active' : ''}">
							<a href="/client/dashboard">
								<i class="ti ti-home fs-16 me-2"></i><span>Home</span>
							</a>
						</li>

						<li class="${param.activeMenu == 'admins' ? 'active' : ''}">
							<a href="/client/admins">
								<i class="ti ti-user-cog fs-16 me-2"></i><span>Admin Management</span>
							</a>
						</li>

						<!-- Project Management Dropdown -->
						<li class="submenu">
							<a href="javascript:void(0);" class="${param.activeMenu == 'projects' || param.activeMenu == 'cities' ? 'subdrop active' : ''}">
								<i class="ti ti-briefcase fs-16 me-2"></i>
								<span>Project Management</span>
								<span class="menu-arrow"></span>
							</a>
							<ul style="${param.activeMenu == 'projects' || param.activeMenu == 'cities' ? 'display: block;' : ''}">
								<li>
									<a href="/client/projects" class="${param.activeMenu == 'projects' ? 'active' : ''}">Add Project</a>
								</li>
								<li>
									<a href="/client/cities" class="${param.activeMenu == 'cities' ? 'active' : ''}">Add City</a>
								</li>
							</ul>
						</li>

						<!-- Site Management Dropdown -->
						<li class="submenu">
							<a href="javascript:void(0);" class="${param.activeMenu == 'sites' ? 'subdrop active' : ''}">
								<i class="ti ti-map-pin fs-16 me-2"></i>
								<span>Site Management</span>
								<span class="menu-arrow"></span>
							</a>
							<ul style="${param.activeMenu == 'sites' ? 'display: block;' : ''}">
								<li>
									<a href="/client/sites" class="${param.activeMenu == 'sites' ? 'active' : ''}">Add Site Details</a>
								</li>
							</ul>
						</li>
						
						<li class="${param.activeMenu == 'upload-photos' ? 'active' : ''}">
	<a href="/client/upload-photos">
		<i class="ti ti-camera-up fs-16 me-2"></i>
		<span>Upload Photos</span>
	</a>
</li>
						

						<li class="${param.activeMenu == 'all-projects' ? 'active' : ''}">
							<a href="/client/all-projects">
								<i class="ti ti-folders fs-16 me-2"></i><span>View All Projects</span>
							</a>
						</li>

						<li class="${param.activeMenu == 'reports' ? 'active' : ''}">
							<a href="/client/reports">
								<i class="ti ti-file-text fs-16 me-2"></i><span>View Reports</span>
							</a>
						</li>

						<!-- Area Wise Report Dropdown (Auto-populated with Active Projects) -->
						<li class="submenu">
							<a href="javascript:void(0);" class="${param.activeMenu == 'area-report' ? 'subdrop active' : ''}">
								<i class="ti ti-file-analytics fs-16 me-2"></i>
								<span>Area Wise Report</span>
								<span class="menu-arrow"></span>
							</a>
							<ul id="sidebarAreaWiseList" style="${param.activeMenu == 'area-report' ? 'display: block;' : ''}">
								<li><a href="javascript:void(0);" class="text-muted">Loading...</a></li>
							</ul>
						</li>
					</ul>
				</li>

				<li class="submenu-open">
					<h6 class="submenu-hdr">Navigation</h6>
					<ul>
						<li>
							<a href="/superadmin/vendors">
								<i class="ti ti-arrow-left fs-16 me-2"></i><span>Back to Superadmin</span>
							</a>
						</li>
						<li>
							<a href="/portals">
								<i class="ti ti-switch-horizontal fs-16 me-2"></i><span>Switch Portal</span>
							</a>
						</li>
						<li>
							<a href="/login">
								<i class="ti ti-logout fs-16 me-2"></i><span>Logout</span>
							</a>
						</li>
					</ul>
				</li>
			</ul>
		</div>
	</div>
</div>
<!-- /Client / Vendor Sidebar -->

<script src="/js/client/client-common.js" defer></script>
