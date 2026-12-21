class EngineState {
    press() {}
    release() {}
    cancel() {}
    onGapTimeout() {}
}

class IdleState extends EngineState {
    constructor(engine) {
        super();
        this.engine = engine;
    }

    press() {
        this.engine.clearGapTimer();
        this.engine.pressStart = performance.now();
        this.engine.setState(this.engine.states.pressing);
        this.engine.bus.emit('SIGNAL_START');
    }
}

class PressingState extends EngineState {
    constructor(engine) {
        super();
        this.engine = engine;
    }

    release() {
        const duration = performance.now() - this.engine.pressStart;
        this.engine.pressStart = null;

        const branch = duration < this.engine.config.dotMaxMs ? 'dot' : 'dash';
        this.engine.advanceNode(branch, duration);

        this.engine.setState(this.engine.states.waitingGap);
        this.engine.scheduleGapTimer();
    }

    cancel() {
		this.engine.pressStart = null;
		this.engine.bus.emit('SIGNAL_END', { cancelled: true });

		if (this.engine.path.length > 0) {
			this.engine.setState(this.engine.states.waitingGap);
			this.engine.scheduleGapTimer();
		} else {
			this.engine.setState(this.engine.states.idle);
		}
    }
}

class WaitingGapState extends EngineState {
    constructor(engine) {
        super();
        this.engine = engine;
    }

    press() {
        this.engine.clearGapTimer();
        this.engine.pressStart = performance.now();
        this.engine.setState(this.engine.states.pressing);
        this.engine.bus.emit('SIGNAL_START');
    }

    onGapTimeout() {
        this.engine.commitLetter();
        this.engine.setState(this.engine.states.idle);
    }
}

export class MorseEngine {
    constructor(bus, rootNode, config = {}) {
        this.bus = bus;
        this.rootNode = rootNode;
        this.currentNode = rootNode;
        this.path = [];
        this.pressStart = null;
        this.gapTimer = null;

        this.config = {
            dotMaxMs: config.dotMaxMs ?? 200,
            letterGapMs: config.letterGapMs ?? 800,
        };

        this.states = {
            idle: new IdleState(this),
            pressing: new PressingState(this),
            waitingGap: new WaitingGapState(this),
        };
        this.state = this.states.idle;
    }

    setState(nextState) {
        this.state = nextState;
    }

    press() {
        this.state.press();
    }

    release() {
        this.state.release();
    }

	cancelPress() {
        this.state.cancel();
    }

    advanceNode(branch, durationMs = null) {
        this.path.push(branch);
        this.currentNode = this.currentNode ? this.currentNode[branch] ?? null : null;

        this.bus.emit('NODE_CHANGED', {
            branch,
            durationMs,
            path: [...this.path],
            candidateChar: this.currentNode?.char ?? null,
            isValid: Boolean(this.currentNode),
        });
    }

    scheduleGapTimer() {
        this.clearGapTimer();
        this.gapTimer = setTimeout(() => {
            this.state.onGapTimeout();
        }, this.config.letterGapMs);
    }

    clearGapTimer() {
        if (this.gapTimer !== null) {
            clearTimeout(this.gapTimer);
            this.gapTimer = null;
        }
    }

    commitLetter() {
        const char = this.currentNode?.char ?? null;
        const path = [...this.path];

        this.currentNode = this.rootNode;
        this.path = [];

        this.bus.emit('LETTER_COMMITTED', { char, path });
        this.bus.emit('TREE_RESET');
    }
}