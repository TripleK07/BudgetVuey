import test from 'node:test'
import assert from 'node:assert/strict'
import { clearPreview, readPreview, savePreview } from '../src/services/cache/historyPreview.mjs'

test('preview is bounded, scoped, expires and can be cleared on logout', () => {
  let stored
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: {
      setItem: (_, value) => { stored = value },
      getItem: () => stored,
      removeItem: () => { stored = null },
    },
  })
  try {
    const date = new Date()
    const rows = Array.from({ length: 55 }, (_, id) => ({ id, date, remark: 'private note' }))
    savePreview('user/ledger/month', rows)
    assert.equal(readPreview('user/ledger/month').length, 50)
    assert.equal(readPreview('user/ledger/month')[0].date.getTime(), date.getTime())
    assert.equal(stored.includes('private note'), false)
    for (const scope of ['other/ledger/month', 'user/other/month', 'user/ledger/other']) {
      savePreview('user/ledger/month', rows)
      assert.deepEqual(readPreview(scope), [])
      assert.equal(stored, null)
    }
    savePreview('user/ledger/month', rows)
    stored = JSON.stringify({ ...JSON.parse(stored), saved: 0 })
    assert.deepEqual(readPreview('user/ledger/month'), [])
    assert.equal(stored, null)
    savePreview('scope', rows)
    clearPreview()
    assert.deepEqual(readPreview('scope'), [])
  }
  finally {
    delete globalThis.sessionStorage
  }
})
