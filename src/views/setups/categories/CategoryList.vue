<script setup>
import { VDataTableServer } from "vuetify/labs/VDataTable";
import { paginationMeta, paginateArray} from "@/helper/utils";
import { ref, onMounted } from "vue";
import { deleteCategoryService, upsertCategoryService, getAllCategoriesService } from "@/services/CategoryService"
import { IconCircleCheckFilled, IconCircleXFilled } from '@tabler/icons-vue'

const searchQuery = ref("")
const totalCategories = ref(0)
const dataTableCategories = ref([])
const firebaseCategories = ref([])
const isVisibleEditDialog = ref(false)
const addEditCategory = ref()

const options = ref({
  page: 1,
  itemsPerPage: 5,
  sortBy: [],
  groupBy: [],
  search: undefined,
});

const headers = [
  {
    title: "#",
    key: "no",
  },
  {
    title: "Description",
    key: "description",
  },
  {
    title: "Budget",
    key: "budget",
  },
  {
    title: "Type",
    key: "type",
  },
  {
    title: "Status",
    key: "status",
  },
  {
    title: "Actions",
    key: "actions",
    sortable: false,
  },
];

const router = useRouter();
const route = useRoute();

onMounted(() => {
  loadData()
});

// init
const loadData = async () => {
  await fetchCategories().then(() => getCategoryForDt());
}

// 👉 Fetching Categories
const fetchCategories = async () => {
  var response = await getAllCategoriesService()
  if(response.success){
    firebaseCategories.value = response.categories
  }else{
    router.replace(route.query.to ? String(route.query.to) : "/")
  }
}

const getCategoryForDt = () => {
  var filteredCategories = firebaseCategories.value.filter((c) => {
    return (
      c.description &&
      c.description.toLowerCase().includes(searchQuery.value.toLowerCase()))
    })
    .map((category, index) => ({
        no: index + 1, // Running number
        ...category
    }));

    const sort = JSON.parse(JSON.stringify(options.value.sortBy))
    if (sort.length) {
      if (sort[0]?.key === 'no') {
        filteredCategories = filteredCategories.sort((a, b) => {
          if (sort[0]?.order === 'asc')
            return a.no - b.no
          else
            return b.no - a.no
        })
      }
      if (sort[0]?.key === 'description') {
        filteredCategories = filteredCategories.sort((a, b) => {
          if (sort[0]?.order === 'asc')
            return a.description.localeCompare(b.description)
          else
            return b.description.localeCompare(a.description)
        })
      }
      if (sort[0]?.key === 'budget') {
        filteredCategories = filteredCategories.sort((a, b) => {
          if (sort[0]?.order === 'asc')
            return a.budget - b.budget
          else
            return b.budget - a.budget
        })
      }
      if (sort[0]?.key === 'type') {
        filteredCategories = filteredCategories.sort((a, b) => {
          if (sort[0]?.order === 'asc')
            return a.type.localeCompare(b.type)
          else
            return b.type.localeCompare(a.type)
        })
      }
      if (sort[0]?.key === 'status') {
        filteredCategories = filteredCategories.sort((a, b) => {
          if (sort[0]?.order === 'asc')
            return a.status.localeCompare(b.status)
          else
            return b.status.localeCompare(a.status)
        })
      }
    }

  totalCategories.value = filteredCategories.length;
  dataTableCategories.value = paginateArray(
    filteredCategories,
    options.value.itemsPerPage,
    options.value.page
  );
};

watch(() => options.value, getCategoryForDt, { deep: true });

watch(() => searchQuery.value, getCategoryForDt);

const resolveCategoryStatusVariant = stat => {
  const statLowerCase = stat.toLowerCase()

  if (statLowerCase === 'active')
    return 'success'
  if (statLowerCase === 'inactive')
    return 'error'
  
  return 'primary'
}

const resolveCategoryTypeVariant = stat => {
  const statLowerCase = stat.toLowerCase()

  if (statLowerCase === 'income')
    return 'success'
  if (statLowerCase === 'expense')
    return 'error'
  
  return 'primary'
}

//show AddEdit Category Dialog
const displayCategoryDialog = (item) => {
  isVisibleEditDialog.value = true;
  
  if(item){
    addEditCategory.value = {
      id: item.id,
      description: item.description,
      budget: Number(item.budget),
      type: item.type,
      isActive: item.status.toLowerCase() == 'active' ? true : false,
      mode: 'Edit'
    } 
  }
  else{
    addEditCategory.value = {
      id: '',
      description: '',
      budget: 0,
      type: 'Expense',
      isActive: true,
      mode: 'Add New',
    }
  }
}

const deleteCategory = async (category_id) => {
  await deleteCategoryService(category_id).then(r => loadData())
}

const updateCategory = async (newCategory) => {
  await upsertCategoryService(newCategory).then(r => loadData())
}
</script>

<template>
  <section>
    <VCard>
      <VCardText class="d-flex flex-wrap gap-4">
        <AppSelect
          :model-value="options.itemsPerPage"
          :items="[
            { value: 5, title: '5' },
            { value: 10, title: '10' },
            { value: 25, title: '25' },
            { value: 50, title: '50' },
            { value: 100, title: '100' },
            { value: -1, title: 'All' },
          ]"
          style="width: 5rem"
          @update:model-value="options.itemsPerPage = parseInt($event, 10)"
        />

        <VSpacer />

        <div class="d-flex align-center flex-wrap gap-4">
          <!-- 👉 Search  -->
          <AppTextField
            v-model="searchQuery"
            placeholder="Search Category"
            density="compact"
            style="width: 12.5rem"
          />
          <!-- Add category -->
          <VBtn @click="displayCategoryDialog()">Add New</VBtn>
        </div>
      </VCardText>

      <VDivider />

      <!-- SECTION datatable -->
      <VDataTableServer
        v-model:items-per-page="options.itemsPerPage"
        v-model:page="options.page"
        :items="dataTableCategories"
        :items-length="totalCategories"
        :headers="headers"
        class="text-no-wrap"
        @update:options="options = $event"
      >
        <!-- # -->
        <template #item.no="{ item }">
          {{ item.raw.no }}
        </template>

        <!-- Type -->
        <template #item.type="{ item }">
          <VChip
            label
            size="small"
            class="text-capitalize"
            :color="resolveCategoryTypeVariant(item.raw.type)"
          >
            {{ item.raw.type }}
          </VChip>
        </template>

        <!-- Status -->
        <template #item.status="{ item }">
          <IconCircleXFilled stroke={2} color="red" v-show="item.raw.status.toLowerCase() != 'active'" />
          <IconCircleCheckFilled stroke={2} color="green" v-show="item.raw.status.toLowerCase() == 'active'"/>
        </template>

        <template #bottom>
          <VDivider />
          <div
            class="d-flex align-center justify-sm-space-between justify-center flex-wrap gap-3 pa-5 pt-3"
          >
            <p class="text-sm text-disabled mb-0">
              {{ paginationMeta(options, totalCategories) }}
            </p>

            <VPagination
              v-model="options.page"
              :length="Math.ceil(totalCategories / options.itemsPerPage)"
              :total-visible="
                $vuetify.display.xs
                  ? 1
                  : Math.ceil(totalCategories / options.itemsPerPage)
              "
            >
              <template #prev="slotProps">
                <VBtn
                  variant="tonal"
                  color="default"
                  v-bind="slotProps"
                  :icon="false"
                >
                  Previous
                </VBtn>
              </template>

              <template #next="slotProps">
                <VBtn
                  variant="tonal"
                  color="default"
                  v-bind="slotProps"
                  :icon="false"
                >
                  Next
                </VBtn>
              </template>
            </VPagination>
          </div>
        </template>

        <!-- Actions -->
        <template #item.actions="{ item }">
          <IconBtn @click="displayCategoryDialog(item.raw)">
            <VIcon icon="tabler-edit" />
          </IconBtn>

          <IconBtn @click="deleteCategory(item.raw.id)">
            <VIcon icon="tabler-trash" />
          </IconBtn>

        </template>
      </VDataTableServer>
      <!-- SECTION -->
    </VCard>

    <AddEditCategoryDialog v-if="isVisibleEditDialog"
      v-model:is-dialog-visible="isVisibleEditDialog"
      :category="addEditCategory"
      @update:category="updateCategory"
    />
  </section>
</template>

<style lang="scss">
.text-capitalize {
  text-transform: capitalize;
}

.user-list-name:not(:hover) {
  color: rgba(var(--v-theme-on-background), var(--v-medium-emphasis-opacity));
}
</style>
