<script setup>
import { getAllBudgetsService } from '@/services/BudgetService'
import { formattedDateMMMYYYY, formattedMoney } from '@/helper/format'
import { useUserDataStore } from '@/stores/userDataStore'

const userStore = useUserDataStore()

const budgets = ref()
const budget = ref()
const isVisibleEditDialog = ref()

const failed = ref(false)
let request = 0

watch([() => userStore.user.id, () => userStore.ledger.id], () => {
  isVisibleEditDialog.value = false
  budgets.value = undefined
  loadData()
}, { immediate: true })

function showBudgetDialog(item) {
  isVisibleEditDialog.value = true

  if (item) {
    budget.value = {
      id: item.id,
      date: item.date,
      amount: Number(item.amount),
      mode: 'Edit',
    }
  }
  else {
    budget.value = {
      id: null,
      date: new Date(),
      amount: 0,
      mode: 'Add New',
    }
  }
}

async function loadData() {
  const current = ++request
  failed.value = false
  const response = await getAllBudgetsService()
  if (current !== request)
    return
  failed.value = !response.success
  budgets.value = response.budgets
}
</script>

<template>
  <VCard title="Budgets" subtitle="Organize your budget for better insights.">
    <template #append>
      <div class="mt-n2">
        <v-btn icon="tabler-plus" aria-label="Add budget" size="44" @click="showBudgetDialog()" />
      </div>
    </template>

    <VCardText>
      <div v-if="failed" role="alert">
        Couldn’t load budgets for {{ userStore.ledger.name }}.
        <VBtn variant="text" @click="loadData">
          Retry
        </VBtn>
      </div>
      <VProgressLinear v-else-if="!budgets" indeterminate aria-label="Loading budgets" />
      <p v-else-if="!budgets.length">
        No budgets found in {{ userStore.ledger.name }}.
      </p>
      <VList v-else class="card-list">
        <template v-for="(item, index) in budgets" :key="item.id">
          <VListItem @click="showBudgetDialog(item)">
            <template #prepend>
              <VAvatar size="35" color="primary" variant="tonal" rounded>
                <VIcon icon="tabler-pig-money" />
              </VAvatar>
            </template>

            <VListItemTitle class="font-weight-medium">
              {{ formattedDateMMMYYYY(item.date) }}
            </VListItemTitle>

            <template #append>
              <div class="d-flex align-center">
                <span>{{ formattedMoney(item.amount) }}</span>
              </div>
            </template>
          </VListItem>
          <VDivider v-if="index < budgets.length - 1" style="border-style: dashed; margin: 10px 0px;" />
        </template>
      </VList>
    </VCardText>
    <AddEditBudgetDialog
      v-if="isVisibleEditDialog" v-model:is-dialog-visible="isVisibleEditDialog" :budget="budget"
      :budgets="budgets || []" @saved="loadData" @deleted="loadData"
    />
  </VCard>
</template>
