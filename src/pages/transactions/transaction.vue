<script setup>
import transactionList from '@/views/transactions/TransactionList.vue'
import RotatableMonth from '@/views/datepickers/RotatableMonth.vue'
import AdvancedDatePicker from '@/views/datepickers/AdvancedDatePicker.vue'
import IncomeExpenseNetCard from '@/views/transactions/IncomeExpenseNetCard.vue'
import {  upsertTransactionService } from "@/services/TransactionService"
const refreshKey = ref(0) //to reload chart
const date = ref(new Date())
const transaction = ref()
const isVisibleEditDialog = ref()

const reloadTotalCard = () => {
  refreshKey.value += 1
}

const filterDateChange = (newDate) => {
  date.value = newDate
}

const showTransactionDialog = (tran) => {
  transaction.value = {
      id: null,
      description: "",
      date: new Date(),
      amount: 0,
      payment_type_id: null,
      payment_type_name: null,
      category_id: null,
      category_description: "",
      category_type: "",
      mode: "Add New",
      remark: "",
  }
  isVisibleEditDialog.value = true
}

const newTransaction = async (newTran) => {
  await upsertTransactionService(newTran)
  date.value = new Date(date.value.getTime() + 1)
}
</script>

<template>
  <VRow>
    <VCol cols="12">
      <div class="d-flex justify-between align-center">
        <AdvancedDatePicker @update:month="filterDateChange" class="flex-grow-1 text-center"/>
        <v-btn icon="mdi-plus" size="28" @click="showTransactionDialog()"></v-btn>
      </div>
    </VCol>

    <!-- <VCol cols="12">
      <div class="d-flex justify-between align-center">
        <RotatableMonth @update:month="filterDateChange" class="flex-grow-1 text-center"/>
        <v-btn icon="mdi-plus" size="28" @click="showTransactionDialog()"></v-btn>
      </div>
    </VCol> -->

    <VCol cols="12">
      <IncomeExpenseNetCard :refreshKey="refreshKey" :date="date"/>
    </VCol>
    
    <VCol cols="12">
      <transactionList @update:refresh="reloadTotalCard" :date="date" />
    </VCol>

    <AddEditTransactionDialog v-if="isVisibleEditDialog" v-model:isDialogVisible="isVisibleEditDialog"
    :transaction="transaction" @update:transaction="newTransaction" />
  </VRow>
</template>