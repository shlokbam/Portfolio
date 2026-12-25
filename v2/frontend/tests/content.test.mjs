// Checks on the content and scripts, without a build: npm test
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const files = (dir, ext) => fs.readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && ext.test(f.name)).map((f) => path.join(f.parentPath, f.name))
  .filter((f) => !/node_modules|\.venv|__pycache__/.test(f))

test('the old CGPA is gone', () => {
  const all = [...files(path.join(root, 'src'), /\.(jsx?|json|md)$/), ...files(path.join(root, 'scripts'), /\.mjs$/),
    ...files(path.join(root, '../backend'), /\.py$/)]
  assert.deepEqual(all.filter((f) => /\b9\.01\b/.test(fs.readFileSync(f, 'utf8'))).map((f) => path.relative(root, f)), [])
})
