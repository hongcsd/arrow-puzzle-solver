#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { solveArrowBoard } from "./index.js";

const filePath = process.argv[2];
if (!filePath || filePath === "--help" || filePath === "-h") {
  console.log("Usage: arrow-puzzle-solver <board.json>");
  console.log(
    "Reads a JSON board ({ width, height, arrows }) and prints solvability, clearing order, and DAG metrics."
  );
  process.exit(filePath ? 0 : 1);
}

const raw = readFileSync(filePath, "utf8");
const board = JSON.parse(raw);
const result = solveArrowBoard(board);
console.log(JSON.stringify(result, null, 2));
process.exit(result.solvable ? 0 : 2);
