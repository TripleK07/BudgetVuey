<script setup>
import { createRequestGuard } from '@/services/cache/requestGuard.mjs'
import { getTransactionTotalsByDateRange } from '@/services/TransactionService'
import { formattedMoney } from '@/helper/format.js'
import { useTransactionDataStore } from '@/stores/transactionDataStore'

const props = defineProps({
  transactions: {
    type: Array,
    default: () => [],
  },
  hasMore: {
    type: Boolean,
    default: false,
  },
  isTransactionsLoaded: {
    type: Boolean,
    default: false,
  },
})
const requestGuard = createRequestGuard()
onBeforeUnmount(() => requestGuard.invalidate())

const transactionStore = useTransactionDataStore()
const { filter } = storeToRefs(transactionStore)

const totals = ref()
const totalCount = ref(0)
const isLoading = ref(false)
const errorMessage = ref('')

// Computed values for income, expense, and net total
function setTotals({ incomeTotal, expenseTotal, netTotal }) {
  totals.value = [
    {
      title: 'Income',
      amount: incomeTotal,
      color: 'success',
      icon: 'tabler-trending-up',
    },
    {
      title: 'Expenses',
      amount: expenseTotal,
      color: 'error',
      icon: 'tabler-trending-down',
    },
    { title: 'Net income', amount: netTotal, color: 'primary', icon: 'tabler-coin' },
  ]
}
setTotals({ incomeTotal: 0, expenseTotal: 0, netTotal: 0 })

function computeTotalsFromTransactions(transactions) {
  let incomeTotal = 0
  let expenseTotal = 0
  for (const tx of transactions) {
    if (tx.category_type === 'Income')
      incomeTotal += Number(tx.amount ?? 0)
    else if (tx.category_type === 'Expense')
      expenseTotal += Number(tx.amount ?? 0)
  }

  return {
    incomeTotal,
    expenseTotal,
    netTotal: incomeTotal - expenseTotal,
    totalCount: transactions.length,
  }
}

async function loadData() {
  const request = requestGuard.start()
  errorMessage.value = ''
  if (props.isTransactionsLoaded === null) {
    isLoading.value = false
    errorMessage.value = 'Period totals unavailable.'
    return
  }
  if (!props.isTransactionsLoaded) {
    setTotals({ incomeTotal: 0, expenseTotal: 0, netTotal: 0 })
    totalCount.value = 0
    isLoading.value = true
    return
  }

  errorMessage.value = ''
  if (!props.hasMore) {
    const computedTotals = computeTotalsFromTransactions(props.transactions)
    setTotals(computedTotals)
    totalCount.value = computedTotals.totalCount
    isLoading.value = false
    return
  }

  isLoading.value = true
  const response = await getTransactionTotalsByDateRange(new Date(filter.value.from), new Date(filter.value.to))
  if (!requestGuard.isCurrent(request))
    return
  if (response.success) {
    setTotals(response.totals)
    totalCount.value = response.totals.totalCount ?? props.transactions.length
  }
  else {
    errorMessage.value = 'Unable to load totals.'
    setTotals({ incomeTotal: 0, expenseTotal: 0, netTotal: 0 })
    totalCount.value = 0
  }
  isLoading.value = false
}

// Pagination does not change period totals. Reload only on reset or final page.
watch([
  () => props.isTransactionsLoaded,
  () => props.hasMore,
], () => {
  loadData()
}, { immediate: true })
</script>

<template>
  <section class="panel totals">
    <span v-if="errorMessage" role="alert">{{ errorMessage }}</span>
    <template v-else>
      <div v-for="total in totals" :key="total.title">
        {{ total.title }}<b>{{ isLoading ? '…' : `${formattedMoney(total.amount)}` }}</b>
      </div>
      <small v-if="!isLoading">{{ totalCount }} transactions in this period</small>
    </template>
  </section>
</template>
