(function () {
	var STORAGE_KEY = 'zielotech_portal_appearance_v2';

	var ACCENT_SOLID_PRESETS = {
		'solid-indigo':  { label: 'Corporate Indigo', c1: '#4338ca' },
		'solid-blue':    { label: 'Royal Blue',       c1: '#2563eb' },
		'solid-teal':    { label: 'Emerald Teal',     c1: '#0f766e' },
		'solid-orange':  { label: 'Sunset Orange',    c1: '#fe9f43' },
		'solid-violet':  { label: 'Royal Violet',     c1: '#7c3aed' },
		'solid-crimson': { label: 'Crimson Red',      c1: '#dc2626' },
		'solid-emerald': { label: 'Forest Green',     c1: '#15803d' }
	};

	var ACCENT_GRADIENT_PRESETS = {
		'grad-corporate': { label: 'Navy Indigo',    c1: '#0b1f3a', c2: '#4338ca' },
		'grad-ocean':     { label: 'Ocean Blue',     c1: '#1d4ed8', c2: '#06b6d4' },
		'grad-teal':      { label: 'Emerald Wave',   c1: '#064e3b', c2: '#14b8a6' },
		'grad-sunset':    { label: 'Sunset Glow',    c1: '#ea580c', c2: '#f59e0b' },
		'grad-violet':    { label: 'Midnight Plum',  c1: '#4c1d95', c2: '#ec4899' },
		'grad-crimson':   { label: 'Ruby Flame',     c1: '#7f1d1d', c2: '#ef4444' }
	};

	var SURFACE_SOLID_PRESETS = {
		'solid-white':    { label: 'Pure White',     c1: '#ffffff' },
		'solid-snow':     { label: 'Soft Slate',     c1: '#f1f5f9' },
		'solid-navy':     { label: 'Deep Navy',      c1: '#0b1f3a' },
		'solid-charcoal': { label: 'Charcoal Dark',  c1: '#1e293b' },
		'solid-indigo':   { label: 'Indigo',         c1: '#312e81' },
		'solid-teal':     { label: 'Dark Teal',      c1: '#115e59' },
		'solid-plum':     { label: 'Deep Violet',    c1: '#3b0764' }
	};

	var SURFACE_GRADIENT_PRESETS = {
		'grad-navy':     { label: 'Corporate Navy',  c1: '#0b1f3a', c2: '#1e3a8a' },
		'grad-indigo':   { label: 'Indigo Dusk',     c1: '#1e1b4b', c2: '#4338ca' },
		'grad-ocean':    { label: 'Deep Ocean',      c1: '#0f172a', c2: '#0284c7' },
		'grad-teal':     { label: 'Teal Horizon',    c1: '#042f2e', c2: '#0d9488' },
		'grad-violet':   { label: 'Royal Violet',    c1: '#2e1065', c2: '#7c3aed' },
		'grad-sunset':   { label: 'Warm Sunset',     c1: '#7c2d12', c2: '#ea580c' },
		'grad-frost':    { label: 'Light Frost',     c1: '#eef2ff', c2: '#e0f2fe' }
	};

	var DEFAULTS = {
		theme: 'light',          // light | dark | system
		layout: 'default',       // default | mini | twocolumn | horizontal | detached | without-header
		width: 'fluid',          // fluid | box
		fontFamily: 'Nunito',

		accentMode: 'gradient',  // solid | gradient
		accentPreset: 'grad-corporate',
		accentColor1: '#0b1f3a',
		accentColor2: '#4338ca',

		topbarMode: 'solid',     // solid | gradient
		topbarPreset: 'solid-white',
		topbarColor1: '#ffffff',
		topbarColor2: '#eef2ff',

		sidebarMode: 'solid',    // solid | gradient
		sidebarPreset: 'solid-white',
		sidebarColor1: '#ffffff',
		sidebarColor2: '#eef2ff'
	};

	function hexToRgb(hex) {
		var clean = String(hex || '').replace('#', '');
		if (clean.length === 3) {
			clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
		}
		var num = parseInt(clean, 16);
		if (isNaN(num)) return { r: 67, g: 56, b: 202 };
		return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
	}

	function shadeHex(hex, percent) {
		var rgb = hexToRgb(hex);
		var factor = 1 + percent / 100;
		var r = Math.min(255, Math.max(0, Math.round(rgb.r * factor)));
		var g = Math.min(255, Math.max(0, Math.round(rgb.g * factor)));
		var b = Math.min(255, Math.max(0, Math.round(rgb.b * factor)));
		return '#' + [r, g, b].map(function (v) {
			var h = v.toString(16);
			return h.length === 1 ? '0' + h : h;
		}).join('');
	}

	function getLuminance(hex) {
		var rgb = hexToRgb(hex);
		return (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
	}

	function isSurfaceDark(mode, c1, c2) {
		if (mode === 'gradient') {
			return ((getLuminance(c1) + getLuminance(c2)) / 2) < 0.58;
		}
		return getLuminance(c1) < 0.58;
	}

	function getSavedAppearance() {
		try {
			var raw = localStorage.getItem(STORAGE_KEY);
			if (!raw) return Object.assign({}, DEFAULTS);
			return Object.assign({}, DEFAULTS, JSON.parse(raw));
		} catch (e) {
			return Object.assign({}, DEFAULTS);
		}
	}

	function saveAppearance(prefs) {
		var cfg = Object.assign({}, DEFAULTS, prefs || {});
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
		} catch (e) { /* ignore storage errors */ }
		applyAppearance(cfg);
		return cfg;
	}

	function resetAppearance() {
		try {
			localStorage.removeItem(STORAGE_KEY);
		} catch (e) { /* ignore */ }
		var styleEl = document.getElementById('portal-appearance-overrides');
		if (styleEl) styleEl.remove();
		return Object.assign({}, DEFAULTS);
	}


	function applyAppearance(prefs) {
		var cfg = Object.assign({}, DEFAULTS, prefs || {});

		// 1. Resolve Light / Dark / System Mode
		var resolvedTheme = cfg.theme;
		if (resolvedTheme === 'system' || resolvedTheme === 'auto') {
			resolvedTheme = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
		}

		var html = document.documentElement;
		html.setAttribute('data-theme', resolvedTheme);
		html.setAttribute('data-bs-theme', resolvedTheme);
		html.setAttribute('data-layout', cfg.layout || 'default');
		html.setAttribute('data-width', cfg.width || 'fluid');

		// 2. Resolve Accent Colors (Solid vs Gradient)
		var isAccentGrad = (cfg.accentMode === 'gradient');
		var accentPrimary = isAccentGrad ? cfg.accentColor2 : cfg.accentColor1;
		var accentHover = shadeHex(accentPrimary, -14);
		var accentBg = isAccentGrad
			? 'linear-gradient(135deg, ' + cfg.accentColor1 + ' 0%, ' + cfg.accentColor2 + ' 100%)'
			: cfg.accentColor1;
		var accentHoverBg = isAccentGrad
			? 'linear-gradient(135deg, ' + shadeHex(cfg.accentColor1, -12) + ' 0%, ' + shadeHex(cfg.accentColor2, -12) + ' 100%)'
			: accentHover;
		var accentRgb = hexToRgb(accentPrimary);
		var softBg = 'rgba(' + accentRgb.r + ',' + accentRgb.g + ',' + accentRgb.b + ',0.11)';
		var softBorder = 'rgba(' + accentRgb.r + ',' + accentRgb.g + ',' + accentRgb.b + ',0.32)';
		var accentText = isSurfaceDark(cfg.accentMode, cfg.accentColor1, cfg.accentColor2) ? '#ffffff' : '#0f172a';

		// 3. Resolve Top Bar Surface
		var topbarDefaultWhite = (cfg.topbarPreset === 'solid-white');
		var topbarBg = (resolvedTheme === 'dark' && topbarDefaultWhite)
			? '#1e293b'
			: (cfg.topbarMode === 'gradient'
				? 'linear-gradient(135deg, ' + cfg.topbarColor1 + ' 0%, ' + cfg.topbarColor2 + ' 100%)'
				: cfg.topbarColor1);
		var topbarDark = (resolvedTheme === 'dark' && topbarDefaultWhite)
			? true
			: isSurfaceDark(cfg.topbarMode, cfg.topbarColor1, cfg.topbarColor2);

		// 4. Resolve Sidebar Surface
		var sidebarDefaultWhite = (cfg.sidebarPreset === 'solid-white');
		var sidebarBg = (resolvedTheme === 'dark' && sidebarDefaultWhite)
			? '#1e293b'
			: (cfg.sidebarMode === 'gradient'
				? 'linear-gradient(180deg, ' + cfg.sidebarColor1 + ' 0%, ' + cfg.sidebarColor2 + ' 100%)'
				: cfg.sidebarColor1);
		var sidebarDark = (resolvedTheme === 'dark' && sidebarDefaultWhite)
			? true
			: isSurfaceDark(cfg.sidebarMode, cfg.sidebarColor1, cfg.sidebarColor2);

		// 5. Build & Inject Dynamic Stylesheet
		var styleEl = document.getElementById('portal-appearance-overrides');
		if (!styleEl) {
			styleEl = document.createElement('style');
			styleEl.id = 'portal-appearance-overrides';
			document.head.appendChild(styleEl);
		}

		var css = ''
			+ ':root {'
			+ '  --bs-primary: ' + accentPrimary + ';'
			+ '  --bs-primary-rgb: ' + accentRgb.r + ', ' + accentRgb.g + ', ' + accentRgb.b + ';'
			+ '  --portal-primary: ' + accentPrimary + ';'
			+ '  --portal-accent-bg: ' + accentBg + ';'
			+ '  --portal-soft-bg: ' + softBg + ';'
			+ '  --portal-soft-border: ' + softBorder + ';'
			+ '}\n'
			+ 'body { font-family: "' + cfg.fontFamily + '", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important; }\n'
			/* Theme Accent: Buttons, Badges, Switches, Banners & Modal Headers */
			+ '.btn-primary { background: ' + accentBg + ' !important; border-color: ' + accentPrimary + ' !important; color: ' + accentText + ' !important; }\n'
			+ '.btn-primary:hover, .btn-primary:focus { background: ' + accentHoverBg + ' !important; border-color: ' + accentHover + ' !important; color: ' + accentText + ' !important; }\n'
			+ '.btn-outline-primary { color: ' + accentPrimary + ' !important; border-color: ' + accentPrimary + ' !important; }\n'
			+ '.btn-outline-primary:hover { background: ' + accentBg + ' !important; color: ' + accentText + ' !important; }\n'
			+ '.bg-primary { background: ' + accentBg + ' !important; }\n'
			+ '.text-primary { color: ' + accentPrimary + ' !important; }\n'
			+ '.form-check-input:checked { background-color: ' + accentPrimary + ' !important; border-color: ' + accentPrimary + ' !important; }\n'
			+ '.settings-nav-header, .sec-hero-banner, .sec-modal-header, '
			+ '.zp-modal-header, .zp-detail-hero, '
			+ '.vendor-modal-header, .vendor-detail-hero, '
			+ '.user-modal-header, .user-detail-hero, '
			+ '.role-modal-header, .role-detail-hero, '
			+ '.del-modal-header, .del-detail-hero, '
			+ '.profile-hero-banner { background: ' + accentBg + ' !important; }\n'
			+ '.settings-nav-link.active { background: ' + softBg + ' !important; color: ' + accentPrimary + ' !important; border-left-color: ' + accentPrimary + ' !important; }\n'
			+ '.sec-item-icon:not(.danger):not(.success), .detail-tile-icon, .account-meta-icon { background: ' + softBg + ' !important; color: ' + accentPrimary + ' !important; }\n'
			+ '.action-btn-view { background: ' + softBg + ' !important; color: ' + accentPrimary + ' !important; border-color: ' + softBorder + ' !important; }\n'
			+ '.action-btn-view:hover { background: ' + accentBg + ' !important; color: ' + accentText + ' !important; }\n'
			+ '.portal-access-box { border-left-color: ' + accentPrimary + ' !important; }\n';

		/* Top Bar Styling + Automatic Contrast */
		css += '.header, .header .main-header { background: ' + topbarBg + ' !important; }\n';
		if (topbarDark) {
			css += ''
				+ '.header { border-bottom-color: rgba(255,255,255,0.12) !important; }\n'
				+ '.header .header-left { background: transparent !important; border-right-color: rgba(255,255,255,0.12) !important; }\n'
				+ '.header .nav-item-box > a, .header .user-menu > li > a, .header .mobile_btn { color: #f8fafc !important; }\n'
				+ '.header .nav-item-box > a { background: rgba(255,255,255,0.12) !important; border-color: rgba(255,255,255,0.18) !important; }\n'
				+ '.header .nav-item-box > a:hover { background: rgba(255,255,255,0.22) !important; }\n'
				+ '.header .top-nav-search .searchinputs input { background: rgba(255,255,255,0.12) !important; border-color: rgba(255,255,255,0.2) !important; color: #ffffff !important; }\n'
				+ '.header .top-nav-search .searchinputs input::placeholder { color: #cbd5e1 !important; }\n'
				+ '.header .top-nav-search .search-addon span, .header .user-menu .user-name { color: #f8fafc !important; }\n';
		} else {
			css += ''
				+ '.header { border-bottom-color: #e2e8f0 !important; }\n'
				+ '.header .nav-item-box > a, .header .user-menu > li > a { color: #334155 !important; }\n';
		}

		/* Sidebar Styling + Automatic Contrast */
		css += '.sidebar, .sidebar .sidebar-logo { background: ' + sidebarBg + ' !important; }\n';
		if (sidebarDark) {
			css += ''
				+ '.sidebar { border-right-color: rgba(255,255,255,0.1) !important; }\n'
				+ '.sidebar .sidebar-logo { border-bottom-color: rgba(255,255,255,0.1) !important; }\n'
				+ '.sidebar .sidebar-menu .submenu-hdr, .sidebar .sidebar-menu h6 { color: rgba(226,232,240,0.68) !important; }\n'
				+ '.sidebar .sidebar-menu ul li a, .sidebar .sidebar-menu ul li a span, .sidebar .sidebar-menu ul li a i { color: #e2e8f0 !important; }\n'
				+ '.sidebar .sidebar-menu ul li a:hover { background: rgba(255,255,255,0.10) !important; color: #ffffff !important; }\n'
				+ '.sidebar .sidebar-menu ul li.active > a, .sidebar .sidebar-menu ul li a.active { background: rgba(255,255,255,0.18) !important; color: #ffffff !important; font-weight: 600; }\n';
		} else {
			css += ''
				+ '.sidebar { border-right-color: #e2e8f0 !important; }\n'
				+ '.sidebar .sidebar-menu .submenu-hdr, .sidebar .sidebar-menu h6 { color: #64748b !important; }\n'
				+ '.sidebar .sidebar-menu ul li a { color: #334155 !important; }\n'
				+ '.sidebar .sidebar-menu ul li.active > a, .sidebar .sidebar-menu ul li a.active { background: ' + softBg + ' !important; color: ' + accentPrimary + ' !important; }\n'
				+ '.sidebar .sidebar-menu ul li.active > a i, .sidebar .sidebar-menu ul li.active > a span { color: ' + accentPrimary + ' !important; }\n';
		}

		/* Layout Modifiers */
		if (cfg.layout === 'without-header') {
			css += '.header { display: none !important; } .page-wrapper { padding-top: 0 !important; } .sidebar { top: 0 !important; }\n';
		} else if (cfg.layout === 'detached') {
			css += '@media (min-width: 992px) { .sidebar { top: 76px !important; left: 16px !important; bottom: 16px !important; height: auto !important; border-radius: 14px !important; box-shadow: 0 10px 30px rgba(15,23,42,0.08) !important; } .page-wrapper { margin-left: 274px !important; } }\n';
		}

		/* Boxed Width */
		if (cfg.width === 'box') {
			css += '@media (min-width: 1200px) { .main-wrapper { max-width: 1320px; margin: 0 auto !important; box-shadow: 0 0 36px rgba(15,23,42,0.10); } }\n';
		}

		/* Dark Mode Surface Polish */
		if (resolvedTheme === 'dark') {
			css += ''
				+ 'body, .page-wrapper { background-color: #0f172a !important; color: #e2e8f0 !important; }\n'
				+ '.card, .settings-nav-card, .sec-panel-card, .profile-form-card, .brand-asset-card, .integration-card, .custom-palette-box { background-color: #1e293b !important; border-color: #334155 !important; color: #e2e8f0 !important; }\n'
				+ '.card-header, .sec-modal-body, .zp-modal-body, .vendor-modal-body, .user-modal-body, .role-modal-body, .del-modal-body { background-color: #1e293b !important; border-color: #334155 !important; color: #e2e8f0 !important; }\n'
				+ '.sec-modal-footer, .zp-modal-footer, .vendor-modal-footer, .user-modal-footer, .role-modal-footer, .del-modal-footer { background-color: #0f172a !important; border-color: #334155 !important; }\n'
				+ '.sec-item-row, .border-bottom, .border-top { border-color: #334155 !important; }\n'
				+ '.sec-item-row:hover { background-color: #243044 !important; }\n'
				+ '.app-option-card, .app-pill-btn, .detail-info-tile, .account-meta-tile, .brand-upload-bar, .portal-access-box { background-color: #0f172a !important; border-color: #334155 !important; color: #e2e8f0 !important; }\n'
				+ '.detail-tile-val, .account-meta-val, .text-dark, .form-label, .settings-nav-link, h4, h5, h6 { color: #f1f5f9 !important; }\n'
				+ '.form-control, .form-select { background-color: #0f172a !important; border-color: #334155 !important; color: #f8fafc !important; }\n'
				+ '.table { --bs-table-bg: #1e293b; --bs-table-color: #e2e8f0; --bs-table-border-color: #334155; }\n';
		}

		styleEl.textContent = css;

		// 6. Apply Body Layout Classes
		var applyBodyClasses = function () {
			if (!document.body) return;
			document.body.classList.toggle('mini-sidebar', cfg.layout === 'mini');
			document.body.classList.toggle('menu-horizontal', cfg.layout === 'horizontal');
			document.body.classList.toggle('layout-box-mode', cfg.width === 'box');
		};

		if (document.body) {
			applyBodyClasses();
		} else {
			document.addEventListener('DOMContentLoaded', applyBodyClasses);
		}
	}

	window.PortalAppearance = {
		ACCENT_SOLIDS: ACCENT_SOLID_PRESETS,
		ACCENT_GRADIENTS: ACCENT_GRADIENT_PRESETS,
		SURFACE_SOLIDS: SURFACE_SOLID_PRESETS,
		SURFACE_GRADIENTS: SURFACE_GRADIENT_PRESETS,
		DEFAULTS: DEFAULTS,
		get: getSavedAppearance,
		save: saveAppearance,
		apply: applyAppearance,
		reset: resetAppearance,
		isDark: isSurfaceDark
	};

	// Apply immediately on page load before paint
	//applyAppearance(getSavedAppearance());
	
	// Only override Theme Customizer on load if the user saved custom Appearance settings
	if (localStorage.getItem(STORAGE_KEY)) {
		applyAppearance(getSavedAppearance());
	}

})();
