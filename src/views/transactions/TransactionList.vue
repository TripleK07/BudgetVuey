<script setup>
import { clearPreview, readPreview, savePreview } from '@/services/cache/historyPreview.mjs'
import { createRequestGuard } from '@/services/cache/requestGuard.mjs'
import { getTransactionsByDateRange } from '@/services/TransactionService'
import { formattedMoney } from '@/helper/format'
import { useTransactionDataStore } from '@/stores/transactionDataStore'
import { useUserDataStore } from '@/stores/userDataStore'

const emit = defineEmits(['update:refresh', 'update:transactions'])
const requestGuard = createRequestGuard()
onBeforeUnmount(() => requestGuard.invalidate())

const userStore = useUserDataStore()
const transactionStore = useTransactionDataStore()
const { filter } = storeToRefs(transactionStore)
const edit = inject('editTransaction')
const search = ref('')
const category = ref('')
const method = ref('')
const allTransactions = ref([])
function filterOptions(key, label) {
  const values = allTransactions.value.map(item => item[key]).filter(Boolean)

  return [{ title: label, value: '' }, ...[...new Set(values)].sort()]
}

const categoryOptions = computed(() => filterOptions('category_description', 'All categories'))
const methodOptions = computed(() => filterOptions('payment_type_name', 'All payment methods'))

const lastVisible = shallowRef(null)
const hasMore = ref(false)
const isLoading = ref(false)
const isLoadingMore = ref(false)
const errorMessage = ref('')
const PAGE_SIZE = 50
const preview = ref(false)
const scope = computed(() => JSON.stringify([
  userStore.user.id, userStore.ledger.id, new Date(filter.value.from).getTime(), new Date(filter.value.to).getTime(),
]))

function mapTransaction(t) {
  const isExpense = t.category_type.toLowerCase() === 'expense'

  return {
    id: t.id,
    occurrenceKey: t.occurrenceKey,
    description: t.description,
    date: t.date.toDate(),
    amount: Number(t.amount),
    payment_type_id: isExpense ? t.payment_type_id : '',
    payment_type_name: isExpense ? t.payment_type_name : '',
    category_id: t.category_id,
    category_description: t.category_description,
    category_type: t.category_type,
    remark: t.remark,
    profit: !isExpense,
  }
}

const groups = computed(() => {
  const needle = search.value.trim().toLowerCase()
  return allTransactions.value.filter(t =>
    (!category.value || t.category_description === category.value)
    && (!method.value || t.payment_type_name === method.value)
    && [t.description, t.remark, t.category_description, t.payment_type_name].join(' ').toLowerCase().includes(needle),
  ).reduce((previous, currentTransaction) => {
    const dateKey = currentTransaction.date.toLocaleDateString('en-US')
    const date = new Date(dateKey)
    const formattedDateKey = `${date.toLocaleString('en-US', { weekday: 'short' })}, ${date.getDate().toString().padStart(2, '0')} ${date.toLocaleString('en-US', { month: 'short' })} ${date.getFullYear()}`

    if (!previous[formattedDateKey]) {
      previous[formattedDateKey] = {
        transactions: [],
        total: 0,
      }
    }
    previous[formattedDateKey].transactions.push(currentTransaction)
    previous[formattedDateKey].total += currentTransaction.category_type === 'Expense' ? -currentTransaction.amount : currentTransaction.amount

    return previous
  }, {})
})
function publish() {
  emit('update:transactions', {
    transactions: allTransactions.value,
    hasMore: hasMore.value,
    isLoaded: true,
  })
}

async function loadData(reset = false) {
  const started = performance.now()
  const key = scope.value
  if (reset) {
    isLoading.value = true
    errorMessage.value = ''
    allTransactions.value = readPreview(key)
    preview.value = allTransactions.value.length > 0
    hasMore.value = false
    isLoadingMore.value = false
    lastVisible.value = null
    emit('update:transactions', {
      transactions: [],
      hasMore: false,
      isLoaded: false,
    })
  }
  else {
    if (!hasMore.value || isLoadingMore.value)
      return

    isLoadingMore.value = true
  }

  const request = requestGuard.start()
  const response = await getTransactionsByDateRange(
    new Date(filter.value.from),
    new Date(filter.value.to),
    {
      pageSize: PAGE_SIZE,
      lastVisible: reset ? null : lastVisible.value,
    },
  )

  if (!requestGuard.isCurrent(request) || scope.value !== key)
    return

  performance.measure(reset ? 'history:first-page' : 'history:more', { start: started })
  if (response.success) {
    preview.value = false
    const mappedTransactions = response.transactions.map(mapTransaction)
    allTransactions.value = reset
      ? mappedTransactions
      : [...allTransactions.value, ...mappedTransactions]
    if (reset && response.confirmed)
      savePreview(key, mappedTransactions)
    lastVisible.value = response.lastVisible
    hasMore.value = response.hasMore
    publish()
  }
  else {
    if (response.denied) {
      clearPreview()
      preview.value = false
      allTransactions.value = []
    }
    errorMessage.value = preview.value ? 'Couldn’t refresh. Showing saved entries only.' : 'Unable to load transactions. Please try again.'
    hasMore.value = false
    if (reset)
      emit('update:transactions', { transactions: [], hasMore: false, isLoaded: null })
  }

  isLoading.value = false
  isLoadingMore.value = false
}

function loadMore() {
  loadData(false)
}

useEventListener(window, 'budgetvuey:refresh', () => loadData(true))

watch([
  () => filter.value.from,
  () => filter.value.to,
  () => userStore.user.id,
  () => userStore.ledger.id,
  () => transactionStore.refreshTrigger,
], () => {
  category.value = method.value = search.value = ''
  loadData(true)
}, { immediate: true })
</script>

<template>
  <section class="panel history">
    <div class="filters">
      <input v-model="search" type="search" aria-label="Search loaded transactions" placeholder="Search transactions">
      <AppSelect
        v-model="category"
        aria-label="Category"
        :items="categoryOptions"
        hide-details
      />
      <AppSelect
        v-model="method"
        aria-label="Payment method"
        :items="methodOptions"
        hide-details
      />
    </div>
    <small v-if="!hasMore && (category || method || search)">Totals cover the full period.</small>
    <small v-if="hasMore">Filters apply to the {{ allTransactions.length }} loaded entries. Totals cover the full period.</small>
    <div v-if="errorMessage" role="alert">
      {{ errorMessage }} <button class="link" @click="loadData(true)">
        Retry
      </button>
    </div>
    <div v-if="isLoading" role="status">
      <small v-if="preview">Showing saved entries while refreshing…</small>
      <div v-else class="history-placeholder" aria-label="Loading transactions">
        <i v-for="n in 4" :key="n" />
      </div>
      <VProgressLinear indeterminate />
    </div>
    <p v-else-if="!errorMessage && !Object.keys(groups).length">
      {{ allTransactions.length ? 'No matching entries loaded.' : 'No transactions in this period.' }}
    </p>
    <details v-for="(group, day) in groups" :key="day" open>
      <summary>{{ day }} <b>{{ formattedMoney(group.total) }}</b></summary>
      <button v-for="t in group.transactions" :key="t.id" class="entry" :disabled="preview" @click="edit(t)">
        <span>{{ t.description }}<small>{{ t.category_description }}<template v-if="t.payment_type_name"> · {{ t.payment_type_name }}</template></small></span>
        <span>{{ t.category_description }}</span><span>{{ t.payment_type_name }}</span>
        <b :class="t.profit ? 'gain' : 'cost'">{{ t.profit ? '+' : '−' }}{{ formattedMoney(t.amount) }}</b>
      </button>
    </details>
    <button v-if="hasMore" class="link" :disabled="isLoadingMore" @click="loadMore">
      {{ isLoadingMore ? 'Loading…' : 'Load more' }}
    </button>
  </section>
</template>

<style scoped>
.history-placeholder i {
  display: block;
  height: 1rem;
  margin: 2rem 0;
  background: linear-gradient(to right, currentColor 35%, transparent 35% 80%, currentColor 80%);
  opacity: 0.09;
  border-radius: 4px;
}
</style>
