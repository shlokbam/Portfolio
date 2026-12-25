// Checks on the built site (dist/): npm run build, then npm run test:site
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist')
const pages = fs.readdirSync(dist, { recursive: true }).filter((f) => f.endsWith('.html'))
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/&quot;/g, '"')
const read = (f) => fs.readFileSync(path.join(dist, f), 'utf8')
const page = (route) => read(path.join(route.slice(1), 'index.html'))

// the file that answers a path, the way Vercel serves it (cleanUrls)
function served(p) {
  const f = path.join(dist, decodeURIComponent(p))
  return [f, f + '.html', path.join(f, 'index.html')].find((x) => fs.existsSync(x) && fs.statSync(x).isFile())
}

test('every internal link, image and #section exists', () => {
  const broken = new Set()
  for (const file of pages) {
    const route = '/' + file.replace(/(^|\/)index\.html$/, '')
    for (const [, raw] of read(file).matchAll(/\s(?:href|src|poster)="([^"]+)"/g)) {
      const link = decode(raw)
      if (!/^[/#]/.test(link) || link.startsWith('//') || /^\/(api|mcp)\b/.test(link)) continue
      const [p, id] = link.split('#')
      const target = served((p || route).split('?')[0])
      if (!target) broken.add(`${file}: ${link}`)
      else if (id && id !== 'top' && !read(path.relative(dist, target)).includes(`id="${id}"`)) broken.add(`${file}: ${link} (no such section)`)
    }
  }
  assert.deepEqual([...broken], [])
})

test('the résumé page matches the new résumé', () => {
  const html = page('/resume')
  assert.match(html, /Mukhauta: Privacy Guardrail for AI Agents/)
  assert.match(html, /9\.11\/10/)
  assert.doesNotMatch(html, /Project Completion Letter/)
})

test('the résumé PDF is the new one', () => {
  const pdf = fs.readFileSync(path.join(dist, 'static/Resume/Shlok_Bam_Resume.pdf'), 'latin1')
  assert.match(pdf, /github\.com\/shlokbam\/mukhauta/)
})

test('the assistant and MCP data have the new CGPA', () => {
  const { profile } = JSON.parse(read('portfolio.json'))
  assert.equal(profile.stats.cgpa, '9.11 / 10')
  assert.match(profile.education, /9\.11 \/ 10/)
})
