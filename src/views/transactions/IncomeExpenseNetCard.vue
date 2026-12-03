<script setup>
import { getTransactionTotalsByDateRange } from "@/services/TransactionService"
import { formattedMoney } from "@/helper/format.js"
import { useTransactionDataStore } from '@/stores/transactionDataStore'
import { useUserDataStore } from '@/stores/userDataStore'

const userStore = useUserDataStore()
const transactionStore = useTransactionDataStore()
const { filter }  = storeToRefs(transactionStore)

const props = defineProps({
    totalTransactions: {
        type: Number,
        default: 0,
    },
})

const totals = ref()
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

const loadData = async () => {
    isLoading.value = true
    errorMessage.value = ""
    const response = await getTransactionTotalsByDateRange(new Date(filter.value.from), new Date(filter.value.to))
    if (response.success) {
        setTotals(response.totals)
    } else {
        errorMessage.value = "Unable to load totals."
        setTotals({ incomeTotal: 0, expenseTotal: 0, netTotal: 0 })
    }
    isLoading.value = false
}

watch([
    () => filter.value.from,
    () => filter.value.to,
    () => userStore.ledger.id,
], () => {
    loadData()
}, { immediate: true })

</script>

<template>
    <VCard :title="'Total transactions : ' + totalTransactions">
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