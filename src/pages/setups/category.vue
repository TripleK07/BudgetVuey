<script setup>
import CategoryList from '@/views/setups/categories/CategoryList.vue'
import { upsertCategoryService, getAllCategoriesService } from "@/services/CategoryService"
import { formattedDate, formattedMoney } from '@/helper/format.js'

const categories = ref();
const category = ref();
const isVisibleEditDialog = ref(false)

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
      status: item.status,
      mode: 'Edit'
    } 
  }
  else{
    category.value = {
      id: '',
      description: '',
      budget: 0,
      type: 'Expense',
      status: 'Active',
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
      <div class="mt-n4 me-n2">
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

          <VListItemTitle class="font-weight-medium">
            {{ category.description }}
          </VListItemTitle>

          <VListItemSubtitle class="text-disabled">
            <v-chip-group>
              <v-chip :class="`${category.type.toLowerCase() == 'income' ? 'text-success' : 'text-error'} me-2`"> {{ category.type }} </v-chip>
              <v-chip :class="`${category.status.toLowerCase() == 'active' ? 'text-success' : 'text-error'} me-2`"> {{ category.status }} </v-chip>
            </v-chip-group>
          </VListItemSubtitle>

          <template #append>
            <div class="d-flex align-center">
              <span>{{ formattedMoney(category.budget) }}</span>
            </div>
          </template>
        </VListItem>
        <VDivider v-if="index < categories.length - 1" style="border-style: dashed; margin: 10px 0px 10px 0px;"/>
      </template>
      </VList>
    </VCardText>
    <AddEditCategoryDialog v-if="isVisibleEditDialog" v-model:isDialogVisible="isVisibleEditDialog" :category="category"
      @update:category="updatecategory" @delete:category="loadData" />
  </VCard>
</template>

 <!-- <VRow>
      <VCol cols="12">
        <h4 class="text-h4 mb-6">
          Category List
        </h4>
        <p class="mb-0">
          Organize your categories to gain better insights into your transactions.
        </p>
      </VCol>

      <VCol cols="12">
        <CategoryList />
      </VCol>
  </VRow> -->