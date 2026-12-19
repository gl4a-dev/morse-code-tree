import { EventBus } from './core/EventBus.js';
import { MORSE_TREE } from './core/morseTree.js';
import { MorseEngine } from './core/MorseEngine.js';
import { TelegraphStrategy } from './audio/TelegraphStrategy.js';
import { Retro8BitStrategy } from './audio/Retro8BitStrategy.js';
import { DisplayView } from './ui/DisplayView.js';
import { BOARD_NODES, BOARD_EDGES } from './ui/BoardLayout.js';
import { BoardBuilder } from './ui/BoardBuilder.js';
import { BoardView } from './ui/BoardView.js';

const bus = new EventBus();
const engine = new MorseEngine(bus, MORSE_TREE, {
    dotMaxMs: 200,
    letterGapMs: 800,
});

new DisplayView(bus, {
    pathEl: document.querySelector('#path-display'),
	candidateEl: document.querySelector('#candidate-display'),
	decodedEl: document.querySelector('#decoded-display'),
});

const boardContainer = document.querySelector('#board-container');
const { nodeElements, edgeElements } = new BoardBuilder(BOARD_NODES, BOARD_EDGES).build(boardContainer);
new BoardView(bus, nodeElements, edgeElements);

const AudioContextClass = window.AudioContext || window.webkitAudioContext;
const audioContext = new AudioContextClass();

const strategies = {
	telegraph: new TelegraphStrategy(audioContext, 650),
	retro: new Retro8BitStrategy(audioContext, 440),
};

let currentAudio = strategies.telegraph;

const soundSelect = document.querySelector('#sound-select');
soundSelect.addEventListener('change', () => {
	currentAudio.stop();
	currentAudio = strategies[soundSelect.value] ?? strategies.telegraph;
    engine.cancelPress?.();
	soundSelect.blur();
});

bus.on('SIGNAL_START', () => {
    currentAudio.start();
});

bus.on('SIGNAL_END', () => {
	currentAudio.stop();
});

bus.on('NODE_CHANGED', () => {
	currentAudio.stop();
});

bus.on('LETTER_COMMITTED', ({ char, path }) => {
    console.log('[LETTER_COMMITTED]', char ?? '(invalid)', path);
});

window.addEventListener('blur', () => {
    engine.cancelPress?.();
    currentAudio.stop();
});

window.addEventListener('keydown', (e) => {
    const tag = e.target?.tagName;
    if (tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.code !== 'Space' || e.repeat) return;
    e.preventDefault();
    engine.press();
});

window.addEventListener('keyup', (e) => {
    if (e.code !== 'Space') return;
    engine.release();
});