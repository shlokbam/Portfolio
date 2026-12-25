import test from 'node:test'
import assert from 'node:assert/strict'
import { followLink } from '../src/lib/follow-link.js'

// a click on an article's own link, with a page that arrives when `arrive` is called
function click(over = {}, ready = false) {
  const log = []
  let arrive, fail
  const Page = { ready: () => ready, load: () => new Promise((ok, no) => { arrive = ok; fail = no }) }
  const e = { defaultPrevented: false, preventDefault() { this.defaultPrevented = true }, ...over }
  followLink(e, '/work/dailydiff', { pageFor: () => Page, go: (h) => log.push('go ' + h), open: (h) => log.push('open ' + h) })
  return { e, log, arrive: () => { arrive(); return new Promise(setImmediate) }, fail: () => { fail(new Error('offline')); return new Promise(setImmediate) } }
}

test('a link in an article keeps this page until the next one has arrived', async () => {
  const c = click()
  assert.ok(c.e.defaultPrevented)
  assert.deepEqual(c.log, [])
  await c.arrive()
  assert.deepEqual(c.log, ['go /work/dailydiff'])
})

test('a page that is already here opens at once, and one that fails to load opens the normal way', async () => {
  assert.deepEqual(click({}, true).log, ['go /work/dailydiff'])
  const c = click()
  await c.fail()
  assert.deepEqual(c.log, ['open /work/dailydiff'])
})

test('a click that another link already handled is left alone', () => {
  assert.deepEqual(click({ defaultPrevented: true }, true).log, [])
})
