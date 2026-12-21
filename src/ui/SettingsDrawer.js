export class SettingsDrawer {
	constructor({ drawerEl, backdropEl, toggleBtn, closeBtn, onToggle }) {
		this.drawerEl = drawerEl;
		this.backdropEl = backdropEl;
		this.toggleBtn = toggleBtn;
		this.closeBtn = closeBtn;
		this.onToggle = onToggle;
		this.isOpen = false;

		toggleBtn.addEventListener('click', () => this.toggle());
		closeBtn.addEventListener('click', () => this.close());
		backdropEl.addEventListener('click', () => this.close());

		window.addEventListener('keydown', (e) => {
			if (e.key === 'Escape' && this.isOpen) {
				this.close();
			}
		});
	}

	open() {
		this.setOpen(true);
	}

	close() {
		this.setOpen(false);
	}

	toggle() {
		this.setOpen(!this.isOpen);
	}

	setOpen(open) {
		this.isOpen = open;
		this.drawerEl.classList.toggle('is-open', open);
		this.drawerEl.setAttribute('aria-hidden', String(!open));
		this.toggleBtn.setAttribute('aria-expanded', String(open));
		this.backdropEl.hidden = !open;
		this.onToggle?.(open);
	}
}