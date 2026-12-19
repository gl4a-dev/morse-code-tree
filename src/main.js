import { EventBus } from './core/EventBus.js';
import { MORSE_TREE } from './core/morseTree.js';
import { MorseEngine } from './core/MorseEngine.js';

const bus = new EventBus();
const engine = new MorseEngine(bus, MORSE_TREE, {
    dotMaxMs: 200,
    letterGapMs: 800,
});

bus.on('NODE_CHANGED', ({ branch, path, candidateChar, isValid }) => {
    console.log('[NODE_CHANGED]', { branch, path, candidateChar, isValid });
});

bus.on('LETTER_COMMITTED', ({ char, path }) => {
    console.log('[LETTER_COMMITTED]', char ?? '(invalid)', path);
});

window.addEventListener('keydown', (e) => {
    if (e.code !== 'Space' || e.repeat) return;
    e.preventDefault();
    engine.press();
});

window.addEventListener('keyup', (e) => {
    if (e.code !== 'Space') return;
    engine.release();
});