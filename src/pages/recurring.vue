<script setup>
import { localDate, preview, templateAt } from '@/recurring/calendar.mjs'
import { formattedDate, formattedMoney as money } from '@/helper/format'

const edit = inject('editTransaction')
const { data, today, busy, rows, reminders, mutate, refresh } = inject('recurring')
const tab = ref('Active')
const confirm = shallowRef(null)
watch(data, () => {
  confirm.value = null
})
const due = computed(() => rows(today.value))
const upcoming = computed(() => reminders.value.filter(row => row.day > today.value))
const plans = computed(() => data.value.plans.filter(s => tab.value === 'Archived'
  ? ['Completed', 'Cancelled'].includes(s.status)
  : s.status === tab.value)
  .map((s) => {
    const next = preview(s, data.value.records, '9999-12-31', 1)[0]
    const editable = s.status === 'Active' || s.status === 'Paused'
    const effective = next?.day || (editable && preview({ ...s, status: 'Active', ending: 'Never' }, data.value.records, '9999-12-31', 1)[0]?.day) || today.value
    return { s, next, effective, entry: templateAt(s, effective) }
  }).sort((a, b) => (a.next?.day || '').localeCompare(b.next?.day || '')))
function open(row) {
  edit({ ...row.entry, date: localDate(row.day), row })
}
function settings(s, effective, entry) {
  edit({ ...entry, date: localDate(effective), scheduleOnly: true, settings: s, effective })
}
async function act(s, action, row) {
  confirm.value = null
  const day = today.value
  const expired = s.ending === 'Date' && day > s.until
  try {
    await mutate((repo) => {
      if (row)
        return repo.resolve(row, 'skipped')
      if (action === 'Delete')
        return repo.purge(s)
      if (action === 'Cancel')
        return repo.change(s, { status: 'Cancelled' })
      if (action === 'Pause')
        return repo.change(s, { status: 'Paused', pausedAt: day })
      return repo.change(s, {
        status: expired ? 'Completed' : 'Active',
        pauses: [...s.pauses, { from: s.pausedAt, to: day }],
        pausedAt: null,
      })
    }, true)
  }
  catch {
    // The shared ledger notice offers a refresh after failed writes.
  }
}
function frequency(s) {
  return s.frequency === 'Custom' ? `Every ${s.interval} ${s.unit}` : s.frequency
}
</script>

<template>
  <AddPageTitle title="Recurring transactions" label="Add schedule" :disabled="busy" @add="edit({ scheduleOnly: true })" />
  <VProgressLinear v-if="busy" indeterminate aria-label="Updating schedules" />
  <div class="agenda">
    <section
      v-for="group in [
        { label: 'Needs review', past: true, items: due.filter(r => r.day < today) },
        { label: 'Due today', items: due.filter(r => r.day === today) },
        { label: 'Reminders', items: upcoming },
      ].filter(g => g.items.length)" :key="group.label" class="panel"
    >
      <h2>{{ group.label }} · {{ group.items.length }}</h2>
      <small v-if="group.past">
        These dates have passed. Link a saved transaction or confirm a new one.
      </small>
      <div v-for="row in group.items" :key="row.key" class="line">
        <div>
          <strong>{{ row.entry.description }}</strong>
          <small>{{ formattedDate(localDate(row.day)) }} · {{ row.entry.category_description }}</small>
        </div>
        <strong :class="row.entry.category_type === 'Income' ? 'gain' : 'cost'">
          {{ row.schedule.variable ? 'Est. ' : '' }}{{ money(row.entry.amount) }}
        </strong>
        <div v-if="row.day <= today" class="controls">
          <button class="link" :disabled="busy" @click="open(row)">
            {{ row.schedule.variable || !row.schedule.automatic || row.pending ? 'Confirm' : 'Review' }}
          </button>
          <button :disabled="busy" @click="confirm = { action: 'Skip', s: row.schedule, row }">
            Skip
          </button>
        </div>
      </div>
    </section>
    <section class="panel">
      <div class="between">
        <h2>Schedules</h2>
        <button class="link" :disabled="busy" @click="refresh(true)">
          Refresh
        </button>
      </div>
      <div class="tabs">
        <button v-for="name in ['Active', 'Paused', 'Archived']" :key="name" :aria-pressed="name === tab" @click="tab = name">
          {{ name }}
        </button>
      </div>
      <p v-if="!plans.length && !busy" class="py-5">
        {{ tab === 'Active' ? 'No active schedules. Select + to schedule an expense or income.' : `No ${tab.toLowerCase()} schedules.` }}
      </p>
      <div v-for="{ s, next, effective, entry } in plans" :key="s.id" class="line">
        <div>
          <strong>{{ entry.description }}</strong>
          <small>{{ frequency(s) }} · {{ entry.category_description }} · {{ s.automatic ? 'Automatic' : 'Manual' }}</small>
          <small>{{ next ? `Next · ${formattedDate(localDate(next.day))}` : s.status }}
            <template v-if="s.ending === 'Count'"> · {{ s.completed }} of {{ s.limit }} completed</template>
            <template v-if="s.ending === 'Date'"> · Ends {{ s.until }}</template>
          </small>
        </div>
        <strong :class="entry.category_type === 'Income' ? 'gain' : 'cost'">
          {{ s.variable ? 'Est. ' : '' }}{{ entry.category_type === 'Income' ? '+' : '−' }}{{ money(entry.amount) }}
        </strong>
        <div class="controls">
          <template v-if="tab !== 'Archived'">
            <button class="link" :disabled="busy" @click="settings(s, effective, entry)">
              Edit
            </button>
            <button :disabled="busy" @click="act(s, tab === 'Paused' ? 'Resume' : 'Pause')">
              {{ tab === 'Paused' ? 'Resume' : 'Pause' }}
            </button>
            <button class="cost" :disabled="busy" @click="confirm = { s, action: 'Cancel' }">
              Cancel
            </button>
          </template>
          <button v-else-if="s.status === 'Cancelled'" class="cost" :disabled="busy" @click="confirm = { s, action: 'Delete' }">
            Delete
          </button>
        </div>
      </div>
    </section>
  </div>
  <VDialog :model-value="!!confirm" max-width="420" @update:model-value="confirm = null">
    <section v-if="confirm" class="panel">
      <h2>{{ confirm.action }} {{ confirm.s.entry.description }}?</h2>
      <p class="my-4">
        {{ confirm.row ? `Skip the payment due ${confirm.row.day}. It won’t count toward the payment limit.` : confirm.action === 'Delete' ? 'Permanently delete this schedule? Recorded transactions will stay in the ledger.' : 'Stop future payments and archive this schedule. Recorded transactions will stay in the ledger.' }}
      </p>
      <div class="between">
        <button @click="confirm = null">
          Go back
        </button>
        <button class="action danger" :disabled="busy" @click="act(confirm.s, confirm.action, confirm.row)">
          {{ confirm.action }}
        </button>
      </div>
    </section>
  </VDialog>
</template>

<style scoped>
.agenda { display:grid; gap:20px; }
.line { display:grid; grid-template-columns:minmax(0,1fr) auto auto; align-items:center; gap:16px; padding:16px 0; border-top:1px solid var(--line); }
.line:last-child { padding-bottom:0; }
h2 + .line, small + .line { margin-top:16px; }
small { display:block; color:var(--quiet); margin-top:4px; }
.tabs, .controls { display:flex; flex-wrap:wrap; gap:16px; }
.tabs { margin-top:12px; }
.agenda button { min-height:44px; }
.tabs button[aria-pressed=true] { color:var(--green); box-shadow:inset 0 -3px var(--green); font-weight:700; }
@media(max-width:760px) {
  .line { grid-template-columns:minmax(0,1fr) auto; gap:4px; }
  .controls { grid-column:1/-1; justify-content:flex-end; }
}
</style>
