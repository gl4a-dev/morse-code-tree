import test from 'node:test';
import assert from 'node:assert/strict';

import { EventBus } from '../src/core/EventBus.js';
import { MORSE_TREE } from '../src/core/morseTree.js';
import { MorseEngine } from '../src/core/MorseEngine.js';

function createHarness(t, config = {}) {
    let now = 0;
    t.mock.method(performance, 'now', () => now);

    const timers = t.mock.timers;
    timers.enable({ apis: ['setTimeout'] });

    const bus = new EventBus();
    const engine = new MorseEngine(bus, MORSE_TREE, {
        dotMaxMs: 200,
        letterGapMs: 800,
        ...config,
    });

    const events = [];
    bus.on('SIGNAL_START', () => events.push({ type: 'SIGNAL_START' }));
    bus.on('SIGNAL_END', (payload) => events.push({ type: 'SIGNAL_END', ...payload }));
    bus.on('NODE_CHANGED', (payload) => events.push({ type: 'NODE_CHANGED', ...payload }));
    bus.on('LETTER_COMMITTED', (payload) => events.push({ type: 'LETTER_COMMITTED', ...payload }));
    bus.on('TREE_RESET', () => events.push({ type: 'TREE_RESET' }));

    const advance = (ms) => {
        now += ms;
        timers.tick(ms);
    };

    const tap = (durationMs) => {
        engine.press();
        now += durationMs;
        engine.release();
    };

    return { bus, engine, events, advance, tap };
}

test('decodes E with a short tap and pause', (t) => {
    const { events, advance, tap } = createHarness(t);

    tap(80);
    advance(800);

    const committed = events.filter((e) => e.type === 'LETTER_COMMITTED');
    assert.deepEqual(committed, [{ type: 'LETTER_COMMITTED', char: 'E', path: ['dot'] }]);
});

test('decodes SOS and resets the tree between letters', (t) => {
    const { events, advance, tap } = createHarness(t);

    // S: ...
    tap(60);
    tap(60);
    tap(60);
    advance(800);

    // O: ---
    tap(300);
    tap(300);
    tap(300);
    advance(800);

    // S: ...
    tap(60);
    tap(60);
    tap(60);
    advance(800);

    const letters = events
        .filter((e) => e.type === 'LETTER_COMMITTED')
        .map((e) => e.char);

    assert.deepEqual(letters, ['S', 'O', 'S']);
});

test('cancels the pause timer if a new tap comes before the limit', (t) => {
    const { events, advance, tap } = createHarness(t);

    tap(60); // E
    advance(500); // still in 800ms
    tap(60); // turns I (..)
    advance(800);

    const committed = events.filter((e) => e.type === 'LETTER_COMMITTED');
    assert.equal(committed.length, 1);
    assert.equal(committed[0].char, 'I');
    assert.deepEqual(committed[0].path, ['dot', 'dot']);
});

test('marks invalid path and returns (null) after the pause', (t) => {
    const { events, advance, tap } = createHarness(t);

    // H is .... (4 dots); 5th goes out of the tree
    for (let i = 0; i < 5; i += 1) {
        tap(50);
    }

    const lastNode = events.filter((e) => e.type === 'NODE_CHANGED').at(-1);
    assert.equal(lastNode.isValid, false);

    advance(800);
    const committed = events.filter((e) => e.type === 'LETTER_COMMITTED').at(-1);
    assert.equal(committed.char, null);
});

test('cancels an active press cleanly and keeps existing path timer', (t) => {
    const { engine, events, advance, tap } = createHarness(t);

    tap(60); // E in path
    engine.press();
    advance(50);
    engine.cancelPress();

    assert.ok(events.some((e) => e.type === 'SIGNAL_END' && e.cancelled === true));

    advance(800);
    const committed = events.filter((e) => e.type === 'LETTER_COMMITTED');
    assert.deepEqual(committed, [{ type: 'LETTER_COMMITTED', char: 'E', path: ['dot'] }]);
});