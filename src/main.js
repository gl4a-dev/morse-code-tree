import { EventBus } from './core/EventBus.js';
import { MORSE_TREE } from './core/morseTree.js';
import { MorseEngine } from './core/MorseEngine.js';
import { StatsTracker } from './core/StatsTracker.js';
import { TelegraphStrategy } from './audio/TelegraphStrategy.js';
import { Retro8BitStrategy } from './audio/Retro8BitStrategy.js';
import { DisplayView } from './ui/DisplayView.js';
import { StatsView } from './ui/StatsView.js';
import { BOARD_NODES, BOARD_EDGES } from './ui/BoardLayout.js';
import { BoardBuilder } from './ui/BoardBuilder.js';
import { BoardView } from './ui/BoardView.js';
import { InputManager } from './input/InputManager.js';
import { SettingsDrawer } from './ui/SettingsDrawer.js';

const STORAGE_KEY = 'morse-tree-toy:prefs:v1';

function loadPrefs() {
	try {
		return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
	} catch {
		return {};
	}
}

function savePrefs(prefs) {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
	} catch {
		// Ignores storage failures
	}
}

const prefs = {
	sound: 'telegraph',
	keyCode: 'Space',
	pointerEnabled: true,
	dotMaxMs: 200,
	letterGapMs: 800,
	...loadPrefs(),
};

const bus = new EventBus();
const engine = new MorseEngine(bus, MORSE_TREE, {
	dotMaxMs: prefs.dotMaxMs,
	letterGapMs: prefs.letterGapMs,
});

const statsTracker = new StatsTracker(bus);

const displayView = new DisplayView(bus, {
	pathEl: document.querySelector('#path-display'),
	candidateEl: document.querySelector('#candidate-display'),
	morseEl: document.querySelector('#morse-display'),
	decodedEl: document.querySelector('#decoded-display'),
});

new StatsView(bus, {
	dotEl: document.querySelector('#stat-dot'),
	dashEl: document.querySelector('#stat-dash'),
	charTimeEl: document.querySelector('#stat-char-time'),
	countsEl: document.querySelector('#stat-counts'),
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

let currentAudio = strategies[prefs.sound] ?? strategies.telegraph;

bus.on('SIGNAL_START', () => currentAudio.start());
bus.on('SIGNAL_END', () => currentAudio.stop());
bus.on('NODE_CHANGED', () => currentAudio.stop());

const inputManager = new InputManager(engine, {
	keyCode: prefs.keyCode,
	pointerEnabled: prefs.pointerEnabled,
});
inputManager.mount(boardContainer);

const drawer = new SettingsDrawer({
	drawerEl: document.querySelector('#settings-drawer'),
	backdropEl: document.querySelector('#drawer-backdrop'),
	toggleBtn: document.querySelector('#drawer-toggle'),
	closeBtn: document.querySelector('#drawer-close'),
	onToggle: (isOpen) => {
		inputManager.setLocked(isOpen);
		if (isOpen) currentAudio.stop();
	},
});

const soundSelect = document.querySelector('#sound-select');
const keyInput = document.querySelector('#key-binding-input');
const captureKeyBtn = document.querySelector('#capture-key-btn');
const pointerToggle = document.querySelector('#pointer-toggle');
const dotMaxInput = document.querySelector('#dot-max-input');
const letterGapInput = document.querySelector('#letter-gap-input');

soundSelect.value = prefs.sound;
keyInput.value = prefs.keyCode;
pointerToggle.checked = prefs.pointerEnabled;
dotMaxInput.value = String(prefs.dotMaxMs);
letterGapInput.value = String(prefs.letterGapMs);

soundSelect.addEventListener('change', () => {
	currentAudio.stop();
	prefs.sound = soundSelect.value;
	currentAudio = strategies[prefs.sound] ?? strategies.telegraph;
	savePrefs(prefs);
	soundSelect.blur();
});

captureKeyBtn.addEventListener('click', () => {
    keyInput.value = 'Pressione uma tecla...';
	inputManager.startKeyCapture((code) => {
		prefs.keyCode = code;
		keyInput.value = code;
		savePrefs(prefs);
	});
});

pointerToggle.addEventListener('change', () => {
	prefs.pointerEnabled = pointerToggle.checked;
	inputManager.setPointerEnabled(prefs.pointerEnabled);
	savePrefs(prefs);
});

dotMaxInput.addEventListener('change', () => {
	const value = Number(dotMaxInput.value);
	if (!Number.isFinite(value) || value < 50) return;
	prefs.dotMaxMs = value;
	engine.config.dotMaxMs = value;
	savePrefs(prefs);
});

letterGapInput.addEventListener('change', () => {
	const value = Number(letterGapInput.value);
	if (!Number.isFinite(value) || value < 250) return;
	prefs.letterGapMs = value;
	engine.config.letterGapMs = value;
	savePrefs(prefs);
});

document.querySelector('#clear-decoded-btn').addEventListener('click', () => {
	displayView.clear();
});

document.querySelector('#reset-stats-btn').addEventListener('click', () => {
	statsTracker.reset();
});

window.addEventListener('blur', () => {
	engine.cancelPress?.();
	currentAudio.stop();
});

drawer.close();