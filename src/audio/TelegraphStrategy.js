import { AudioStrategy } from './AudioStrategy.js';

export class TelegraphStrategy extends AudioStrategy {
	constructor(audioContext, frequency = 650) {
		super();
		this.audioContext = audioContext;
		this.frequency = frequency;
		this.oscillator = null;
		this.gainNode = null;
		this.activeVoices = new Set();
	}

	start() {
		if (this.oscillator) return;

		if (this.audioContext.state === 'suspended') {
			this.audioContext.resume();
		}

		const now = this.audioContext.currentTime;
		const osc = this.audioContext.createOscillator();
		const gain = this.audioContext.createGain();

		osc.type = 'sine';
		osc.frequency.setValueAtTime(this.frequency, now);

		gain.gain.setValueAtTime(0.0001, now);
		gain.gain.exponentialRampToValueAtTime(0.15, now + 0.008);

		osc.connect(gain);
		gain.connect(this.audioContext.destination);
		osc.start(now);

		this.oscillator = osc;
		this.gainNode = gain;
		this.activeVoices.add({ osc, gain });
	}

	stop() {
		if (this.oscillator && this.gainNode) {
			const now = this.audioContext.currentTime;
			const osc = this.oscillator;
			const gain = this.gainNode;

			this.oscillator = null;
			this.gainNode = null;

			gain.gain.cancelScheduledValues(now);
			gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), now);
			gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.012);

			osc.stop(now + 0.015);
			osc.onended = () => {
				osc.disconnect();
				gain.disconnect();
				for (const voice of this.activeVoices) {
					if (voice.osc === osc) {
						this.activeVoices.delete(voice);
					}
				}
			};
		}

		if (this.activeVoices.size > 0) {
			const now = this.audioContext.currentTime;
			for (const voice of [...this.activeVoices]) {
				try {
					voice.gain.gain.cancelScheduledValues(now);
					voice.gain.gain.setValueAtTime(0.0001, now);
					voice.osc.stop(now + 0.01);
				} catch {
					// Ignores
				}
				voice.osc.disconnect();
				voice.gain.disconnect();
				this.activeVoices.delete(voice);
			}
		}
	}
}