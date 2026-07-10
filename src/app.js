import { freshGame, placePiece, scoreMove, createPieces, isGameOver, canPlace } from './game.js';
import { PALETTES, applyPalette } from './palettes.js';
import { loadGame, saveGame, loadPrefs, savePrefs } from './storage.js';
import { cue } from './audio.js';

const app = document.querySelector('#app');
let prefs = loadPrefs();
const acceptanceMode = ['localhost', '127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).get('acceptance') === 'line-clear';
let game = acceptanceMode ? lineClearAcceptanceGame() : sanitizeGame(loadGame()) || freshGame(5);
let selectedPiece = null;
let preview = null;
let modal = prefs.tutorialDone ? null : 'tutorial';
let message = '';
let deferredInstallPrompt = null;
let pointerDrag = null;
let suppressPieceClick = false;
let breakingCells = new Set();

game.best = Math.max(game.best || 0, Number(localStorage.getItem('stack-best') || 0));
applyPalette(prefs.palette);

function sanitizeGame(value) {
  if (!value || value.version !== 1 || !Array.isArray(value.board) || value.board.length !== 8 || !Array.isArray(value.pieces)) return null;
  return value;
}

function lineClearAcceptanceGame() {
  return {
    version: 1,
    board: [[0, 1, 2, 3, 4, 0, 1, null], ...Array.from({ length: 7 }, () => Array(8).fill(null))],
    pieces: [
      { id: 'line-clear', shape: [[0, 0]], color: 2, used: false },
      { id: 'used-1', shape: [[0, 0]], color: 1, used: true },
      { id: 'used-2', shape: [[0, 0]], color: 1, used: true }
    ],
    score: 0,
    best: 0,
    lines: 0,
    combo: 0,
    bestCombo: 0,
    status: 'playing'
  };
}

const icon = (name) => ({
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5v14M17 5v14"/></svg>',
  palette: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18h1.4a1.8 1.8 0 0 0 1.1-3.2 1.4 1.4 0 0 1 .8-2.5H18A3 3 0 0 0 21 12c0-5-4-9-9-9Z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7.5" r="1"/><circle cx="14.5" cy="7.5" r="1"/><circle cx="17" cy="11" r="1"/></svg>',
  sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4Zm12-1a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7V5Z"/></svg>',
  install: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-4-4 4 4 4-4M5 19h14"/></svg>',
  settings: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19 13.5v-3l-2-.7-.5-1.2.9-1.9-2.1-2.1-1.9.9-1.2-.5L10.5 3h-3l-.7 2-1.2.5-1.9-.9-2.1 2.1.9 1.9-.5 1.2-2 .7v3l2 .7.5 1.2-.9 1.9 2.1 2.1 1.9-.9 1.2.5.7 2h3l.7-2 1.2-.5 1.9.9 2.1-2.1-.9-1.9.5-1.2 2-.7Z" transform="translate(1.5 0) scale(.88)"/></svg>'
})[name];

function render() {
  const palette = PALETTES[prefs.palette];
  app.innerHTML = `
    <section class="game" aria-label="Stack game">
      <header class="game-header">
        <div class="score-card"><span>Score</span><strong>${game.score.toLocaleString()}</strong></div>
        <h1>Stack<span>!</span></h1>
        <div class="score-card right"><span>Best</span><strong>${game.best.toLocaleString()}</strong></div>
      </header>
      <div class="toolbar">
        <button class="icon-button" data-action="pause" aria-label="Pause game">${icon('pause')}<small>Pause</small></button>
        <p class="status-message" role="status">${message || (game.combo > 1 ? `${game.combo}× combo` : '&nbsp;')}</p>
        <button class="icon-button" data-action="colors" aria-label="Choose colors">${icon('palette')}<small>Colors</small></button>
      </div>
      <div class="board-wrap">
        <div class="board ${breakingCells.size ? 'is-breaking' : ''}" role="grid" aria-label="8 by 8 game board">${renderBoard()}</div>
      </div>
      <div class="tray" role="group" aria-label="Pieces to place">${game.pieces.map(renderPiece).join('')}</div>
      <p class="instruction">${selectedPiece ? 'Tap an empty board cell to place' : 'Choose a piece, then tap the board or drag it'}</p>
      <footer class="mini-footer">
        <button data-action="settings">${icon('settings')} Settings</button>
        <span>${palette.name}</span>
        ${deferredInstallPrompt ? `<button data-action="install">${icon('install')} Install</button>` : '<span>Offline ready</span>'}
      </footer>
    </section>
    ${modal ? renderModal(modal) : ''}
    <div class="rotate-notice"><strong>Stack! plays in portrait.</strong><span>Turn your device to keep stacking.</span></div>
  `;
  bindEvents();
}

function renderBoard() {
  return game.board.flatMap((row, y) => row.map((value, x) => {
    const previewCell = preview?.cells.some(([px, py]) => px === x && py === y);
    const classes = ['cell', value !== null ? `filled block-${value}` : '', breakingCells.has(`${x},${y}`) ? 'breaking' : '', previewCell ? (preview.valid ? 'preview valid' : 'preview invalid') : ''].filter(Boolean).join(' ');
    return `<button class="${classes}" data-cell="${x},${y}" role="gridcell" aria-label="${value !== null ? 'Filled' : 'Empty'} cell, row ${y + 1}, column ${x + 1}" ${value !== null ? 'disabled' : ''}></button>`;
  })).join('');
}

function renderPiece(piece, index) {
  if (piece.used) return `<div class="piece-slot used" aria-hidden="true"></div>`;
  const width = Math.max(...piece.shape.map(([x]) => x)) + 1;
  const height = Math.max(...piece.shape.map(([, y]) => y)) + 1;
  const cells = piece.shape.map(([x, y]) => `<i style="--x:${x};--y:${y}" class="block-${piece.color}"></i>`).join('');
  return `<button class="piece-slot ${selectedPiece === index ? 'selected' : ''}" data-piece="${index}" aria-pressed="${selectedPiece === index}" aria-label="Piece ${index + 1}, ${piece.shape.length} blocks"><span class="piece" style="--w:${width};--h:${height}">${cells}</span></button>`;
}

function renderModal(type) {
  if (type === 'colors') return `<div class="scrim"><section class="sheet palette-sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title"><div class="sheet-head"><h2 id="sheet-title">Colors</h2><button data-action="close" aria-label="Close">${icon('close')}</button></div><div class="palette-list">${Object.entries(PALETTES).map(([id, p]) => `<button class="palette-option ${prefs.palette === id ? 'active' : ''}" data-palette="${id}"><span>${p.name}</span><span class="swatches">${p.blocks.map((color) => `<i style="background:${color}"></i>`).join('')}</span><b aria-hidden="true">${prefs.palette === id ? '✓' : ''}</b></button>`).join('')}</div></section></div>`;
  if (type === 'settings') return `<div class="scrim"><section class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title"><div class="sheet-head"><h2 id="sheet-title">Settings</h2><button data-action="close" aria-label="Close">${icon('close')}</button></div><div class="settings-list">${toggle('sound', 'Sound', 'Game sounds begin on by default.')}${toggle('haptics', 'Haptics', 'Vibrate on supported devices.')}${toggle('reducedMotion', 'Reduce motion', 'Use simpler visual feedback.')}${toggle('tapMode', 'Tap to place', 'Choose a piece, then tap its top-left cell.')}</div><button class="secondary-button" data-action="tutorial">How to play</button><button class="danger-button" data-action="restart">Start a new game</button></section></div>`;
  if (type === 'pause') return `<div class="scrim"><section class="sheet centered" role="dialog" aria-modal="true" aria-labelledby="sheet-title"><h2 id="sheet-title">Paused</h2><p>Your game is saved on this device.</p><button class="primary-button" data-action="resume">${icon('play')} Keep playing</button><button class="secondary-button" data-action="colors">${icon('palette')} Colors</button><button class="secondary-button" data-action="settings">${icon('settings')} Settings</button></section></div>`;
  if (type === 'tutorial') return `<div class="scrim"><section class="sheet centered tutorial" role="dialog" aria-modal="true" aria-labelledby="sheet-title"><div class="tutorial-art"><span></span><span></span><span></span><b>＋</b><span></span><span></span></div><h2 id="sheet-title">Make room. Stack color.</h2><p>Choose one of the three pieces, then tap or drag it onto the board. Fill a row or column to clear it.</p><button class="primary-button" data-action="start">Let’s stack</button></section></div>`;
  if (type === 'gameover') return `<div class="scrim"><section class="sheet centered results" role="dialog" aria-modal="true" aria-labelledby="sheet-title"><h2 id="sheet-title">Game over</h2><p class="result-score"><span>Score</span><strong>${game.score.toLocaleString()}</strong></p><dl><div><dt>Lines</dt><dd>${game.lines}</dd></div><div><dt>Best combo</dt><dd>${game.bestCombo}×</dd></div><div><dt>Best score</dt><dd>${game.best.toLocaleString()}</dd></div></dl><button class="primary-button" data-action="restart">${icon('play')} Play again</button><button class="secondary-button" data-action="colors">${icon('palette')} Colors</button></section></div>`;
  return '';
}

function toggle(key, title, description) {
  return `<label class="setting"><span><strong>${title}</strong><small>${description}</small></span><input type="checkbox" data-pref="${key}" ${prefs[key] ? 'checked' : ''}><i aria-hidden="true"></i></label>`;
}

function bindEvents() {
  app.querySelectorAll('[data-action]').forEach((button) => button.addEventListener('click', handleAction));
  app.querySelectorAll('[data-piece]').forEach((button) => {
    button.addEventListener('click', () => {
      if (suppressPieceClick) { suppressPieceClick = false; return; }
      selectPiece(Number(button.dataset.piece));
    });
    button.addEventListener('pointerdown', beginPointerDrag);
  });
  app.querySelectorAll('[data-cell]').forEach((cell) => {
    cell.addEventListener('click', () => { if (prefs.tapMode && selectedPiece !== null) attemptPlacement(cell); });
    cell.addEventListener('mouseenter', () => { if (selectedPiece !== null && !pointerDrag) setPreview(cell); });
  });
  app.querySelectorAll('[data-palette]').forEach((button) => button.addEventListener('click', () => { prefs.palette = button.dataset.palette; applyPalette(prefs.palette); savePrefs(prefs); cue('place', prefs.sound); render(); }));
  app.querySelectorAll('[data-pref]').forEach((input) => input.addEventListener('change', () => { prefs[input.dataset.pref] = input.checked; document.documentElement.classList.toggle('reduce-motion', prefs.reducedMotion); savePrefs(prefs); if (input.dataset.pref === 'sound' && input.checked) cue('place', true); }));
}

function selectPiece(index) {
  if (game.pieces[index]?.used) return;
  selectedPiece = selectedPiece === index ? null : index;
  preview = null;
  cue('lift', prefs.sound);
  vibrate(8);
  render();
}

function coordinates(cell) { return cell.dataset.cell.split(',').map(Number); }

function setPreview(cell) {
  if (selectedPiece === null) return;
  const [x, y] = coordinates(cell);
  const piece = game.pieces[selectedPiece];
  preview = { valid: canPlace(game.board, piece.shape, x, y), cells: piece.shape.map(([dx, dy]) => [x + dx, y + dy]) };
  render();
}

function beginPointerDrag(event) {
  if (event.button !== undefined && event.button !== 0) return;
  const button = event.currentTarget;
  const index = Number(button.dataset.piece);
  if (game.pieces[index]?.used) return;
  event.preventDefault();
  selectedPiece = index;
  suppressPieceClick = true;
  preview = null;
  app.querySelectorAll('.piece-slot').forEach((slot) => slot.classList.toggle('selected', slot === button));
  const ghost = button.querySelector('.piece')?.cloneNode(true);
  if (ghost) {
    ghost.classList.add('drag-ghost');
    document.body.append(ghost);
    positionGhost(ghost, event.clientX, event.clientY);
  }
  pointerDrag = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, moved: false, ghost };
  cue('lift', prefs.sound);
  vibrate(8);
}

function movePointerDrag(event) {
  if (!pointerDrag || event.pointerId !== pointerDrag.pointerId) return;
  event.preventDefault();
  const distance = Math.hypot(event.clientX - pointerDrag.startX, event.clientY - pointerDrag.startY);
  if (distance > 6) pointerDrag.moved = true;
  positionGhost(pointerDrag.ghost, event.clientX, event.clientY);
  paintPointerPreview(coordinatesFromPoint(event.clientX, event.clientY));
}

function endPointerDrag(event) {
  if (!pointerDrag || event.pointerId !== pointerDrag.pointerId) return;
  const drag = pointerDrag;
  const origin = coordinatesFromPoint(event.clientX, event.clientY);
  drag.ghost?.remove();
  pointerDrag = null;
  clearPointerPreview();
  if (drag.moved && origin) {
    const [x, y] = origin;
    attemptPlacementAt(x, y);
  } else {
    render();
  }
}

function positionGhost(ghost, x, y) {
  if (!ghost) return;
  ghost.style.transform = `translate(${x}px, ${y - 52}px) translate(-50%, -50%) scale(1.08)`;
}

function coordinatesFromPoint(clientX, clientY) {
  const board = app.querySelector('.board');
  if (!board) return null;
  const rect = board.getBoundingClientRect();
  if (clientX < rect.left || clientX >= rect.right || clientY < rect.top || clientY >= rect.bottom) return null;
  const x = Math.min(7, Math.max(0, Math.floor((clientX - rect.left) / (rect.width / 8))));
  const y = Math.min(7, Math.max(0, Math.floor((clientY - rect.top) / (rect.height / 8))));
  return [x, y];
}

function paintPointerPreview(origin) {
  clearPointerPreview();
  if (!origin || selectedPiece === null) return;
  const [x, y] = origin;
  const piece = game.pieces[selectedPiece];
  const valid = canPlace(game.board, piece.shape, x, y);
  piece.shape.forEach(([dx, dy]) => {
    const target = app.querySelector(`[data-cell="${x + dx},${y + dy}"]`);
    target?.classList.add('preview', valid ? 'valid' : 'invalid');
  });
}

function clearPointerPreview() {
  app.querySelectorAll('.cell.preview').forEach((cell) => cell.classList.remove('preview', 'valid', 'invalid'));
}

function attemptPlacement(cell) {
  if (selectedPiece === null || game.status !== 'playing') return;
  const [x, y] = coordinates(cell);
  attemptPlacementAt(x, y);
}

function attemptPlacementAt(x, y) {
  if (selectedPiece === null || game.status !== 'playing') return;
  const piece = game.pieces[selectedPiece];
  const result = placePiece(game.board, piece, x, y);
  if (!result) { message = 'That spot is blocked'; cue('invalid', prefs.sound); vibrate([20, 20, 20]); preview = null; render(); return; }
  const scoring = scoreMove(result.cells, result.lines, game.combo);
  game.board = result.board;
  game.score += scoring.points;
  game.combo = scoring.combo;
  game.bestCombo = Math.max(game.bestCombo, scoring.combo);
  game.lines += result.lines;
  game.pieces[selectedPiece].used = true;
  message = result.lines ? `+${scoring.points} · ${result.lines} line${result.lines > 1 ? 's' : ''}` : `+${scoring.points}`;
  cue(result.lines ? (scoring.combo > 1 ? 'combo' : 'clear') : 'place', prefs.sound);
  vibrate(result.lines ? [15, 30, 45] : 12);
  if (game.pieces.every((p) => p.used)) game.pieces = createPieces(PALETTES[prefs.palette].blocks.length);
  selectedPiece = null;
  preview = null;
  game.best = Math.max(game.best, game.score);
  localStorage.setItem('stack-best', String(game.best));
  if (isGameOver(game.board, game.pieces)) { game.status = 'gameover'; modal = 'gameover'; cue('gameover', prefs.sound); }
  saveGame(game);
  if (result.lines) {
    breakingCells = new Set([
      ...result.rows.flatMap((row) => Array.from({ length: 8 }, (_, x) => `${x},${row}`)),
      ...result.columns.flatMap((column) => Array.from({ length: 8 }, (_, y) => `${column},${y}`))
    ]);
    window.setTimeout(() => { breakingCells = new Set(); render(); }, 320);
  }
  render();
}

function handleAction(event) {
  const action = event.currentTarget.dataset.action;
  if (action === 'colors') modal = 'colors';
  if (action === 'settings') modal = 'settings';
  if (action === 'pause') modal = 'pause';
  if (action === 'close' || action === 'resume') modal = game.status === 'gameover' ? 'gameover' : null;
  if (action === 'tutorial') modal = 'tutorial';
  if (action === 'start') { prefs.tutorialDone = true; savePrefs(prefs); modal = null; cue('place', prefs.sound); }
  if (action === 'restart') { game = freshGame(PALETTES[prefs.palette].blocks.length); game.best = Number(localStorage.getItem('stack-best') || 0); selectedPiece = null; modal = null; saveGame(game); }
  if (action === 'install' && deferredInstallPrompt) { deferredInstallPrompt.prompt(); deferredInstallPrompt = null; }
  render();
}

function vibrate(pattern) { if (prefs.haptics && navigator.vibrate) navigator.vibrate(pattern); }

window.addEventListener('beforeinstallprompt', (event) => { event.preventDefault(); deferredInstallPrompt = event; render(); });
document.addEventListener('pointermove', movePointerDrag, { passive: false });
document.addEventListener('pointerup', endPointerDrag);
document.addEventListener('pointercancel', endPointerDrag);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(game); });
window.addEventListener('beforeunload', () => saveGame(game));

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js?v=1.0.5').catch(() => { message = 'Offline setup will retry next time'; render(); });
document.documentElement.classList.toggle('reduce-motion', prefs.reducedMotion);
render();
