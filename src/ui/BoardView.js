export class BoardView {
	constructor(bus, nodeElements, edgeElements = new Map()) {
		this.bus = bus;
		this.nodeElements = nodeElements;
		this.edgeElements = edgeElements;

		this.setRootActive(true);

		this.bus.on('SIGNAL_START', () => {
			this.setRootActive(true);
		});

		this.bus.on('NODE_CHANGED', ({ path, isValid }) => {
			this.clearStates();

			if (path.length > 0) {
				this.edgeElements.get('root-stem')?.classList.add('is-active');
				const firstBranch = path[0];
				this.edgeElements.get(`root-hub->${firstBranch}`)?.classList.add('is-active');
			}

			const keys = [];
			for (let i = 0; i < path.length; i += 1) {
				keys.push(path.slice(0, i + 1).join('-'));
			}

			for (let i = 0; i < keys.length; i += 1) {
				const currKey = keys[i];

				if (i > 0) {
					const prevKey = keys[i - 1];
					this.edgeElements.get(`${prevKey}->${currKey}`)?.classList.add('is-active');
				}

				const nodeEl = this.nodeElements.get(currKey);
				if (!nodeEl) continue;

				const isLast = i === keys.length - 1;
				nodeEl.classList.add('is-trail');
				if (isLast && isValid) {
					nodeEl.classList.add('is-candidate');
				}
			}
		});

		this.bus.on('TREE_RESET', () => {
			this.clearStates();
			this.setRootActive(true);
		});
	}

	clearStates() {
		for (const el of this.nodeElements.values()) {
			el.classList.remove('is-root-active', 'is-trail', 'is-candidate');
		}
		for (const edge of this.edgeElements.values()) {
			edge.classList.remove('is-active');
		}
	}

	setRootActive(active) {
		const root = this.nodeElements.get('');
		if (!root) return;
		root.classList.toggle('is-root-active', active);
	}
}