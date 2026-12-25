// One small background per article, each about its subject. They only read the clock (no saved state), so
// every frame can be drawn on its own. A drawing gets `g`: the box to draw in, and a few drawing helpers.
import { rng, rgba, MONO, band, clamp, ease } from './util.js'

function scene(draw, still = 6000) {
  return () => {
    let box
    const resize = (e) => {
      const b = band(e)
      box = e.mobile
        ? { x: b.x0, y: b.y0, w: b.x1 - b.x0, h: b.y1 - b.y0 }
        : { x: e.w * 0.63, y: 112, w: e.w * 0.32, h: Math.max(140, e.h - 270) }
    }
    const frame = (e, now) => {
      const { ctx, colors } = e
      const g = {
        ...box, small: e.mobile, ctx,
        dot(x, y, r, on, a = 0.8) { ctx.fillStyle = rgba(on ? colors.accent : colors.muted2, a); ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill() },
        line(x1, y1, x2, y2, on, a = 0.35, w = 1) { ctx.lineWidth = w; ctx.strokeStyle = rgba(on ? colors.accent : colors.muted2, a); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke() },
        fill(x, y, w, h, on, a = 0.5) { ctx.fillStyle = rgba(on ? colors.accent : colors.muted2, a); ctx.fillRect(x, y, w, h) },
        box(x, y, w, h, on, a = 0.5) { ctx.lineWidth = 1; ctx.strokeStyle = rgba(on ? colors.accent : colors.muted2, a); ctx.strokeRect(x, y, w, h) },
        text(s, x, y, on, a = 0.75, align = 'left') { ctx.font = `${e.mobile ? 9 : 11}px ${MONO}`; ctx.textAlign = align; ctx.fillStyle = rgba(on ? colors.accent : colors.muted2, a); ctx.fillText(s, x, y) }
      }
      draw(g, e.reduced ? still : now)
    }
    return { resize, frame }
  }
}

// Mukhauta: a scan line crosses the message and masks what is private
const LINES = ['mera naam Rahul Sharma hai', 'PAN ABCPE1234F, loan check karo', 'call me on 9876543210', 'mail rahul@example.com today', 'web search: best loan rates', 'send it to agent@mybank.com']
const PRIVATE = [[10, 22], [4, 14], [11, 21], [5, 22], null, [11, 27]]
export const mask = scene((g, t) => {
  const n = g.small ? 3 : LINES.length, cw = Math.min(g.w / 32, 13), lh = g.h / n
  const scan = ((t / 5200) % 1.35) * g.w
  for (let r = 0; r < n; r++) {
    const y = g.y + lh * (r + 0.6)
    ;[...LINES[r]].forEach((c, i) => {
      const x = g.x + i * cw, p = PRIVATE[r]
      if (p && i >= p[0] && i < p[1] && x < g.x + scan) g.fill(x, y - 10, cw - 1, 13, true, 0.75)
      else g.text(c, x, y, false, 0.55)
    })
  }
  if (scan < g.w) g.line(g.x + scan, g.y, g.x + scan, g.y + g.h, true, 0.7)
})

// LangChain: a window slides down a document; each chunk becomes a point in the store
export const chunks = scene((g, t) => {
  const rows = g.small ? 7 : 22, R = rng(4), lh = g.h / rows, dw = g.w * 0.34, k = 8, step = (t / 1500) % k, at = Math.floor(step), u = step - at
  const top = (i) => g.y + (i / k) * g.h * 0.84, ch = g.h * 0.2
  for (let i = 0; i < rows; i++) g.fill(g.x, g.y + i * lh, dw * (0.55 + R() * 0.45), 2, false, 0.35)
  g.box(g.x - 6, top(at), dw + 12, ch, true, 0.8)
  const P = Array.from({ length: k }, () => [g.x + g.w * (0.6 + R() * 0.38), g.y + g.h * (0.05 + R() * 0.9)])
  P.forEach(([x, y], i) => {
    if (i < at) { g.dot(x, y, 4, false, 0.7); if (i) g.line(x, y, P[i - 1][0], P[i - 1][1], false, 0.18) }
    if (i === at) { const e = ease(u); g.dot(g.x + dw + (x - g.x - dw) * e, top(at) + ch / 2 + (y - top(at) - ch / 2) * e, 4, true, 0.95) }
  })
})

// LangSmith: a trace fills in, span inside span
const SPANS = [['chain', 0, 1], ['retriever', 0.03, 0.3], ['embed', 0.05, 0.14], ['search', 0.15, 0.29], ['prompt', 0.32, 0.38], ['llm', 0.4, 0.92], ['parser', 0.93, 0.98]]
export const trace = scene((g, t) => {
  const p = Math.min(1, (t / 6000) % 1.3), rows = g.small ? SPANS.slice(0, 4) : SPANS, lh = g.h / rows.length
  for (let i = 0; i <= 4; i++) g.line(g.x + (g.w * i) / 4, g.y, g.x + (g.w * i) / 4, g.y + g.h, false, 0.14)
  rows.forEach(([name, a, b], i) => {
    if (p < a) return
    const y = g.y + i * lh, w = (Math.min(p, b) - a) * g.w, on = p < b
    g.fill(g.x + a * g.w, y + lh * 0.3, w, lh * 0.36, on, on ? 0.75 : 0.35)
    g.text(name, g.x + a * g.w, y + lh * 0.2, on, 0.8)
  })
  if (p < 1) g.line(g.x + p * g.w, g.y, g.x + p * g.w, g.y + g.h, true, 0.4)
})

// LangGraph: the same token takes a straight, a parallel and a conditional route
export const routes = scene((g, t) => {
  const kinds = g.small ? 1 : 3, u = (t / 3600) % 1, turn = Math.floor(t / 3600) % 2
  const names = ['sequential', 'parallel', 'conditional']
  for (let k = 0; k < kinds; k++) {
    const kind = g.small ? 1 : k, cy = g.y + g.h * ((k + 0.5) / kinds), dy = kind ? (g.h / kinds) * 0.24 : 0
    const x = [0.02, 0.35, 0.67, 0.98].map((f) => g.x + f * g.w)
    const paths = kind ? [-1, 1] : [0]
    paths.forEach((s) => {
      const pts = [[x[0], cy], [x[1], cy + s * dy], [x[2], cy + s * dy], [x[3], cy]]
      const live = kind !== 2 || (s > 0) === (turn === 1)
      pts.forEach((p, i) => { if (i) g.line(...pts[i - 1], ...p, live, live ? 0.45 : 0.2); g.dot(...p, 5, false, 0.6) })
      if (live) { const f = u * 3, i = Math.min(2, Math.floor(f)), v = f - i; g.dot(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * v, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * v, 5, true, 1) }
    })
    if (!g.small) g.text(names[kind], g.x, cy - (g.h / kinds) * 0.32, false, 0.7)
  }
})

// MCP: one server in the middle, requests and answers going round
export const hub = scene((g, t) => {
  const cx = g.x + g.w / 2, cy = g.y + g.h / 2, names = ['chat', 'files', 'email', 'search', 'editor', 'data', 'api', 'agent'], n = names.length
  const at = names.map((_, i) => { const a = (i / n) * 6.2832 + t / 26000; return [cx + Math.cos(a) * g.w * 0.42, cy + Math.sin(a) * g.h * 0.42] })
  at.forEach(([x, y], i) => {
    g.line(cx, cy, x, y, false, 0.25)
    const v = (t / 2400 + i * 0.37) % 2, u = v < 1 ? v : 2 - v
    g.dot(x + (cx - x) * u, y + (cy - y) * u, 2.6, v < 1, 0.95)
    g.dot(x, y, 5, false, 0.7)
    if (!g.small) g.text(names[i], x, y - 11, false, 0.75, 'center')
  })
  const r = g.small ? 9 : 20
  g.dot(cx, cy, r + 4 * Math.sin(t / 500), true, 0.18); g.dot(cx, cy, r * 0.6, true, 0.95)
})

// 7-day lab: seven layers of infrastructure, one a day
const DAYS = ['ec2', 'module', 's3 state', 'vpc', 'workspaces', 'vault', 'ansible']
export const layers = scene((g, t) => {
  const d = (t / 1100) % 9, lh = g.h / 7
  DAYS.forEach((name, i) => {
    const u = clamp(d - i, 0, 1)
    if (!u) return
    const w = g.w * (0.95 - i * 0.07), x = g.x + (g.w - w) / 2, y = g.y + g.h - (i + 1) * lh - (1 - ease(u)) * 50, on = u < 1
    g.fill(x, y, w, lh - 6, on, (on ? 0.35 : 0.12) * u); g.box(x, y, w, lh - 6, on, 0.6 * u)
    if (!g.small) { g.text('day ' + (i + 1), x + 12, y + lh / 2, on, 0.8 * u); g.text(name, x + w - 12, y + lh / 2, on, 0.8 * u, 'right') }
  })
})

// Inventory: the oldest batch is always emptied first
export const fifo = scene((g, t) => {
  const n = 5, s = t / 2600, shift = Math.floor(s), u = s - shift, gap = g.w / n, bw = gap * 0.72, move = ease((u - 0.75) * 4), bh = g.h * (g.small ? 0.8 : 0.5), y = g.y + (g.h - bh) / 2
  for (let i = 0; i <= n; i++) {
    const id = shift + i, x = g.x + (i - move) * gap, edge = i === 0 ? 1 - move : i === n ? move : 1
    const left = i === 0 ? 1 - Math.min(1, u / 0.72) : 1, stock = (0.55 + ((id * 37) % 40) / 100) * bh * left
    g.box(x, y, bw, bh, i === 0, 0.55 * edge); g.fill(x + 3, y + bh - stock, bw - 6, Math.max(0, stock - 3), i === 0, (i === 0 ? 0.7 : 0.25) * edge)
    if (!g.small) g.text('#' + (101 + (id % 90)), x, y - 10, i === 0, 0.75 * edge)
  }
  if (!g.small) g.text('oldest first', g.x, y + bh + 24, true, 0.75)
})

// DailyDiff v1: many headlines, most struck out, five kept
export const diff = scene((g, t) => {
  const n = g.small ? 8 : 26, R = rng(9), lh = g.h / n, p = ((t / 7000) % 1.3) * n, keep = new Set(g.small ? [2, 5] : [3, 8, 14, 19, 23])
  for (let i = 0; i < n; i++) {
    const w = g.w * (0.45 + R() * 0.45), y = g.y + (i + 0.5) * lh, done = i < p, k = keep.has(i)
    g.fill(g.x + 18, y - 2, w, k && done ? 5 : 3, k && done, done ? (k ? 0.85 : 0.13) : 0.38)
    if (done) g.text(k ? '+' : '−', g.x, y + 4, k, k ? 1 : 0.5)
    if (done && !k) g.line(g.x + 14, y, g.x + 18 + w * Math.min(1, p - i), y, false, 0.5)
  }
})

// ResearchOS: search, read, write, review, and round again until the score is good
export const review = scene((g, t) => {
  const cx = g.x + g.w / 2, cy = g.y + g.h / 2, rx = g.w * 0.34, ry = g.h * 0.38, names = ['search', 'read', 'write', 'review'], lap = t / 5200, u = lap % 1, round = Math.floor(lap) % 3
  const pos = (f) => [cx + Math.cos(f * 6.2832 - 1.5708) * rx, cy + Math.sin(f * 6.2832 - 1.5708) * ry]
  for (let i = 0; i < 64; i++) g.line(...pos(i / 64), ...pos((i + 0.55) / 64), i / 64 < u, i / 64 < u ? 0.6 : 0.25)
  names.forEach((name, i) => { const [x, y] = pos(i / 4), on = Math.floor(u * 4) === i; g.dot(x, y, on ? 9 : 6, on, 0.85); if (!g.small) g.text(name, x, y + (i === 2 ? 26 : -16), on, 0.85, 'center') })
  g.dot(...pos(u), 4, true, 1)
  if (!g.small) { g.text('draft ' + (round + 1), cx, cy - 6, false, 0.8, 'center'); for (let i = 0; i < 3; i++) g.fill(cx - 32 + i * 23, cy + 6, 18, 5, i <= round, i <= round ? 0.8 : 0.25) }
})

// Eagle LMS: a workforce, lighting up as each phase unlocks
export const roster = scene((g, t) => {
  const gap = g.small ? 11 : 17, cols = Math.floor(g.w / gap), rows = Math.floor(g.h / gap), R = rng(25), front = ((t / 6500) % 1.35) * (cols + 6)
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const d = front - x - R() * 5, on = d > 0
    g.dot(g.x + x * gap + 4, g.y + y * gap + 4, on && d < 2 ? 4 : 2.6, on, on ? clamp(1 - d / 26, 0.3, 0.9) : 0.32)
  }
})

// MockVue: the voice as a waveform, and a frame that follows the eyes
export const interview = scene((g, t) => {
  const n = g.small ? 40 : 58, bw = g.w / n, mid = g.y + g.h * (g.small ? 0.5 : 0.76)
  for (let i = 0; i < n; i++) {
    const v = Math.abs(Math.sin(i * 0.5 + t / 320) * Math.sin(i * 0.17 - t / 900)) * g.h * (g.small ? 0.42 : 0.2) + 2, on = i / n < (t / 8000) % 1
    g.fill(g.x + i * bw, mid - v, bw * 0.55, v * 2, on, on ? 0.7 : 0.3)
  }
  if (g.small) return
  const cx = g.x + g.w / 2 + Math.sin(t / 1700) * 26, cy = g.y + g.h * 0.26 + Math.cos(t / 2300) * 8, s = g.h * 0.22
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = cx + a * s * 1.3, y = cy + b * s; g.line(x, y, x - a * 16, y, true, 0.8, 1.5); g.line(x, y, x, y - b * 16, true, 0.8, 1.5) }
  const blink = (t % 3400) < 150
  for (const a of [-1, 1]) { const x = cx + a * s * 0.5; if (blink) g.line(x - 9, cy, x + 9, cy, false, 0.8, 2); else { g.dot(x, cy, 10, false, 0.35); g.dot(x + Math.sin(t / 900) * 5, cy, 4, true, 0.95) } }
})

// DataLens: loose rows of data settle into a chart
export const chart = scene((g, t) => {
  const c = (t / 6500) % 1, u = c < 0.75 ? ease((c - 0.12) * 2.4) : 1 - ease((c - 0.8) * 5), bars = [5, 8, 4, 10, 7, 11, 6, 9], max = 11, R = rng(12), bw = g.w / bars.length, ch = g.h / max
  bars.forEach((n, i) => {
    for (let k = 0; k < n; k++) {
      const x0 = g.x + R() * g.w, y0 = g.y + R() * g.h, x1 = g.x + i * bw, y1 = g.y + g.h - (k + 1) * ch
      const w = 5 + (bw * 0.66 - 5) * u, h = 5 + (ch - 3 - 5) * u
      g.fill(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, w, Math.max(2, h), i === 5, i === 5 ? 0.75 : 0.35)
    }
  })
  g.line(g.x, g.y + g.h + 3, g.x + g.w * u, g.y + g.h + 3, false, 0.6)
}, 4000)

// CI/CD: commits travel to the server; most runs break on the way, one arrives
export const pipeline = scene((g, t) => {
  const stages = ['push', 'build', 'test', 'image', 'deploy'], runs = g.small ? 2 : 6, lh = g.h / runs, stop = [1, 3, 2, 4, 3, 5], s = (t / 1300) % (runs + 1.6), gap = g.w / 5
  if (!g.small) stages.forEach((n, i) => g.text(n, g.x + i * gap + 6, g.y - 12, false, 0.75))
  for (let r = 0; r < runs; r++) {
    const p = clamp(s - r, 0, 1) * 5, y = g.y + (r + 0.5) * lh, end = g.small && r ? 5 : stop[r]
    for (let i = 0; i < 5; i++) {
      const x = g.x + i * gap + 14, ran = p > i && i < end, broke = p > i && i === end
      if (i) g.line(x - gap + 8, y, x - 8, y, ran && end === 5, ran ? 0.5 : 0.18)
      if (broke) { g.line(x - 5, y - 5, x + 5, y + 5, true, 0.9, 2); g.line(x + 5, y - 5, x - 5, y + 5, true, 0.9, 2) } else g.dot(x, y, 6, ran && end === 5, ran ? 0.8 : 0.22)
    }
  }
})
