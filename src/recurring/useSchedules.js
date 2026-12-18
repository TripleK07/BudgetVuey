import { computed, ref, shallowRef, watch } from 'vue'
import { repository } from './repository.mjs'
import { advance, dayKey, preview, templateAt } from './calendar.mjs'
import { db } from '@/firebase'
import { clearReadCache } from '@/services/ReadService'
import { useUserDataStore } from '@/stores/userDataStore'
import { useTransactionDataStore } from '@/stores/transactionDataStore'

export function useSchedules() {
  const user = useUserDataStore()
  const history = useTransactionDataStore()
  const data = shallowRef({ plans: [], records: {} })
  const busy = ref(false)
  const error = ref('')
  const today = ref(dayKey())
  let repo
  let generation = 0

  function rows(end) {
    return data.value.plans.flatMap((s) => {
      // Outstanding transactions can still be reconciled after their schedule closes.
      if (s.status === 'Completed' && s.ending === 'Date' && !s.pausedAt)
        return preview({ ...s, status: 'Active' }, data.value.records, end).map(row => ({ ...row, schedule: s }))
      return preview(s, data.value.records, end)
    })
      .sort((a, b) => a.day.localeCompare(b.day))
  }
  function linked(key) {
    const record = data.value.records[key]
    const schedule = data.value.plans.find(s => s.id === record?.scheduleId)
    if (schedule)
      return { key, schedule, day: record.day, entry: templateAt(schedule, record.day) }
  }
  const reminders = computed(() => data.value.plans
    .filter(s => s.reminder >= 0)
    .flatMap(s => preview(s, data.value.records, advance(today.value, s.reminder)))
    .filter(r => r.day >= today.value)
    .sort((a, b) => a.day.localeCompare(b.day)))

  async function refresh(process = false) {
    const source = repo
    if (!source)
      return
    busy.value = true
    error.value = ''
    today.value = dayKey()
    try {
      let result = await source.load()
      if (process && import.meta.env.VITE_RECURRING_PROCESSING !== 'false' && await source.catchUp(result, today.value)) {
        clearReadCache()
        history.triggerRefresh()
        result = await source.load()
      }
      if (repo === source)
        data.value = result
    }
    catch {
      if (repo === source) {
        clearReadCache()
        history.triggerRefresh()
        error.value = 'Couldn’t refresh recurring transactions. Check your connection and retry.'
      }
    }
    finally {
      if (repo === source)
        busy.value = false
    }
  }
  async function mutate(fn, process = false) {
    const source = repo
    if (!source || busy.value)
      throw new Error('Unavailable ledger')
    busy.value = true
    try {
      if (await fn(source) === false)
        throw new Error('Already processed')
      if (repo !== source)
        return
      clearReadCache()
      history.triggerRefresh()
      await refresh(process)
    }
    catch (e) {
      if (source === repo) {
        await refresh()
        error.value = 'Couldn’t apply this change. Check the latest schedule before retrying.'
      }
      throw e
    }
  }
  watch(() => [user.user.id, user.ledger.id], ([uid, ledger], _, cleanup) => {
    const token = ++generation
    cleanup(() => {
      generation++
    })
    data.value = { plans: [], records: {} }
    repo = (uid && ledger) ? repository(db, uid, ledger, () => token === generation) : null
    refresh(true)
  }, { immediate: true, flush: 'sync' })
  return { data, busy, error, today, rows, linked, reminders, refresh, mutate, nearby: (...args) => repo.nearby(...args) }
}
