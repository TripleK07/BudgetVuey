<script setup>
import { getAllCategoriesService, upsertCategoryService } from '@/services/CategoryService'
import { formattedMoney } from '@/helper/format.js'
import { useUserDataStore } from '@/stores/userDataStore'

const userStore = useUserDataStore()

const categories = ref()
const category = ref()
const isVisibleEditDialog = ref(false)

watch(userStore.ledger, () => {
  loadData()
}, { deep: true })

onBeforeMount(() => {
  loadData()
})

function showCategoryDialog(item) {
  isVisibleEditDialog.value = true

  if (item) {
    category.value = {
      id: item.id,
      description: item.description,
      budget: Number(item.budget),
      type: item.type,
      mode: 'Edit',
    }
  }
  else {
    category.value = {
      id: null,
      description: '',
      budget: 0,
      type: 'Expense',
      mode: 'Add New',
    }
  }
}

async function loadData() {
  const response = await getAllCategoriesService()
  if (response.success)
    categories.value = response.categories
}

async function updatecategory(newCategory) {
  await upsertCategoryService(newCategory).then(loadData)
}
</script>

<template>
  <VCard title="Categories" subtitle="Organize your categories for better insights.">
    <template #append>
      <div class="mt-n2">
        <v-btn icon="tabler-plus" aria-label="Add category" size="44" @click="showCategoryDialog()" />
      </div>
    </template>

    <VCardText>
      <VList class="card-list">
        <template v-for="(item, index) in categories" :key="item.id">
          <VListItem @click="showCategoryDialog(item)">
            <template #prepend>
              <VAvatar size="35" color="primary" variant="tonal" rounded>
                <VIcon icon="tabler-tag" />
              </VAvatar>
            </template>

            <VListItemTitle class="category-title font-weight-medium">
              <span>{{ item.description }}</span>
              <VChip :color="item.type.toLowerCase() === 'income' ? 'success' : 'error'" size="small">
                {{ item.type }}
              </VChip>
            </VListItemTitle>

            <template #append>
              <div class="d-flex align-center">
                <span>{{ formattedMoney(item.budget) }}</span>
              </div>
            </template>
          </VListItem>
          <VDivider v-if="index < categories.length - 1" style="border-style: dashed; margin: 10px 0px;" />
        </template>
      </VList>
    </VCardText>
    <AddEditCategoryDialog
      v-if="isVisibleEditDialog" v-model:is-dialog-visible="isVisibleEditDialog" :category="category"
      @update:category="updatecategory" @deleted="loadData"
    />
  </VCard>
</template>

<style scoped>
.category-title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 8px;
  padding-inline-end: 8px;
  white-space: normal;
  overflow-wrap: anywhere;
}
</style>
