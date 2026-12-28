<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>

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
					<h6 class="submenu-hdr">Vendor Portal</h6>
					<ul>
						<li class="${param.activeMenu == 'dashboard' ? 'active' : ''}">
							<a href="/client/dashboard">
								<i class="ti ti-layout-grid fs-16 me-2"></i><span>Dashboard</span>
							</a>
						</li>
						<li>
							<a href="#assignedProjectsSection">
								<i class="ti ti-briefcase fs-16 me-2"></i><span>My Projects</span>
							</a>
						</li>
						<li>
							<a href="#servicesSummarySection">
								<i class="ti ti-list-check fs-16 me-2"></i><span>Assigned Services</span>
							</a>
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
