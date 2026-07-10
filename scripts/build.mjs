import { cp, mkdir, rm, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
for (const item of ['index.html', 'play.html', 'manifest.webmanifest', 'sw.js', 'src', 'icons']) {
  if (!existsSync(item)) throw new Error(`Missing build input: ${item}`);
  await cp(item, `dist/${item}`, { recursive: true });
}
for (const icon of ['icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png']) {
  if (!existsSync(icon)) throw new Error(`Missing PWA icon: ${icon}`);
}
const html = await readFile('dist/index.html', 'utf8');
if (!html.includes('manifest.webmanifest?v=1.0.5') || !html.includes('src/app.js?v=1.0.5')) throw new Error('Production HTML is incomplete');
console.log('Built dist/');
