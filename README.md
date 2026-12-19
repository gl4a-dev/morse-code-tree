# morse-tree-toy

An interactive web toy for learning Morse code by traversing a **binary tree**, built with HTML, CSS, and vanilla JavaScript (ES Modules) with a focus on design patterns.

## How the tree works
- **Short press (dot `.`)** → moves along the `dot` branch
- **Long press (dash `-`)** → moves along the `dash` branch
- **Extended pause** → commits the current node (if it has a character) and returns to the root

## Incremental roadmap

The implementation intends to be made in seven stages:

1. **Stage 1:** binary tree traversal and keyboard testing in the console.
2. **Stage 2:** `EventBus` (Observer) and explicit state machine (`State`).
3. **Stage 3:** minimal display showing the path and decoded text.
4. **Stage 4:** pluggable audio (`Strategy` — telegraph, 8-bit, melody per press).
5. **Stage 5:** configurable inputs (`Adapter` / `Command` — remappable keyboard and pointer).
6. **Stage 6:** SVG tree board (`Builder`) with active node highlighting.
7. **Stage 7:** preference persistence (`Singleton` / `Memento` in `localStorage`).

## How to run
Serve the directory with any static server (required for ES Modules), for example:

```bash
npx serve .
```