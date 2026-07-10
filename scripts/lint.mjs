import { glob } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
let failed = false;
for await (const file of glob(['src/*.js', 'scripts/*.mjs', 'tests/*.js', 'sw.js'])) {
  const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  if (result.status !== 0) { console.error(result.stderr.trim()); failed = true; }
}
if (failed) process.exit(1);
console.log('Lint passed');
