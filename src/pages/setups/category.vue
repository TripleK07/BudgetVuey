<script setup>
import { upsertCategoryService, getAllCategoriesService } from "@/services/CategoryService"
import { formattedDate, formattedMoney } from '@/helper/format.js'
import { useUserDataStore } from '@/stores/userDataStore'

const userStore = useUserDataStore()

const categories = ref();
const category = ref();
const isVisibleEditDialog = ref(false)

watch(userStore.ledger, () => {
  loadData()
}, { deep: true });

onBeforeMount(() => {
  loadData()
})

const showCategoryDialog = (item) => {
  isVisibleEditDialog.value = true;
  
  if(item){
    category.value = {
      id: item.id,
      description: item.description,
      budget: Number(item.budget),
      type: item.type,
      mode: 'Edit'
    } 
  }
  else{
    category.value = {
      id: null,
      description: '',
      budget: 0,
      type: 'Expense',
      mode: 'Add New',
    }
  }
}

const loadData = async () => {
  var response = await getAllCategoriesService()
  if (response.success) {
    categories.value = response.categories
  }
}

const updatecategory = async (newCategory) => {
  await upsertCategoryService(newCategory).then(r => loadData())
}
</script>

<template>
 
  <VCard title="Categories" subtitle="Organize your categories for better insights.">
    <template #append>
      <div class="mt-n2">
        <v-btn icon="mdi-plus" size="28" @click="showCategoryDialog()"></v-btn>
      </div>
    </template>

    <VCardText>
      <VList class="card-list">
        <template v-for="(category, index) in categories" :key="category.id" >
        <VListItem @click="showCategoryDialog(category)">
          <template #prepend>
            <VAvatar size="35" color="primary" variant="tonal" rounded>
              <VIcon icon="tabler-category-plus" />
            </VAvatar>
          </template>

          <VListItemTitle class="font-weight-medium d-flex align-center">
            <span class="me-2">{{ category.description }}</span>
            <v-chip-group>
              <v-chip :class="`${category.type.toLowerCase() == 'income' ? 'text-success' : 'text-error'} me-2`">
                {{ category.type }}
              </v-chip>
            </v-chip-group>
          </VListItemTitle>

          <!-- <VListItemTitle class="font-weight-medium">
            {{ category.description }} 
          </VListItemTitle>

          <v-chip-group>
              <v-chip :class="`${category.type.toLowerCase() == 'income' ? 'text-success' : 'text-error'} me-2`"> {{ category.type }} </v-chip>
          </v-chip-group> -->

          <template #append>
            <div class="d-flex align-center">
              <span>{{ formattedMoney(category.budget) }}</span>
            </div>
          </template>
        </VListItem>
        <VDivider v-if="index < categories.length - 1" style="border-style: dashed; margin: 10px 0px;"/>
      </template>
      </VList>
    </VCardText>
    <AddEditCategoryDialog v-if="isVisibleEditDialog" v-model:isDialogVisible="isVisibleEditDialog" :category="category"
      @update:category="updatecategory" @delete:category="loadData" />
  </VCard>
</template>