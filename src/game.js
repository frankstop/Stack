export const BOARD_SIZE = 8;

export const SHAPES = [
  [[0, 0]],
  [[0, 0], [1, 0]], [[0, 0], [0, 1]],
  [[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [0, 2]],
  [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [0, 1], [0, 2], [0, 3]],
  [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]],
  [[0, 0], [1, 0], [0, 1], [1, 1]],
  [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]],
  [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]],
  [[0, 0], [0, 1], [0, 2], [1, 2]], [[1, 0], [1, 1], [0, 2], [1, 2]],
  [[0, 0], [1, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [1, 1], [1, 2]],
  [[0, 0], [1, 0], [2, 0], [0, 1]], [[0, 0], [1, 0], [2, 0], [2, 1]],
  [[0, 0], [0, 1], [1, 1], [2, 1]], [[2, 0], [0, 1], [1, 1], [2, 1]],
  [[0, 0], [1, 0], [2, 0], [1, 1]],
  [[1, 0], [0, 1], [1, 1], [2, 1]],
  [[0, 0], [0, 1], [1, 1], [0, 2]], [[1, 0], [0, 1], [1, 1], [1, 2]],
  [[0, 0], [1, 0], [1, 1]], [[1, 0], [0, 1], [1, 1]],
  [[0, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [0, 1]]
];

export const createEmptyBoard = () => Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(null));

export function normalizeShape(shape) {
  const minX = Math.min(...shape.map(([x]) => x));
  const minY = Math.min(...shape.map(([, y]) => y));
  return shape.map(([x, y]) => [x - minX, y - minY]);
}

export function shapeBounds(shape) {
  return {
    width: Math.max(...shape.map(([x]) => x)) + 1,
    height: Math.max(...shape.map(([, y]) => y)) + 1
  };
}

export function centeredOrigin(shape, cellX, cellY, boardSize = BOARD_SIZE) {
  const { width, height } = shapeBounds(shape);
  const x = Math.min(boardSize - width, Math.max(0, Math.round(cellX - (width - 1) / 2)));
  const y = Math.min(boardSize - height, Math.max(0, Math.round(cellY - (height - 1) / 2)));
  return [x, y];
}

export function canPlace(board, shape, originX, originY) {
  return shape.every(([dx, dy]) => {
    const x = originX + dx;
    const y = originY + dy;
    return x >= 0 && y >= 0 && x < BOARD_SIZE && y < BOARD_SIZE && board[y][x] === null;
  });
}

export function validOrigins(board, shape) {
  const origins = [];
  for (let y = 0; y < BOARD_SIZE; y += 1) {
    for (let x = 0; x < BOARD_SIZE; x += 1) {
      if (canPlace(board, shape, x, y)) origins.push([x, y]);
    }
  }
  return origins;
}

export function clearLines(board) {
  const occupied = (cell) => cell !== null;
  const rows = board.map((row, y) => row.every(occupied) ? y : -1).filter((v) => v >= 0);
  const columns = Array.from({ length: BOARD_SIZE }, (_, x) =>
    board.every((row) => occupied(row[x])) ? x : -1
  ).filter((v) => v >= 0);
  if (!rows.length && !columns.length) return { board, lines: 0, rows, columns };
  const next = board.map((row) => [...row]);
  rows.forEach((y) => next[y].fill(null));
  columns.forEach((x) => next.forEach((row) => { row[x] = null; }));
  return { board: next, lines: rows.length + columns.length, rows, columns };
}

export function placePiece(board, piece, originX, originY) {
  if (!piece || !canPlace(board, piece.shape, originX, originY)) return null;
  const placed = board.map((row) => [...row]);
  piece.shape.forEach(([dx, dy]) => { placed[originY + dy][originX + dx] = piece.color; });
  const cleared = clearLines(placed);
  return { ...cleared, placedBoard: placed, cells: piece.shape.length };
}

export function scoreMove(cells, lines, comboBefore) {
  const combo = lines > 0 ? comboBefore + 1 : 0;
  const multiLineBonus = lines > 1 ? (lines - 1) * 15 : 0;
  const comboBonus = lines > 0 ? Math.max(0, combo - 1) * 5 : 0;
  return { points: cells + lines * 10 + multiLineBonus + comboBonus, combo };
}

function pickShape(random = Math.random) {
  const pool = SHAPES.flatMap((shape) => {
    const weight = shape.length === 1 ? 7 : shape.length === 2 ? 4 : shape.length === 3 ? 3 : shape.length === 4 ? 2 : 1;
    return Array.from({ length: weight }, () => shape);
  });
  return normalizeShape(pool[Math.floor(random() * pool.length)]);
}

export function createPieces(colorCount, random = Math.random, board = null) {
  const makeCandidate = () => {
    const colorOffset = Math.floor(random() * colorCount);
    return Array.from({ length: 3 }, (_, index) => ({
      id: `${Date.now()}-${index}-${Math.floor(random() * 1e6)}`,
      shape: pickShape(random),
      color: (colorOffset + index) % colorCount,
      used: false
    }));
  };
  if (!board) return makeCandidate();
  let pieces = makeCandidate();
  for (let attempt = 0; attempt < 4; attempt += 1) {
    if (canConsumePieces(board, pieces)) return pieces;
    if (attempt < 3) pieces = makeCandidate();
  }
  if (!pieces.some((piece) => validOrigins(board, piece.shape).length > 0)) {
    const fittingShapes = SHAPES.map(normalizeShape).filter((shape) => validOrigins(board, shape).length > 0);
    if (fittingShapes.length) pieces[Math.floor(random() * pieces.length)].shape = fittingShapes[Math.floor(random() * fittingShapes.length)];
  }
  return pieces;
}

export function canConsumePieces(board, pieces) {
  if (!pieces.length) return true;
  for (let index = 0; index < pieces.length; index += 1) {
    const piece = pieces[index];
    for (const [x, y] of validOrigins(board, piece.shape)) {
      const result = placePiece(board, piece, x, y);
      if (result && canConsumePieces(result.board, pieces.filter((_, pieceIndex) => pieceIndex !== index))) return true;
    }
  }
  return false;
}

export function isGameOver(board, pieces) {
  const remaining = pieces.filter((piece) => !piece.used);
  return remaining.length > 0 && remaining.every((piece) => validOrigins(board, piece.shape).length === 0);
}

export function freshGame(colorCount = 5, random = Math.random) {
  const board = createEmptyBoard();
  return {
    version: 1,
    board,
    pieces: createPieces(colorCount, random, board),
    score: 0,
    best: 0,
    lines: 0,
    combo: 0,
    bestCombo: 0,
    status: 'playing'
  };
}
