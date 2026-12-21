function formatMeanStd(stat) {
	if (!stat || stat.count === 0) return '—';
	return `${Math.round(stat.mean)} ms / ±${Math.round(stat.stdDev)} ms`;
}

export class StatsView {
	constructor(bus, elements) {
		this.dotEl = elements.dotEl;
		this.dashEl = elements.dashEl;
		this.charTimeEl = elements.charTimeEl;
		this.countsEl = elements.countsEl;

		bus.on('STATS_UPDATED', (snapshot) => {
			this.render(snapshot);
		});
	}

	render(snapshot) {
		this.dotEl.textContent = formatMeanStd(snapshot.dot);
		this.dashEl.textContent = formatMeanStd(snapshot.dash);
		this.charTimeEl.textContent =
			snapshot.charTime.count > 0
				? `${Math.round(snapshot.charTime.mean)} ms`
				: '—';
		this.countsEl.textContent = `${snapshot.committedLetters} / ${snapshot.totalSignals}`;
	}
}