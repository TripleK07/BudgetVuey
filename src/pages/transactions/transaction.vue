<script setup>
  import transactionList from '@/views/transactions/TransactionList.vue'
  import ApexChartExpenseRatio from '@/views/charts/ApexChartExpenseRatio.vue'
</script>

<template>
  <VRow>
    <VCol
      cols="12"
      sm="12"
      lg="6"
    >
      <transactionList />
    </VCol>
    <VCol
      cols="12"
      sm="12"
      lg="6"
    >
      <VCard
        title="Expense Ratio"
        subtitle="Spending on various categories"
      >
        <VCardText>
          <ApexChartExpenseRatio />
        </VCardText>
      </VCard>
    </VCol>
  </VRow>
</template>/