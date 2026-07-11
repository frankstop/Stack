import { freshGame, createPieces, validOrigins, placePiece, scoreMove, isGameOver } from '../src/game.js';

const runCount = Number(process.env.STACK_PLAYTEST_RUNS || 200);
const makeRandom = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

function chooseMove(game) {
  let best = null;
  game.pieces.forEach((piece, pieceIndex) => {
    if (piece.used) return;
    validOrigins(game.board, piece.shape).forEach(([x, y]) => {
      const result = placePiece(game.board, piece, x, y);
      const occupied = result.board.flat().filter((cell) => cell !== null).length;
      const value = result.lines * 1000 - occupied * 2 + result.cells;
      if (!best || value > best.value) best = { pieceIndex, x, y, result, value };
    });
  });
  return best;
}

function play(seed) {
  const random = makeRandom(seed);
  const game = freshGame(5, random);
  let moves = 0;
  while (moves < 500 && !isGameOver(game.board, game.pieces)) {
    const move = chooseMove(game);
    if (!move) break;
    const piece = game.pieces[move.pieceIndex];
    const scoring = scoreMove(move.result.cells, move.result.lines, game.combo);
    game.board = move.result.board;
    game.score += scoring.points;
    game.combo = scoring.combo;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    game.lines += move.result.lines;
    piece.used = true;
    moves += 1;
    if (game.pieces.every((candidate) => candidate.used)) game.pieces = createPieces(5, random, game.board);
  }
  return { moves, score: game.score, lines: game.lines, empty: game.board.flat().filter((cell) => cell === null).length };
}

const results = Array.from({ length: runCount }, (_, index) => play(index + 1));
const median = (key) => [...results].sort((a, b) => a[key] - b[key])[Math.floor(results.length / 2)][key];
const average = (key) => Math.round(results.reduce((sum, result) => sum + result[key], 0) / results.length);

console.log(JSON.stringify({
  runs: runCount,
  moves: { median: median('moves'), average: average('moves') },
  score: { median: median('score'), average: average('score') },
  lines: { median: median('lines'), average: average('lines') },
  terminalEmptyCells: { median: median('empty'), average: average('empty') },
  cappedRuns: results.filter((result) => result.moves >= 500).length
}, null, 2));
