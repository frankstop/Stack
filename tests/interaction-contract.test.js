import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('piece movement uses unified pointer events instead of native drag and drop', async () => {
  const source = await readFile(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(source, /pointerdown/);
  assert.match(source, /pointermove/);
  assert.match(source, /pointerup/);
  assert.match(source, /elementFromPoint/);
  assert.doesNotMatch(source, /dragstart/);
});

test('service worker cache version changes with the interaction release', async () => {
  const source = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(source, /stack-v1\.0\.3/);
  assert.match(source, /fetch\(event\.request\)/);
});
