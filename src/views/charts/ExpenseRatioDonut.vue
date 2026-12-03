<script setup>
import VueApexCharts from 'vue3-apexcharts'
import { useTheme } from 'vuetify'
import { hexToRgb } from '@layouts/utils'
import { getMonthlyExpenseBreakdowns } from '@/services/TransactionService'
import { formattedMoney } from '@/helper/format.js'
import { useUserDataStore } from '@/stores/userDataStore'

const userStore = useUserDataStore()

const series = ref([])
const seriesTitle = ref([])
const vuetifyTheme = useTheme()
const totalAmt = ref(0)
const expenseRationChartConfig = computed(() => getDonutChartConfig(vuetifyTheme.current.value))
const isLoading = ref(false)
const errorMessage = ref("")

const props = defineProps({
  refreshKey: {
    type: Number,
    default: 0,
  },
  date: {
    type: Date,
    default: new Date(),
  },
  mode: {
    type: String,
    default: 'Category'
  }
})

const cachedBreakdowns = ref({
  byCategory: null,
  byPaymentType: null,
})

const applyBreakdownMode = () => {
  const source = props.mode.toLowerCase() === 'category'
    ? cachedBreakdowns.value.byCategory
    : cachedBreakdowns.value.byPaymentType

  series.value.length = 0 //cannot clear with []
  seriesTitle.value.length = 0
  totalAmt.value = 0

  if (!source) {
    return
  }

  for (const [key, value] of Object.entries(source)) {
    const roundedValue = Math.round(value * 100) / 100
    series.value.push(roundedValue)
    seriesTitle.value.push(key)
    totalAmt.value += roundedValue
  }
}

const loadData = async () => {
  isLoading.value = true
  errorMessage.value = ""
  const response = await getMonthlyExpenseBreakdowns(props.date)

  if (response.success) {
    cachedBreakdowns.value = {
      byCategory: response.byCategory,
      byPaymentType: response.byPaymentType,
    }
    applyBreakdownMode()
  } else {
    cachedBreakdowns.value = { byCategory: null, byPaymentType: null }
    applyBreakdownMode()
    errorMessage.value = "Unable to load expense ratio."
  }
  isLoading.value = false
}

watch([() => props.refreshKey, () => props.date, () => userStore.ledger.id], () => {
  loadData()
}, { immediate: true })

watch(() => props.mode, () => {
  applyBreakdownMode()
})


const colorVariables = themeColors => {
  const themeSecondaryTextColor = `rgba(${hexToRgb(themeColors.colors['on-surface'])},${themeColors.variables['medium-emphasis-opacity']})`
  const themeDisabledTextColor = `rgba(${hexToRgb(themeColors.colors['on-surface'])},${themeColors.variables['disabled-opacity']})`
  const themeBorderColor = `rgba(${hexToRgb(String(themeColors.variables['border-color']))},${themeColors.variables['border-opacity']})`
  const themePrimaryTextColor = `rgba(${hexToRgb(themeColors.colors['on-surface'])},${themeColors.variables['high-emphasis-opacity']})`

  return { themeSecondaryTextColor, themeDisabledTextColor, themeBorderColor, themePrimaryTextColor }
}

const getDonutChartConfig = themeColors => {
  const donutColors = {
    series1: '#fdd835', // Yellow
    series2: '#00d4bd', // Teal
    series3: '#826bf8', // Purple
    series4: '#32baff', // Light Blue
    series5: '#ffa1a1', // Light Red
    series6: '#ff6f61', // Coral
    series7: '#6a1b9a', // Dark Purple
    series8: '#e91e63', // Pink
    series9: '#f9a825', // Amber
    series10: '#43a047', // Green
    series11: '#29b6f6', // Sky Blue
    series12: '#ffca28', // Golden Yellow
    series13: '#ab47bc', // Purple-Deep
    series14: '#ff7043', // Deep Orange
    series15: '#1e88e5', // Blue
    series16: '#64b5f6', // Light Blue-Soft
    series17: '#c2185b', // Pink-Deep
    series18: '#8d6e63', // Brown
    series19: '#ffb74d', // Light Orange
    series20: '#26a69a', // Teal-Dark
  }

  const { themeSecondaryTextColor, themePrimaryTextColor } = colorVariables(themeColors)

  return {
    stroke: { width: 0 },
    labels: seriesTitle.value,
    colors: Object.values(donutColors),
    dataLabels: {
      enabled: true,
      formatter: val => `${parseInt(val, 10)}%`,
    },
    legend: {
      position: 'bottom',
      markers: { offsetX: -3 },
      fontSize: '13px',
      labels: { colors: themeSecondaryTextColor },
      itemMargin: {
        vertical: 3,
        horizontal: 10,
      },
    },
    plotOptions: {
      pie: {
        donut: {
          labels: {
            show: true,
            name: {
              fontSize: '1.125rem',
            },
            value: {
              fontSize: '1.125rem',
              color: themeSecondaryTextColor,
              formatter: val => '$' + `${formattedMoney(val)}`,
            },
            total: {
              show: true,
              fontSize: '1.125rem',
              label: 'Total Expense',
              formatter: () => '$' + formattedMoney(totalAmt.value),
              color: themePrimaryTextColor,
            },
          },
        },
      },
    },
    responsive: [
      {
        breakpoint: 992,
        options: {
          chart: {
            height: 380,
          },
          legend: {
            position: 'bottom',
          },
        },
      },
      {
        breakpoint: 576,
        options: {
          chart: {
            height: 320,
          },
          plotOptions: {
            pie: {
              donut: {
                labels: {
                  show: true,
                  name: {
                    fontSize: '0.9375rem',
                  },
                  value: {
                    fontSize: '0.9375rem',
                  },
                  total: {
                    fontSize: '0.9375rem',
                  },
                },
              },
            },
          },
        },
      },
    ],
  }
}

</script>

<template>
  <div v-if="errorMessage" class="text-error text-caption py-3">{{ errorMessage }}</div>
  <div v-if="isLoading" class="d-flex justify-center py-6">
    <VProgressCircular indeterminate />
  </div>
  <VueApexCharts v-if="series.length > 0" type="donut" height="400" :options="expenseRationChartConfig"
    :series="series" />
  <div v-else-if="!isLoading" class="no-expense-message">No transactions for this period.</div>
</template>