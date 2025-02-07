<script setup>
import transactionList from '@/views/transactions/TransactionList.vue'
import ExpenseRatioDonut from '@/views/charts/ExpenseRatioDonut.vue'
import RotatableDay from '@/views/transactions/RotatableDay.vue';
import { formattedDateMMMYYYY } from '@/helper/format';
import IncomeExpenseNetCard from '@/views/transactions/IncomeExpenseNetCard.vue';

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
      <RotatableDay @update:day="updateDate" />
    </VCol>
    <VCol cols="12">
      <IncomeExpenseNetCard :refreshKey="refreshKey" :date="date"/>
    </VCol>
    <VCol cols="12" sm="12" lg="6">
      <transactionList @update:refresh="reloadTransData" :date="date" />
    </VCol>
    <VCol cols="12" sm="12" lg="6">
      <VCard title="Expense Ratio" :subtitle="'in ' + formattedDateMMMYYYY(date)">
        <template #append>
          <div class="mt-n2">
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