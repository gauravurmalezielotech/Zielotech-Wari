(function () {
	var APPEARANCE_KEY = 'zielotech_portal_appearance_v2';

	var DEFAULTS = {
		theme: 'light',          // light | dark | system
		sidebarTheme: 'light',   // light | sidebarcolorone .. sidebarcolorfourteen
		color: 'primary',        // primary | brightblue | lunargreen | lavendar | magenta | chromeyellow | orange
		topbar: 'white',         // white | topbarcolorone .. topbarcolorfourteen
		layout: 'default',       // default | mini | twocolumn | horizontal | detached | without-header
		width: 'fluid',          // fluid | box
		fontFamily: 'Nunito'     // Nunito | Poppins
	};

	// Maps DreamsPOS data-color values to hex shades so custom modal/banner headers also update
	var DRAWER_COLOR_HEX = {
		primary:      { main: '#fe9f43', deep: '#9a3412' },
		brightblue:   { main: '#155eef', deep: '#0f172a' },
		lunargreen:   { main: '#0e9384', deep: '#042f2e' },
		lavendar:     { main: '#7c3aed', deep: '#2e1065' },
		magenta:      { main: '#dd2590', deep: '#500724' },
		chromeyellow: { main: '#eaaa08', deep: '#422006' },
		orange:       { main: '#e04f16', deep: '#431407' }
	};

	function clearAppearanceStudioOverride() {
		try {
			localStorage.removeItem(APPEARANCE_KEY);
		} catch (e) { /* ignore */ }
		var overrideStyle = document.getElementById('portal-appearance-overrides');
		if (overrideStyle) {
			overrideStyle.remove();
		}
	}

	function getSavedSettings() {
		return {
			theme:        localStorage.getItem('theme')        || DEFAULTS.theme,
			sidebarTheme: localStorage.getItem('sidebarTheme') || DEFAULTS.sidebarTheme,
			color:        localStorage.getItem('color')        || DEFAULTS.color,
			topbar:       localStorage.getItem('topbar')       || DEFAULTS.topbar,
			layout:       localStorage.getItem('layout')       || DEFAULTS.layout,
			width:        localStorage.getItem('width')        || DEFAULTS.width,
			fontFamily:   localStorage.getItem('fontFamily')   || DEFAULTS.fontFamily
		};
	}

	function resolveThemeMode(theme) {
		if (theme === 'system') {
			return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)
				? 'dark'
				: 'light';
		}
		return theme || 'light';
	}

	function applyDrawerEnhancements(cfg) {
		var styleEl = document.getElementById('custom-theme-enhancements');
		if (!styleEl) {
			styleEl = document.createElement('style');
			styleEl.id = 'custom-theme-enhancements';
			document.head.appendChild(styleEl);
		}

		var pal = DRAWER_COLOR_HEX[cfg.color] || DRAWER_COLOR_HEX.primary;
		var gradient = 'linear-gradient(135deg, ' + pal.deep + ' 0%, ' + pal.main + ' 100%)';

		var css = ''
			+ '@keyframes themeCogSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }\n'
			+ '.sidebar-contact .toggle-theme { display: inline-flex; align-items: center; justify-content: center; }\n'
			+ '.sidebar-contact .toggle-theme .theme-cog-icon { font-size: 20px; line-height: 1; display: inline-block; animation: themeCogSpin 5s linear infinite; }\n'
			+ 'body { font-family: "' + (cfg.fontFamily || 'Nunito') + '", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }\n';

		// Sync custom corporate banners/modals with drawer Theme Color without touching .header or .sidebar
		if (cfg.color && cfg.color !== 'primary') {
			css += ''
				+ '.settings-nav-header, .sec-hero-banner, .sec-modal-header, '
				+ '.zp-modal-header, .zp-detail-hero, '
				+ '.vendor-modal-header, .vendor-detail-hero, '
				+ '.user-modal-header, .user-detail-hero, '
				+ '.role-modal-header, .role-detail-hero, '
				+ '.del-modal-header, .del-detail-hero, '
				+ '.profile-hero-banner { background: ' + gradient + '; }\n';
		}

		styleEl.textContent = css;
	}

	function applyBodyLayoutClasses(layout, width) {
		if (!document.body) return;

		var isMini = false;
		if (layout === 'mini') {
			document.body.classList.add('mini-sidebar');
			document.body.classList.remove('menu-horizontal');
			isMini = true;
		} else if (layout === 'horizontal' || layout === 'horizontal-single' || layout === 'horizontal-overlay') {
			document.body.classList.add('menu-horizontal');
			document.body.classList.remove('mini-sidebar');
		} else {
			document.body.classList.remove('mini-sidebar', 'menu-horizontal');
		}

		if (width === 'box') {
			document.body.classList.add('layout-box-mode');
			if (layout !== 'horizontal' && layout !== 'horizontal-overlay' && layout !== 'horizontal-single' && layout !== 'without-header') {
				document.body.classList.add('mini-sidebar');
				isMini = true;
			}
		} else {
			if (!isMini) {
				document.body.classList.remove('mini-sidebar');
			}
			document.body.classList.remove('layout-box-mode');
		}
	}

	function syncDrawerRadios(cfg) {
		var pairs = [
			['theme', cfg.theme],
			['sidebar', cfg.sidebarTheme],
			['color', cfg.color],
			['LayoutTheme', cfg.layout],
			['topbar', cfg.topbar],
			['width', cfg.width]
		];
		pairs.forEach(function (pair) {
			var radio = document.querySelector('#theme-setting input[name="' + pair[0] + '"][value="' + pair[1] + '"]');
			if (radio) radio.checked = true;
		});
	}

	function applySettings(partial, persist) {
		var cfg = Object.assign({}, getSavedSettings(), partial || {});
		var html = document.documentElement;

		html.setAttribute('data-theme', resolveThemeMode(cfg.theme));
		html.setAttribute('data-sidebar', cfg.sidebarTheme);
		html.setAttribute('data-color', cfg.color);
		html.setAttribute('data-topbar', cfg.topbar);
		html.setAttribute('data-layout', cfg.layout);
		html.setAttribute('data-width', cfg.width);

		applyDrawerEnhancements(cfg);
		applyBodyLayoutClasses(cfg.layout, cfg.width);

		if (persist) {
			localStorage.setItem('theme', cfg.theme);
			localStorage.setItem('sidebarTheme', cfg.sidebarTheme);
			localStorage.setItem('color', cfg.color);
			localStorage.setItem('topbar', cfg.topbar);
			localStorage.setItem('layout', cfg.layout);
			localStorage.setItem('width', cfg.width);
			localStorage.setItem('fontFamily', cfg.fontFamily);
		}

		syncDrawerRadios(cfg);
		window.dispatchEvent(new CustomEvent('portal:theme-updated', { detail: cfg }));
		return cfg;
	}

	function saveSettings(partial) {
		clearAppearanceStudioOverride();
		return applySettings(partial, true);
	}

	function resetSettings() {
		clearAppearanceStudioOverride();
		['theme', 'sidebarTheme', 'color', 'topbar', 'layout', 'width', 'fontFamily', 'sidebarBg', 'topbarbg', 'darkMode'].forEach(function (k) {
			localStorage.removeItem(k);
		});
		if (document.body) {
			document.body.removeAttribute('data-sidebarbg');
			document.body.removeAttribute('data-topbarbg');
		}
		return applySettings(Object.assign({}, DEFAULTS), true);
	}

	// Apply saved drawer attributes immediately before paint
	applySettings(getSavedSettings(), false);

	window.ThemeManager = {
		DEFAULTS: DEFAULTS,
		get: getSavedSettings,
		apply: applySettings,
		save: saveSettings,
		reset: resetSettings
	};

	var themesettings = `
	<div class="sidebar-contact">
		<div class="toggle-theme" data-bs-toggle="offcanvas" data-bs-target="#theme-setting" title="Theme Customizer">
			<i class="ti ti-settings theme-cog-icon"></i>
		</div>
	</div>
	<div class="sidebar-themesettings offcanvas offcanvas-end" id="theme-setting">
		<div class="offcanvas-header d-flex align-items-center justify-content-between bg-dark">
			<div>
				<h3 class="mb-1 text-white">Theme Customizer</h3>
				<p class="text-white mb-0">Choose your themes &amp; layouts</p>
			</div>
			<a href="javascript:void(0);" class="custom-btn-close d-flex align-items-center justify-content-center text-white" data-bs-dismiss="offcanvas">
				<i class="ti ti-x"></i>
			</a>
		</div>
		<div class="themecard-body offcanvas-body">
			<div class="accordion accordion-customicon1 accordions-items-seperate" id="settingtheme">
				<!-- Select Layouts -->
				<div class="accordion-item border px-3 layout-select">
					<h2 class="accordion-header">
						<button class="accordion-button text-dark bg-transparent fs-16 px-0 py-3" type="button" data-bs-toggle="collapse" data-bs-target="#layoutsetting" aria-expanded="true">
							Select Layouts
						</button>
					</h2>
					<div id="layoutsetting" class="accordion-collapse collapse show">
						<div class="accordion-body border-top px-0 py-3">
							<div class="row gx-3">
								<div class="col-4">
									<div class="theme-layout mb-3">
										<input type="radio" name="LayoutTheme" id="defaultLayout" value="default" checked>
										<label for="defaultLayout">
											<span class="d-block mb-2 layout-img">
												<svg viewBox="0 0 90 56" width="100%" height="54" xmlns="http://www.w3.org/2000/svg">
													<rect width="90" height="56" rx="4" fill="#f8fafc" stroke="#e2e8f0"/>
													<rect width="22" height="56" rx="4" fill="#1e3a8a"/>
													<rect x="22" width="68" height="10" fill="#ffffff"/>
													<rect x="27" y="15" width="26" height="14" rx="2" fill="#e2e8f0"/>
													<rect x="57" y="15" width="27" height="14" rx="2" fill="#e2e8f0"/>
													<rect x="27" y="33" width="57" height="17" rx="2" fill="#e2e8f0"/>
												</svg>
											</span>
											<span class="layout-type">Default</span>
										</label>
									</div>
								</div>
								<div class="col-4">
									<div class="theme-layout mb-3">
										<input type="radio" name="LayoutTheme" id="miniLayout" value="mini">
										<label for="miniLayout">
											<span class="d-block mb-2 layout-img">
												<svg viewBox="0 0 90 56" width="100%" height="54" xmlns="http://www.w3.org/2000/svg">
													<rect width="90" height="56" rx="4" fill="#f8fafc" stroke="#e2e8f0"/>
													<rect width="10" height="56" rx="4" fill="#1e3a8a"/>
													<rect x="10" width="80" height="10" fill="#ffffff"/>
													<rect x="15" y="15" width="33" height="14" rx="2" fill="#e2e8f0"/>
													<rect x="52" y="15" width="32" height="14" rx="2" fill="#e2e8f0"/>
													<rect x="15" y="33" width="69" height="17" rx="2" fill="#e2e8f0"/>
												</svg>
											</span>
											<span class="layout-type">Mini</span>
										</label>
									</div>
								</div>
								<div class="col-4">
									<div class="theme-layout mb-3">
										<input type="radio" name="LayoutTheme" id="twocolumnLayout" value="twocolumn">
										<label for="twocolumnLayout">
											<span class="d-block mb-2 layout-img">
												<svg viewBox="0 0 90 56" width="100%" height="54" xmlns="http://www.w3.org/2000/svg">
													<rect width="90" height="56" rx="4" fill="#f8fafc" stroke="#e2e8f0"/>
													<rect width="10" height="56" rx="4" fill="#0b1f3a"/>
													<rect x="10" width="16" height="56" fill="#4338ca"/>
													<rect x="26" width="64" height="10" fill="#ffffff"/>
													<rect x="31" y="15" width="53" height="14" rx="2" fill="#e2e8f0"/>
													<rect x="31" y="33" width="53" height="17" rx="2" fill="#e2e8f0"/>
												</svg>
											</span>
											<span class="layout-type">Two Column</span>
										</label>
									</div>
								</div>
								<div class="col-4">
									<div class="theme-layout mb-3">
										<input type="radio" name="LayoutTheme" id="horizontalLayout" value="horizontal">
										<label for="horizontalLayout">
											<span class="d-block mb-2 layout-img">
												<svg viewBox="0 0 90 56" width="100%" height="54" xmlns="http://www.w3.org/2000/svg">
													<rect width="90" height="56" rx="4" fill="#f8fafc" stroke="#e2e8f0"/>
													<rect width="90" height="9" fill="#ffffff"/>
													<rect y="9" width="90" height="8" fill="#1e3a8a"/>
													<rect x="6" y="22" width="37" height="13" rx="2" fill="#e2e8f0"/>
													<rect x="47" y="22" width="37" height="13" rx="2" fill="#e2e8f0"/>
													<rect x="6" y="39" width="78" height="12" rx="2" fill="#e2e8f0"/>
												</svg>
											</span>
											<span class="layout-type">Horizontal</span>
										</label>
									</div>
								</div>
								<div class="col-4">
									<div class="theme-layout mb-3">
										<input type="radio" name="LayoutTheme" id="detachedLayout" value="detached">
										<label for="detachedLayout">
											<span class="d-block mb-2 layout-img">
												<svg viewBox="0 0 90 56" width="100%" height="54" xmlns="http://www.w3.org/2000/svg">
													<rect width="90" height="56" rx="4" fill="#f8fafc" stroke="#e2e8f0"/>
													<rect width="90" height="10" fill="#ffffff"/>
													<rect x="5" y="14" width="18" height="37" rx="3" fill="#1e3a8a"/>
													<rect x="27" y="14" width="58" height="16" rx="2" fill="#e2e8f0"/>
													<rect x="27" y="34" width="58" height="17" rx="2" fill="#e2e8f0"/>
												</svg>
											</span>
											<span class="layout-type">Detached</span>
										</label>
									</div>
								</div>
								<div class="col-4">
									<div class="theme-layout mb-3">
										<input type="radio" name="LayoutTheme" id="without-headerLayout" value="without-header">
										<label for="without-headerLayout">
											<span class="d-block mb-2 layout-img">
												<svg viewBox="0 0 90 56" width="100%" height="54" xmlns="http://www.w3.org/2000/svg">
													<rect width="90" height="56" rx="4" fill="#f8fafc" stroke="#e2e8f0"/>
													<rect width="22" height="56" rx="4" fill="#1e3a8a"/>
													<rect x="27" y="6" width="57" height="18" rx="2" fill="#e2e8f0"/>
													<rect x="27" y="28" width="57" height="22" rx="2" fill="#e2e8f0"/>
												</svg>
											</span>
											<span class="layout-type">Without Header</span>
										</label>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>

				<!-- Layout Width -->
				<div class="accordion-item border px-3 layout-select">
					<h2 class="accordion-header">
						<button class="accordion-button text-dark fs-16 bg-transparent px-0 py-3" type="button" data-bs-toggle="collapse" data-bs-target="#sidebarsetting" aria-expanded="true">
							Layout Width
						</button>
					</h2>
					<div id="sidebarsetting" class="accordion-collapse collapse show">
						<div class="accordion-body px-0 py-3 border-top">
							<div class="d-flex align-items-center">
								<div class="theme-width m-1 me-2">
									<input type="radio" name="width" id="fluidWidth" value="fluid" checked>
									<label for="fluidWidth" class="d-block rounded fs-12">
										<i class="ti ti-layout-list me-1"></i>Fluid Layout
									</label>
								</div>
								<div class="theme-width m-1">
									<input type="radio" name="width" id="boxWidth" value="box">
									<label for="boxWidth" class="d-block rounded fs-12">
										<i class="ti ti-layout-distribute-horizontal me-1"></i>Boxed Layout
									</label>
								</div>
							</div>
						</div>
					</div>
				</div>

				<!-- Top Bar Color -->
				<div class="accordion-item border px-3 themesettings-topbarcolor">
					<h2 class="accordion-header">
						<button class="accordion-button text-dark fs-16 px-0 py-3 bg-transparent" type="button" data-bs-toggle="collapse" data-bs-target="#topbarsetting" aria-expanded="true">
							Top Bar Color
						</button>
					</h2>
					<div id="topbarsetting" class="accordion-collapse collapse show">
						<div class="accordion-body pb-1 px-0 py-3 border-top">
							<p class="mb-2 text-gray-9">Solid Colors</p>
							<div class="d-flex align-items-center flex-wrap mb-3">
								<div class="custom-themecolor custom-themecolor-rounded mb-3 me-3"><input type="radio" name="topbar" id="whiteTopbar" value="white" checked><label for="whiteTopbar" class="bg-white"></label></div>
								<div class="custom-themecolor custom-themecolor-rounded mb-3 me-3"><input type="radio" name="topbar" id="darkaquaTopbar" value="topbarcolorone"><label for="darkaquaTopbar" class="bg-sidebar-color-1"></label></div>
								<div class="custom-themecolor custom-themecolor-rounded mb-3 me-3"><input type="radio" name="topbar" id="whiterockTopbar" value="topbarcolortwo"><label for="whiterockTopbar" class="bg-sidebar-color-2"></label></div>
								<div class="custom-themecolor custom-themecolor-rounded mb-3 me-3"><input type="radio" name="topbar" id="rockblueTopbar" value="topbarcolorthree"><label for="rockblueTopbar" class="bg-sidebar-color-3"></label></div>
								<div class="custom-themecolor custom-themecolor-rounded mb-3 me-3"><input type="radio" name="topbar" id="bluehazeTopbar" value="topbarcolorfour"><label for="bluehazeTopbar" class="bg-sidebar-color-4"></label></div>
								<div class="custom-themecolor custom-themecolor-rounded mb-3 me-3"><input type="radio" name="topbar" id="topbar-color-5" value="topbarcolorfive"><label for="topbar-color-5" class="bg-sidebar-color-5"></label></div>
								<div class="custom-themecolor custom-themecolor-rounded mb-3 me-3"><input type="radio" name="topbar" id="topbar-color-6" value="topbarcolorsix"><label for="topbar-color-6" class="bg-sidebar-color-6"></label></div>
							</div>
							<p class="mb-2 text-gray-9">Gradient Colors</p>
							<div class="d-flex align-items-center flex-wrap">
								<div class="custom-themecolor custom-themecolor-rounded mb-3 me-3"><input type="radio" name="topbar" id="topbar-color-7" value="topbarcolorseven"><label for="topbar-color-7" class="bg-sidebar-color-7"></label></div>
								<div class="custom-themecolor custom-themecolor-rounded mb-3 me-3"><input type="radio" name="topbar" id="topbar-color-8" value="topbarcoloreight"><label for="topbar-color-8" class="bg-sidebar-color-8"></label></div>
								<div class="custom-themecolor custom-themecolor-rounded mb-3 me-3"><input type="radio" name="topbar" id="topbar-color-9" value="topbarcolornine"><label for="topbar-color-9" class="bg-sidebar-color-9"></label></div>
								<div class="custom-themecolor custom-themecolor-rounded mb-3 me-3"><input type="radio" name="topbar" id="topbar-color-10" value="topbarcolorten"><label for="topbar-color-10" class="bg-sidebar-color-10"></label></div>
								<div class="custom-themecolor custom-themecolor-rounded mb-3 me-3"><input type="radio" name="topbar" id="topbar-color-11" value="topbarcoloreleven"><label for="topbar-color-11" class="bg-sidebar-color-11"></label></div>
								<div class="custom-themecolor custom-themecolor-rounded mb-3 me-3"><input type="radio" name="topbar" id="topbar-color-12" value="topbarcolortwelve"><label for="topbar-color-12" class="bg-sidebar-color-12"></label></div>
								<div class="custom-themecolor custom-themecolor-rounded mb-3 me-3"><input type="radio" name="topbar" id="topbar-color-13" value="topbarcolorthirteen"><label for="topbar-color-13" class="bg-sidebar-color-13"></label></div>
								<div class="custom-themecolor custom-themecolor-rounded mb-3 me-3"><input type="radio" name="topbar" id="topbar-color-14" value="topbarcolorfourteen"><label for="topbar-color-14" class="bg-sidebar-color-14"></label></div>
							</div>
						</div>
					</div>
				</div>

				<!-- Sidebar Color -->
				<div class="accordion-item border px-3 layout-select themesidebar-sidebarcolor">
					<h2 class="accordion-header">
						<button class="accordion-button text-dark fs-16 px-0 py-3 bg-transparent" type="button" data-bs-toggle="collapse" data-bs-target="#sidebarcolor" aria-expanded="true">
							Sidebar Color
						</button>
					</h2>
					<div id="sidebarcolor" class="accordion-collapse collapse show">
						<div class="accordion-body px-0 py-3 border-top">
							<p class="mb-2 text-gray-9">Solid Colors</p>
							<div class="d-flex align-items-center flex-wrap mb-3">
								<div class="custom-themecolor"><input type="radio" name="sidebar" id="lightSidebar" value="light" checked><label for="lightSidebar" class="d-block mb-3 me-3"></label></div>
								<div class="custom-themecolor"><input type="radio" name="sidebar" id="bgcolorSidebar" value="sidebarcolorone"><label for="bgcolorSidebar" class="d-block bg-sidebar-color-1 mb-3 me-3"></label></div>
								<div class="custom-themecolor"><input type="radio" name="sidebar" id="bgcolor2Sidebar" value="sidebarcolortwo"><label for="bgcolor2Sidebar" class="d-block bg-sidebar-color-2 mb-3 me-3"></label></div>
								<div class="custom-themecolor"><input type="radio" name="sidebar" id="bgcolor3Sidebar" value="sidebarcolorthree"><label for="bgcolor3Sidebar" class="d-block bg-sidebar-color-3 mb-3 me-3"></label></div>
								<div class="custom-themecolor"><input type="radio" name="sidebar" id="bgcolor4Sidebar" value="sidebarcolorfour"><label for="bgcolor4Sidebar" class="d-block bg-sidebar-color-4 mb-3 me-3"></label></div>
								<div class="custom-themecolor"><input type="radio" name="sidebar" id="bgcolor5Sidebar" value="sidebarcolorfive"><label for="bgcolor5Sidebar" class="d-block bg-sidebar-color-5 mb-3 me-3"></label></div>
								<div class="custom-themecolor"><input type="radio" name="sidebar" id="bgcolor6Sidebar" value="sidebarcolorsix"><label for="bgcolor6Sidebar" class="d-block bg-sidebar-color-6 mb-3 me-3"></label></div>
							</div>
							<p class="mb-2 text-gray-9">Gradient Colors</p>
							<div class="d-flex align-items-center flex-wrap">
								<div class="custom-themecolor"><input type="radio" name="sidebar" id="bgcolor7Sidebar" value="sidebarcolorseven"><label for="bgcolor7Sidebar" class="d-block bg-sidebar-color-7 mb-3 me-3"></label></div>
								<div class="custom-themecolor"><input type="radio" name="sidebar" id="bgcolor8Sidebar" value="sidebarcoloreight"><label for="bgcolor8Sidebar" class="d-block bg-sidebar-color-8 mb-3 me-3"></label></div>
								<div class="custom-themecolor"><input type="radio" name="sidebar" id="bgcolor9Sidebar" value="sidebarcolornine"><label for="bgcolor9Sidebar" class="d-block bg-sidebar-color-9 mb-3 me-3"></label></div>
								<div class="custom-themecolor"><input type="radio" name="sidebar" id="bgcolor10Sidebar" value="sidebarcolorten"><label for="bgcolor10Sidebar" class="d-block bg-sidebar-color-10 mb-3 me-3"></label></div>
								<div class="custom-themecolor"><input type="radio" name="sidebar" id="bgcolor11Sidebar" value="sidebarcoloreleven"><label for="bgcolor11Sidebar" class="d-block bg-sidebar-color-11 mb-3 me-3"></label></div>
								<div class="custom-themecolor"><input type="radio" name="sidebar" id="bgcolor12Sidebar" value="sidebarcolortwelve"><label for="bgcolor12Sidebar" class="d-block bg-sidebar-color-12 mb-3 me-3"></label></div>
								<div class="custom-themecolor"><input type="radio" name="sidebar" id="bgcolor13Sidebar" value="sidebarcolorthirteen"><label for="bgcolor13Sidebar" class="d-block bg-sidebar-color-13 mb-3 me-3"></label></div>
								<div class="custom-themecolor"><input type="radio" name="sidebar" id="bgcolor14Sidebar" value="sidebarcolorfourteen"><label for="bgcolor14Sidebar" class="d-block bg-sidebar-color-14 mb-3 me-3"></label></div>
							</div>
						</div>
					</div>
				</div>

				<!-- Theme Mode -->
				<div class="accordion-item border px-3">
					<h2 class="accordion-header">
						<button class="accordion-button text-dark fs-16 px-0 py-3 bg-transparent" type="button" data-bs-toggle="collapse" data-bs-target="#modesetting" aria-expanded="true">
							Theme Mode
						</button>
					</h2>
					<div id="modesetting" class="accordion-collapse collapse show">
						<div class="accordion-body px-0 py-3 border-top">
							<div class="d-flex align-items-center">
								<div class="theme-mode flex-fill text-center w-100 me-2">
									<input type="radio" name="theme" id="lightTheme" value="light" checked>
									<label for="lightTheme" class="rounded fw-medium w-100"><span class="d-inline-flex rounded me-1"><i class="ti ti-sun-filled"></i></span>Light</label>
								</div>
								<div class="theme-mode flex-fill text-center w-100 me-2">
									<input type="radio" name="theme" id="darkTheme" value="dark">
									<label for="darkTheme" class="rounded fw-medium w-100"><span class="d-inline-flex rounded me-1"><i class="ti ti-moon-filled"></i></span>Dark</label>
								</div>
								<div class="theme-mode flex-fill w-100 text-center">
									<input type="radio" name="theme" id="systemTheme" value="system">
									<label for="systemTheme" class="rounded fw-medium w-100"><span class="d-inline-flex rounded me-1"><i class="ti ti-device-laptop"></i></span>System</label>
								</div>
							</div>
						</div>
					</div>
				</div>

				<!-- Theme Colors -->
				<div class="accordion-item border px-3">
					<h2 class="accordion-header">
						<button class="accordion-button text-dark fs-16 px-0 py-3 bg-transparent" type="button" data-bs-toggle="collapse" data-bs-target="#sidebarcolor2" aria-expanded="true">
							Theme Colors
						</button>
					</h2>
					<div id="sidebarcolor2" class="accordion-collapse collapse show">
						<div class="accordion-body pb-2 px-0 py-3 border-top">
							<div class="d-flex align-items-center gap-2 flex-wrap">
								<div class="theme-colorsset me-2 mb-2"><input type="radio" name="color" id="primaryColor" value="primary" checked><label for="primaryColor" class="primary-clr"></label></div>
								<div class="theme-colorsset me-2 mb-2"><input type="radio" name="color" id="brightblueColor" value="brightblue"><label for="brightblueColor" class="theme-color-1"></label></div>
								<div class="theme-colorsset me-2 mb-2"><input type="radio" name="color" id="lunargreenColor" value="lunargreen"><label for="lunargreenColor" class="theme-color-2"></label></div>
								<div class="theme-colorsset me-2 mb-2"><input type="radio" name="color" id="lavendarColor" value="lavendar"><label for="lavendarColor" class="theme-color-3"></label></div>
								<div class="theme-colorsset me-2 mb-2"><input type="radio" name="color" id="magentaColor" value="magenta"><label for="magentaColor" class="theme-color-4"></label></div>
								<div class="theme-colorsset me-2 mb-2"><input type="radio" name="color" id="chromeyellowColor" value="chromeyellow"><label for="chromeyellowColor" class="theme-color-5"></label></div>
								<div class="theme-colorsset me-2 mb-2"><input type="radio" name="color" id="orangeColor" value="orange"><label for="orangeColor" class="theme-color-6"></label></div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
		<div class="p-3 pt-0">
			<div class="row gx-3">
				<div class="col-6">
					<button type="button" id="resetbutton" class="btn btn-light close-theme w-100">
						<i class="ti ti-restore me-1"></i>Reset
					</button>
				</div>
				<div class="col-6">
					<button type="button" id="saveThemeDrawerBtn" class="btn btn-primary w-100" data-bs-dismiss="offcanvas">
						<i class="ti ti-device-floppy me-1"></i>Save Theme
					</button>
				</div>
			</div>
		</div>
	</div>`;

	document.addEventListener('DOMContentLoaded', function () {
		if (!document.getElementById('theme-setting')) {
			document.body.insertAdjacentHTML('beforeend', themesettings);
		}

		applySettings(getSavedSettings(), false);

		function readDrawerValues() {
			var getVal = function (name, fallback) {
				var el = document.querySelector('#theme-setting input[name="' + name + '"]:checked');
				return el ? el.value : fallback;
			};
			return {
				theme:        getVal('theme', DEFAULTS.theme),
				sidebarTheme: getVal('sidebar', DEFAULTS.sidebarTheme),
				color:        getVal('color', DEFAULTS.color),
				layout:       getVal('LayoutTheme', DEFAULTS.layout),
				topbar:       getVal('topbar', DEFAULTS.topbar),
				width:        getVal('width', DEFAULTS.width)
			};
		}

		document.querySelectorAll('#theme-setting input[type="radio"]').forEach(function (radio) {
			radio.addEventListener('change', function () {
				saveSettings(readDrawerValues());
			});
		});

		var saveBtn = document.getElementById('saveThemeDrawerBtn');
		if (saveBtn) {
			saveBtn.addEventListener('click', function () {
				saveSettings(readDrawerValues());
			});
		}

		var resetBtn = document.getElementById('resetbutton');
		if (resetBtn) {
			resetBtn.addEventListener('click', function (e) {
				e.preventDefault();
				resetSettings();
			});
		}
	});
})();
