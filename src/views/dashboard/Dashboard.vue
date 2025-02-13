<script setup>
import RotatableMonth from '@/views/datepickers/RotatableMonth.vue'
import ExpenseRatioDonut from '@/views/charts/ExpenseRatioDonut.vue'
import MonthlyExpenseBudget from '@/views/dashboard/MonthlyExpenseBudget.vue'

import { onMounted, ref } from 'vue';
import MonthYearPicker from '../datepickers/MonthYearPicker.vue';

const refreshKey = ref(0);
const date = ref(new Date())
const selectedMode = ref('Category')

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
      <!-- <RotatableMonth @update:month="updateDate" /> -->
    </VCol>
    <VCol cols="12" sm="12" lg="6">
      <VCard id="expense-ratio">
        <template #prepend >
          <div>Monthly Expense Ratio</div>
        </template>
        <template #append>
          <MonthYearPicker style="width: 150px; margin-bottom: 5px;" v-model="date"></MonthYearPicker>
          <AppSelect style="width: 150px;" v-model="selectedMode" :items="['Category', 'Payment Type']" />
        </template>
        <VCardText>
          <ExpenseRatioDonut :refreshKey="refreshKey" :date="date" :mode="selectedMode" />
        </VCardText>
      </VCard>
    </VCol>
    <VCol cols="12" sm="12" lg="6">
      <VCard>
        <template #prepend>
          <div>Expense Budget Ratio</div>
        </template>
        <VCardText style="margin:-15px;">
          <MonthlyExpenseBudget></MonthlyExpenseBudget>
        </VCardText>
      </VCard>
    </VCol>
  </VRow>
</template>

<style  >
#expense-ratio .v-card-item{
  align-items: start !important;
}
</style>