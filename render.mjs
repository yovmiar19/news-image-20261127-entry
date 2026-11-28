// render.mjs — build-time only. Renders template.html to entry.png with the
// local headless chromium. Never run at grade time; main.ts only copies
// the already-rendered entry.png.
//
// Quirk: headless chromium with --window-size=1024,1024 clips the page at
// ~937px (it reserves ~87px), so the bottom ticker was cut off. Workaround:
// render into a taller window (1024x1400) and crop the PNG back to
// 1024x1024 with a small stdlib-only PNG cropper below.
import { execFileSync } from 'node:child_process';
import { readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { inflateSync, deflateSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.dirname(fileURLToPath(import.meta.url));
const chrome = '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome';
const html = path.join(dir, 'template.html');
const tallPng = path.join(dir, '.entry-tall.png');
const png = path.join(dir, 'entry.png');

execFileSync(chrome, [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--hide-scrollbars',
  '--force-device-scale-factor=1',
  '--window-size=1024,1400',
  '--virtual-time-budget=3000',
  '--screenshot=' + tallPng,
  'file://' + html,
], { stdio: 'inherit' });

// ---- minimal PNG vertical crop (8-bit RGB, non-interlaced only) ----
const CRC_TABLE = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  CRC_TABLE[n] = c >>> 0;
}
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const out = Buffer.alloc(8 + data.length + 4);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, 'ascii'), data])), 8 + data.length);
  return out;
}

const src = readFileSync(tallPng);
if (src.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') throw new Error('not a PNG');
let off = 8;
let width = 0, height = 0, bitDepth = 0, colorType = 0, interlace = 0;
const idat = [];
while (off < src.length) {
  const len = src.readUInt32BE(off);
  const type = src.toString('ascii', off + 4, off + 8);
  const data = src.subarray(off + 8, off + 8 + len);
  if (type === 'IHDR') {
    width = data.readUInt32BE(0);
    height = data.readUInt32BE(4);
    bitDepth = data[8]; colorType = data[9]; interlace = data[12];
  } else if (type === 'IDAT') {
    idat.push(data);
  } else if (type === 'IEND') {
    break;
  }
  off += 12 + len;
}
if (bitDepth !== 8 || colorType !== 2 || interlace !== 0) {
  throw new Error(`unsupported PNG: bitDepth ${bitDepth} colorType ${colorType} interlace ${interlace}`);
}
if (width !== 1024 || height < 1024) throw new Error(`unexpected size ${width}x${height}`);
const stride = width * 3;
const raw = inflateSync(Buffer.concat(idat));
// Unfilter rows, keep the first 1024.
const rows = [];
let prev = Buffer.alloc(stride);
for (let y = 0; y < 1024; y++) {
  const filter = raw[y * (stride + 1)];
  const row = Buffer.from(raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)));
  for (let i = 0; i < stride; i++) {
    const a = i >= 3 ? row[i - 3] : 0;
    const b = prev[i];
    const c = i >= 3 ? prev[i - 3] : 0;
    let v = row[i];
    if (filter === 1) v = (v + a) & 0xff;
    else if (filter === 2) v = (v + b) & 0xff;
    else if (filter === 3) v = (v + ((a + b) >> 1)) & 0xff;
    else if (filter === 4) {
      const p = a + b - c;
      const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      v = (v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 0xff;
    }
    row[i] = v;
  }
  rows.push(row);
  prev = row;
}
const outRaw = Buffer.concat(rows.map((r) => Buffer.concat([Buffer.from([0]), r])));
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(1024, 0);
ihdr.writeUInt32BE(1024, 4);
ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
const outPng = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk('IHDR', ihdr),
  chunk('IDAT', deflateSync(outRaw, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]);
writeFileSync(png, outPng);
unlinkSync(tallPng);
console.log('rendered ' + png + ' (1024x1024, cropped from ' + width + 'x' + height + ')');
