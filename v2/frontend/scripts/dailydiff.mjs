// Before each build: count DailyDiff's editions and briefs from its public history file and save them as
// src/content/dailydiff.snapshot.json, so every page quotes the same, current numbers.
// If DailyDiff can't be reached, the last snapshot is kept and the build carries on.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const URL_ = process.env.DAILYDIFF_HISTORY_URL || 'https://www.dailydiff.in/data/history.json'
const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/content/dailydiff.snapshot.json')

try {
  const res = await fetch(URL_, { signal: AbortSignal.timeout(15000) })
  if (!res.ok) throw new Error('HTTP ' + res.status)
  const history = await res.json()
  const editions = Array.isArray(history) ? history.length : 0
  const briefs = editions ? history.reduce((n, e) => n + (e.briefs || []).length, 0) : 0
  if (!editions || !briefs) throw new Error('unexpected shape')
  fs.writeFileSync(OUT, JSON.stringify({ briefs, editions }, null, 2) + '\n')
  console.log(`dailydiff: ${briefs} briefs across ${editions} editions`)
} catch (e) {
  console.warn('dailydiff: keeping the last numbers (' + e.message + ')')
}
