import { TelegraphStrategy } from './TelegraphStrategy.js';


export class Retro8BitStrategy extends TelegraphStrategy {
	constructor(audioContext, frequency = 440) {
		super(audioContext, frequency);
	}

	start() {
		super.start();
		if (this.oscillator) {
			this.oscillator.type = 'square';
		}
	}
}