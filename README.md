# arrow-puzzle-solver

Zero-dependency JavaScript/TypeScript topological solver, deadlock detector, and structural complexity analyzer for 2D grid arrow-removal puzzles.

Built from the board verification methodology used in [Arrow Puzzle](https://arrowpuzzle.app/) (see [How Arrow Puzzle Levels Are Generated and Verified](https://arrowpuzzle.app/how-levels-are-made)).

## What It Does

In an arrow-removal puzzle, each arrow occupies one or more grid cells and exits in a fixed cardinal direction (`up`, `right`, `down`, `left`) along the ray starting from its head cell (`cells[cells.length - 1]`). An arrow is safe to remove if no other remaining arrow occupies any cell along its exit sightline.

`arrow-puzzle-solver` models any board as a directed dependency graph (`blocker -> blocked`) and runs Kahn's topological sort to:

1. **Verify solvability** — returns a deterministic valid clearing sequence when the board is deadlock-free.
2. **Detect deadlocks** — identifies the exact subset of arrows trapped in dependency cycles when a board is unsolvable.
3. **Measure board complexity** — computes occupied density, initial safe opening count, maximum dependency chain depth, and average candidate branching factor.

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
import { solveArrowBoard } from "arrow-puzzle-solver";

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
console.log(result);
// {
//   solvable: true,
//   solution: ["C", "B", "A"],
//   deadlockedArrows: [],
//   metrics: {
//     width: 5,
//     height: 5,
//     arrowCount: 3,
//     totalOccupiedCells: 6,
//     boardDensity: 0.24,
//     initialSafeCount: 1,
//     initialSafeArrows: ["C"],
//     maxDependencyDepth: 2,
//     averageCandidateCount: 1
//   }
// }
```

## CLI Usage

```bash
npx arrow-puzzle-solver ./board.json
```

Exit codes: `0` when solvable, `2` when deadlocked, `1` on usage/validation error.

## Related Resources

- Play the live game (100 levels + daily challenge, free in browser): [arrowpuzzle.app](https://arrowpuzzle.app/)
- Open benchmark dataset of 140 verified boards (CC BY 4.0): [arrow-puzzle-boards-dataset](https://github.com/hongcsd/arrow-puzzle-boards-dataset)

## License

MIT
