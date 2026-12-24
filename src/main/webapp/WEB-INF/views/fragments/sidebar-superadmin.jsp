<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>

<!-- Sidebar -->
<div class="sidebar" id="sidebar">
	<!-- Logo -->
	<div class="sidebar-logo">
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
		<a id="toggle_btn" href="javascript:void(0);">
			<i data-feather="chevrons-left" class="feather-16"></i>
		</a>
	</div>
	<!-- /Logo -->

	<div class="sidebar-inner slimscroll">
		<div id="sidebar-menu" class="sidebar-menu">
			<ul>
				<li class="submenu-open">
					<h6 class="submenu-hdr">Main</h6>
					<ul>
						<li class="${param.activeMenu == 'dashboard' ? 'active' : ''}">
							<a href="/superadmin/dashboard">
								<i class="ti ti-layout-grid fs-16 me-2"></i><span>Dashboard</span>
							</a>
						</li>
					</ul>
				</li>

				<li class="submenu-open">
					<h6 class="submenu-hdr">Organization Management</h6>
					<ul>
						<li class="${param.activeMenu == 'users' ? 'active' : ''}">
							<a href="/superadmin/users">
								<i class="ti ti-users fs-16 me-2"></i><span>User Management</span>
							</a>
						</li>
						<li class="${param.activeMenu == 'vendors' ? 'active' : ''}">
	<a href="/superadmin/vendors">
		<i class="ti ti-building-store fs-16 me-2"></i><span>Vendor Management</span>
	</a>
</li>

						<li class="${param.activeMenu == 'zp' ? 'active' : ''}">
							<a href="/superadmin/zp">
								<i class="ti ti-building-bank fs-16 me-2"></i><span>ZP Management</span>
							</a>
						</li>
					</ul>
				</li>
				
								<li class="submenu-open">
					<h6 class="submenu-hdr">Events &amp; Projects</h6>
					<ul>
						<!-- Event Management Dropdown -->
						<li class="submenu">
							<a href="javascript:void(0);" class="${param.activeMenu == 'events' ? 'subdrop active' : ''}">
								<i class="ti ti-calendar-event fs-16 me-2"></i>
								<span>Event Management</span>
								<span class="menu-arrow"></span>
							</a>
							<ul style="${param.activeMenu == 'events' ? 'display: block;' : ''}">
								<li>
									<a href="/superadmin/events" class="${param.activeMenu == 'events' ? 'active' : ''}">
										Add Events
									</a>
								</li>
							</ul>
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
									<a href="/superadmin/projects" class="${param.activeMenu == 'projects' ? 'active' : ''}">
										Add Projects
									</a>
								</li>
								<li>
									<a href="/superadmin/cities" class="${param.activeMenu == 'cities' ? 'active' : ''}">
										Add Cities
									</a>
								</li>
							</ul>
						</li>
					</ul>
				</li>

				<li class="submenu-open">
					<h6 class="submenu-hdr">Access Control</h6>
					<ul>
						<li class="${param.activeMenu == 'roles' ? 'active' : ''}">
							<a href="/superadmin/roles">
								<i class="ti ti-shield-lock fs-16 me-2"></i><span>Role & Permission <br>Management</span>
							</a>
						</li>
						<li class="${param.activeMenu == 'delete-account' ? 'active' : ''}">
						   <a href="/superadmin/delete-account">
						     <i class="ti ti-trash-x fs-16 me-2"></i><span>Delete Account Requests</span>
						   </a>
						</li>

						<%-- <li class="${param.activeMenu == 'portal-access' ? 'active' : ''}">
							<a href="/superadmin/portal-access">
								<i class="ti ti-apps fs-16 me-2"></i><span>Portal Access</span>
							</a>
						</li> --%>
					</ul>
				</li>

				<li class="submenu-open">
					<h6 class="submenu-hdr">Operations &amp; Audit</h6>
					<ul>
						<li class="${param.activeMenu == 'reports' ? 'active' : ''}">
							<a href="/superadmin/reports">
								<i class="ti ti-chart-bar fs-16 me-2"></i><span>Reports</span>
							</a>
						</li>
						<li class="${param.activeMenu == 'documents' ? 'active' : ''}">
							<a href="/superadmin/documents">
								<i class="ti ti-folder fs-16 me-2"></i><span>Document Management</span>
							</a>
						</li>
						<li class="${param.activeMenu == 'activity-logs' ? 'active' : ''}">
							<a href="/superadmin/activity-logs">
								<i class="ti ti-history fs-16 me-2"></i><span>Activity Logs</span>
							</a>
						</li>
						<li class="${param.activeMenu == 'login-history' ? 'active' : ''}">
							<a href="/superadmin/login-history">
								<i class="ti ti-clock fs-16 me-2"></i><span>Login History</span>
							</a>
						</li>
						<li class="${param.activeMenu == 'notifications' ? 'active' : ''}">
							<a href="/superadmin/notifications">
								<i class="ti ti-bell fs-16 me-2"></i><span>Notifications</span>
							</a>
						</li>
					</ul>
				</li>

				<li class="submenu-open">
					<h6 class="submenu-hdr">System</h6>
					<ul>
						<li class="${param.activeMenu == 'settings' ? 'active' : ''}">
							<a href="/superadmin/settings">
								<i class="ti ti-settings fs-16 me-2"></i><span>System Settings</span>
							</a>
						</li>
						<li class="${param.activeMenu == 'profile' ? 'active' : ''}">
							<a href="/superadmin/profile">
								<i class="ti ti-user-circle fs-16 me-2"></i><span>Profile Management</span>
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
				
				<li class="submenu-open">
					<h6 class="submenu-hdr">Help Center</h6>
					<ul>
						<li>
							<a href="/documentation">
								 <i class="ti ti-book-2 fs-16 me-2"></i></i><span>Documentation</span>
							</a>
						</li>
					</ul>
					
				</li>
			</ul>
		</div>
	</div>
</div>
<!-- /Sidebar -->
