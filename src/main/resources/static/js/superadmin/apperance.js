document.addEventListener('DOMContentLoaded', function () {
	if (!window.ThemeManager || !document.getElementById('appearanceForm')) return;

	var draft = window.ThemeManager.get();

	function syncAppearanceForm(cfg) {
		document.querySelectorAll('[data-theme-choice]').forEach(function (el) {
			var match = el.getAttribute('data-theme-choice') === cfg.theme;
			el.classList.toggle('active', match);
			el.classList.toggle('border-primary', match);
		});

		document.querySelectorAll('[data-color-choice]').forEach(function (el) {
			el.classList.toggle('active', el.getAttribute('data-color-choice') === cfg.color);
		});

		var isSmall = (cfg.layout === 'mini');
		var expandToggle = document.getElementById('expandSidebarToggle');
		var sizeSelect = document.getElementById('sidebarSizeSelect');
		var fontSelect = document.getElementById('fontFamilySelect');

		if (expandToggle) expandToggle.checked = !isSmall;
		if (sizeSelect) sizeSelect.value = isSmall ? 'mini' : 'default';
		if (fontSelect) fontSelect.value = cfg.fontFamily || 'Nunito';
	}

	syncAppearanceForm(draft);

	// Keep Appearance form synced if user changes anything in the right-side drawer
	window.addEventListener('portal:theme-updated', function (e) {
		draft = Object.assign({}, e.detail);
		syncAppearanceForm(draft);
	});

	// Theme cards (Light / Dark / Automatic) -> live preview
	document.querySelectorAll('[data-theme-choice]').forEach(function (el) {
		el.style.cursor = 'pointer';
		el.addEventListener('click', function () {
			draft.theme = this.getAttribute('data-theme-choice');
			window.ThemeManager.apply(draft, false);
		});
	});

	// Accent color swatches -> live preview
	document.querySelectorAll('[data-color-choice]').forEach(function (el) {
		el.style.cursor = 'pointer';
		el.addEventListener('click', function () {
			draft.color = this.getAttribute('data-color-choice');
			window.ThemeManager.apply(draft, false);
		});
	});

	// Expand Sidebar toggle -> live preview
	var expandToggle = document.getElementById('expandSidebarToggle');
	if (expandToggle) {
		expandToggle.addEventListener('change', function () {
			draft.layout = this.checked ? 'default' : 'mini';
			window.ThemeManager.apply(draft, false);
		});
	}

	// Sidebar Size dropdown -> live preview
	var sizeSelect = document.getElementById('sidebarSizeSelect');
	if (sizeSelect) {
		sizeSelect.addEventListener('change', function () {
			draft.layout = this.value;
			window.ThemeManager.apply(draft, false);
		});
	}

	// Font Family dropdown -> live preview
	var fontSelect = document.getElementById('fontFamilySelect');
	if (fontSelect) {
		fontSelect.addEventListener('change', function () {
			draft.fontFamily = this.value;
			window.ThemeManager.apply(draft, false);
		});
	}

	// Save Changes -> persists permanently to localStorage & syncs right-side drawer
	document.getElementById('appearanceForm').addEventListener('submit', function (e) {
		e.preventDefault();
		window.ThemeManager.save(draft);
		alert('Appearance theme saved successfully.');
	});

	// Cancel -> reverts unsaved preview back to last saved theme
	var cancelBtn = document.getElementById('cancelAppearanceBtn');
	if (cancelBtn) {
		cancelBtn.addEventListener('click', function () {
			draft = window.ThemeManager.get();
			window.ThemeManager.apply(draft, false);
		});
	}
});
