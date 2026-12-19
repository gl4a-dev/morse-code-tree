export const ROOT_X = 270;
export const ROOT_TOP_Y = 76;
export const ROOT_TIP_Y = 108;
export const ROOT_HUB_Y = 162;
export const TOP_ROW_Y = 162;

export const BOARD_NODES = [
	// Root
	{ pathKey: '', shape: 'triangle', label: '', labelPos: 1, x: ROOT_X, y: ROOT_TOP_Y },

	// Branch DOT (right)
	{ pathKey: 'dot', shape: 'circle', label: 'E', labelPos: 1, x: 318, y: TOP_ROW_Y },
	{ pathKey: 'dot-dot', shape: 'circle', label: 'I', labelPos: 1, x: 366, y: TOP_ROW_Y },
	{ pathKey: 'dot-dot-dot', shape: 'circle', label: 'S', labelPos: 1, x: 414, y: TOP_ROW_Y },
	{ pathKey: 'dot-dot-dot-dot', shape: 'circle', label: 'H', labelPos: 1, x: 462, y: TOP_ROW_Y },
	{ pathKey: 'dot-dot-dot-dash', shape: 'rect', label: 'V', labelPos: 5, x: 414, y: 242 },

	{ pathKey: 'dot-dot-dash', shape: 'rect', label: 'U', labelPos: 13, x: 366, y: 242 },
	{ pathKey: 'dot-dot-dash-dot', shape: 'circle', label: 'F', labelPos: 13, x: 366, y: 316 },

	{ pathKey: 'dot-dash', shape: 'rect', label: 'A', labelPos: 13, x: 318, y: 366 },
	{ pathKey: 'dot-dash-dot', shape: 'circle', label: 'R', labelPos: 9, x: 366, y: 366 },
	{ pathKey: 'dot-dash-dot-dot', shape: 'circle', label: 'L', labelPos: 5, x: 414, y: 366 },

	{ pathKey: 'dot-dash-dash', shape: 'rect', label: 'W', labelPos: 13, x: 318, y: 496 },
	{ pathKey: 'dot-dash-dash-dot', shape: 'circle', label: 'P', labelPos: 1, x: 366, y: 496 },
	{ pathKey: 'dot-dash-dash-dash', shape: 'rect', label: 'J', labelPos: 9, x: 318, y: 576 },

	// Branch DASH (left)
	{ pathKey: 'dash', shape: 'rect', label: 'T', labelPos: 1, x: 222, y: TOP_ROW_Y },
	{ pathKey: 'dash-dash', shape: 'rect', label: 'M', labelPos: 1, x: 150, y: TOP_ROW_Y },
	{ pathKey: 'dash-dash-dash', shape: 'rect', label: 'O', labelPos: 1, x: 78, y: TOP_ROW_Y },

	{ pathKey: 'dash-dash-dot', shape: 'circle', label: 'G', labelPos: 5, x: 150, y: 242 },
	{ pathKey: 'dash-dash-dot-dot', shape: 'circle', label: 'Z', labelPos: 5, x: 150, y: 316 },
	{ pathKey: 'dash-dash-dot-dash', shape: 'rect', label: 'Q', labelPos: 1, x: 78, y: 242 },

	{ pathKey: 'dash-dot', shape: 'circle', label: 'N', labelPos: 5, x: 222, y: 366 },
	{ pathKey: 'dash-dot-dash', shape: 'rect', label: 'K', labelPos: 1, x: 150, y: 366 },
	{ pathKey: 'dash-dot-dash-dot', shape: 'circle', label: 'C', labelPos: 13, x: 150, y: 440 },
	{ pathKey: 'dash-dot-dash-dash', shape: 'rect', label: 'Y', labelPos: 1, x: 78, y: 366 },

	{ pathKey: 'dash-dot-dot', shape: 'circle', label: 'D', labelPos: 5, x: 222, y: 496 },
	{ pathKey: 'dash-dot-dot-dash', shape: 'rect', label: 'X', labelPos: 13, x: 150, y: 496 },
	{ pathKey: 'dash-dot-dot-dot', shape: 'circle', label: 'B', labelPos: 9, x: 222, y: 576 },
];

export const BOARD_EDGES = [
	// E -> I -> S -> H e V
	['dot', 'dot-dot'],
	['dot-dot', 'dot-dot-dot'],
	['dot-dot-dot', 'dot-dot-dot-dot'],
	['dot-dot-dot', 'dot-dot-dot-dash'],

	// I -> U -> F
	['dot-dot', 'dot-dot-dash'],
	['dot-dot-dash', 'dot-dot-dash-dot'],

	// E -> A -> R -> L e W -> P / J
	['dot', 'dot-dash'],
	['dot-dash', 'dot-dash-dot'],
	['dot-dash-dot', 'dot-dash-dot-dot'],
	['dot-dash', 'dot-dash-dash'],
	['dot-dash-dash', 'dot-dash-dash-dot'],
	['dot-dash-dash', 'dot-dash-dash-dash'],

	// T -> M -> O
	['dash', 'dash-dash'],
	['dash-dash', 'dash-dash-dash'],

	// M -> G -> Z e Q
	['dash-dash', 'dash-dash-dot'],
	['dash-dash-dot', 'dash-dash-dot-dot'],
	['dash-dash-dot', 'dash-dash-dot-dash'],

	// T -> N -> K -> C / Y e D -> X / B
	['dash', 'dash-dot'],
	['dash-dot', 'dash-dot-dash'],
	['dash-dot-dash', 'dash-dot-dash-dot'],
	['dash-dot-dash', 'dash-dot-dash-dash'],
	['dash-dot', 'dash-dot-dot'],
	['dash-dot-dot', 'dash-dot-dot-dash'],
	['dash-dot-dot', 'dash-dot-dot-dot'],
];