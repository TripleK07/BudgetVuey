import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import { transformSync } from 'esbuild'

const source = transformSync(readFileSync(new URL('../src/services/BudgetService.js', import.meta.url), 'utf8'), { format: 'cjs' }).code
const march = new Date(2026, 2, 1)
const december = new Date(2026, 11, 1)

function fixture(records) {
  const snapshot = id => ({
    id,
    exists: () => Boolean(records[id]),
    data: () => ({ ...records[id], date: { toDate: () => records[id].date } }),
  })
  const sdk = {
    collection: () => 'Budgets',
    doc: (_, id) => id,
    runTransaction: (_, run) => run({
      get: snapshot,
      set: (id, data) => { records[id] = data },
      update: (id, data) => { Object.assign(records[id], data) },
      delete: (id) => { delete records[id] },
    }),
  }
  const imports = {
    'firebase/firestore': sdk,
    '@/firebase': { db: {} },
    '@/services/ReadService': {
      clearReadCache() {},
      getCachedDocs: () => Object.keys(records).map(snapshot),
    },
    '@/stores/userDataStore': {
      useUserDataStore: () => ({ getUserProfile: () => ({ id: 'user' }), getLedger: () => ({ id: 'ledger' }) }),
    },
  }
  const module = { exports: {} }
  vm.runInNewContext(source, { module, exports: module.exports, require: name => imports[name], console })
  return module.exports
}

test('dashboard follows December date even with legacy March key', async () => {
  const service = fixture({ '032026': { date: december, amount: 250 } })
  const { monthlyBudgets } = await service.getBudgetsForYearService(2026)
  assert.equal(monthlyBudgets[2], 0)
  assert.equal(monthlyBudgets[11], 250)
})

test('moving a budget preserves creation metadata and frees March', async () => {
  const records = { '032026': { date: march, amount: 100, created_by: 'original' } }
  const service = fixture(records)
  const result = await service.upsertBudgetService({ id: '032026', date: december, amount: 250 })
  assert.equal(result.success, true)
  assert.equal(records['032026'], undefined)
  assert.equal(records['122026'].created_by, 'original')
  assert.equal(records['122026'].amount, 250)
  assert.equal((await service.upsertBudgetService({ date: march, amount: 120 })).success, true)
})

test('moving to an occupied month leaves both budgets intact', async () => {
  const records = { '032026': { date: march, amount: 100 }, '122026': { date: december, amount: 200 } }
  const result = await fixture(records).upsertBudgetService({ id: '032026', date: december, amount: 250 })
  assert.equal(result.success, false)
  assert.equal(records['032026'].amount, 100)
  assert.equal(records['122026'].amount, 200)
})

test('January stays in both views when midnight reads as December in another zone', async () => {
  const service = fixture({ '012026': { date: new Date(2025, 11, 31, 22, 30), amount: 500 } })
  const { budgets } = await service.getAllBudgetsService()
  assert.equal(budgets[0].date.getFullYear(), 2026)
  assert.equal(budgets[0].date.getMonth(), 0)
  assert.equal((await service.getBudgetsForYearService(2026)).monthlyBudgets[0], 500)
  assert.equal((await service.getBudgetsForYearService(2025)).monthlyBudgets[11], 0)
})

test('January save records a stable month and remains readable alongside legacy records', async () => {
  const records = { '022026': { amount: 200 } }
  const service = fixture(records)
  const result = await service.upsertBudgetService({ date: new Date(2026, 0, 1), amount: 150 })
  assert.equal(result.success, true)
  assert.equal(records['012026'].monthKey, '012026')
  assert.equal((await service.getAllBudgetsService()).budgets.length, 2)
  const { monthlyBudgets } = await service.getBudgetsForYearService(2026)
  assert.deepEqual([...monthlyBudgets.slice(0, 2)], [150, 200])
})
