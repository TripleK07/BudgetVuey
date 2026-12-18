<script setup>
import { advance, dayKey, forecast, localDate } from './calendar.mjs'
import { formattedMoney as money, formattedDateDDMMM as short } from '@/helper/format'

const props = defineProps({ month: Date, remaining: Number, budget: Number })
const { rows, today, data, error, busy } = inject('recurring')
const summary = computed(() => {
  const month = dayKey(props.month).slice(0, 7)
  const end = advance(advance(`${month}-01`, 1, 'months'), -1)
  return forecast(rows(end), today.value, month)
})
</script>

<template>
  <section v-if="!error && (summary.overdue.length || data.plans.some(s => s.status === 'Active'))" class="panel forecast">
    <div class="between">
      <h2>Recurring forecast</h2><RouterLink class="link" to="/recurring">
        Manage
      </RouterLink>
    </div>
    <VProgressLinear v-if="busy" indeterminate />
    <div v-else class="figures">
      <div v-if="budget">
        Available after commitments<strong>{{ money(remaining - summary.expenses) }}</strong>
      </div>
      <div>Upcoming expenses<strong>{{ money(summary.expenses) }}</strong></div>
      <div>Expected income<strong>{{ money(summary.income) }}</strong></div>
    </div>
    <div v-for="r in summary.upcoming" :key="r.key" class="between py-1">
      <span>{{ short(localDate(r.day)) }} · {{ r.entry.description }}</span>
      <span :class="r.entry.category_type === 'Income' ? 'gain' : 'cost'">{{ r.schedule.variable ? 'Est. ' : '' }}{{ r.entry.category_type === 'Income' ? '+' : '−' }}{{ money(r.entry.amount) }}</span>
    </div>
    <div v-if="summary.overdue.length" class="mt-3">
      <RouterLink to="/recurring" class="link">
        {{ summary.overdue.length }} {{ summary.overdue.length === 1 ? 'past entry needs' : 'past entries need' }} review
      </RouterLink>
    </div>
  </section>
</template>

<style scoped>
.forecast { grid-column:1/-1; }
.figures { display:flex; flex-wrap:wrap; gap:16px 48px; margin:16px 0; color:var(--quiet); }
.figures strong { display:block; font-size:20px; color:rgb(var(--v-theme-on-surface)); }
</style>
