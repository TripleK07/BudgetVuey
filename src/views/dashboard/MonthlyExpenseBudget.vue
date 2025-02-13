<script setup>
import { getTotalTransForMonth } from '@/services/TransactionService'
import { getBudgetByIdService } from '@/services/BudgetService'
import ChartJsHorizontalBarChart from '@/views/charts/ChartJsHorizontalBarChart.vue';

const data = ref({
    monthlyExpenses : [],
    monthlyBudgets : [],
    first_title: 'Expense',
    first_color:'#ffbd1f',
    second_title: 'Budget',
    second_color:'#84d0ff'
})

const loadFinish = ref(false)

onBeforeMount(async () => {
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
    console.log(data.value.monthlyExpenses)
    console.log(data.value.monthlyBudgets)
    loadFinish.value = true
})

</script>

<template>
    <ChartJsHorizontalBarChart v-if="loadFinish" :data='data' />
</template>