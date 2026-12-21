export class DisplayView {
	constructor(bus, elements) {
		this.bus = bus;
		this.pathEl = elements.pathEl;
		this.candidateEl = elements.candidateEl;
		this.morseEl = elements.morseEl;
		this.decodedEl = elements.decodedEl;

		this.decodedText = '';
		this.morseTranscript = '';
		this.currentLetterMorse = '';

		this.bus.on('NODE_CHANGED', ({ branch, path, candidateChar, isValid }) => {
			const symbol = branch === 'dot' ? '.' : '-';
			this.currentLetterMorse += symbol;

			const symbols = path.map((step) => (step === 'dot' ? '.' : '-')).join(' ');
			this.pathEl.textContent = symbols || '—';
			this.candidateEl.textContent = !isValid ? 'invalid' : (candidateChar ?? 'root');

			const preview = this.morseTranscript
				? `${this.morseTranscript} ${this.currentLetterMorse}`
				: this.currentLetterMorse;
			this.morseEl.textContent = preview || '—';
		});

		this.bus.on('LETTER_COMMITTED', ({ char }) => {
			this.decodedText += char ?? '?';
			this.decodedEl.textContent = this.decodedText;

			if (this.currentLetterMorse) {
				this.morseTranscript = this.morseTranscript
					? `${this.morseTranscript} ${this.currentLetterMorse}`
					: this.currentLetterMorse;
				this.currentLetterMorse = '';
			}
			this.morseEl.textContent = this.morseTranscript || '—';
		});

		this.bus.on('TREE_RESET', () => {
			this.currentLetterMorse = '';
			this.pathEl.textContent = '—';
			this.candidateEl.textContent = 'root';
		});
	}

	clear() {
		this.decodedText = '';
		this.morseTranscript = '';
		this.currentLetterMorse = '';
		this.decodedEl.textContent = '';
		this.morseEl.textContent = '—';
		this.pathEl.textContent = '—';
		this.candidateEl.textContent = 'root';
	}
}