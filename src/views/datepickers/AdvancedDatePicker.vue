<script setup>
import { computed, defineAsyncComponent, onBeforeMount, ref } from 'vue'
import { formattedDate } from '@/helper/format.js'
import { useTransactionDataStore } from '@/stores/transactionDataStore'

const DateRangePicker = defineAsyncComponent(() => import('@/views/datepickers/DateRangePicker.vue'))
const currentDate = ref()
const isDialogVisible = ref(false)
const refPermissionForm = ref()
const transactionDateStore = useTransactionDataStore()
const { filter } = storeToRefs(transactionDateStore)

const filterDate = ref({
  from: null,
  to: null,
})
const filterCriteria = ref({
  types: ['All', 'Today', 'This Week', 'This Month', 'This Year', 'Custom'],
  selected_type: 'Monthly',
})

const currentMonth = computed(() => {
  const { type, from, to } = transactionDateStore.getFilter()
  if (type === 'Today' || type === 'Yesterday')
    return formattedDate(from)
  else
    return `${formattedDate(from)} - ${formattedDate(to)}`
})

onBeforeMount(() => {
  currentDate.value = new Date()
})

function showFilterDialog() {
  isDialogVisible.value = true
}

function onReset() {
  isDialogVisible.value = false
}

// Function to get the previous date
function getPreviousDate(currentDate, type) {
  const date = new Date(currentDate)

  switch (type) {
    case 'Today':
      date.setDate(date.getDate() - 1) // Go to yesterday
      break
    case 'This Week':
      date.setDate(date.getDate() - 7) // Go to last week
      break
    case 'This Month':
      date.setMonth(date.getMonth() - 1) // Go to last month
      break
    case 'This Year':
      date.setFullYear(date.getFullYear() - 1) // Go to last year
      break
    case 'Last Week':
      date.setDate(date.getDate() - 7) // Go to the week before last week
      break
    case 'Last Month':
      date.setMonth(date.getMonth() - 1) // Go to the month before last month
      break
    default:
      break
  }

  return date
}

// Function to get the next date
function getNextDate(currentDate, type) {
  const date = new Date(currentDate)

  switch (type) {
    case 'Today':
      date.setDate(date.getDate() + 1) // Go to tomorrow
      break
    case 'This Week':
      date.setDate(date.getDate() + 7) // Go to next week
      break
    case 'This Month':
      date.setMonth(date.getMonth() + 1) // Go to next month
      break
    case 'This Year':
      date.setFullYear(date.getFullYear() + 1) // Go to next year
      break
    case 'Last Week':
      date.setDate(date.getDate() + 7) // Go to the week after last week
      break
    case 'Last Month':
      date.setMonth(date.getMonth() + 1) // Go to the month after last month
      break
    default:
      break
  }

  return date
}

function previous() {
  const currentDate = filter.value.from
  let currentType

  if (filter.value.type === 'This Week' || filter.value.type === 'Last Week')
    currentType = 'This Week'
  else if (filter.value.type === 'This Month' || filter.value.type === 'Last Month')
    currentType = 'This Month'
  else
    currentType = filter.value.type

  const previousDate = getPreviousDate(currentDate, currentType)
  onChosenFilter(previousDate, currentType)
}

function next() {
  const currentDate = filter.value.from
  let currentType

  if (filter.value.type === 'This Week' || filter.value.type === 'Last Week')
    currentType = 'This Week'
  else if (filter.value.type === 'This Month' || filter.value.type === 'Last Month')
    currentType = 'This Month'
  else
    currentType = filter.value.type

  const nextDate = getNextDate(currentDate, currentType)
  onChosenFilter(nextDate, currentType)
}

function onChosenFilter(date, type) {
  const today = date ?? new Date()

  switch (type) {
    case 'All':
      transactionDateStore.updateFilter({
        type,
        from: new Date().setFullYear(1970, 0, 1),
        to: new Date().setFullYear(9999, 11, 31),
      })
      break

    case 'Today':
      transactionDateStore.updateFilter({
        type,
        from: new Date(today.setHours(0, 0, 0, 0)),
        to: new Date(today.setHours(23, 59, 59, 999)),
      })
      break

    case 'Yesterday': {
      const yesterday = new Date(today)
      yesterday.setDate(today.getDate() - 1)

      transactionDateStore.updateFilter({
        type,
        from: new Date(yesterday.setHours(0, 0, 0, 0)),
        to: new Date(yesterday.setHours(23, 59, 59, 999)),
      })
    } break

    case 'This Week': {
      const firstDayOfWeek = new Date(today)
      firstDayOfWeek.setDate(today.getDate() - today.getDay())

      transactionDateStore.updateFilter({
        type,
        from: new Date(firstDayOfWeek.setHours(0, 0, 0, 0)),
        to: new Date(new Date(firstDayOfWeek.setDate(firstDayOfWeek.getDate() + 6)).setHours(23, 59, 59, 999)),
      })
    } break

    case 'Last Week': {
      const firstDayOfLastWeek = new Date(today)
      firstDayOfLastWeek.setDate(today.getDate() - today.getDay() - 7)

      transactionDateStore.updateFilter({
        type,
        from: new Date(firstDayOfLastWeek.setHours(0, 0, 0, 0)),
        to: new Date(new Date(firstDayOfLastWeek.setDate(firstDayOfLastWeek.getDate() + 6)).setHours(23, 59, 59, 999)),
      })
    } break

    case 'This Month':
      transactionDateStore.updateFilter({
        type,
        from: new Date(today.getFullYear(), today.getMonth(), 1),
        to: new Date(new Date(today.getFullYear(), today.getMonth() + 1, 0).setHours(23, 59, 59, 999)),
      })
      break

    case 'Last Month': {
      const lastMonth = new Date(today)
      lastMonth.setMonth(today.getMonth() - 1)

      transactionDateStore.updateFilter({
        type,
        from: new Date(lastMonth.getFullYear(), lastMonth.getMonth(), 1),
        to: new Date(new Date(lastMonth.getFullYear(), lastMonth.getMonth() + 1, 0).setHours(23, 59, 59, 999)),
      })
    } break

    case 'This Year':
      transactionDateStore.updateFilter({
        type,
        from: new Date(today.getFullYear(), 0, 1),
        to: new Date(new Date(today.getFullYear(), 11, 31).setHours(23, 59, 59, 999)),
      })
      break

    case 'Last Year': {
      const lastYear = new Date(today)
      lastYear.setFullYear(today.getFullYear() - 1)

      transactionDateStore.updateFilter({
        type,
        from: new Date(lastYear.getFullYear(), 0, 1),
        to: new Date(new Date(lastYear.getFullYear(), 11, 31).setHours(23, 59, 59, 999)),
      })
    } break

    case 'Custom':
      if (filterDate.value.to == null || filterDate.value.from == null)
        return
      break

    default:
      return
  }
  isDialogVisible.value = false
}

function onFilterDateRange(filterRange) {
  if (filterRange.to != null && filterRange.from != null) {
    transactionDateStore.updateFilter({
      type: 'Custom',
      from: filterRange.from,
      to: new Date(new Date(filterRange.to).setHours(23, 59, 59, 999)),
    })
    isDialogVisible.value = false
  }
}
</script>

<template>
  <div id="month-rotator" class="month-rotator">
    <button v-if="filter.type !== 'Custom' && filter.type !== 'All'" aria-label="Previous period" class="custom-chip" @click="previous">
      <VIcon size="20" icon="tabler-chevron-left" />
    </button>

    <button type="button" class="current-date" @click="showFilterDialog">
      {{ currentMonth }}
      <VIcon size="20" icon="tabler-search" style="margin-left:10px" />
    </button>

    <button v-if="filter.type !== 'Custom' && filter.type !== 'All'" aria-label="Next period" class="custom-chip" @click="next">
      <VIcon size="20" icon="tabler-chevron-right" />
    </button>

    <VDialog
      :width="440" :model-value="isDialogVisible"
      no-click-animation persistent @update:model-value="onReset"
    >
      <!-- 👉 Dialog close btn -->
      <DialogCloseBtn @click="onReset" />

      <VCard>
        <!-- 👉 Title -->
        <VCardItem class="text-center">
          <VCardTitle class="text-h4">
            Date
          </VCardTitle>
        </VCardItem>

        <VCardText>
          <VForm ref="refPermissionForm">
            <VRow>
              <VCol cols="12">
                <VList class="card-list">
                  <VListItem v-for="(type, index) in filterCriteria.types" :key="type">
                    <VListItemTitle class="font-weight-medium" style="cursor:pointer; padding:10px;">
                      <div v-if="filterCriteria.types[index] !== 'Custom'" @click="onChosenFilter(null, type)">
                        {{ type }}
                      </div>
                      <div v-if="filterCriteria.types[index] === 'Custom'">
                        Custom
                        <div style="margin-top:10px;">
                          <DateRangePicker style @update:onchoosen="onFilterDateRange" />
                        </div>
                      </div>
                    </VListItemTitle>
                    <VDivider
                      v-if="index < filterCriteria.types.length - 1"
                      style="border-style: dashed;"
                    />
                  </VListItem>
                </VList>
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
      </VCard>
    </VDialog>
  </div>
</template>

<style scoped>
.custom-chip {min-height:44px;min-width:44px}
.current-date {
  cursor: pointer;
  font-size: 14px; min-height:44px;
  color: var(--green);
}

.month-rotator {
  display: flex;
  align-items: center;
  justify-content: center;
}

#month-rotator span {
  margin: 0 5px;
  font-weight: bold;
}
</style>
