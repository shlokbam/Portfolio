// Before each build: turn src/content/articles/<slug>.md into src/generated/articles/<slug>.json, which
// pages/Article.jsx shows. The work happens here, so visitors never download a Markdown parser or a
// syntax highlighter. HTML inside an article is shown as text, never run.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Marked } from 'marked'
import hljs from 'highlight.js/lib/common'
import { ART } from '../src/content/art.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const plain = (html) => html.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
const LABELS = { bash: 'Terminal', python: 'Python', javascript: 'JavaScript', json: 'JSON', hcl: 'Terraform', yaml: 'YAML', sql: 'SQL', html: 'HTML', dockerfile: 'Dockerfile', groovy: 'Jenkinsfile' }
const GRAMMAR = { html: 'xml', hcl: 'ini', groovy: 'java' } // close relatives, for languages the highlighter lacks
const NOTE = /^<p>\s*💡?\s*<strong>\s*Simple version:?\s*<\/strong>:?\s*/i

export function renderArticle(md) {
  const headings = []
  const used = new Set()
  const idFor = (text) => {
    const base = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section'
    let id = base
    for (let n = 2; used.has(id); n++) id = base + '-' + n
    used.add(id)
    return id
  }
  const marked = new Marked({ gfm: true })
  marked.use({
    renderer: {
      // the page title is the h1, and the articles use # and ## for the same thing: a section
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens)
        const level = Math.max(2, Math.min(depth, 4))
        const text = plain(html)
        const id = idFor(text)
        if (level < 4) headings.push({ id, text, level })
        return `<h${level} id="${id}">${html}</h${level}>\n`
      },
      code({ text, lang }) {
        const name = (lang || '').split(/\s/)[0].toLowerCase()
        const grammar = GRAMMAR[name] || name
        const body = hljs.getLanguage(grammar) && name !== 'text' ? hljs.highlight(text, { language: grammar }).value : esc(text)
        return `<figure class="a-code"><figcaption class="mono"><span>${LABELS[name] || (/[│┌└├▼]/.test(text) ? 'Diagram' : 'Text')}</span><button type="button" class="a-copy">Copy</button></figcaption><pre tabindex="0"><code>${body}</code></pre></figure>\n`
      },
      table(token) {
        const cells = (row, tag) => '<tr>' + row.map((c) => `<${tag}>${this.parser.parseInline(c.tokens)}</${tag}>`).join('') + '</tr>'
        return `<div class="a-scroll" tabindex="0" role="region" aria-label="Table"><table><thead>${cells(token.header, 'th')}</thead><tbody>${token.rows.map((r) => cells(r, 'td')).join('')}</tbody></table></div>\n`
      },
      blockquote({ tokens }) {
        const html = this.parser.parse(tokens)
        return NOTE.test(html)
          ? `<aside class="a-note"><span class="mono">In plain words</span>${html.replace(NOTE, '<p>')}</aside>\n`
          : `<blockquote>${html}</blockquote>\n`
      },
      link({ href, tokens }) {
        const html = this.parser.parseInline(tokens)
        if (!/^(https?:|mailto:|\/|#)/i.test(href)) return html
        const out = /^https?:/i.test(href) ? ' target="_blank" rel="noopener noreferrer"' : ''
        return `<a href="${esc(href)}"${out}>${html}</a>`
      },
      html({ text }) { return esc(text) },
      hr() { return '' }, // every section already starts with a line
      image({ href }) { throw new Error('a drawing must stand on its own line: ' + href) }
    }
  })

  const parts = []
  let run = []
  const flush = () => { if (run.length) parts.push({ html: marked.parser(run) }); run = [] }
  for (const token of marked.lexer(md)) {
    const img = token.type === 'paragraph' && token.tokens.length === 1 && token.tokens[0].type === 'image' && token.tokens[0]
    if (!img) { run.push(token); continue }
    if (!ART[img.href]) throw new Error('unknown drawing: ' + img.href)
    flush()
    parts.push({ art: img.href, alt: img.text })
  }
  flush()
  return { parts, headings, minutes: Math.max(1, Math.round(md.split(/\s+/).length / 200)) }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const from = path.join(root, 'src/content/articles')
  const to = path.join(root, 'src/generated/articles')
  const { POSTS } = await import('../src/content/writing.js')
  fs.rmSync(to, { recursive: true, force: true })
  fs.mkdirSync(to, { recursive: true })
  // {{briefs}} and {{editions}} in a text become DailyDiff's totals (scripts/dailydiff.mjs refreshes them first)
  const totals = JSON.parse(fs.readFileSync(path.join(root, 'src/content/dailydiff.snapshot.json'), 'utf8'))
  const read = (slug) => fs.readFileSync(path.join(from, slug + '.md'), 'utf8').replace(/\{\{(briefs|editions)\}\}/g, (_, k) => totals[k])
  const slugs = POSTS.filter((p) => p.slug).map((p) => p.slug)
  for (const slug of slugs) {
    try {
      fs.writeFileSync(path.join(to, slug + '.json'), JSON.stringify(renderArticle(read(slug))))
    } catch (e) { throw new Error(slug + ': ' + e.message) }
  }
  console.log(`articles: ${slugs.length}`)
}
