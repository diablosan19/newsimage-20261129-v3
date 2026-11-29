// newsimage-20261129-v3 — entrypoint (Node 22, standard library only).
//
// The entry is one drawn front page, entry.png: 34 stories first reported
// Sunday 29 November 2026, across 10 regions and 14 fields, with drawn SVG
// scenes, a DATE CHECK box, a UTC timeline and a world pin map. build.mjs
// renders stories.json into page.html; render.mjs screenshots it. This
// program only places the finished image at the grader's output path, and
// refuses loudly before the gate ever sees it if the image breaks the
// competition limits: at most 1 MiB, at most 1024x1024, a whole PNG or JPEG.
// It reads nothing else and reaches no network.
//
// Run locally the same way the grader does:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const IMAGE = 'entry.png';
const MAX_BYTES = 1048576;
const MAX_SIDE = 1024;

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const here = new URL(`./${IMAGE}`, import.meta.url);
const dest = join(outDir, IMAGE);

if (!existsSync(here)) {
  console.error(`entrypoint: ${IMAGE} is missing next to main.ts; nothing to copy`);
  process.exit(1);
}

const bytes = statSync(here).size;
const head = readFileSync(here).subarray(0, 65536);
const dims = measure(head);
const problems: string[] = [];
if (bytes > MAX_BYTES) problems.push(`${IMAGE} is ${bytes} bytes, over the ${MAX_BYTES} byte cap`);
if (!dims) problems.push(`${IMAGE} is neither a PNG nor a JPEG (first bytes match neither)`);
if (dims && (dims.width > MAX_SIDE || dims.height > MAX_SIDE)) {
  problems.push(`${IMAGE} is ${dims.width}x${dims.height}, over the ${MAX_SIDE}x${MAX_SIDE} cap`);
}
if (problems.length > 0) {
  for (const p of problems) console.error(`entrypoint: ${p}`);
  process.exit(1);
}

copyFileSync(here, dest);
console.log(`entrypoint: copied ${IMAGE} (${bytes} bytes, ${dims!.width}x${dims!.height}) to ${dest}`);

// Width and height from the first bytes of a PNG (IHDR) or a JPEG (first
// SOF frame header). Returns null when the bytes are neither format. A JPEG
// walk skips padding (0xff 0xff), standalone markers (RSTn, TEM, SOI) and
// every segment's length field until it reaches a frame header.
function measure(b: Uint8Array): { width: number; height: number } | null {
  const pngMagic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (b.length >= 24 && pngMagic.every((v, i) => b[i] === v)) {
    const w = (b[16]! << 24) | (b[17]! << 16) | (b[18]! << 8) | b[19]!;
    const h = (b[20]! << 24) | (b[21]! << 16) | (b[22]! << 8) | b[23]!;
    return { width: w >>> 0, height: h >>> 0 };
  }
  if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8 || b[2] !== 0xff) return null;
  let at = 2;
  while (at + 9 < b.length) {
    if (b[at] !== 0xff) return null;
    const marker = b[at + 1]!;
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      at += 2;
      continue;
    }
    const len = (b[at + 2]! << 8) | b[at + 3]!;
    const isSof = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
    if (isSof) {
      return { width: (b[at + 7]! << 8) | b[at + 8]!, height: (b[at + 5]! << 8) | b[at + 6]! };
    }
    at += 2 + len;
  }
  return null;
}
