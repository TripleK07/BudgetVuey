<script setup>
import transactionList from '@/views/transactions/TransactionList.vue'
import ApexChartExpenseCategoryRatio from '@/views/charts/ApexChartExpenseCategoryRatio.vue'
import RotatableMonth from '@/views/transactions/RotatableMonth.vue';
import { formattedDateMMMYYYY } from '@/helper/format';

const refreshKey = ref(0);
const date = ref(new Date())

const reloadTransData = () => {
  refreshKey.value += 1
}

const updateCurrentMonth = (newDate) => {
  date.value = newDate
}
</script>

<template>
  <VRow>
    <VCol cols="12">
      <RotatableMonth @update:month="updateCurrentMonth"/>
    </VCol>
    <VCol cols="12" sm="12" lg="6">
      <transactionList @update:refresh="reloadTransData"/>
    </VCol>
    <VCol cols="12" sm="12" lg="6">
      <VCard title="Expense Ratio" :subtitle="'Spending on various categories on ' + formattedDateMMMYYYY(date) ">
        <VCardText>
          <ApexChartExpenseCategoryRatio :refreshKey="refreshKey" :date="date"/>
        </VCardText>
      </VCard>
    </VCol>
  </VRow>
</template>