<script setup>
import { useTheme } from 'vuetify'
import { getHorizontalBarChartConfig } from '@core/libs/chartjs/chartjsConfig'
import BarChart from '@core/libs/chartjs/components/BarChart'

const props = defineProps({
  data: {
    type: null,
    required: true,
  }
})

const vuetifyTheme = useTheme()
const chartOptions = computed(() => getHorizontalBarChartConfig(vuetifyTheme.current.value))

const data = {
  labels: [
    'Jan',
    'Feb',
    'Mar ',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec'
  ],
  datasets: [
    {
      //maxBarThickness: 13,
      //categoryPercentage: 1,
      //barPercentage: 2,
      label: props.data.first_title,
      backgroundColor: props.data.first_color,
      borderColor: 'transparent',
      data: props.data.monthlyExpenses,
    },
    {
      //maxBarThickness: 13,
      //categoryPercentage: 1,
      //barPercentage: 2,
      backgroundColor: props.data.second_color,
      label: props.data.second_title,
      borderColor: 'transparent',
      data: props.data.monthlyBudgets,
    },
  ],
}
</script>

<template>
  <BarChart
    :height="530"
    :chart-data="data"
    :chart-options="chartOptions"
  />
</template>
