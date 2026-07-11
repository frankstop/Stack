import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('piece movement uses unified pointer events instead of native drag and drop', async () => {
  const source = await readFile(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(source, /pointerdown/);
  assert.match(source, /pointermove/);
  assert.match(source, /pointerup/);
  assert.match(source, /originFromPoint/);
  assert.match(source, /boardCenterForOrigin/);
  assert.match(source, /getBoundingClientRect/);
  assert.match(source, /pointercancel', cancelPointerDrag/);
  assert.doesNotMatch(source, /dragstart/);
});

test('service worker cache version changes with the interaction release', async () => {
  const source = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(source, /stack-v1\.1\.2/);
  assert.match(source, /fetch\(event\.request\)/);
  assert.match(source, /game\.js\?v=1\.1\.2/);
});

test('a cache-bypass play entry exists for previously broken installs', async () => {
  const html = await readFile(new URL('../play.html', import.meta.url), 'utf8');
  assert.match(html, /src\/app\.js\?v=1\.1\.2/);
  assert.match(html, /Stack!/);
});

test('reset clears transient interaction state while preserving a fresh game path', async () => {
  const source = await readFile(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(source, /function resetGame/);
  assert.match(source, /pointerDrag\?\.ghost\?\.remove/);
  assert.match(source, /breakingCells = new Set/);
  assert.match(source, /animationBoard = null/);
  assert.match(source, /motionLocked = false/);
});

test('line-clear acceptance mode is restricted to local hosts', async () => {
  const source = await readFile(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(source, /\['localhost', '127\.0\.0\.1'\]\.includes\(location\.hostname\)/);
  assert.match(source, /acceptanceScenario.*line-clear/);
  assert.match(source, /acceptanceScenario.*geometry/);
});
