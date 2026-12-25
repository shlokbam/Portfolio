import { ART } from '../content/art'

// One drawing from an article (content/art.js).
export default function ArticleArt({ name, alt }) {
  const a = ART[name]
  if (a.kind === 'video' || a.kind === 'image') {
    return (
      <figure className="a-art a-media">
        {a.kind === 'video'
          ? <video src={a.src} poster={a.poster} width={a.width} height={a.height} controls playsInline preload="none" aria-label={alt}>
              {a.captions && <track kind="captions" src={a.captions} srcLang="en" label="English" />}
            </video>
          : <img src={a.src} width={a.width} height={a.height} alt={alt} loading="lazy" decoding="async" />}
        <figcaption className="mono">{a.note}</figcaption>
      </figure>
    )
  }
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
