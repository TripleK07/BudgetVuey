import assert from 'node:assert/strict'
import test from 'node:test'
import { createApp, ref } from 'vue'
import { useRecurringEditor } from '../src/recurring/useRecurringEditor.js'

test('Make recurring reports a schedule only when a separate schedule is created', async () => {
  const entry = { category_id: 'salary', category_type: 'Income', amount: 500 }
  const day = '2026-01-08'
  const date = new Date(2026, 0, 8)
  const row = { day, entry, key: 'due', schedule: { id: 'weekly' } }
  const paid = { ...row, key: 'paid' }
  const calls = []
  const repo = {
    resolve: (target, action, options) => calls.push([target.key, action, options.existing]),
    create: (plan, initial) => calls.push(['create', initial]),
  }
  const app = createApp({})
  app.provide('recurring', {
    data: ref({ plans: [row.schedule], records: { paid: { automatic: true } } }),
    rows: () => [row],
    nearby: async () => [{ ...entry, day, occurrenceKey: 'paid', id: 'auto' }],
    linked: key => key === 'paid' ? paid : undefined,
    mutate: callback => callback(repo),
  })
  for (const [option, expected] of [['Record for schedule', 'saved'], ['Update existing', 'saved'], ['separate', 'scheduled']]) {
    const editor = app.runWithContext(() => useRecurringEditor({}, { day }))
    editor.make.value = true
    assert.equal(await editor.submit(entry, date), 'review')
    const choice = option === 'separate' ? option : editor.choices.value.find(c => c.label === option)
    assert.equal(await editor.submit(entry, date, false, choice), expected)
  }
  assert.deepEqual(calls, [['due', 'pay', undefined], ['paid', 'pay', 'auto'], ['create', true]])
})
