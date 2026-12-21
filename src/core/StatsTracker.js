function computeStats(values) {
	if (values.length === 0) {
		return { mean: null, stdDev: null, count: 0 };
	}
	const count = values.length;
	const mean = values.reduce((acc, v) => acc + v, 0) / count;
	const variance = values.reduce((acc, v) => acc + (v - mean) ** 2, 0) / count;
	return { mean, stdDev: Math.sqrt(variance), count };
}

export class StatsTracker {
	constructor(bus, clock = () => performance.now()) {
		this.bus = bus;
		this.clock = clock;
		this.dotDurations = [];
		this.dashDurations = [];
		this.charTimes = [];
		this.letterStartTime = null;
		this.committedLetters = 0;

		this.bus.on('SIGNAL_START', () => {
			if (this.letterStartTime === null) {
				this.letterStartTime = this.clock();
			}
		});

		this.bus.on('NODE_CHANGED', ({ branch, durationMs }) => {
			if (typeof durationMs !== 'number') return;
			if (branch === 'dot') {
				this.dotDurations.push(durationMs);
			} else if (branch === 'dash') {
				this.dashDurations.push(durationMs);
			}
			this.emitUpdate();
		});

		this.bus.on('LETTER_COMMITTED', () => {
			if (this.letterStartTime !== null) {
				this.charTimes.push(this.clock() - this.letterStartTime);
				this.letterStartTime = null;
			}
			this.committedLetters += 1;
			this.emitUpdate();
		});

		this.bus.on('TREE_RESET', () => {
			this.letterStartTime = null;
		});
	}

	reset() {
		this.dotDurations = [];
		this.dashDurations = [];
		this.charTimes = [];
		this.letterStartTime = null;
		this.committedLetters = 0;
		this.emitUpdate();
	}

	getSnapshot() {
		return {
			dot: computeStats(this.dotDurations),
			dash: computeStats(this.dashDurations),
			charTime: computeStats(this.charTimes),
			committedLetters: this.committedLetters,
			totalSignals: this.dotDurations.length + this.dashDurations.length,
		};
	}

	emitUpdate() {
		this.bus.emit('STATS_UPDATED', this.getSnapshot());
	}
}