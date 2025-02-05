<script setup>
import {
  getTransactionsForThisMonth,
  upsertTransactionService,
} from "@/services/TransactionService"
import { formattedDateDDMMM, formattedMoney } from "@/helper/format.js"


const props = defineProps({
  date: {
    type: Date,
    default: new Date(),
  }
})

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
];

const emit = defineEmits()
const transactions = ref([])
const transaction = ref()
const isVisibleEditDialog = ref(false)
const totals = ref()

// Computed values for income, expense, and net total
const updateTotals = computed(() => {
  const incomeTotal = transactions.value
    ? transactions.value
      .filter(
        (transaction) => transaction.category_type.toLowerCase() === "income"
      )
      .reduce((sum, transaction) => sum + transaction.amount, 0)
    : 0;

  const expenseTotal = transactions.value
    ? transactions.value
      .filter(
        (transaction) => transaction.category_type.toLowerCase() === "expense"
      )
      .reduce((sum, transaction) => sum + transaction.amount, 0)
    : 0;

  const netTotal = incomeTotal - expenseTotal;

  // Update totals ref with computed values
  totals.value = [
    {
      title: "Income",
      amount: incomeTotal,
      color: "success",
      icon: "tabler-trending-up",
    },
    {
      title: "Expense",
      amount: expenseTotal,
      color: "error",
      icon: "tabler-trending-down",
    },
    { title: "Net", amount: netTotal, color: "primary", icon: "tabler-coin" },
  ];
});

watch(() => props.date, () => {
  loadData()
});

watch(
  transactions,
  () => {
    updateTotals.value;
  },
  { immediate: true }
);

onBeforeMount(() => {
  loadData();
});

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
    };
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
    };
  }
  isVisibleEditDialog.value = true;
};

const updateTransaction = async (newTran) => {
  await upsertTransactionService(newTran).then((r) => loadData());
  emit('update:refresh',{});
};

const deleteTransaction = () => {
  loadData()
  emit('update:refresh',{});
}

const loadData = async () => {
  var response = await getTransactionsForThisMonth(props.date);
  if (response.success) {
    transactions.value = response.transactions.map((t) => {
      const isExpense = t.category_type.toLowerCase() === "expense";
      // Format the amount with a thousands separator
      const formattedAmount = new Intl.NumberFormat("en-US").format(t.amount);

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
      };
    });
  }
};
</script>

<template>
  <VCard title="Monthly Transactions" :subtitle="'Total transactions : ' + (transactions?.length ?? 0)">
    <template #append>
      <div class="mt-n4 me-n2">
        <v-btn icon="mdi-plus" size="28" @click="showTransactionDialog()"></v-btn>
        <MoreBtn :menu-list="moreList" class="ml-2" />
      </div>
    </template>

    <VCardText>
      <VList class="card-list">
        <template v-for="(transaction, index) in transactions" :key="transaction.description">
          <VListItem @click="showTransactionDialog(transaction)">
            <template #prepend>
              <VAvatar size="35" :color="transaction.avatarColor" variant="tonal" rounded>
                <VIcon :icon="transaction.avatarIcon" />
              </VAvatar>
            </template>

            <VListItemTitle class="font-weight-medium">
              {{ transaction.description }}
            </VListItemTitle>
            <VListItemSubtitle class="text-disabled">
              <v-chip-group>
                <v-chip> {{ transaction.category_description }} </v-chip>
                <v-chip> {{ formattedDateDDMMM(transaction.date) }} </v-chip>
                <v-chip> {{ transaction.payment_type_name }} </v-chip>
              </v-chip-group>
            </VListItemSubtitle>

            <template #append>
              <div class="d-flex align-center">
                <span :class="`${transaction.profit ? 'text-success' : 'text-error'
                  } me-2`">{{ transaction.amtString }}</span>
              </div>
            </template>
          </VListItem>
          <VDivider v-if="index < transactions.length - 1" style="border-style: dashed; margin: 10px 0px 10px 0px;" />
        </template>
      </VList>

      <div v-if="transactions.length < 1" class="no-expense-message">No expenses have been logged yet.</div>
      
      <div class="border rounded mt-4 pa-4">
        <VRow>
          <VCol v-for="total in totals" :key="total.type" cols="4">
            <div class="d-flex align-center">
              <VAvatar rounded size="26" :color="total.color" variant="tonal" class="me-2">
                <VIcon size="18" :icon="total.icon" />
              </VAvatar>

              <h6 class="text-base font-weight-medium">
                {{ total.title }}
              </h6>
            </div>
            <h6 class="text-h4 my-2">
              {{ formattedMoney(total.amount) }}
            </h6>
          </VCol>
        </VRow>
      </div>
    </VCardText>
</VCard>

  <AddEditTransactionDialog v-if="isVisibleEditDialog" v-model:isDialogVisible="isVisibleEditDialog"
    :transaction="transaction" @update:transaction="updateTransaction" @delete:transaction="deleteTransaction" />
</template>

<style scoped>
.no-expense-message {
  text-align: center;
  font-size: 1.4rem;
  margin-bottom: 40px;
  /* height: 410px; */
}

.card-list .v-list-item:not(:last-child) {
  padding-block-end: 0px !important;
}
</style>