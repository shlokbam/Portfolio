import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import A from '../components/A'
import AIBackdrop from '../components/AIBackdrop'
import ArticleArt from '../components/ArticleArt'
import { POSTS } from '../content/writing'
import { pageFor } from '../routes'
import { scrollToEl } from '../lib/smooth'
import { followLink } from '../lib/follow-link'
import './Article.css'

// The one format for every long read. `post` is its entry in content/writing.js; `body` is the article
// itself, made from Markdown before the build (scripts/articles.mjs).
const LOCAL = POSTS.filter((p) => p.slug)
const DATE = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

// the section being read, for the contents list
function useSection(headings) {
  const [now, setNow] = useState('')
  useEffect(() => {
    let raf = 0
    const find = () => {
      raf = 0
      let id = ''
      for (const h of headings) {
        const el = document.getElementById(h.id)
        if (el && el.getBoundingClientRect().top < 160) id = h.id
      }
      setNow(id)
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(find) }
    find()
    addEventListener('scroll', onScroll, { passive: true })
    return () => { removeEventListener('scroll', onScroll); cancelAnimationFrame(raf) }
  }, [headings])
  return now
}

function Contents({ sections, now, onPick }) {
  return (
    <ol>
      {sections.map((h) => (
        <li key={h.id}><A href={'#' + h.id} onClick={onPick} aria-current={now === h.id ? 'true' : undefined}>{h.text}</A></li>
      ))}
    </ol>
  )
}

// keeps "AI-powered" on one line
const whole = (text) => text.split(/(\S+-\S+)/).map((w, i) => (i % 2 ? <span key={i} className="a-whole">{w}</span> : w))

export default function Article({ post, body }) {
  const navigate = useNavigate()
  const mobile = useRef(null)
  const sections = body.sections || (body.sections = body.headings.filter((h) => h.level === 2))
  const now = useSection(sections)
  const [head, tail] = post.title.split(/:\s+(.*)/)
  const project = post.href.startsWith('/work/')
  const at = LOCAL.indexOf(post)
  const near = [['Newer', LOCAL[at - 1]], ['Older', LOCAL[at + 1]]].filter(([, p]) => p)

  // the article is ready-made HTML, so its links and copy buttons are handled here
  const onClick = (e) => {
    const copy = e.target.closest('.a-copy')
    if (copy) {
      const code = copy.closest('figure').querySelector('code').textContent
      const say = (t) => { copy.textContent = t; setTimeout(() => { copy.textContent = 'Copy' }, 1600) }
      navigator.clipboard.writeText(code).then(() => say('Copied'), () => say('Not copied'))
      return
    }
    const a = e.target.closest('.a-body a[href]')
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const href = a.getAttribute('href')
    if (href.startsWith('#')) {
      const el = document.getElementById(href.slice(1))
      if (el) { e.preventDefault(); scrollToEl(el) }
    } else if (href.startsWith('/') && !href.startsWith('/static/')) {
      followLink(e, href, { pageFor, go: navigate, open: (h) => { location.href = h } })
    }
  }

  return (
    <Layout page="writing" menu={project ? 'work' : 'writing'} className="article" curtain={post.tag} chat greeting="Want the short version of this article? Ask me." footerStyle="padding: 56px 0 36px; border-top: 1px solid var(--line)">
      <article>
        <header id="top" className="dots a-hero">
          <AIBackdrop kind={post.scene} />
          <div className="wrap">
            <span className="mono fade a-kick" style={{ '--d': '.2s' }}><A className="ul" href={project ? '/work' : '/writing'}>{project ? 'Work' : 'Writing'}</A> / {post.tag}</span>
            <h1 className="fade" style={{ '--d': '.3s' }}>
              <span className="disp">{whole(head)}{tail ? <span className="sr-only">: </span> : <span className="a-dot">.</span>}</span>
              {tail && <span className="serif">{whole(tail)}</span>}
            </h1>
            <p className="fade a-blurb" style={{ '--d': '.45s' }}>{post.blurb}</p>
            <div className="rule" />
            <div className="mono fade a-meta" style={{ '--d': '.6s' }}>
              <span>Shlok Bam</span>
              <time dateTime={post.published}>{DATE.format(new Date(post.published))}</time>
              <span>{body.minutes} min read</span>
              {post.live && <A className="ul a-src" href={post.live[1]}>{post.live[0]} ↗</A>}
              {post.repo && <A className="ul a-src" href={'https://github.com/' + post.repo}>Source code ↗</A>}
            </div>
          </div>
        </header>

        <div className="wrap a-grid">
          <nav className="a-toc" aria-label="Contents">
            <div className="mono">Contents</div>
            <Contents sections={sections} now={now} />
          </nav>
          <div className="a-main">
            <details className="a-toc-m" ref={mobile}>
              <summary className="mono">Contents · {sections.length} sections</summary>
              <Contents sections={sections} now={now} onPick={() => { mobile.current.open = false }} />
            </details>
            <div className="a-body" onClick={onClick}>
              {post.update && <aside className="a-note"><span className="mono">Update</span><p>{post.update.text} <A href={post.update.href}>{post.update.link}</A></p></aside>}
              {body.parts.map((p, i) => p.art
                ? <ArticleArt key={i} name={p.art} alt={p.alt} />
                : <div key={i} dangerouslySetInnerHTML={{ __html: p.html }} />)}
            </div>
          </div>
        </div>
      </article>

      {near.length > 0 && (
        <nav className="wrap a-near" aria-label="More articles">
          {near.map(([label, p]) => (
            <A key={label} href={p.href} className={'a-near-' + label.toLowerCase()}>
              <span className="mono">{label} · {p.tag}</span>
              <b>{p.title}</b>
            </A>
          ))}
        </nav>
      )}
      <A className="next" href="/writing" style={{ borderTop: '1px solid var(--line)' }}>
        <div className="wrap a-next">
          <span><span className="mono nmuted">Keep reading</span><span className="disp nt">All writing</span></span>
          <span className="narr"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span>
        </div>
      </A>
    </Layout>
  )
}
