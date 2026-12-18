import test from 'node:test'
import assert from 'node:assert/strict'
import { cadenceChange, closest, defaults, firstIndex, forecast, nth, preview, scheduleEdit } from '../src/recurring/calendar.mjs'

const s = {
  ...defaults(),
  id: 'a',
  anchor: '2027-01-31',
  status: 'Active',
  completed: 0,
  pauses: [],
  start: 0,
  entry: { amount: 450, category_id: 'rent', category_type: 'Expense' },
}
test('calendar arithmetic never drifts after a short month or leap year', () => {
  assert.deepEqual([1, 2].map(i => nth(s, i)), ['2027-02-28', '2027-03-31'])
  const leap = { ...s, frequency: 'Yearly', anchor: '2024-02-29' }
  assert.equal(nth(leap, 1), '2025-02-28')
  assert.equal(nth(leap, 4), '2028-02-29')
  assert.equal(nth({ ...s, frequency: 'Custom', interval: 3 }, 1), '2027-04-30')
  assert.equal(firstIndex(s, '2027-12-13'), 11)
})
test('completion limits, skipped, pending and paused dates', () => {
  const plan = { ...s, ending: 'Count', limit: 3, completed: 1, pauses: [{ from: '2027-02-01', to: '2027-03-01' }] }
  const records = { 'a_2027-01-31': { state: 'paid' }, 'a_2027-03-31': { state: 'skipped' }, 'a_2027-04-30': { state: 'pending' } }
  assert.deepEqual(preview(plan, records, '2027-12-31').map(r => r.day), ['2027-04-30', '2027-05-31'])
  assert.equal(preview({ ...s, ending: 'Date', until: '2027-02-28' }, {}, '2028-01-31').length, 2)
})
test('overlapping matches include day 14 in both directions and ignore amounts', () => {
  const rows = preview({ ...s, frequency: 'Weekly' }, {}, '2027-03-01')
  const item = { ...s.entry, amount: 99, day: rows[2].day }
  assert.deepEqual(closest(rows, item).map(r => r.day), [2, 1, 3, 0, 4].map(i => rows[i].day))
  assert.equal(closest(rows, { ...item, category_type: 'Income' }).length, 0)
  assert.equal(closest(rows, { ...item, day: '2027-01-16' }).length, 0)
})
test('overdue, expected income and recorded expenses stay separate', () => {
  const rows = preview(s, {}, '2027-02-28')
  const result = forecast([...rows, { ...rows[1], entry: { category_type: 'Income', amount: 3500 } }], '2027-02-01', '2027-02')
  assert.equal(result.overdue.length, 1)
  assert.equal(result.income, 3500)
  assert.equal(1300 - result.expenses, 850)
})

test('changing cadence keeps earlier due dates intact', () => {
  const changed = { ...s, ...cadenceChange(s, { frequency: 'Weekly' }, '2027-03-31'), frequency: 'Weekly' }
  assert.deepEqual(preview(changed, {}, '2027-04-08').map(r => r.day), ['2027-01-31', '2027-02-28', '2027-03-31', '2027-04-07'])
})

test('correcting a future start replaces the mistaken schedule without a second series', () => {
  const salary = { ...s, anchor: '2028-01-07' }
  const patch = scheduleEdit(salary, salary, salary.anchor, '2027-01-07', salary.entry)
  assert.deepEqual(preview({ ...salary, ...patch }, {}, '2027-03-07').map(r => r.day),
    ['2027-01-07', '2027-02-07', '2027-03-07'])
})

test('rescheduling after a payment preserves links and applies the new cadence and count', () => {
  const old = { ...s, completed: 1, ending: 'Count', limit: 3 }
  const records = { 'a_2027-01-31': { state: 'paid', transactionId: 'original' } }
  const entry = { ...s.entry, category_id: 'housing', amount: 500 }
  const patch = scheduleEdit(old, { ...old, frequency: 'Weekly', limit: 5 }, '2027-02-28', '2027-03-01', entry)
  const rows = preview({ ...old, ...patch }, records, '2027-12-31')
  assert.deepEqual(rows.map(r => r.day), ['2027-03-01', '2027-03-08', '2027-03-15', '2027-03-22'])
  assert.ok(rows.every(r => r.entry === entry))
  assert.equal(records['a_2027-01-31'].transactionId, 'original')
  const unchanged = scheduleEdit(old, old, '2027-02-28', '2027-02-28', entry)
  assert.equal(preview({ ...old, ...unchanged }, records, '2027-03-31')[1].day, '2027-03-31')
})
