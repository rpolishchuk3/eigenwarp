// Shared helpers for the tests.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/**
 * Returns a random number function that gives the same numbers in every run.
 */
export function createSeededRandom(seed) {
  let state = seed;
  return () => {
    // This is the mulberry32 generator.
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Runs a function while Math.random gives the same numbers in every run.
 */
export function withSeed(seed, run) {
  const originalRandom = Math.random;
  Math.random = createSeededRandom(seed);
  try {
    run();
  } finally {
    Math.random = originalRandom;
  }
}

/**
 * Reads a file from tests/reference, made by create-reference.py.
 */
export function readReference(name) {
  return JSON.parse(readFileSync(new URL("./reference/" + name, import.meta.url), "utf8"));
}

/**
 * Fails when two numbers differ by more than a small share of the size.
 */
export function assertClose(actual, expected, size, message) {
  const difference = Math.abs(actual - expected);
  assert.ok(difference <= 1e-9 * size, message + ": expected " + expected + ", got " + actual);
}

export function matrixFromRows(rows) {
  return { a: rows[0][0], b: rows[0][1], c: rows[1][0], d: rows[1][1] };
}

export function findSize(matrix) {
  return Math.max(Math.abs(matrix.a), Math.abs(matrix.b), Math.abs(matrix.c), Math.abs(matrix.d));
}

export function assertMatrixClose(actual, expected, size, message) {
  for (const name of ["a", "b", "c", "d"]) {
    assertClose(actual[name], expected[name], size, message + ", entry " + name);
  }
}
