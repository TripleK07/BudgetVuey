<script setup>
import transactionList from '@/views/transactions/TransactionList.vue'
import RotatableDay from '@/views/datepickers/RotatableDay.vue'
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
      <RotatableDay @update:day="updateDate" />
    </VCol>
    <VCol cols="12">
      <IncomeExpenseNetCard :refreshKey="refreshKey" :date="date"/>
    </VCol>
    <VCol cols="12">
      <transactionList @update:refresh="reloadTransData" :date="date" />
    </VCol>
  </VRow>
</template>