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

const moreList = [
  {
    title: "Refresh",
    value: "refresh",
  },
  {
    title: "Download",
    value: "Download",
  },
  {
    title: "View All",
    value: "View All",
  },
]

const emit = defineEmits()
const transaction = ref()
const groupedTransactions = ref()
const isVisibleEditDialog = ref(false)
const expandedPanels = ref([])

watch([()=> filter, ()=> userStore], () => {
    loadData()
}, { deep:true }); 


onBeforeMount(() => {
  loadData()
})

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
  await upsertTransactionService(newTran).then((r) => loadData())
  emit('update:refresh',{})
}

const deleteTransaction = () => {
  loadData()
  emit('update:refresh',{})
}

const loadData = async () => {
  var response = await getTransactionsByDateRange(new Date(filter.value.from), new Date(filter.value.to))
  if (response.success) {
    const transactions = response.transactions.map((t) => {
      const isExpense = t.category_type.toLowerCase() === "expense"
      // Format the amount with a thousands separator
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
        //UI
        avatarIcon: isExpense ? "tabler-trending-down" : "tabler-trending-up",
        avatarColor: isExpense ? "error" : "success",
        amtString: (isExpense ? "-" : "") + formattedAmount,
        profit: !isExpense,
      }
    })

    groupedTransactions.value = transactions.reduce((previous, transaction) => {
        // Get the date key in "YYYY-MM-DD" format
        const dateKey = transaction.date.toLocaleDateString('en-US')  // "YYYY-MM-DD"
        
        // Format the dateKey to "Tue, DD MMM"
        const date = new Date(dateKey)  // Convert to Date object
        const formattedDateKey = `${date.toLocaleString('en-US', { weekday: 'short' })}, ${date.getDate().toString().padStart(2, '0')} ${date.toLocaleString('en-US', { month: 'short' })}`  // "Tue, DD MMM"
        
        if (!previous[formattedDateKey]) {
          previous[formattedDateKey] = {
            transactions: [],
            total: 0
          }
        }
        previous[formattedDateKey].transactions.push(transaction)
        
        if(transaction.category_type === 'Expense')
          previous[formattedDateKey].total -= transaction.amount
        else
          previous[formattedDateKey].total += transaction.amount

        return previous
      }, {})
    }
    expandAllPanels()
}

const expandAllPanels = () => {
  //expandedPanels.value = Object.keys(groupedTransactions.value) 
}

</script>

<template>
  <VExpansionPanels id='trans-list-expand-panel' v-model="expandedPanels" v-if='groupedTransactions' multiple>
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

  <AddEditTransactionDialog v-if="isVisibleEditDialog" v-model:isDialogVisible="isVisibleEditDialog"
    :transaction="transaction" @update:transaction="updateTransaction" @delete:transaction="deleteTransaction" />
</template>
