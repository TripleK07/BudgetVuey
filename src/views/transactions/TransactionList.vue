<script setup>
import {
  getTransactionsByDateRange,
  upsertTransactionService,
} from "@/services/TransactionService"
import { formattedMoney } from '@/helper/format'
import { useTransactionDataStore } from '@/stores/transactionDataStore'
import { useUserDataStore } from '@/stores/userDataStore'

const userStore = useUserDataStore()
const transactionStore = useTransactionDataStore()
const { filter }  = storeToRefs(transactionStore)
const emit = defineEmits(['update:refresh', 'update:transactions'])
const transaction = ref()
const groupedTransactions = ref()
const isVisibleEditDialog = ref(false)
const expandedPanels = ref([])
const allTransactions = ref([])
const lastVisible = ref(null)
const hasMore = ref(false)
const isLoading = ref(false)
const isLoadingMore = ref(false)
const errorMessage = ref("")
const snackbar = ref({
  visible: false,
  color: "red",
  msg: "",
})
const PAGE_SIZE = 50

const mapTransaction = (t) => {
  const isExpense = t.category_type.toLowerCase() === "expense"
  const formattedAmount = formattedMoney(t.amount)

  return {
    id: t.id,
    description: t.description,
    date: new Date(t.date.seconds * 1000),
    amount: Number(t.amount),
    payment_type_id: t.payment_type_id,
    payment_type_name: t.payment_type_name,
    category_id: t.category_id,
    category_description: t.category_description,
    category_type: t.category_type,
    remark: t.remark,
    avatarIcon: isExpense ? "tabler-trending-down" : "tabler-trending-up",
    avatarColor: isExpense ? "error" : "success",
    amtString: (isExpense ? "-" : "") + formattedAmount,
    profit: !isExpense,
  }
}

const regroupTransactions = () => {
  groupedTransactions.value = allTransactions.value.reduce((previous, currentTransaction) => {
    const dateKey = currentTransaction.date.toLocaleDateString("en-US")
    const date = new Date(dateKey)
    const formattedDateKey = `${date.toLocaleString("en-US", { weekday: "short" })}, ${date.getDate().toString().padStart(2, "0")} ${date.toLocaleString("en-US", { month: "short" })}`

    if (!previous[formattedDateKey]) {
      previous[formattedDateKey] = {
        transactions: [],
        total: 0,
      }
    }
    previous[formattedDateKey].transactions.push(currentTransaction)
    previous[formattedDateKey].total += currentTransaction.category_type === "Expense" ? -currentTransaction.amount : currentTransaction.amount

    return previous
  }, {})
  emit("update:transactions", {
    transactions: allTransactions.value,
    hasMore: hasMore.value,
    isLoaded: true,
  })
}

const loadData = async (reset = false) => {
  if (reset) {
    isLoading.value = true
    errorMessage.value = ""
    allTransactions.value = []
    lastVisible.value = null
    emit("update:transactions", {
      transactions: [],
      hasMore: false,
      isLoaded: false,
    })
  } else {
    if (!hasMore.value || isLoadingMore.value) {
      return
    }
    isLoadingMore.value = true
  }

  const response = await getTransactionsByDateRange(
    new Date(filter.value.from),
    new Date(filter.value.to),
    {
      pageSize: PAGE_SIZE,
      lastVisible: reset ? null : lastVisible.value,
    }
  )

  if (response.success) {
    const mappedTransactions = response.transactions.map(mapTransaction)
    allTransactions.value = reset
      ? mappedTransactions
      : [...allTransactions.value, ...mappedTransactions]
    lastVisible.value = response.lastVisible
    hasMore.value = response.hasMore
    regroupTransactions()
  } else {
    errorMessage.value = "Unable to load transactions. Please try again."
    hasMore.value = false
  }

  isLoading.value = false
  isLoadingMore.value = false
}

const loadMore = () => {
  loadData(false)
}

const showTransactionDialog = (tran) => {
  if (tran) {
    transaction.value = {
      id: tran.id,
      description: tran.description,
      date: tran.date,
      amount: Number(tran.amount),
      payment_type_id: tran.payment_type_id,
      payment_type_name: tran.payment_type_name,
      category_id: tran.category_id,
      category_description: tran.category_description,
      category_type: tran.category_type,
      mode: "Edit",
      remark: tran.remark,
    }
  } else {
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
  }
  isVisibleEditDialog.value = true
}

const updateTransaction = async (newTran) => {
  const response = await upsertTransactionService(newTran)
  if (!response.success) {
    snackbar.value = {
      visible: true,
      color: "red",
      msg: response.message ?? "Unable to save transaction.",
    }
    return
  }

  loadData(true)
  isVisibleEditDialog.value = false
}

const deleteTransaction = () => {
  loadData(true)
}

watch([
  () => filter.value.from,
  () => filter.value.to,
  () => userStore.ledger.id,
  () => transactionStore.refreshTrigger,
], () => {
  loadData(true)
}, { immediate: true })

</script>

<template>
  <VSnackbar v-model="snackbar.visible" location="top end" :color="snackbar.color">
    {{ snackbar.msg }}
  </VSnackbar>

  <VAlert v-if="errorMessage" type="error" variant="tonal" class="mb-2">
    {{ errorMessage }}
  </VAlert>

  <div v-if="isLoading" class="d-flex justify-center py-6">
    <VProgressCircular indeterminate />
  </div>

  <div v-else-if="!allTransactions.length" class="text-medium-emphasis text-center py-6">
    No transactions in this date range.
  </div>

  <VExpansionPanels id='trans-list-expand-panel' v-model="expandedPanels" v-if="Object.keys(groupedTransactions || {}).length" multiple>
      <VExpansionPanel v-for="(group, date) in groupedTransactions" :key="date" :value="date">
        <VExpansionPanelTitle>
          <div class="d-flex justify-between w-100">
            <span>{{ date }}</span>
            <span class="ml-auto mr-3" :class="`${group.total > 0 ? 'text-success' : 'text-error'} me-2`">
              {{ formattedMoney(group.total) }}
            </span>
          </div>
        </VExpansionPanelTitle>
        <VExpansionPanelText v-for="(transaction, index) in group.transactions" :key="transaction.description">
          <VList class="card-list">
            <VListItem @click="showTransactionDialog(transaction)">
              <template #prepend>
                <VAvatar size="35" :color="transaction.avatarColor" variant="tonal" rounded>
                  <VIcon :icon="transaction.avatarIcon" />
                </VAvatar>
              </template>

              <VListItemTitle class="font-weight-medium">
                {{ transaction.description }}
              </VListItemTitle>

              <v-chip-group>
                  <v-chip> {{ transaction.category_description }} </v-chip>
                  <v-chip> {{ transaction.payment_type_name }} </v-chip>
              </v-chip-group>

              <template #append>
                <div class="d-flex align-center">
                  <span :class="`${transaction.profit ? 'text-success' : 'text-error'
                    } me-2`">{{ transaction.amtString }}</span>
                </div>
              </template>
            </VListItem>
            <VDivider v-if="index < group.transactions.length - 1" style="border-style: dashed; margin-top: 5px;" />        
          </VList>
          </VExpansionPanelText>
      </VExpansionPanel>
  </VExpansionPanels>

  <div v-if="hasMore && !isLoading" class="d-flex justify-center mt-4">
    <VBtn variant="tonal" :loading="isLoadingMore" @click="loadMore">
      Load more
    </VBtn>
  </div>

  <AddEditTransactionDialog v-if="isVisibleEditDialog" v-model:isDialogVisible="isVisibleEditDialog"
    :transaction="transaction" @update:transaction="updateTransaction" @delete:transaction="deleteTransaction" />
</template>
