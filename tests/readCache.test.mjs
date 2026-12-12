import test from 'node:test'
import assert from 'node:assert/strict'
import { createReadCache } from '../src/services/cache/readCache.mjs'
import { createRequestGuard } from '../src/services/cache/requestGuard.mjs'

test('concurrent identical reads share a request and expire after resolution', async () => {
  let now = 0
  let calls = 0
  const cache = createReadCache({ ttl: 30, now: () => now })
  const loader = async () => ++calls
  const first = cache.read('ledger-a/month', loader)
  assert.equal(cache.read('ledger-a/month', loader), first)
  assert.equal(await first, 1)
  now = 29
  assert.equal(await cache.read('ledger-a/month', loader), 1)
  now = 30
  assert.equal(await cache.read('ledger-a/month', loader), 2)
})

test('different user, ledger and period keys never share data', async () => {
  const cache = createReadCache()
  for (const key of ['user-a/ledger-a/jan', 'user-b/ledger-a/jan', 'user-a/ledger-b/jan', 'user-a/ledger-a/feb'])
    assert.equal(await cache.read(key, async () => key), key)
})

test('failed reads can be retried', async () => {
  const cache = createReadCache()
  await assert.rejects(cache.read('a', async () => {
    throw new Error('offline')
  }))
  assert.equal(await cache.read('a', async () => 'server result'), 'server result')
})

test('clear during an in-flight read cannot repopulate cache with stale data', async () => {
  const cache = createReadCache()
  let finish
  const old = cache.read('a', () => new Promise((resolve) => {
    finish = resolve
  }))
  await Promise.resolve()
  cache.clear()
  assert.equal(await cache.read('a', async () => 'new'), 'new')
  finish('old')
  await old
  assert.equal(await cache.read('a', async () => 'unexpected'), 'new')
})

test('cache bounds retained entries', async () => {
  const cache = createReadCache({ maxEntries: 2 })
  for (const key of ['a', 'b', 'c']) await cache.read(key, async () => key)
  assert.equal(await cache.read('a', async () => 'refetched'), 'refetched')
})

test('late responses are rejected after a new date/ledger request or unmount', () => {
  const guard = createRequestGuard()
  const old = guard.start()
  const current = guard.start()
  assert.equal(guard.isCurrent(old), false)
  assert.equal(guard.isCurrent(current), true)
  guard.invalidate()
  assert.equal(guard.isCurrent(current), false)
})

test('unconfirmed snapshots are not retained', async () => {
  const cache = createReadCache({ canCache: value => !value.pending })
  await cache.read('a', async () => ({ pending: true }))
  assert.equal(await cache.read('a', async () => 'confirmed'), 'confirmed')
})
