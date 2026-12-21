export class InputManager {
	constructor(engine, options = {}) {
		this.engine = engine;
		this.keyCode = options.keyCode ?? 'Space';
		this.pointerEnabled = options.pointerEnabled ?? true;
		this.locked = false;
		this.capturingKey = false;
		this.onKeyCaptured = null;

		this.handleKeyDown = (e) => {
			if (this.capturingKey) {
				e.preventDefault();
				e.stopPropagation();
				this.capturingKey = false;
				this.keyCode = e.code;
				this.onKeyCaptured?.(e.code);
				return;
			}

			if (this.locked) return;
			const tag = e.target?.tagName;
			if (tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA') return;
			if (e.code !== this.keyCode || e.repeat) return;
			e.preventDefault();
			this.engine.press();
		};

		this.handleKeyUp = (e) => {
			if (this.locked) return;
			if (e.code !== this.keyCode) return;
			this.engine.release();
		};

		this.handleBlur = () => {
			this.engine.cancelPress?.();
		};
	}

	mount(boardContainer) {
		this.boardContainer = boardContainer;
		window.addEventListener('keydown', this.handleKeyDown);
		window.addEventListener('keyup', this.handleKeyUp);
		window.addEventListener('blur', this.handleBlur);

		this.onPointerDown = (e) => {
			if (this.locked || !this.pointerEnabled) return;
			if (e.button !== 0 && e.pointerType === 'mouse') return;
			e.preventDefault();
			this.boardContainer.setPointerCapture?.(e.pointerId);
			this.engine.press();
		};

		this.onPointerUp = () => {
			if (!this.pointerEnabled) return;
			this.engine.release();
		};

		boardContainer.addEventListener('pointerdown', this.onPointerDown);
		window.addEventListener('pointerup', this.onPointerUp);
		window.addEventListener('pointercancel', this.handleBlur);
	}

	setLocked(locked) {
		this.locked = locked;
		if (locked) {
			this.capturingKey = false;
			this.engine.cancelPress?.();
		}
	}

	startKeyCapture(callback) {
		this.capturingKey = true;
		this.onKeyCaptured = callback;
	}

	setKeyCode(code) {
		this.keyCode = code;
	}

	setPointerEnabled(enabled) {
		this.pointerEnabled = Boolean(enabled);
		if (!this.pointerEnabled) {
			this.engine.cancelPress?.();
		}
	}
}