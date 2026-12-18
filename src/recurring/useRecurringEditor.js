import { computed, inject, reactive, ref, shallowRef, toRaw } from 'vue'
import { advance, closest, dayKey, defaults, distance, firstIndex, matches, nth, scheduleEdit } from './calendar.mjs'

export function useRecurringEditor(original, draft) {
  const store = inject('recurring')
  const editingLink = computed(() => !!original.occurrenceKey && !!store.error.value)
  const make = ref(!!original.scheduleOnly)
  const future = ref(false)
  const choices = shallowRef([])
  const selectedKeys = reactive({})
  const settings = reactive({ ...defaults(), ...original.settings })
  const linked = computed(() => store.linked(original.occurrenceKey))
  const activeRow = computed(() => original.row || linked.value)
  const anchor = computed(() => original.id ? dayKey(original.date) : draft.day)
  const minimum = computed(() => {
    if (!anchor.value || settings.interval > 100 || settings.interval < 1 || !Number.isInteger(settings.interval))
      return ''
    const s = { ...settings, anchor: anchor.value }
    const start = original.id ? Math.max(1, firstIndex(s, advance(dayKey(), 1))) : original.scheduleOnly ? 0 : 1
    return nth(s, start)
  })

  function targets(item) {
    return closest(store.rows(advance(item.day, 14)), item)
  }

  async function existingMatches() {
    const row = original.row
    if (!row)
      return
    const items = await store.nearby(row.day, row.day)
    choices.value = items.filter(t => !t.occurrenceKey && matches(row, t))
      .sort((a, b) => Math.abs(distance(a.day, row.day)) - Math.abs(distance(b.day, row.day)))
      .map(t => ({ label: 'Link existing', item: t, row, alternatives: targets(t).filter(r => r.schedule.id === row.schedule.id) }))
  }

  async function manualMatches(entry, date) {
    const item = { ...entry, day: dayKey(date) }
    const rows = targets(item)
    const options = rows.map(row => ({ label: 'Record for schedule', row, item: { ...row.entry, day: row.day } }))
    if (Object.values(store.data.value.records).some(r => r.automatic)) {
      const items = await store.nearby(item.day, item.day)
      for (const t of items) {
        const row = store.linked(t.occurrenceKey)
        if (row && store.data.value.records[t.occurrenceKey].automatic && matches(row, item))
          options.push({ label: 'Update existing', row, item: t, existing: t.id })
      }
    }
    choices.value = options.sort((a, b) => Math.abs(distance(a.row.day, item.day)) - Math.abs(distance(b.row.day, item.day)))
  }

  async function submit(entry, date, remove, choice) {
    const row = activeRow.value
    if (remove) {
      if (!row)
        return false
      await store.mutate(repo => repo.resolve(row, remove, { existing: original.id }))
      return 'deleted'
    }
    if (original.settings) {
      const s = original.settings
      const patch = scheduleEdit(s, settings, original.effective, anchor.value, entry)
      await store.mutate(repo => repo.change(s, patch), true)
      return 'scheduled'
    }
    if (choice?.row && !original.row && !matches(choice.row, { ...entry, day: dayKey(date) })) {
      choices.value = []
      throw new Error('Match no longer applies')
    }
    if (!choice && !original.id && !original.scheduleOnly && !row && store.data.value.plans.length)
      await manualMatches(entry, date)
    if (!choice && choices.value.length)
      return 'review'
    if (choice?.row && original.row) {
      const selected = choice.alternatives.find(r => r.key === selectedKeys[choice.item.id]) || choice.alternatives[0] || row
      await store.mutate(repo => repo.resolve(selected, 'link', { existing: choice.item.id }))
      return 'saved'
    }
    if (row || choice?.row) {
      await store.mutate(repo => repo.resolve(row || choice.row, 'pay', {
        entry, date, existing: original.id || choice?.existing, future: future.value,
      }))
      return 'saved'
    }
    if (!make.value)
      return false
    const plan = { ...toRaw(settings), entry, anchor: anchor.value, pauses: [], changes: {} }
    plan.start = original.id ? Math.max(1, firstIndex(plan, advance(dayKey(), 1))) : 0
    await store.mutate(repo => repo.create(plan, !original.id && !original.scheduleOnly, original.id), true)
    return 'scheduled'
  }
  return { make, future, selectedKeys, choices, settings, activeRow, minimum, existingMatches, submit, scheduleBusy: computed(() => store.busy.value || editingLink.value) }
}
