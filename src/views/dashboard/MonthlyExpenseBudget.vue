<script setup>
import { getMonthlyExpensesForYear } from '@/services/TransactionService'
import { getBudgetsForYearService } from '@/services/BudgetService'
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

        const [expenseResult, budgetResult] = await Promise.all([
            getMonthlyExpensesForYear(year),
            getBudgetsForYearService(year),
        ])

        if (!expenseResult.success || !budgetResult.success) {
            errorMessage.value = "Unable to load monthly chart data."
            isLoading.value = false
            return
        }

        data.value.monthlyExpenses = expenseResult.monthlyExpenses
        data.value.monthlyBudgets = budgetResult.monthlyBudgets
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