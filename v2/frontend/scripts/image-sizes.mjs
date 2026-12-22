// Before each build: record the width and height of every display image (public/static/opt/**/*.webp) in
// src/lib/image-sizes.json, so <img> tags can reserve their space and pages don't jump while loading.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dir = path.join(root, 'public/static/opt')
const RESIZED = /^(w480|w800|w1280|thumbs)\// // smaller copies share their original's proportions

function webpSize(file) {
  const b = fs.readFileSync(file)
  const kind = b.toString('latin1', 12, 16)
  if (kind === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1]
  if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]
  if (kind === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1] }
  throw new Error('not a WebP file: ' + file)
}

const sizes = {}
for (const f of fs.readdirSync(dir, { recursive: true }).map((p) => p.split(path.sep).join('/')).sort()) {
  if (f.endsWith('.webp') && !RESIZED.test(f)) sizes['/static/opt/' + f] = webpSize(path.join(dir, f))
}
fs.writeFileSync(path.join(root, 'src/lib/image-sizes.json'), JSON.stringify(sizes, null, 1).replace(/\[\s+(\d+),\s+(\d+)\s+\]/g, '[$1, $2]') + '\n')
console.log(`image sizes: ${Object.keys(sizes).length} images`)
