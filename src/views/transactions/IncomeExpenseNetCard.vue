<script setup>
import { getTransactionsByDateRange } from "@/services/TransactionService"
import { getStartAndEndOfMonth } from '@/helper/utils.js'
import { formattedMoney, formattedDateMMMYYYY } from "@/helper/format.js"

const emit = defineEmits()
const totals = ref()
const transactions = ref([])

const props = defineProps({
    refreshKey: {
        type: Number,
        default: 0,
    },
    date: {
        type: Date,
        default: new Date(),
    }
})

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
            title: "Incomes",
            amount: incomeTotal,
            color: "success",
            icon: "tabler-trending-up",
        },
        {
            title: "Expenses",
            amount: expenseTotal,
            color: "error",
            icon: "tabler-trending-down",
        },
        { title: "Earnings", amount: netTotal, color: "primary", icon: "tabler-coin" },
    ];
});

watch(() => props.refreshKey, () => {
  loadData()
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

const loadData = async () => {
    var selectedMonth = getStartAndEndOfMonth(new Date(props.date))

    var response = await getTransactionsByDateRange(selectedMonth.from, selectedMonth.to)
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
    <VCard :title="formattedDateMMMYYYY(props.date)" :subtitle="'Total transactions : ' + (transactions?.length ?? 0)">
        <div class="pl-4 pr-4">
            <VRow>
                <VCol v-for="total in totals" :key="total.type" cols="4">
                    <div class="d-flex justify-between align-center">
                        <VAvatar rounded size="26" :color="total.color" variant="tonal" class="me-2">
                            <VIcon size="15" :icon="total.icon" />
                        </VAvatar>

                        <h6 class="text-base font-weight-medium">
                            {{ total.title }}
                        </h6>
                    </div>
                    <div style="font-size: 0.85rem; margin:10px 0px !important; font-weight:bold;">
                        {{ formattedMoney(total.amount) }}
                    </div>
                </VCol>
            </VRow>
        </div>
    </VCard>
</template>