# arrow-puzzle-solver

Zero-dependency JavaScript/TypeScript topological solver, deadlock detector, move verifier, and structural complexity analyzer for 2D grid arrow-removal puzzles.

Built from the board verification methodology used in [Arrow Puzzle](https://arrowpuzzle.app/) — a daily browser puzzle destination featuring 100 Journey levels, 20 dense 60×60 pattern silhouettes, and a shared one-life [Daily Challenge](https://arrowpuzzle.app/daily) (see [How Arrow Puzzle Levels Are Generated and Verified](https://arrowpuzzle.app/how-levels-are-made)).

## What It Does

In an arrow-removal puzzle, each bent or straight arrow occupies one or more grid cells and exits in a fixed cardinal direction (`up`, `right`, `down`, `left`) along the straight ray starting from its head cell (`cells[cells.length - 1]`). An arrow is safe to remove if no remaining cell (including its own tail) lies along its exit sightline.

`arrow-puzzle-solver` models any board as a directed dependency graph (`blocker -> blocked`) and runs Kahn's topological sort to:

1. **Verify solvability** — returns a deterministic valid clearing sequence when the board is deadlock-free.
2. **Detect deadlocks & self-blocks** — identifies the exact subset of arrows trapped in dependency cycles or U-turn self-collisions.
3. **Validate player / generator move orders** — checks any candidate clearing sequence step by step with `verifyClearingOrder()`.
4. **Measure board complexity** — computes occupied density, initial safe opening count, maximum dependency chain depth, and average candidate branching factor.

## Installation

```bash
npm install arrow-puzzle-solver
```

Or run directly from source (Node.js 18+, zero dependencies):

```bash
git clone https://github.com/hongcsd/arrow-puzzle-solver.git
cd arrow-puzzle-solver
npm test
```

## Quick Start

```js
import {
  solveArrowBoard,
  findSafeMoves,
  verifyClearingOrder,
} from "arrow-puzzle-solver";

const board = {
  width: 5,
  height: 5,
  arrows: [
    { id: "A", direction: "right", cells: [{ x: 0, y: 2 }, { x: 1, y: 2 }] },
    { id: "B", direction: "up", cells: [{ x: 2, y: 3 }, { x: 2, y: 2 }] },
    { id: "C", direction: "right", cells: [{ x: 2, y: 0 }, { x: 3, y: 0 }] },
  ],
};

const result = solveArrowBoard(board);
console.log(result.solvable, result.solution);
// true [ 'C', 'B', 'A' ]

console.log(findSafeMoves(board));
// [ 'C' ]

console.log(verifyClearingOrder(board, ["C", "B", "A"]));
// { valid: true, failedStep: -1, arrowId: null, reason: null, remainingBlockers: [] }
```

## API

- `indexBoard(board)` — validates bounds, directions, and non-overlapping cells; returns `{ occupancy, byId }`.
- `findBlockers(board, arrowId)` — returns all distinct arrow IDs intersecting the exit ray of `arrowId`.
- `buildDependencyGraph(board)` — returns `{ blockedBy, blocks }` adjacency lists.
- `findSafeMoves(board, removedIds?)` — lists currently clear arrows given an optional set/array of already-removed arrow IDs.
- `verifyClearingOrder(board, order)` — validates a complete clearing order and pinpoints the exact failing step and blockers if invalid.
- `solveArrowBoard(board)` — runs deterministic Kahn's topological sort and returns `{ solvable, solution, deadlockedArrows, metrics }`.

## CLI Usage

```bash
npx arrow-puzzle-solver ./board.json
```

Exit codes: `0` when solvable, `2` when deadlocked, `1` on usage/validation error.

## Related Resources

- Play online (100 Journey levels + daily one-life puzzle, free in browser): [Arrow Puzzle](https://arrowpuzzle.app/) · [Daily Challenge](https://arrowpuzzle.app/daily) · [日本語版](https://arrowpuzzle.app/ja)
- Open benchmark dataset of 140 verified boards (CC BY 4.0): [arrow-puzzle-boards-dataset](https://github.com/hongcsd/arrow-puzzle-boards-dataset)

## License

MIT
