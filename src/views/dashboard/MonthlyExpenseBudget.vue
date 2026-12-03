<script setup>
import { getTotalTransForMonth } from '@/services/TransactionService'
import { getBudgetByIdService } from '@/services/BudgetService'
import ChartJsHorizontalBarChart from '@/views/charts/ChartJsHorizontalBarChart.vue'
import { useUserDataStore } from '@/stores/userDataStore'

const userStore = useUserDataStore()
const loadFinish = ref(false)
const isLoading = ref(false)
const errorMessage = ref("")
const data = ref({
    monthlyExpenses : [],
    monthlyBudgets : [],
    first_title: 'Expense',
    first_color:'#ffbd1f',
    second_title: 'Budget',
    second_color:'#84d0ff'
})


const loadData = async () =>{
    isLoading.value = true
    loadFinish.value = false
    errorMessage.value = ""
    data.value.monthlyExpenses.length = 0
    data.value.monthlyBudgets.length = 0

    try {
        const year = new Date().getFullYear()
        const months = Array.from({ length: 12 }, (_, index) => index + 1)

        const [monthlyExpenses, monthlyBudgets] = await Promise.all([
            Promise.all(months.map(month => getTotalTransForMonth(year, month, 'Expense'))),
            Promise.all(months.map(async month => {
                const budgetKey = month.toString().padStart(2, "0") + year
                const budgetResponse = await getBudgetByIdService(budgetKey)
                if (!budgetResponse.success || !budgetResponse.budget) {
                    return 0
                }

                return budgetResponse.budget.amount
            })),
        ])

        data.value.monthlyExpenses = monthlyExpenses
        data.value.monthlyBudgets = monthlyBudgets
        loadFinish.value = true
    } catch (error) {
        console.error("Error loading monthly expense budget:", error)
        errorMessage.value = "Unable to load monthly chart data."
    }
    isLoading.value = false
}

watch(() => userStore.ledger.id, () => {
    loadData()
}, { immediate: true })
</script>

<template>
    <div v-if="errorMessage" class="text-error text-caption py-3">{{ errorMessage }}</div>
    <div v-if="isLoading" class="d-flex justify-center py-6">
        <VProgressCircular indeterminate />
    </div>
    <ChartJsHorizontalBarChart v-if="loadFinish" :data='data' />
</template>