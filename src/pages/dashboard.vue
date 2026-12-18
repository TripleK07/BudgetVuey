<script setup>
import ForecastPanel from '@/recurring/ForecastPanel.vue'
import { getMonthlyExpenseBreakdowns, getMonthlyExpensesForYear } from '@/services/TransactionService'
import { getBudgetsForYearService } from '@/services/BudgetService'
import { useUserDataStore } from '@/stores/userDataStore'
import { useTransactionDataStore } from '@/stores/transactionDataStore'
import { formattedDateDDMMM, formattedMoney as money } from '@/helper/format'
import MonthYearPicker from '@/views/datepickers/MonthYearPicker.vue'

const user = useUserDataStore()
const history = useTransactionDataStore()
const edit = inject('editTransaction')
const date = ref(new Date())
const details = ref(null)
const failed = ref(false)
const spendingGroups = [
  { title: 'Category', value: 'byCategory' },
  { title: 'Payment method', value: 'byPaymentType' },
]
const mode = ref('byCategory')
const selected = computed(() => date.value.getMonth())
const year = computed(() => date.value.getFullYear())
const breakdown = computed(() => Object.entries(details.value[mode.value]).sort((a, b) => b[1] - a[1]))
const spent = computed(() => details.value.spent)
const chartFailed = ref(false)
const budget = computed(() => details.value.budgets[selected.value])
const remaining = computed(() => budget.value - spent.value)
const maximum = computed(() => Math.max(1, ...details.value.expenses, ...details.value.budgets))
const month = i => new Date(year.value, i, 1).toLocaleString('en', { month: 'short' })
let version = 0
async function load() {
  const started = performance.now()
  const current = ++version
  chartFailed.value = false
  details.value = null
  failed.value = false
  const overview = Promise.all([
    getMonthlyExpenseBreakdowns(date.value),
    getBudgetsForYearService(year.value),
  ])
  // Register the selected month first so the chart shares its pending read.
  const annual = getMonthlyExpensesForYear(year.value)
  const [summary, plan] = await overview
  if (current !== version)
    return
  if (!summary.success || !plan.success) {
    failed.value = true
    return
  }
  details.value = { ...summary, expenses: null, budgets: plan.monthlyBudgets }
  performance.measure('overview:month', { start: started })
  const actual = await annual
  if (current !== version)
    return
  chartFailed.value = !actual.success
  details.value.expenses = actual.monthlyExpenses
  performance.measure('overview:year', { start: started })
}
onBeforeUnmount(() => version++)
watch([date, () => user.user.id, () => user.ledger.id, () => history.refreshTrigger], load, { immediate: true })
useEventListener(window, 'budgetvuey:refresh', load)
function viewMonth() {
  history.updateFilter({ type: 'This Month', from: new Date(year.value, selected.value, 1), to: new Date(year.value, selected.value + 1, 0, 23, 59, 59, 999) })
}
</script>

<template>
  <div class="page-title">
    <h1>Overview</h1>
    <MonthYearPicker :key="date.getTime()" v-model="date" compact class="month-field" />
  </div>
  <div v-if="failed" role="alert">
    Couldn’t load your overview. <button class="link" @click="load">
      Try again
    </button>
  </div>
  <VProgressLinear v-else-if="!details" indeterminate aria-label="Loading overview" />
  <div v-else class="overview">
    <section class="balance">
      <div>
        <span>{{ budget ? remaining < 0 ? 'Over budget' : 'Budget remaining' : 'Monthly expenses' }}</span>
        <strong>{{ money(budget ? Math.abs(remaining) : spent) }}</strong>
        <template v-if="budget">
          <div class="track">
            <i :class="{ over: remaining < 0 }" :style="{ width: `${Math.min(100, spent / budget * 100)}%` }" />
          </div>
          <span>{{ money(spent) }} spent of {{ money(budget) }}</span>
        </template>
        <RouterLink v-else to="/setups/budget">
          Set a monthly budget
        </RouterLink>
      </div>
      <dl>
        <dt>Income</dt><dd>{{ money(details.income) }}</dd>
        <dt>Expenses</dt><dd>{{ money(spent) }}</dd>
        <dt>Net income</dt><dd>{{ money(details.income - spent) }}</dd>
      </dl>
    </section>
    <section class="panel year">
      <h2>Spending in {{ year }}</h2>
      <div class="legend">
        Expenses <span>Budget</span>
      </div>
      <p v-if="chartFailed" role="alert">
        Couldn’t load annual spending. <button class="link" @click="load">
          Retry
        </button>
      </p>
      <VProgressLinear v-else-if="!details.expenses" indeterminate aria-label="Loading annual spending" />
      <div v-else class="bars">
        <button
          v-for="(amount, i) in details.expenses" :key="i" :aria-pressed="selected === i"
          :title="`${month(i)} · Expenses $${money(amount)} · Budget $${money(details.budgets[i])}`"
          :aria-label="`${month(i)}, expenses ${money(amount)}, budget ${money(details.budgets[i])}`"
          @click="date = new Date(year, i, 1)"
        >
          <span><i :style="{ height: `${amount / maximum * 100}%` }" /><i :style="{ height: `${details.budgets[i] / maximum * 100}%` }" /></span>
          {{ month(i) }}
        </button>
      </div>
    </section>
    <ForecastPanel :month="date" :budget="budget" :remaining="remaining" />
    <section class="panel">
      <div class="between">
        <h2>Spending</h2>
        <AppSelect
          v-model="mode"
          class="spending-group"
          aria-label="Group spending by"
          :items="spendingGroups"
          density="compact"
          hide-details
          menu-icon="tabler-chevron-down"
        />
      </div>
      <p v-if="!breakdown.length">
        No expenses recorded this month.
      </p>
      <div v-for="[name, amount] in breakdown" :key="name" class="rank">
        <div class="between">
          <span>{{ name }} <small>{{ spent ? Math.round(amount / spent * 100) : 0 }}%</small></span><b>{{ money(amount) }}</b>
        </div>
        <div class="track">
          <i :style="{ width: `${spent ? amount / spent * 100 : 0}%` }" />
        </div>
      </div>
    </section>
    <section class="panel">
      <div class="between">
        <h2>Recent transactions</h2><RouterLink class="link" to="/transaction" @click="viewMonth">
          View all
        </RouterLink>
      </div>
      <button v-for="item in details.recent" :key="item.id" class="entry" @click="edit(item)">
        <span>{{ item.description }}<small>{{ formattedDateDDMMM(item.date) }} · {{ item.category_description }}</small></span>
        <b :class="item.category_type === 'Income' ? 'gain' : 'cost'">{{ item.category_type === 'Income' ? '+' : '−' }}{{ money(item.amount) }}</b>
      </button>
      <p v-if="!details.recent.length">
        No transactions this month. <button class="link" @click="edit({})">
          Add transaction
        </button>
      </p>
    </section>
  </div>
</template>
