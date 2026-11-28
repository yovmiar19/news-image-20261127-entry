// main.ts — deterministic copier for the news-image-20261127 entry.
//
// The entry image is rendered at build time (see render.mjs + template.html)
// and committed as entry.png. At grade time this program only copies that
// file to the output directory. It uses Node 22 stdlib only, never touches
// the network, never shells out, and always writes the same bytes.
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, 'entry.png');
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const dest = join(outDir, 'entry.png');
mkdirSync(outDir, { recursive: true });
copyFileSync(src, dest);
console.log('wrote ' + dest);
