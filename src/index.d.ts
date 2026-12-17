export type Direction = "up" | "right" | "down" | "left";

export interface GridPoint {
  x: number;
  y: number;
}

export interface ArrowPath {
  id: string;
  direction: Direction;
  cells: GridPoint[];
}

export interface ArrowBoard {
  width: number;
  height: number;
  arrows: ArrowPath[];
}

export interface DependencyGraph {
  blockedBy: Record<string, string[]>;
  blocks: Record<string, string[]>;
}

export interface BoardMetrics {
  width: number;
  height: number;
  arrowCount: number;
  totalOccupiedCells: number;
  boardDensity: number;
  initialSafeCount: number;
  initialSafeArrows: string[];
  maxDependencyDepth: number;
  averageCandidateCount: number;
}

export interface SolveResult {
  solvable: boolean;
  solution: string[];
  deadlockedArrows: string[];
  metrics: BoardMetrics;
}

export interface VerifyOrderResult {
  valid: boolean;
  failedStep: number;
  arrowId: string | null;
  reason: "unknown_arrow" | "duplicate_move" | "blocked" | "incomplete" | null;
  remainingBlockers: string[];
  missingArrows?: string[];
}

export declare const DIRECTION_VECTORS: Readonly<Record<Direction, Readonly<GridPoint>>>;
export declare function indexBoard(board: ArrowBoard): {
  occupancy: Map<string, string>;
  byId: Map<string, ArrowPath>;
};
export declare function findBlockers(board: ArrowBoard, arrowId: string): string[];
export declare function buildDependencyGraph(board: ArrowBoard): DependencyGraph;
export declare function findSafeMoves(
  board: ArrowBoard,
  removedIds?: Iterable<string>
): string[];
export declare function verifyClearingOrder(
  board: ArrowBoard,
  order: string[]
): VerifyOrderResult;
export declare function solveArrowBoard(board: ArrowBoard): SolveResult;
