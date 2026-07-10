import { writeFile, mkdir } from 'node:fs/promises';
import { deflateSync } from 'node:zlib';

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = (c & 1) ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buffer) => {
  let c = 0xffffffff;
  for (const byte of buffer) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const name = Buffer.from(type);
  const length = Buffer.alloc(4); length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([name, data])));
  return Buffer.concat([length, name, data, crc]);
};

function icon(size, maskable = false) {
  const pixels = Buffer.alloc((size * 4 + 1) * size);
  const background = [8, 15, 43, 255];
  const cells = [[0,0,255,98,101],[1,0,255,154,61],[0,1,73,213,141],[1,1,39,193,209],[2,1,152,114,227],[1,2,255,98,101],[2,2,255,98,101]];
  const margin = maskable ? .20 : .17;
  const gap = size * .025;
  const unit = (size * (1 - margin * 2) - gap * 2) / 3;
  for (let y = 0; y < size; y += 1) {
    const row = y * (size * 4 + 1); pixels[row] = 0;
    for (let x = 0; x < size; x += 1) {
      let color = background;
      for (const [cx, cy, r, g, b] of cells) {
        const left = size * margin + cx * (unit + gap);
        const top = size * margin + cy * (unit + gap);
        if (x >= left && x < left + unit && y >= top && y < top + unit) color = [r, g, b, 255];
      }
      pixels.set(color, row + 1 + x * 4);
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(pixels)), chunk('IEND', Buffer.alloc(0))]);
}

await mkdir('icons', { recursive: true });
await writeFile('icons/icon-192.png', icon(192));
await writeFile('icons/icon-512.png', icon(512));
await writeFile('icons/icon-maskable-512.png', icon(512, true));
await writeFile('icons/apple-touch-icon.png', icon(180));
console.log('Generated PWA icons');
