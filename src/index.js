/**
 * arrow-puzzle-solver
 * Zero-dependency topological solver, deadlock detector, and complexity analyzer
 * for 2D grid arrow-removal puzzles.
 *
 * MIT License — built from the verification methodology behind Arrow Puzzle (https://arrowpuzzle.app).
 */

export const DIRECTION_VECTORS = Object.freeze({
  up: Object.freeze({ x: 0, y: -1 }),
  right: Object.freeze({ x: 1, y: 0 }),
  down: Object.freeze({ x: 0, y: 1 }),
  left: Object.freeze({ x: -1, y: 0 }),
});

/**
 * Validate basic board geometry and return a cell -> arrowId occupancy map.
 * Throws if an arrow has no cells, an invalid direction, out-of-bounds cells, or overlapping cells.
 */
export function indexBoard(board) {
  if (!board || !Number.isInteger(board.width) || !Number.isInteger(board.height) || board.width <= 0 || board.height <= 0) {
    throw new Error("Board must have positive integer width and height.");
  }
  if (!Array.isArray(board.arrows)) {
    throw new Error("Board must include an arrows array.");
  }

  const occupancy = new Map();
  const byId = new Map();

  for (const arrow of board.arrows) {
    if (!arrow || typeof arrow.id !== "string" || arrow.id.length === 0) {
      throw new Error("Every arrow must have a non-empty string id.");
    }
    if (byId.has(arrow.id)) {
      throw new Error(`Duplicate arrow id: ${arrow.id}`);
    }
    if (!DIRECTION_VECTORS[arrow.direction]) {
      throw new Error(`Invalid direction "${arrow.direction}" for arrow ${arrow.id}.`);
    }
    if (!Array.isArray(arrow.cells) || arrow.cells.length === 0) {
      throw new Error(`Arrow ${arrow.id} must contain at least one cell.`);
    }

    byId.set(arrow.id, arrow);

    for (const cell of arrow.cells) {
      if (
        !Number.isInteger(cell.x) ||
        !Number.isInteger(cell.y) ||
        cell.x < 0 ||
        cell.x >= board.width ||
        cell.y < 0 ||
        cell.y >= board.height
      ) {
        throw new Error(`Cell (${cell.x}, ${cell.y}) of arrow ${arrow.id} is out of bounds.`);
      }
      const key = `${cell.x},${cell.y}`;
      if (occupancy.has(key)) {
        throw new Error(`Cell (${cell.x}, ${cell.y}) is occupied by both ${occupancy.get(key)} and ${arrow.id}.`);
      }
      occupancy.set(key, arrow.id);
    }
  }

  return { occupancy, byId };
}

/**
 * Find all distinct arrow IDs lying along the raycast exit sightline from an arrow's head cell.
 * The head cell is the last element in `arrow.cells`.
 */
export function findBlockers(board, arrowId, indexed = null) {
  const { occupancy, byId } = indexed ?? indexBoard(board);
  const arrow = byId.get(arrowId);
  if (!arrow) {
    throw new Error(`Unknown arrow id: ${arrowId}`);
  }

  const vec = DIRECTION_VECTORS[arrow.direction];
  const head = arrow.cells[arrow.cells.length - 1];
  const blockers = new Set();

  let x = head.x + vec.x;
  let y = head.y + vec.y;
  while (x >= 0 && x < board.width && y >= 0 && y < board.height) {
    const occupant = occupancy.get(`${x},${y}`);
    if (occupant && occupant !== arrow.id) {
      blockers.add(occupant);
    }
    x += vec.x;
    y += vec.y;
  }

  return Array.from(blockers);
}

/**
 * Build the directed dependency graph for the board.
 * - `blockedBy[id]`: arrows that must exit before `id` can exit.
 * - `blocks[id]`: arrows that `id` is currently blocking.
 */
export function buildDependencyGraph(board) {
  const indexed = indexBoard(board);
  const blockedBy = {};
  const blocks = {};

  for (const arrow of board.arrows) {
    blockedBy[arrow.id] = [];
    blocks[arrow.id] = [];
  }

  for (const arrow of board.arrows) {
    const blockers = findBlockers(board, arrow.id, indexed);
    blockedBy[arrow.id] = blockers;
    for (const blockerId of blockers) {
      blocks[blockerId].push(arrow.id);
    }
  }

  return { blockedBy, blocks };
}

/**
 * Solve and validate a 2D arrow-removal board using Kahn's topological sort.
 * Returns solvability, a valid clearing order, deadlock members (if any), and structural metrics.
 */
export function solveArrowBoard(board) {
  const { blockedBy, blocks } = buildDependencyGraph(board);
  const inDegree = new Map();
  const depth = new Map();
  const ready = [];

  for (const arrow of board.arrows) {
    const deg = blockedBy[arrow.id].length;
    inDegree.set(arrow.id, deg);
    depth.set(arrow.id, 0);
    if (deg === 0) {
      ready.push(arrow.id);
    }
  }

  const initialSafeArrows = [...ready];
  const solution = [];
  let sumCandidates = 0;

  // Deterministic lexicographical queue order for reproducible solutions
  ready.sort();

  while (ready.length > 0) {
    sumCandidates += ready.length;
    const current = ready.shift();
    solution.push(current);
    const currentDepth = depth.get(current) ?? 0;

    for (const dependent of blocks[current]) {
      const nextDepth = Math.max(depth.get(dependent) ?? 0, currentDepth + 1);
      depth.set(dependent, nextDepth);
      const nextDeg = (inDegree.get(dependent) ?? 0) - 1;
      inDegree.set(dependent, nextDeg);
      if (nextDeg === 0) {
        ready.push(dependent);
        ready.sort();
      }
    }
  }

  const totalArrows = board.arrows.length;
  const solvable = solution.length === totalArrows;
  const deadlockedArrows = solvable
    ? []
    : board.arrows.map((a) => a.id).filter((id) => (inDegree.get(id) ?? 0) > 0);

  const totalOccupiedCells = board.arrows.reduce((acc, a) => acc + a.cells.length, 0);
  const maxDependencyDepth = totalArrows === 0 ? 0 : Math.max(...Array.from(depth.values()));
  const averageCandidateCount =
    solution.length === 0 ? 0 : Number((sumCandidates / solution.length).toFixed(3));
  const boardDensity = Number((totalOccupiedCells / (board.width * board.height)).toFixed(4));

  return {
    solvable,
    solution: solvable ? solution : [],
    deadlockedArrows,
    metrics: {
      width: board.width,
      height: board.height,
      arrowCount: totalArrows,
      totalOccupiedCells,
      boardDensity,
      initialSafeCount: initialSafeArrows.length,
      initialSafeArrows,
      maxDependencyDepth,
      averageCandidateCount,
    },
  };
}
