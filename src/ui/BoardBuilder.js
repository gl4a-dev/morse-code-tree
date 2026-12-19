import { ROOT_X, ROOT_TOP_Y, ROOT_TIP_Y, ROOT_HUB_Y, TOP_ROW_Y } from './BoardLayout.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function createSvgElement(tag, attrs = {}) {
	const el = document.createElementNS(SVG_NS, tag);
	for (const [key, value] of Object.entries(attrs)) {
		el.setAttribute(key, String(value));
	}
	return el;
}

function getNodeBounds(node) {
	if (node.shape === 'triangle') {
		return {
			left: node.x - 19,
			right: node.x + 19,
			top: ROOT_TOP_Y,
			bottom: ROOT_TIP_Y,
			cx: node.x,
			cy: (ROOT_TOP_Y + ROOT_TIP_Y) / 2,
		};
	}

	if (node.shape === 'rect') {
		return {
			left: node.x - 18,
			right: node.x + 18,
			top: node.y - 10,
			bottom: node.y + 10,
			cx: node.x,
			cy: node.y,
		};
	}

	return {
		left: node.x - 12,
		right: node.x + 12,
		top: node.y - 12,
		bottom: node.y + 12,
		cx: node.x,
		cy: node.y,
	};
}

function resolveLabelPlacement(node, pos = 1) {
	const b = getNodeBounds(node);
	const gapX = 7;
	const gapY = 6;
	const vInset = 4;

	switch (pos) {
		case 1:
			return { x: b.cx, y: b.top - gapY, anchor: 'middle', baseline: 'auto' };
		case 2:
			return { x: b.right, y: b.top - gapY, anchor: 'end', baseline: 'auto' };
		case 3:
			return { x: b.right + gapX, y: b.top - gapY, anchor: 'start', baseline: 'auto' };
		case 4:
			return { x: b.right + gapX, y: b.top + vInset, anchor: 'start', baseline: 'hanging' };
		case 5:
			return { x: b.right + gapX, y: b.cy, anchor: 'start', baseline: 'central' };
		case 6:
			return { x: b.right + gapX, y: b.bottom - vInset, anchor: 'start', baseline: 'ideographic' };
		case 7:
			return { x: b.right + gapX, y: b.bottom + gapY, anchor: 'start', baseline: 'hanging' };
		case 8:
			return { x: b.right, y: b.bottom + gapY, anchor: 'end', baseline: 'hanging' };
		case 9:
			return { x: b.cx, y: b.bottom + gapY, anchor: 'middle', baseline: 'hanging' };
		case 10:
			return { x: b.left, y: b.bottom + gapY, anchor: 'start', baseline: 'hanging' };
		case 11:
			return { x: b.left - gapX, y: b.bottom + gapY, anchor: 'end', baseline: 'hanging' };
		case 12:
			return { x: b.left - gapX, y: b.bottom - vInset, anchor: 'end', baseline: 'ideographic' };
		case 13:
			return { x: b.left - gapX, y: b.cy, anchor: 'end', baseline: 'central' };
		case 14:
			return { x: b.left - gapX, y: b.top + vInset, anchor: 'end', baseline: 'hanging' };
		case 15:
			return { x: b.left - gapX, y: b.top - gapY, anchor: 'end', baseline: 'auto' };
		case 16:
		default:
			return { x: b.left, y: b.top - gapY, anchor: 'start', baseline: 'auto' };
	}
}

export class BoardBuilder {
	constructor(nodes, edges) {
		this.nodes = nodes;
		this.edges = edges;
	}

	build(container) {
		container.innerHTML = '';

		const svg = createSvgElement('svg', {
			viewBox: '0 0 540 656',
			class: 'morse-board-svg',
			role: 'img',
			'aria-label': 'Morse code binary tree board',
		});

		svg.appendChild(createSvgElement('rect', {
			x: 16,
			y: 16,
			width: 508,
			height: 624,
			rx: 26,
			class: 'board-frame',
		}));

		const leftTitle = createSvgElement('text', { x: 64, y: 56, class: 'board-title' });
		leftTitle.textContent = 'MORSE';
		svg.appendChild(leftTitle);

		const rightTitle = createSvgElement('text', { x: 382, y: 56, class: 'board-title' });
		rightTitle.textContent = 'CODE';
		svg.appendChild(rightTitle);

		const byKey = new Map(this.nodes.map((node) => [node.pathKey, node]));
		const edgesGroup = createSvgElement('g', { class: 'board-edges' });
		const nodesGroup = createSvgElement('g', { class: 'board-nodes' });
		const nodeElements = new Map();
		const edgeElements = new Map();

		const stemEdge = createSvgElement('path', {
			d: `M ${ROOT_X} ${ROOT_TIP_Y} L ${ROOT_X} ${ROOT_HUB_Y}`,
			class: 'board-edge',
			'data-edge': 'root-stem',
		});
		edgesGroup.appendChild(stemEdge);
		edgeElements.set('root-stem', stemEdge);

		const dashNode = byKey.get('dash');
		const dotNode = byKey.get('dot');

		const leftBusEdge = createSvgElement('path', {
			d: `M ${ROOT_X} ${ROOT_HUB_Y} L ${dashNode.x} ${TOP_ROW_Y}`,
			class: 'board-edge',
			'data-edge': 'root-hub->dash',
		});
		edgesGroup.appendChild(leftBusEdge);
		edgeElements.set('root-hub->dash', leftBusEdge);

		const rightBusEdge = createSvgElement('path', {
			d: `M ${ROOT_X} ${ROOT_HUB_Y} L ${dotNode.x} ${TOP_ROW_Y}`,
			class: 'board-edge',
			'data-edge': 'root-hub->dot',
		});
		edgesGroup.appendChild(rightBusEdge);
		edgeElements.set('root-hub->dot', rightBusEdge);

		for (const [fromKey, toKey] of this.edges) {
			const from = byKey.get(fromKey);
			const to = byKey.get(toKey);
			if (!from || !to) continue;

			const edgeKey = `${fromKey}->${toKey}`;
			const line = createSvgElement('path', {
				d: `M ${from.x} ${from.y} L ${to.x} ${to.y}`,
				class: 'board-edge',
				'data-edge': edgeKey,
			});
			edgesGroup.appendChild(line);
			edgeElements.set(edgeKey, line);
		}

		for (const node of this.nodes) {
			const g = createSvgElement('g', {
				class: `board-node board-node--${node.shape}`,
				'data-path': node.pathKey,
			});

			let shapeEl;
			if (node.shape === 'triangle') {
				shapeEl = createSvgElement('polygon', {
					points: `${node.x - 19},${ROOT_TOP_Y} ${node.x + 19},${ROOT_TOP_Y} ${node.x},${ROOT_TIP_Y}`,
					class: 'node-shape',
				});
			} else if (node.shape === 'rect') {
				shapeEl = createSvgElement('rect', {
					x: node.x - 18,
					y: node.y - 10,
					width: 36,
					height: 20,
					rx: 3,
					class: 'node-shape',
				});
			} else {
				shapeEl = createSvgElement('circle', {
					cx: node.x,
					cy: node.y,
					r: 12,
					class: 'node-shape',
				});
			}

			g.appendChild(shapeEl);

			if (node.label) {
				const placement = resolveLabelPlacement(node, node.labelPos ?? 1);
				const label = createSvgElement('text', {
					x: placement.x,
					y: placement.y,
					class: 'node-label',
					'data-label-pos': node.labelPos ?? 1,
					'text-anchor': placement.anchor,
					'dominant-baseline': placement.baseline,
				});
				label.textContent = node.label;
				g.appendChild(label);
			}

			nodesGroup.appendChild(g);
			nodeElements.set(node.pathKey, g);
		}

		svg.appendChild(edgesGroup);
		svg.appendChild(nodesGroup);
		container.appendChild(svg);

		return { svg, nodeElements, edgeElements };
	}
}