<script setup>
import TransactionList from '@/views/transactions/TransactionList.vue'
import AdvancedDatePicker from '@/views/datepickers/AdvancedDatePicker.vue'
import IncomeExpenseNetCard from '@/views/transactions/IncomeExpenseNetCard.vue'
import { upsertTransactionService } from "@/services/TransactionService"
import { useTransactionDataStore } from '@/stores/transactionDataStore'

const transactionStore = useTransactionDataStore()
const transaction = ref()
const isVisibleEditDialog = ref()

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
  transactionStore.filter.to = new Date(new Date(transactionStore.filter.to).getTime() + 1)
}

const getLastestTrans = () => {
  transactionStore.filter.to = new Date(new Date(transactionStore.filter.to).getTime() + 1)
}

</script>

<template>
  <VRow>
    <VCol cols="12">
      <div class="d-flex justify-between align-center">
        <AdvancedDatePicker class="flex-grow-1 text-center"/>
        <v-btn icon="mdi-plus" size="28" @click="showTransactionDialog()"></v-btn>
      </div>
    </VCol>

    <VCol cols="12">
      <IncomeExpenseNetCard/>
    </VCol>
    
    <VCol cols="12">
      <TransactionList @update:refresh="getLastestTrans"/>
    </VCol>

    <AddEditTransactionDialog v-if="isVisibleEditDialog" v-model:isDialogVisible="isVisibleEditDialog"
    :transaction="transaction" @update:transaction="newTransaction" />
  </VRow>
</template>