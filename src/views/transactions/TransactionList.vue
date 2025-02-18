<script setup>
import {
  getTransactionsByDateRange,
  upsertTransactionService,
} from "@/services/TransactionService"
import { getStartAndEndOfMonth } from '@/helper/utils'
import { formattedMoney } from "@/helper/format.js"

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

watch(() => props.date, () => {
  loadData()
});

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
  var fromTo = getStartAndEndOfMonth(new Date(props.date))
  var response = await getTransactionsByDateRange(fromTo.from, fromTo.to)
  //var response = await getTransactionsByDateRange(new Date(props.date), new Date(props.date))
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
  <VCard title="Transactions">
    <template #append>
      <div class="mt-n2 pt-2">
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
          <VDivider v-if="index < transactions.length - 1" style="border-style: dashed; margin: 10px 0px;" />
        </template>
      </VList>

      <div v-if="transactions.length < 1" class="no-expense-message">No transactions for this day.</div>
    </VCardText>
</VCard>

  <AddEditTransactionDialog v-if="isVisibleEditDialog" v-model:isDialogVisible="isVisibleEditDialog"
    :transaction="transaction" @update:transaction="updateTransaction" @delete:transaction="deleteTransaction" />
</template>