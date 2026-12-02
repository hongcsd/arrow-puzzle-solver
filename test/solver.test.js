import test from "node:test";
import assert from "node:assert/strict";
import { findBlockers, buildDependencyGraph, solveArrowBoard } from "../src/index.js";

test("solves a simple 3-arrow dependency chain (C -> B -> A)", () => {
  const board = {
    width: 5,
    height: 5,
    arrows: [
      { id: "A", direction: "right", cells: [{ x: 0, y: 2 }, { x: 1, y: 2 }] },
      { id: "B", direction: "up", cells: [{ x: 2, y: 3 }, { x: 2, y: 2 }] },
      { id: "C", direction: "right", cells: [{ x: 2, y: 0 }, { x: 3, y: 0 }] },
    ],
  };

  // A (head 1,2 going right) is blocked by B at (2,2).
  // B (head 2,2 going up) is blocked by C at (2,0).
  // C (head 3,0 going right) is clear!
  assert.deepEqual(findBlockers(board, "A"), ["B"]);
  assert.deepEqual(findBlockers(board, "B"), ["C"]);
  assert.deepEqual(findBlockers(board, "C"), []);

  const result = solveArrowBoard(board);
  assert.equal(result.solvable, true);
  assert.deepEqual(result.solution, ["C", "B", "A"]);
  assert.deepEqual(result.deadlockedArrows, []);
  assert.equal(result.metrics.initialSafeCount, 1);
  assert.equal(result.metrics.maxDependencyDepth, 2);
});

test("detects a 2-arrow head-on deadlock cycle", () => {
  const board = {
    width: 4,
    height: 1,
    arrows: [
      { id: "L", direction: "right", cells: [{ x: 0, y: 0 }] },
      { id: "R", direction: "left", cells: [{ x: 3, y: 0 }] },
    ],
  };

  const graph = buildDependencyGraph(board);
  assert.deepEqual(graph.blockedBy, { L: ["R"], R: ["L"] });

  const result = solveArrowBoard(board);
  assert.equal(result.solvable, false);
  assert.deepEqual(result.solution, []);
  assert.deepEqual(result.deadlockedArrows, ["L", "R"]);
});

test("rejects overlapping arrow cells", () => {
  const board = {
    width: 3,
    height: 3,
    arrows: [
      { id: "A", direction: "up", cells: [{ x: 1, y: 1 }] },
      { id: "B", direction: "down", cells: [{ x: 1, y: 1 }] },
    ],
  };

  assert.throws(() => solveArrowBoard(board), /occupied by both/);
});
