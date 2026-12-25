import { ART } from '../content/art'

// One drawing from an article (content/art.js).
export default function ArticleArt({ name, alt }) {
  const a = ART[name]
  if (a.kind === 'flow') {
    return (
      <figure className="a-art a-flow" aria-label={alt}>
        <figcaption className="mono"><span>{a.title}</span><span>{a.note}</span></figcaption>
        <ol>
          {a.steps.map(([label, title, text], i) => (
            <li key={label}>
              <span className="mono a-step">{String(i + 1).padStart(2, '0')} · {label}</span>
              <b>{title}</b>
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
        <div className="disp a-cover-t">{a.title}<span>.</span></div>
        <p>{a.text}</p>
        <ul>{a.tags.map((t) => <li key={t} className="mono">{t}</li>)}</ul>
      </div>
      <div className="a-stat">
        <span className="disp">{a.stat[0]}</span>
        <span className="mono">{a.stat[1]}</span>
        <span>{a.stat[2]}</span>
      </div>
    </figure>
  )
}
