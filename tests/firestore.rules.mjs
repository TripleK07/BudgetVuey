import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing'
import { collection, deleteDoc, doc, getDoc, getDocs, setDoc, setLogLevel, updateDoc } from 'firebase/firestore'
import { closest, defaults, preview } from '../src/recurring/calendar.mjs'
import { repository } from '../src/recurring/repository.mjs'

let env
let owner
let other
let visitor
const root = 'users/alice'
const ledger = `${root}/Ledgers/home`

before(async () => {
  setLogLevel('silent')
  env = await initializeTestEnvironment({
    projectId: 'demo-budgetvuey',
    firestore: {
      host: '127.0.0.1',
      port: 8790,
      rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8'),
    },
  })
  owner = env.authenticatedContext('alice').firestore()
  other = env.authenticatedContext('bob').firestore()
  visitor = env.unauthenticatedContext().firestore()
})

after(async () => env?.cleanup())

test('private profiles cannot be enumerated or modified by other accounts', async () => {
  await assertSucceeds(setDoc(doc(owner, root), { username: 'Alice' }))
  await assertSucceeds(getDoc(doc(owner, root)))
  await assertSucceeds(updateDoc(doc(owner, root), { username: 'A' }))
  await assertFails(getDocs(collection(owner, 'users')))
  await assertFails(getDoc(doc(visitor, root)))
  await assertFails(setDoc(doc(other, root), { username: 'Bob' }))
  await assertFails(getDoc(doc(other, root)))
  await assertFails(setDoc(doc(owner, root, 'Unknown', 'abc'), { value: 1 }))
  await assertFails(setDoc(doc(owner, ledger, 'Unknown', 'abc'), { value: 1 }))
})

for (const path of [
  `${root}/Ledgers`, `${root}/Preference`, `${root}/FCM`,
  ...['RecurringSchedules', 'RecurringOccurrences', 'Transactions', 'Categories', 'Budgets', 'PaymentTypes'].map(name => `${ledger}/${name}`),
]) {
  test(`only the owner may read and write ${path}`, async () => {
    const item = doc(owner, path, 'record')
    await assertSucceeds(setDoc(item, { value: 1 }))
    await assertSucceeds(updateDoc(item, { value: 2 }))
    await assertSucceeds(getDocs(collection(owner, path)))
    assert.equal((await getDoc(item)).data().value, 2)
    for (const client of [other, visitor]) {
      await assertFails(getDocs(collection(client, path)))
      await assertFails(getDoc(doc(client, path, 'record')))
      await assertFails(setDoc(doc(client, path, 'new'), { value: 0 }))
      await assertFails(updateDoc(doc(client, path, 'record'), { value: 0 }))
      await assertFails(deleteDoc(doc(client, path, 'record')))
    }
    await assertSucceeds(deleteDoc(item))
  })
}

test('concurrent catch-up, retry and deletion preserve a single payment per date', async () => {
  const id = `recurring-${Date.now()}`
  const repo = repository(owner, 'alice', id)
  const plan = {
    ...defaults(),
    anchor: '2026-01-31',
    start: 0,
    automatic: true,
    pauses: [],
    changes: {},
    ending: 'Count',
    limit: 3,
    entry: { category_id: 'rent', category_type: 'Expense', amount: 900 },
  }
  await repo.create(plan)
  const devices = await Promise.all([repo.load(), repo.load()])
  await Promise.allSettled(devices.map(data => repo.catchUp(data, '2026-04-01')))
  await repo.catchUp(await repo.load(), '2026-04-01')
  const payments = collection(owner, root, 'Ledgers', id, 'Transactions')
  assert.equal((await getDocs(payments)).size, 3)
  const data = await repo.load()
  const s = data.plans[0]
  assert.equal(s.status, 'Completed')
  const row = preview({ ...s, completed: 0, status: 'Active' }, {}, '2026-01-31')[0]
  await repo.resolve({ ...row, schedule: s }, 'pending', { existing: data.records[row.key].transactionId })
  await repo.catchUp(await repo.load(), '2026-04-01')
  const afterDelete = await repo.load()
  assert.deepEqual(afterDelete.plans[0], s)
  assert.equal(afterDelete.records[row.key].state, 'skipped')
  await assert.rejects(repo.change(s, { status: 'Active' }), /Schedule changed/)
  await assert.rejects(repo.purge(s), /Schedule changed/)
  const ref = doc(owner, root, 'Ledgers', id, 'RecurringSchedules', s.id)
  await assertFails(updateDoc(ref, { limit: 5 }))
  await assertFails(deleteDoc(ref))
  assert.equal((await getDocs(payments)).size, 2)
  assert.equal((await repository(owner, 'alice', `${id}-other`).load()).plans.length, 0)
})

test('pause windows survive a round trip without backfilling skipped dates', async () => {
  const repo = repository(owner, 'alice', `pause-${Date.now()}`)
  await repo.create({
    ...defaults(),
    anchor: '2026-01-01',
    start: 0,
    automatic: true,
    pauses: [],
    changes: {},
    entry: { category_id: 'housing', category_type: 'Expense', amount: 900 },
  })
  const current = async () => (await repo.load()).plans[0]
  await repo.change(await current(), { status: 'Paused', pausedAt: '2026-02-01' })
  await repo.change(await current(), { status: 'Active', pauses: [{ from: '2026-02-01', to: '2026-04-01' }] })
  await repo.catchUp(await repo.load(), '2026-04-01')
  assert.deepEqual(Object.values((await repo.load()).records).map(r => r.day).sort(), ['2026-01-01', '2026-04-01'])
})

test('a matching payment stops automation, links once and survives archive deletion', async () => {
  const id = `matches-${Date.now()}`
  const repo = repository(owner, 'alice', id)
  const payments = collection(owner, root, 'Ledgers', id, 'Transactions')
  const entry = { category_id: 'rent', category_type: 'Expense', amount: 900 }
  await setDoc(doc(payments, 'early'), { ...entry, date: new Date(2026, 0, 1), amount: 855 })
  await repo.create({ ...defaults(), anchor: '2026-01-15', start: 0, automatic: true, pauses: [], changes: {}, entry })
  const initial = await repo.load()
  assert.equal(await repo.catchUp(initial, '2026-01-15'), false)
  const row = preview(initial.plans[0], {}, '2026-01-15')[0]
  await repo.resolve(row, 'link', { existing: 'early' })
  assert.equal((await getDocs(payments)).size, 1)
  await repo.change((await repo.load()).plans[0], { status: 'Cancelled' })
  await repo.purge((await repo.load()).plans[0])
  const kept = (await getDoc(doc(payments, 'early'))).data()
  assert.equal(kept.amount, 855)
  assert.equal(kept.occurrenceKey, undefined)
  assert.equal((await repo.load()).plans.length, 0)
  assert.equal((await getDocs(collection(owner, root, 'Ledgers', id, 'RecurringOccurrences'))).size, 0)
})

test('overlapping weekly dates wait for one link, then finish an extended count exactly once', async () => {
  const id = `weekly-${Date.now()}`
  const repo = repository(owner, 'alice', id)
  const payments = collection(owner, root, 'Ledgers', id, 'Transactions')
  const entry = { category_id: 'salary', category_type: 'Income', amount: 500 }
  await setDoc(doc(payments, 'saved'), { ...entry, amount: 475, date: new Date(2026, 0, 9) })
  await repo.create({
    ...defaults(),
    entry,
    anchor: '2026-01-01',
    frequency: 'Weekly',
    automatic: true,
    ending: 'Count',
    limit: 3,
    start: 0,
    pauses: [],
    changes: {},
  })
  const data = await repo.load()
  assert.equal(await repo.catchUp(data, '2026-01-15'), false)
  const [saved] = await repo.nearby('2026-01-01', '2026-01-15')
  const candidates = closest(preview(data.plans[0], {}, '2026-01-15'), saved)
  assert.equal(candidates.length, 3)
  assert.equal(candidates[0].day, '2026-01-08')
  await repo.resolve(candidates[0], 'link', { existing: saved.id })
  await repo.change((await repo.load()).plans[0], { limit: 5 })
  await repo.catchUp(await repo.load(), '2026-02-28')
  const final = await repo.load()
  assert.equal(final.plans[0].completed, 5)
  assert.equal(final.plans[0].status, 'Completed')
  await assert.rejects(repo.change(final.plans[0], { limit: 6, status: 'Active' }))
  assert.equal(await repo.catchUp(final, '2026-03-31'), false)
  assert.equal((await getDocs(payments)).size, 5)
})

test('manual variable amounts, future changes and skipped payments preserve history', async () => {
  const repo = repository(owner, 'alice', `variable-${Date.now()}`)
  const entry = { category_id: 'salary', category_type: 'Income', amount: 100 }
  await repo.create({ ...defaults(), anchor: '2026-01-01', start: 0, variable: true, pauses: [], changes: {}, entry })
  assert.equal(await repo.catchUp(await repo.load(), '2026-03-01'), false)
  const next = async () => {
    const data = await repo.load()
    return preview(data.plans[0], data.records, '2026-05-01')[0]
  }
  await repo.resolve(await next(), 'pay', { entry: { ...entry, amount: 93 } })
  assert.equal((await next()).entry.amount, 100)
  await repo.resolve(await next(), 'pay', { entry: { ...entry, amount: 98 }, future: true })
  assert.equal((await next()).entry.amount, 98)
  await repo.resolve(await next(), 'skipped')
  assert.equal((await next()).day, '2026-04-01')
  assert.equal((await next()).schedule.completed, 2)
})

test('late entry updates an automatic payment in place and skip prevents recreation', async () => {
  const id = `late-${Date.now()}`
  const repo = repository(owner, 'alice', id)
  const entry = { category_id: 'rent', category_type: 'Expense', amount: 900 }
  await repo.create({ ...defaults(), anchor: '2026-01-01', start: 0, automatic: true, pauses: [], changes: {}, entry })
  await repo.catchUp(await repo.load(), '2026-01-01')
  const data = await repo.load()
  const row = preview(data.plans[0], {}, '2026-01-01')[0]
  const existing = data.records[row.key].transactionId
  await repo.resolve(row, 'pay', { existing, entry: { ...entry, amount: 950 }, date: new Date(2026, 0, 3) })
  const payments = collection(owner, root, 'Ledgers', id, 'Transactions')
  const saved = await getDocs(payments)
  assert.equal(saved.size, 1)
  assert.equal(saved.docs[0].data().amount, 950)
  const updated = (await repo.load()).plans[0]
  assert.equal(updated.completed, 1)
  await repo.resolve({ ...row, schedule: updated }, 'skipped', { existing })
  await repo.catchUp(await repo.load(), '2026-01-10')
  assert.equal((await getDocs(payments)).size, 0)
  assert.equal((await repo.load()).plans[0].completed, 0)
})

test('a ledger switch invalidates in-flight processing before writes', async () => {
  let active = true
  const repo = repository(owner, 'alice', `switch-${Date.now()}`, () => active)
  await repo.create({ ...defaults(), anchor: '2026-01-01', start: 0, automatic: true, pauses: [], changes: {}, entry: { amount: 5 } })
  const data = await repo.load()
  active = false
  await assert.rejects(repo.catchUp(data, '2026-01-01'), /Ledger changed/)
  active = true
  assert.equal((await repo.load()).plans[0].completed, 0)
})

test('date ends are inclusive, extendable and final even while paused', async () => {
  for (const paused of [false, true]) {
    const repo = repository(owner, 'alice', `end-${paused}-${Date.now()}`)
    const current = async () => (await repo.load()).plans[0]
    await repo.create({
      ...defaults(),
      anchor: '2026-12-31',
      start: 0,
      automatic: true,
      pauses: [],
      changes: {},
      entry: { amount: 50, category_type: 'Income', category_id: 'salary' },
      ending: 'Date',
      until: '2026-12-31',
    })
    await repo.catchUp(await repo.load(), '2026-12-31')
    assert.equal((await current()).completed, 1)
    await repo.change(await current(), { until: '2027-02-28' })
    if (paused)
      await repo.change(await current(), { status: 'Paused', pausedAt: '2027-01-01' })
    await repo.catchUp(await repo.load(), '2027-03-01')
    const final = await current()
    assert.equal(final.status, 'Completed')
    assert.equal(final.completed, paused ? 1 : 3)
    await assert.rejects(repo.change(final, { until: '2028-02-28' }))
  }
})

test('converted weekly payments exclude the source and count only future payments', async () => {
  const id = `converted-${Date.now()}`
  const repo = repository(owner, 'alice', id)
  const payments = collection(owner, root, 'Ledgers', id, 'Transactions')
  const entry = { category_id: 'salary', category_type: 'Income', amount: 500 }
  await setDoc(doc(payments, 'source'), { ...entry, date: new Date(2026, 0, 1) })
  await repo.create({
    ...defaults(),
    entry,
    anchor: '2026-01-01',
    frequency: 'Weekly',
    automatic: true,
    ending: 'Count',
    limit: 2,
    start: 1,
    pauses: [],
    changes: {},
  }, false, 'source')
  const data = await repo.load()
  const rows = preview(data.plans[0], {}, '2026-01-15')
  const [source] = await repo.nearby('2026-01-01', '2026-01-15')
  assert.equal(closest(rows, source).length, 0)
  assert.equal(closest(rows, { ...source, id: 'other' }).length, 2)
  await assert.rejects(repo.resolve(rows[0], 'link', { existing: source.id }), /Match changed/)
  await repo.catchUp(data, '2026-01-15')
  const final = await repo.load()
  assert.equal(final.plans[0].completed, 2)
  assert.equal(final.plans[0].status, 'Completed')
  assert.equal((await getDocs(payments)).size, 3)
  assert.equal((await getDoc(doc(payments, 'source'))).data().occurrenceKey, undefined)
})
