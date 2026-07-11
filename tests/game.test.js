import test from 'node:test';
import assert from 'node:assert/strict';
import { createEmptyBoard, canPlace, placePiece, clearLines, scoreMove, isGameOver, createPieces, validOrigins, centeredOrigin, canConsumePieces } from '../src/game.js';

test('accepts legal placements and rejects overlap and bounds', () => {
  const board = createEmptyBoard();
  const shape = [[0, 0], [1, 0]];
  assert.equal(canPlace(board, shape, 6, 7), true);
  assert.equal(canPlace(board, shape, 7, 7), false);
  board[0][0] = 0;
  assert.equal(canPlace(board, [[0, 0]], 0, 0), false);
});

test('places a single-color piece and clears a full row', () => {
  const board = createEmptyBoard();
  for (let x = 0; x < 7; x += 1) board[0][x] = 2;
  const result = placePiece(board, { shape: [[0, 0]], color: 4 }, 7, 0);
  assert.equal(result.lines, 1);
  assert.ok(result.board[0].every((cell) => cell === null));
});

test('clears rows and columns simultaneously', () => {
  const board = createEmptyBoard();
  for (let x = 0; x < 8; x += 1) board[0][x] = 1;
  for (let y = 0; y < 8; y += 1) board[y][0] = 1;
  const result = clearLines(board);
  assert.equal(result.lines, 2);
  assert.ok(result.board.flat().every((cell) => cell === null));
});

test('clears a completed line containing palette color zero', () => {
  const board = createEmptyBoard();
  board[0] = [0, 1, 2, 3, 4, 0, 1, 2];
  const result = clearLines(board);
  assert.equal(result.lines, 1);
  assert.ok(result.board[0].every((cell) => cell === null));
});

test('scores cells, multi-line clears, and combos deterministically', () => {
  assert.deepEqual(scoreMove(4, 0, 3), { points: 4, combo: 0 });
  assert.deepEqual(scoreMove(4, 1, 0), { points: 14, combo: 1 });
  assert.deepEqual(scoreMove(4, 2, 1), { points: 44, combo: 2 });
});

test('game over requires every remaining piece to be blocked', () => {
  const board = Array.from({ length: 8 }, () => Array(8).fill(0));
  board[7][7] = null;
  assert.equal(isGameOver(board, [{ shape: [[0, 0]], used: false }]), false);
  assert.equal(isGameOver(board, [{ shape: [[0, 0], [1, 0]], used: false }]), true);
});

test('new trays include a playable piece while any supported shape can fit', () => {
  const board = Array.from({ length: 8 }, () => Array(8).fill(0));
  board[7][7] = null;
  const pieces = createPieces(5, () => 0.99, board);
  assert.ok(pieces.some((piece) => validOrigins(board, piece.shape).length > 0));
});

test('generated shapes are normalized to the top-left of their bounds', () => {
  const pieces = createPieces(5, () => 0.74);
  pieces.forEach((piece) => {
    assert.equal(Math.min(...piece.shape.map(([x]) => x)), 0);
    assert.equal(Math.min(...piece.shape.map(([, y]) => y)), 0);
  });
});

test('placement centers each piece on the chosen cell and clamps at board edges', () => {
  assert.deepEqual(centeredOrigin([[0, 0], [1, 0], [2, 0]], 4, 4), [3, 4]);
  assert.deepEqual(centeredOrigin([[0, 0], [0, 1], [0, 2]], 4, 4), [4, 3]);
  assert.deepEqual(centeredOrigin([[0, 0], [1, 0], [0, 1]], 4, 4), [4, 4]);
  assert.deepEqual(centeredOrigin([[0, 0], [1, 0], [2, 0]], 0, 0), [0, 0]);
  assert.deepEqual(centeredOrigin([[0, 0], [1, 0], [2, 0]], 7, 7), [5, 7]);
});

test('fresh trays can be consumed in at least one legal sequence', () => {
  const board = createEmptyBoard();
  board[0][0] = 0;
  board[2][2] = 1;
  const pieces = createPieces(5, () => 0.42, board);
  assert.equal(canConsumePieces(board, pieces), true);
});

test('piece colors rotate through the entire active palette', () => {
  const pieces = createPieces(5, () => 0.99);
  assert.deepEqual(pieces.map((piece) => piece.color), [4, 0, 1]);
});
