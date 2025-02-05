<script setup>
import transactionList from '@/views/transactions/TransactionList.vue'
import ExpenseRatioDonut from '@/views/charts/ExpenseRatioDonut.vue'
import RotatableMonth from '@/views/transactions/RotatableMonth.vue';
import { formattedDateMMMYYYY } from '@/helper/format';

const refreshKey = ref(0);
const date = ref(new Date())
const selectedMode = ref('Category')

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
      <RotatableMonth @update:month="updateCurrentMonth" />
    </VCol>
    <VCol cols="12" sm="12" lg="6">
      <transactionList @update:refresh="reloadTransData" :date="date" />
    </VCol>
    <VCol cols="12" sm="12" lg="6">
      <VCard title="Expense Ratio" :subtitle="'Spending on various categories on ' + formattedDateMMMYYYY(date)">
        <template #append>
          <div class="mt-n4 me-n2">
            <AppSelect v-model="selectedMode" :items="['Category','Payment Type']"/>
          </div>
        </template>

        <VCardText>
          <ExpenseRatioDonut :refreshKey="refreshKey" :date="date" :mode="selectedMode"/>
        </VCardText>
      </VCard>
    </VCol>
  </VRow>
</template>