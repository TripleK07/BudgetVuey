<script setup>
import { getTotalTransForMonth } from '@/services/TransactionService'
import { getBudgetByIdService } from '@/services/BudgetService'
import ChartJsHorizontalBarChart from '@/views/charts/ChartJsHorizontalBarChart.vue'
import { useUserDataStore } from '@/stores/userDataStore'

const userStore = useUserDataStore()
const loadFinish = ref(false)
const data = ref({
    monthlyExpenses : [],
    monthlyBudgets : [],
    first_title: 'Expense',
    first_color:'#ffbd1f',
    second_title: 'Budget',
    second_color:'#84d0ff'
})


watch(userStore.ledger, () => {
    if (loadFinish.value) {
        loadData()
    }
}, { deep: true });

onBeforeMount(() => {
    loadData()
})

const loadData = async () =>{
    loadFinish.value = false
    data.value.monthlyExpenses.length = 0
    data.value.monthlyBudgets.length = 0

    for(let i=1; i<=12; i++){
        var response = await getTotalTransForMonth(new Date().getFullYear(), i,'Expense')
        data.value.monthlyExpenses.push(response)

        let budgetKey = i.toString().padStart(2, '0') + new Date().getFullYear()
        let budgetResponse = await getBudgetByIdService(budgetKey)
        if(budgetResponse.success){
            let budget = budgetResponse.budget
            if(budget)
                data.value.monthlyBudgets.push(budget.amount)
            else
                data.value.monthlyBudgets.push(0)
        }
    }
    loadFinish.value = true
}
</script>

<template>
    <ChartJsHorizontalBarChart v-if="loadFinish" :data='data' />
</template>