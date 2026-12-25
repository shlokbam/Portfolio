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

// ---- articles
const data = JSON.parse(read('portfolio.json'))
const onSite = data.writing.filter((w) => w.url.startsWith(data.site + '/'))

test('every article on the site is a complete page', () => {
  assert.ok(onSite.length >= 1, 'no articles on the site yet')
  const map = read('sitemap.xml')
  for (const w of onSite) {
    const route = w.url.slice(data.site.length)
    const html = page(route)
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, route + ': one h1')
    assert.ok(html.includes(`<link rel="canonical" href="${w.url}"`), route + ': canonical')
    assert.match(html, /"@type":"BlogPosting"/, route)
    assert.match(html, /"datePublished":"2026-\d\d-\d\d"/, route)
    assert.ok(map.includes(`<loc>${w.url}</loc>`), route + ': sitemap')
    const words = html.replace(/<script[\s\S]*?<\/script>|<[^>]+>/g, ' ').split(/\s+/).length
    assert.ok(words > 500, route + ': text is in the page')
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])
    assert.equal(new Set(ids).size, ids.length, route + ': an id is used twice')
  }
})

test('all 12 journal articles live here now, and nothing points at the old journal', () => {
  assert.equal(onSite.filter((w) => w.url.includes('/writing/')).length, 12)
  const old = fs.readdirSync(dist, { recursive: true }).filter((f) => /\.(html|js|json|txt|xml)$/.test(f) && read(f).includes('journal-murex'))
  assert.deepEqual(old, [])
})

// ---- the two project pages, in the same format as the articles
const text = (html) => decode(html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ')

test('the Mukhauta page tells both scores and links to the code', () => {
  const html = page('/work/mukhauta')
  const t = text(html)
  for (const s of ['90.3%', '77.9%', '84.8%', '67.2%', '36 of 155', '16 of 155', 'pip install']) assert.ok(t.includes(s), s)
  assert.match(t, /first run/i)
  assert.match(t, /after fixes/i)
  assert.match(html, /href="https:\/\/github\.com\/shlokbam\/mukhauta"/)
  assert.match(html, /<video[^>]*controls/)
  assert.match(html, /<video[^>]*poster="/)
  assert.match(html, /<video[^>]*aria-label="[^"]{20,}/)
  assert.doesNotMatch(html, /<video[^>]*autoplay/i)
})

test('the DailyDiff page is about the new team, with old scores dated', () => {
  const html = page('/work/dailydiff')
  const t = text(html)
  for (const s of ['Checker', 'Boss', 'Writer', '28 December 2026', 'October 2026', '2 of 5', '0.49']) assert.ok(t.includes(s), s)
  const { editions, briefs } = JSON.parse(fs.readFileSync(path.resolve(dist, '../src/content/dailydiff.snapshot.json'), 'utf8'))
  assert.ok(t.includes(`${editions} editions`) && t.includes(`${briefs} briefs`), 'live totals')
  assert.doesNotMatch(t, /Gemini|Four agents|Curator|\{\{/)
})

test('the June DailyDiff article points to the new page', () => {
  assert.match(page('/writing/i-built-dailydiff-an-autonomous-multi-agent-tech-research-editorial-team'), /class="a-note"[\s\S]{0,400}href="\/work\/dailydiff"/)
})

test('the résumé page blog links open the two project pages', () => {
  const html = page('/resume')
  assert.match(html, /href="\/work\/mukhauta"/)
  assert.match(html, /href="\/work\/dailydiff"/)
})

test('Mukhauta and DailyDiff lead the five flagships', () => {
  const flag = data.projects.filter((p) => p.flagship)
  assert.deepEqual(flag.map((p) => p.title), ['Mukhauta', 'DailyDiff', 'ResearchOS', 'PaisaWise', 'PromptVault'])
  assert.equal(flag[0].links.page, data.site + '/work/mukhauta')
  assert.equal(flag[1].links.page, data.site + '/work/dailydiff')
  const home = page('/')
  const at = ['/work/mukhauta', '/work/dailydiff', '/work#researchos'].map((h) => home.indexOf(`class="flag-row" href="${h}"`))
  assert.ok(at[0] > 0 && at[0] < at[1] && at[1] < at[2], 'order on Home: ' + at)
  const cards = [...page('/work').matchAll(/<article class="hcard"[\s\S]*?<h3[^>]*>([^<]+)</g)].map((m) => m[1])
  assert.deepEqual(cards, flag.map((p) => p.title))
  assert.ok(page('/work').includes('id="enterprise-workforce-training-platform"'), 'the LMS keeps its row')
})

test('articles open with the text: no box on top, and the clock stays in the header', () => {
  for (const w of onSite) {
    const html = page(w.url.slice(data.site.length))
    const header = html.match(/<header style[\s\S]*?<\/header>/)[0]
    assert.doesNotMatch(html, /a-cover/, w.url)
    assert.match(header, /IST/, w.url)
    assert.doesNotMatch(header, /All w(riting|ork)/, w.url)
    assert.match(html, /class="a-body">(<aside[\s\S]*?<\/aside>)?<div>/, w.url + ' starts with text')
  }
})

test('each result of the Mukhauta attack test says which run it is from', () => {
  const html = page('/work/mukhauta')
  assert.match(html, /<td>[^<]*first run[^<]*<\/td>\s*<td>(<strong>)?36 of 155/i)
  assert.match(html, /<td>[^<]*after fixes[^<]*<\/td>\s*<td>(<strong>)?16 of 155/i)
})

test('both demo videos have a voice, and captions for people who cannot hear it', () => {
  for (const [route, note] of [['/work/mukhauta', /with voice/i], ['/work/dailydiff', /with voice/i]]) {
    const html = page(route)
    const src = html.match(/<video[^>]*src="([^"]+)"/)[1]
    const mp4 = fs.readFileSync(path.join(dist, src))
    assert.ok(mp4.includes('mp4a'), route + ' has no sound')
    assert.match(text(html), note)
    assert.doesNotMatch(text(html), /no sound/i)
    const track = html.match(/<track[^>]*src="([^"]+)"/)
    assert.ok(track, route + ' has no captions')
    const vtt = fs.readFileSync(path.join(dist, track[1]), 'utf8')
    assert.match(vtt, /^WEBVTT\n/)
    const at = [...vtt.matchAll(/(\d\d):(\d\d\.\d{3}) --> (\d\d):(\d\d\.\d{3})/g)].map((m) => [m[1] * 60 + +m[2], m[3] * 60 + +m[4]])
    assert.ok(at.length > 5)
    at.forEach(([a, b], i) => assert.ok(a < b && (!i || at[i - 1][1] <= a), route + ' caption ' + i))
  }
})
