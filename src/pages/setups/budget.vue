<script setup>
import { getAllBudgetsService, upsertBudgetService } from '@/services/BudgetService'
import { formattedDateMMMYYYY, formattedMoney } from '@/helper/format'
import { useUserDataStore } from '@/stores/userDataStore'

const userStore = useUserDataStore()

const budgets = ref()
const budget = ref()
const isVisibleEditDialog = ref()

watch(userStore.ledger, () => {
  loadData()
}, { deep: true });

onBeforeMount(() => {
  loadData()
})

const showBudgetDialog = (item) => {
  isVisibleEditDialog.value = true;
  
  if(item){
    budget.value = {
      id: item.id,
      date: item.date,
      amount: Number(item.amount),
      mode: 'Edit'
    } 
  }
  else{
    budget.value = {
      id: null,
      date: new Date(),
      amount: 0,
      mode: 'Add New',
    }
  }
}

const loadData = async () => {
  var response = await getAllBudgetsService()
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

const updateBudget = async (newBudget) => {
  await upsertBudgetService(newBudget).then(r => loadData())
}
</script>

<template>
  <VCard title="Budgets" subtitle="Organize your budget for better insights.">
    <template #append>
      <div class="mt-n2">
        <v-btn icon="mdi-plus" size="28" @click="showBudgetDialog()"></v-btn>
      </div>
    </template>

    <VCardText>
      <VList class="card-list">
        <template v-for="(budget, index) in budgets" :key="budget.id" >
        <VListItem @click="showBudgetDialog(budget)">
          <template #prepend>
            <VAvatar size="35" color="primary" variant="tonal" rounded>
              <VIcon icon="tabler-pig-money" />
            </VAvatar>
          </template>

          <VListItemTitle class="font-weight-medium">
            {{ formattedDateMMMYYYY(budget.date) }}
          </VListItemTitle>

          <template #append>
            <div class="d-flex align-center">
              <span>{{ formattedMoney(budget.amount) }}</span>
            </div>
          </template>
        </VListItem>
        <VDivider v-if="index < budgets.length - 1" style="border-style: dashed; margin: 10px 0px;"/>
      </template>
      </VList>
    </VCardText>
    <AddEditBudgetDialog v-if="isVisibleEditDialog" v-model:isDialogVisible="isVisibleEditDialog" :budget="budget"
      @update:budget="updateBudget" @delete:budget="loadData" />
  </VCard>
</template> 
