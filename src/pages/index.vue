<script setup>
import RotatableMonth from '@/views/datepickers/RotatableMonth.vue'
import ExpenseRatioDonut from '@/views/charts/ExpenseRatioDonut.vue'

import { ref } from 'vue';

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
      <RotatableMonth @update:month="updateDate" />
    </VCol>
    <VCol cols="12" sm="12" lg="6">
      <VCard title="Monthly Expense Ratio">
        <template #append>
          <AppSelect v-model="selectedMode" :items="['Category', 'Payment Type']" />
        </template>
        <VCardText>
          <ExpenseRatioDonut :refreshKey="refreshKey" :date="date" :mode="selectedMode" />
        </VCardText>
      </VCard>
    </VCol>
  </VRow>
</template>
