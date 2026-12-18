import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import { transformSync } from 'esbuild'
import { createReadCache } from '../src/services/cache/readCache.mjs'

// Exercise the actual service against an in-memory Firestore adapter: no live data.
const source = transformSync(readFileSync(new URL('../src/services/TransactionService.js', import.meta.url), 'utf8'), { format: 'cjs' }).code
function fixture(rows) {
  const context = { user: 'u1', ledger: 'l1' }
  const metrics = { reads: 0, documents: 0, aggregates: 0, missingIndex: false }
  const cache = createReadCache({ equal: (a, b) => JSON.stringify(a) === JSON.stringify(b) })
  const aggregateCache = createReadCache()
  const docs = rows.map((row, i) => ({ id: String(i), data: () => ({ ...row, date: { toDate: () => new Date(row.date) } }) }))
  const sdk = {
    collection: (_db, ...parts) => ({ path: parts.join('/'), constraints: [] }),
    doc: (_db, ...parts) => ({ path: parts.join('/') }),
    query: (base, ...constraints) => ({ ...base, constraints: [...base.constraints, ...constraints] }),
    where: (field, op, value) => ({ kind: 'where', field, op, value }),
    orderBy: (field, direction) => ({ kind: 'orderBy', field, direction }),
    limit: size => ({ kind: 'limit', size }),
    startAfter: doc => ({ kind: 'startAfter', id: doc.id }),
    Timestamp: { fromDate: date => date },
    sum: field => ({ kind: 'sum', field }),
    count: () => ({ kind: 'count' }),
    deleteField: () => Symbol.for('deleteField'),
    updateDoc: async (_, data) => { metrics.updated = data },
    addDoc: async (_, data) => { metrics.created = data },
    deleteDoc: async () => {},
  }
  function select(q) {
    let result = [...docs]
    for (const c of q.constraints.filter(c => c.kind === 'where')) {
      result = result.filter((doc) => {
        let value = doc.data()[c.field]
        if (value?.toDate)
          value = value.toDate().getTime()
        const target = c.value instanceof Date ? c.value.getTime() : c.value
        return c.op === '==' ? value === target : c.op === '>=' ? value >= target : value <= target
      })
    }
    if (q.constraints.some(c => c.kind === 'orderBy'))
      result.sort((a, b) => b.data().date.toDate() - a.data().date.toDate() || a.id.localeCompare(b.id))
    const cursor = q.constraints.find(c => c.kind === 'startAfter')
    if (cursor)
      result = result.slice(result.findIndex(d => d.id === cursor.id) + 1)
    const limit = q.constraints.find(c => c.kind === 'limit')
    if (limit)
      result = result.slice(0, limit.size)
    return result
  }
  sdk.getAggregateFromServer = async (q, spec) => {
    metrics.aggregates++
    if (metrics.missingIndex)
      throw Object.assign(new Error('requires index'), { code: 'failed-precondition' })
    const selected = select(q)
    return {
      data: () => Object.fromEntries(Object.entries(spec).map(([name, agg]) => [name,
        agg.kind === 'count' ? selected.length : selected.reduce((sum, doc) => sum + Number(doc.data()[agg.field] ?? 0), 0),
      ])),
    }
  }
  const reads = {
    peekDocs: q => cache.peek(q),
    getCachedDocs: q => cache.read(q, async () => {
      metrics.reads++
      const selected = select(q)
      metrics.documents += selected.length
      return { docs: selected, empty: selected.length === 0, size: selected.length, forEach: fn => selected.forEach(fn) }
    }),
    getCachedAggregate: (key, loader) => aggregateCache.read(key, loader),
    clearReadCache: () => {
      cache.clear()
      aggregateCache.clear()
    },
  }
  const module = { exports: {} }
  vm.runInNewContext(source, {
    module,
    exports: module.exports,
    Date,
    console: { log() {}, error() {}, warn() {} },
    require: (name) => {
      if (name === 'firebase/firestore')
        return sdk
      if (name === '@/services/ReadService')
        return reads
      if (name === '@/firebase')
        return { db: {} }
      if (name === '@/stores/userDataStore')
        return { useUserDataStore: () => ({ getUserProfile: () => ({ id: context.user }), getLedger: () => ({ id: context.ledger }) }) }
      throw new Error(name)
    },
  })
  return { service: module.exports, metrics, context }
}
const year = new Date().getFullYear()
const row = (month, amount, type = 'Expense', day = 10) => ({ date: new Date(year, month, day), amount, category_type: type, category_description: 'Food', payment_type_name: 'Cash' })
const from = new Date(year, 0, 1)
const to = new Date(year, 11, 31, 23, 59, 59, 999)

test('dashboard shares selected month reads and filters monthly breakdown correctly', async () => {
  const { service, metrics } = fixture([row(0, 10), row(1, 20), row(0, 100, 'Income')])
  const [monthly, yearly] = await Promise.all([service.getMonthlyExpenseBreakdowns(from), service.getMonthlyExpensesForYear(year)])
  assert.equal(metrics.reads, 1)
  assert.equal(metrics.documents, 2)
  assert.equal(metrics.aggregates, 11)
  assert.equal(monthly.income, 100)
  assert.equal(monthly.recent.length, 2)
  assert.equal(monthly.byCategory.Food, 10)
  assert.equal(monthly.byPaymentType.Cash, 10)
  assert.equal(yearly.monthlyExpenses[0], 10)
  assert.equal(yearly.monthlyExpenses[1], 20)
})

test('totals use server aggregates, retain all-document count, and reuse results', async () => {
  const { service, metrics } = fixture([row(0, 10), row(0, 100, 'Income'), row(0, 5, 'Other')])
  const result = await service.getTransactionTotalsByDateRange(from, to)
  assert.equal(result.totals.incomeTotal, 100)
  assert.equal(result.totals.expenseTotal, 10)
  assert.equal(result.totals.netTotal, 90)
  assert.equal(result.totals.totalCount, 3)
  await service.getTransactionTotalsByDateRange(from, to)
  assert.equal(metrics.aggregates, 3)
  assert.equal(metrics.reads, 0)
})

test('missing aggregate index falls back to correct totals', async () => {
  const { service, metrics } = fixture([row(0, 10), row(0, 100, 'Income')])
  metrics.missingIndex = true
  const result = await service.getTransactionTotalsByDateRange(from, to)
  assert.equal(result.success, true)
  assert.equal(result.totals.netTotal, 90)
  assert.equal(metrics.reads, 1)
})

test('successful create, update and delete invalidate transaction reads', async () => {
  const { service, metrics } = fixture([row(0, 10)])
  await service.getMonthlyExpenseBreakdowns(from)
  await service.upsertTransactionService({ amount: 20 })
  await service.getMonthlyExpenseBreakdowns(from)
  await service.upsertTransactionService({ id: '1', amount: 30 })
  await service.getMonthlyExpenseBreakdowns(from)
  await service.deleteTransactionService('1')
  await service.getMonthlyExpenseBreakdowns(from)
  assert.equal(metrics.reads, 4)
})

test('account and ledger switches do not reuse another scope', async () => {
  const { service, metrics, context } = fixture([row(0, 10)])
  await service.getMonthlyExpenseBreakdowns(from)
  context.ledger = 'l2'
  await service.getMonthlyExpenseBreakdowns(from)
  context.user = 'u2'
  await service.getMonthlyExpenseBreakdowns(from)
  assert.equal(metrics.reads, 3)
})

test('pagination completes a large day without discarding the next day', async () => {
  const { service, metrics } = fixture([...Array.from({ length: 52 }, () => row(0, 1, 'Expense', 10)), ...Array.from({ length: 30 }, () => row(0, 1, 'Expense', 9))])
  const first = await service.getTransactionsByDateRange(from, to)
  assert.equal(first.transactions.length, 52)
  assert.equal(first.hasMore, true)
  assert.equal(metrics.documents, 53) // 52 displayed + one existence check
  const next = await service.getTransactionsByDateRange(from, to, { lastVisible: first.lastVisible })
  assert.equal(next.transactions.length, 30)
  assert.equal(next.hasMore, false)
  assert.equal(new Set([...first.transactions, ...next.transactions].map(tx => tx.id)).size, 82)
})

test('income drops payment fields on creation and clears old expense fields on edit', async () => {
  const { service, metrics } = fixture([])
  const tx = { amount: 20, category_type: 'Income', payment_type_id: 'cash', payment_type_name: 'Cash' }
  await service.upsertTransactionService(tx)
  await service.upsertTransactionService({ ...tx, id: 'previous-expense' })
  for (const key of ['payment_type_id', 'payment_type_name']) {
    assert.equal(key in metrics.created, false)
    assert.equal(metrics.updated[key], Symbol.for('deleteField'))
  }
  await service.upsertTransactionService({ ...tx, category_type: 'Expense' })
  assert.equal(metrics.created.payment_type_name, 'Cash')
  assert.equal(metrics.created.payment_type_id, 'cash')
})

test('two years of history load just one month for overview and reuse it across pages and totals', async () => {
  const rows = Array.from({ length: 7300 }, (_, i) => ({
    ...row(0, 1), date: new Date(year, 0, 31 - Math.floor(i / 10)),
  }))
  const { service, metrics } = fixture(rows)
  const end = new Date(year, 1, 0, 23, 59, 59, 999)
  const monthly = await service.getMonthlyExpenseBreakdowns(from)
  assert.equal(monthly.spent, 310)
  const annual = await service.getMonthlyExpensesForYear(year)
  assert.equal(annual.monthlyExpenses[0], 310)
  const first = await service.getTransactionsByDateRange(from, end)
  assert.equal(first.transactions.length, 50)
  const second = await service.getTransactionsByDateRange(from, end, { lastVisible: first.lastVisible })
  assert.equal(second.transactions.length, 50)
  assert.equal(new Set([...first.transactions, ...second.transactions].map(t => t.id)).size, 100)
  const totals = await service.getTransactionTotalsByDateRange(from, end)
  assert.equal(totals.totals.expenseTotal, 310)
  assert.equal(metrics.reads, 1)
  assert.equal(metrics.documents, 310)
  assert.equal(metrics.aggregates, 11)
})

test('one request for small, exact and clean page boundaries', async () => {
  for (const size of [3, 50, 51]) {
    const { service, metrics } = fixture(Array.from({ length: size }, (_, i) => row(0, 1, 'Expense', i < 50 ? 10 : 9)))
    const result = await service.getTransactionsByDateRange(from, to)
    assert.equal(result.hasMore, size > 50)
    assert.equal(result.transactions.length, Math.min(size, 50))
    assert.equal(metrics.reads, 1)
  }
})

test('year chart fallback handles missing index and excludes income', async () => {
  const { service, metrics } = fixture([row(1, 20), row(1, 5, 'Income'), row(5, 4)])
  metrics.missingIndex = true
  const result = await service.getMonthlyExpensesForYear(year)
  assert.equal(result.monthlyExpenses[1], 20)
  assert.equal(result.monthlyExpenses[5], 4)
  assert.equal(metrics.documents, 3)
})

test('category limits reuse the overview through the last millisecond and refresh after writes', async () => {
  const last = new Date(year, 1, 0, 23, 59, 59, 999)
  const { service, metrics } = fixture([
    { ...row(0, 15), date: last },
    row(0, 80, 'Income'),
    row(1, 25),
  ])
  const overview = service.getMonthlyExpenseBreakdowns(from)
  const chart = service.getMonthlyExpensesForYear(year)
  const limit = await service.getMonthlyExpenseBreakdowns(last)
  assert.equal(limit.byCategory.Food, 15)
  assert.equal((await chart).monthlyExpenses[0], 15)
  assert.equal(limit, await overview)
  assert.equal(await service.getMonthlyExpenseBreakdowns(new Date(year, 0, 12)), limit)
  assert.equal(metrics.reads, 1)
  assert.equal(metrics.aggregates, 11)

  const next = await service.getMonthlyExpenseBreakdowns(new Date(year, 1, 1))
  assert.equal(next.byCategory.Food, 25)
  assert.equal(metrics.reads, 2)
  await service.deleteTransactionService('0')
  assert.notEqual(await service.getMonthlyExpenseBreakdowns(last), limit)
  assert.equal(metrics.reads, 3)
})
