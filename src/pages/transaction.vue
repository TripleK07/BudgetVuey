<script setup>
import TransactionList from '@/views/transactions/TransactionList.vue'
import AdvancedDatePicker from '@/views/datepickers/AdvancedDatePicker.vue'
import IncomeExpenseNetCard from '@/views/transactions/IncomeExpenseNetCard.vue'
import { upsertTransactionService } from "@/services/TransactionService"
import { useTransactionDataStore } from '@/stores/transactionDataStore'

const transactionStore = useTransactionDataStore()
const transaction = ref()
const isVisibleEditDialog = ref()
const loadedTransactions = ref([])
const transactionsHasMore = ref(false)
const isTransactionsLoaded = ref(false)
const isSnackbarTopEndVisible = ref(false)
const respMessage = ref({
  color: "green",
  msg: "",
})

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
  const response = await upsertTransactionService(newTran)
  if (response.success) {
    isVisibleEditDialog.value = false
    transactionStore.triggerRefresh()
    return
  }

  respMessage.value = {
    color: "red",
    msg: response.message ?? "Unable to save transaction.",
  }
  isSnackbarTopEndVisible.value = true
}

const onTransactionsUpdated = ({ transactions, hasMore, isLoaded }) => {
  loadedTransactions.value = transactions
  transactionsHasMore.value = hasMore
  isTransactionsLoaded.value = isLoaded
}

</script>

<template>
  <div>
    <VSnackbar
      v-model="isSnackbarTopEndVisible"
      location="top end"
      :color="respMessage.color"
    >
      {{ respMessage.msg }}
    </VSnackbar>

    <VRow>
      <VCol cols="12">
        <div class="d-flex justify-between align-center">
          <AdvancedDatePicker class="flex-grow-1 text-center"/>
          <v-btn icon="mdi-plus" size="28" @click="showTransactionDialog()"></v-btn>
        </div>
      </VCol>

      <VCol cols="12">
        <IncomeExpenseNetCard
          :transactions="loadedTransactions"
          :has-more="transactionsHasMore"
          :is-transactions-loaded="isTransactionsLoaded"
        />
      </VCol>
      
      <VCol cols="12">
        <TransactionList @update:transactions="onTransactionsUpdated" />
      </VCol>

      <AddEditTransactionDialog v-if="isVisibleEditDialog" v-model:isDialogVisible="isVisibleEditDialog"
      :transaction="transaction" @update:transaction="newTransaction" />
    </VRow>
  </div>
</template>