<script setup>
import transactionList from '@/views/transactions/TransactionList.vue'
import RotatableMonth from '@/views/datepickers/RotatableMonth.vue'
import IncomeExpenseNetCard from '@/views/transactions/IncomeExpenseNetCard.vue'

const refreshKey = ref(0);
const date = ref(new Date())

const reloadTransData = () => {
  refreshKey.value += 1
}

const updateDate = (newDate) => {
  date.value = newDate
}
</script>

<template>
  <VRow>
    <VCol cols="12">
      <RotatableMonth @update:month="updateDate" />
    </VCol>
    <VCol cols="12">
      <IncomeExpenseNetCard :refreshKey="refreshKey" :date="date"/>
    </VCol>
    <VCol cols="12">
      <transactionList @update:refresh="reloadTransData" :date="date" />
    </VCol>
  </VRow>
</template>