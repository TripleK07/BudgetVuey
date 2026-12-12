<script setup>
import TransactionList from '@/views/transactions/TransactionList.vue'
import AdvancedDatePicker from '@/views/datepickers/AdvancedDatePicker.vue'
import IncomeExpenseNetCard from '@/views/transactions/IncomeExpenseNetCard.vue'

const loadedTransactions = ref([])
const transactionsHasMore = ref(false)
const isTransactionsLoaded = ref(false)
function onTransactionsUpdated({ transactions, hasMore, isLoaded }) {
  loadedTransactions.value = transactions
  transactionsHasMore.value = hasMore
  isTransactionsLoaded.value = isLoaded
}
</script>

<template>
  <div>
    <div class="page-title">
      <h1>Transactions</h1><AdvancedDatePicker />
    </div>
    <IncomeExpenseNetCard :transactions="loadedTransactions" :has-more="transactionsHasMore" :is-transactions-loaded="isTransactionsLoaded" />
    <TransactionList @update:transactions="onTransactionsUpdated" />
  </div>
</template>
