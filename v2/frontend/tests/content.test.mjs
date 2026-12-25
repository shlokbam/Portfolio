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

// ---- articles
const { renderArticle } = await import('../scripts/articles.mjs').catch(() => ({ renderArticle: () => ({ parts: [], headings: [] }) }))
const htmlOf = (md) => renderArticle(md).parts.map((p) => p.html || '').join('')

test('headings become h2 and h3 with ids that never repeat', () => {
  const { headings } = renderArticle('# A\n\n## B\n\n### C\n\n## B')
  assert.deepEqual(headings, [{ id: 'a', text: 'A', level: 2 }, { id: 'b', text: 'B', level: 2 }, { id: 'c', text: 'C', level: 3 }, { id: 'b-2', text: 'B', level: 2 }])
})

test('a drawing becomes its own part, and an unknown one stops the build', () => {
  const { parts } = renderArticle('Hi\n\n![Drawing](mockvue-architecture)\n\nBye')
  assert.deepEqual(parts.map((p) => p.art || 'html'), ['html', 'mockvue-architecture', 'html'])
  assert.throws(() => renderArticle('![x](no-such-drawing)'), /no-such-drawing/)
})

test('wide tables scroll inside their own box', () => {
  assert.match(htmlOf('| a | b |\n|---|---|\n| 1 | 2 |'), /<div class="a-scroll"[^>]*><table>/)
})

test('HTML written in an article is shown as text, never run', () => {
  const html = htmlOf('Use `<script>` here\n\n<img src=x onerror=alert(1)>\n\n[x](javascript:alert(1))')
  assert.doesNotMatch(html, /<script|<img|href="javascript/)
  assert.match(html, /&lt;script&gt;/)
})

test('code keeps its exact text and gets a label', () => {
  const html = htmlOf('```python\nx = "<b>" # hi\n```')
  assert.match(html, />Python</)
  assert.equal(html.match(/<code[^>]*>([\s\S]*?)<\/code>/)[1].replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"'), 'x = "<b>" # hi')
})

test('a "simple version" quote becomes a plain-words note', () => {
  assert.match(htmlOf('> 💡 **Simple version:** like a bouncer.'), /class="a-note"[\s\S]*In plain words[\s\S]*like a bouncer\./)
})

test('a diagram drawn with lines is labelled as one', () => {
  assert.match(htmlOf('```\nA\n├─ B\n```'), />Diagram</)
  assert.match(htmlOf('```\nplain\n```'), />Text</)
})

test('article titles are short, and no two articles share a background', async () => {
  const { POSTS } = await import('../src/content/writing.js')
  for (const p of POSTS) {
    assert.ok(p.title.length <= 50, `${p.title.length} characters: ${p.title}`)
    assert.ok(p.title.split(':')[0].length <= 18, 'big part too long: ' + p.title)
    assert.ok(p.scene, 'no background: ' + p.title)
  }
  assert.equal(new Set(POSTS.map((p) => p.scene)).size, POSTS.length)
  const elsewhere = ['nn', 'embed', 'gd', 'train', 'cv', 'graph', 'tokens'] // the other pages' backgrounds
  assert.deepEqual(POSTS.filter((p) => elsewhere.includes(p.scene)), [])
})
