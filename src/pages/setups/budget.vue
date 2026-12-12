<script setup>
import { getAllBudgetsService } from '@/services/BudgetService'
import { formattedDateMMMYYYY, formattedMoney } from '@/helper/format'
import { useUserDataStore } from '@/stores/userDataStore'

const userStore = useUserDataStore()

const budgets = ref()
const budget = ref()
const isVisibleEditDialog = ref()

watch(userStore.ledger, () => {
  isVisibleEditDialog.value = false
  loadData()
}, { deep: true })

onBeforeMount(() => {
  loadData()
})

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
  const response = await getAllBudgetsService()
  if (response.success) {
    budgets.value = response.budgets.map((data) => {
      return {
        id: data.id,
        date: new Date(data.date.seconds * 1000),
        amount: data.amount,
      }
    })
  }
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
      <VList class="card-list">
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
