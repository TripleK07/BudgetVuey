<script setup>
import { getTransactionTotalsByDateRange } from "@/services/TransactionService"
import { formattedMoney } from "@/helper/format.js"
import { useTransactionDataStore } from '@/stores/transactionDataStore'
import { useUserDataStore } from '@/stores/userDataStore'

const userStore = useUserDataStore()
const transactionStore = useTransactionDataStore()
const { filter }  = storeToRefs(transactionStore)

const props = defineProps({
    transactions: {
        type: Array,
        default: () => [],
    },
    hasMore: {
        type: Boolean,
        default: false,
    },
    isTransactionsLoaded: {
        type: Boolean,
        default: false,
    },
})

const totals = ref()
const totalCount = ref(0)
const isLoading = ref(false)
const errorMessage = ref("")

// Computed values for income, expense, and net total
const setTotals = ({ incomeTotal, expenseTotal, netTotal }) => {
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
    ]
}
setTotals({ incomeTotal: 0, expenseTotal: 0, netTotal: 0 })

const computeTotalsFromTransactions = (transactions) => {
    let incomeTotal = 0
    let expenseTotal = 0
    for (const tx of transactions) {
        if (tx.category_type === "Income") {
            incomeTotal += Number(tx.amount ?? 0)
        } else if (tx.category_type === "Expense") {
            expenseTotal += Number(tx.amount ?? 0)
        }
    }

    return {
        incomeTotal,
        expenseTotal,
        netTotal: incomeTotal - expenseTotal,
        totalCount: transactions.length,
    }
}

const loadData = async () => {
    if (!props.isTransactionsLoaded) {
        isLoading.value = true
        return
    }

    errorMessage.value = ""
    if (!props.hasMore) {
        const computedTotals = computeTotalsFromTransactions(props.transactions)
        setTotals(computedTotals)
        totalCount.value = computedTotals.totalCount
        isLoading.value = false
        return
    }

    isLoading.value = true
    const response = await getTransactionTotalsByDateRange(new Date(filter.value.from), new Date(filter.value.to))
    if (response.success) {
        setTotals(response.totals)
        totalCount.value = response.totals.totalCount ?? props.transactions.length
    } else {
        errorMessage.value = "Unable to load totals."
        setTotals({ incomeTotal: 0, expenseTotal: 0, netTotal: 0 })
        totalCount.value = 0
    }
    isLoading.value = false
}

watch([
    () => props.isTransactionsLoaded,
    () => props.transactions,
    () => props.hasMore,
], () => {
    loadData()
}, { immediate: true })

</script>

<template>
    <VCard :title="'Total transactions : ' + totalCount">
        <div class="pl-4 pr-4">
            <div v-if="errorMessage" class="text-error text-caption mb-2">{{ errorMessage }}</div>
            <div v-if="isLoading" class="d-flex justify-center py-4">
                <VProgressCircular indeterminate />
            </div>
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