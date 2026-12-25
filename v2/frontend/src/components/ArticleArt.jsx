import { ART } from '../content/art'

// One drawing from an article (content/art.js).
export default function ArticleArt({ name, alt }) {
  const a = ART[name]
  if (a.kind === 'video' || a.kind === 'image') {
    return (
      <figure className="a-art a-media">
        {a.kind === 'video'
          ? <video src={a.src} poster={a.poster} width={a.width} height={a.height} controls muted playsInline preload="none" aria-label={alt} />
          : <img src={a.src} width={a.width} height={a.height} alt={alt} loading="lazy" decoding="async" />}
        <figcaption className="mono">{a.note}</figcaption>
      </figure>
    )
  }
  if (a.kind === 'flow' || a.kind === 'numbers') {
    return (
      <figure className={'a-art a-flow' + (a.kind === 'numbers' ? ' a-nums' : '')} aria-label={alt}>
        <figcaption className="mono"><span>{a.title}</span><span>{a.note}</span></figcaption>
        <ol>
          {a.steps.map(([label, title, text], i) => (
            <li key={label}>
              <span className="mono a-step">{a.kind === 'flow' && String(i + 1).padStart(2, '0') + ' · '}{label}</span>
              <b className={a.kind === 'numbers' ? 'disp' : undefined}>{title}</b>
              <span>{text}</span>
            </li>
          ))}
        </ol>
      </figure>
    )
  }
  return (
    <figure className="a-art a-cover dots" aria-label={alt}>
      <div>
        <span className="mono a-step">{a.kicker}</span>
        <div className="disp a-cover-t" style={{ '--n': Math.max(...a.title.split(' ').map((w) => w.length)) + 1 }}>{a.title}<span>.</span></div>
        <p>{a.text}</p>
        <ul>{a.tags.map((t) => <li key={t} className="mono">{t}</li>)}</ul>
      </div>
      <div className="a-stat">
        <span className="disp" style={{ '--n': a.stat[0].length }}>{a.stat[0]}</span>
        <span className="mono">{a.stat[1]}</span>
        <span>{a.stat[2]}</span>
      </div>
    </figure>
  )
}
