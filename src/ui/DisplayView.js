export class DisplayView {
	constructor(bus, elements) {
		this.bus = bus;
		this.pathEl = elements.pathEl;
		this.candidateEl = elements.candidateEl;
		this.decodedEl = elements.decodedEl;
		this.decodedText = '';

		this.bus.on('NODE_CHANGED', ({ path, candidateChar, isValid }) => {
			const symbols = path.map((step) => (step === 'dot' ? '.' : '-')).join(' ');
			this.pathEl.textContent = symbols || '—';

			if (!isValid) {
				this.candidateEl.textContent = 'invalid';
			} else {
				this.candidateEl.textContent = candidateChar ?? 'root';
			}
		});

		this.bus.on('LETTER_COMMITTED', ({ char }) => {
			this.decodedText += char ?? '?';
			this.decodedEl.textContent = this.decodedText;
		});

		this.bus.on('TREE_RESET', () => {
			this.pathEl.textContent = '—';
			this.candidateEl.textContent = 'root';
		});
	}
}