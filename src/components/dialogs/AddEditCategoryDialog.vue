<script setup>
import { VForm } from 'vuetify/components/VForm'
import { positiveValueValidator, requiredValidator } from '@validators'
import { positiveAmountRule } from '@/helper/format'
import { deleteCategoryService } from '@/services/CategoryService'

const props = defineProps({
  category: {
    type: Object,
    required: false,
    default: () => ({
      id: '',
      description: '',
      budget: 0,
      type: 'Expense',
      mode: 'Add New',
    }),
  },
  isDialogVisible: {
    type: Boolean,
    required: true,
  },
})

const emit = defineEmits([
  'deleted',
  'update:isDialogVisible',
  'update:category',
])

const refPermissionForm = ref()

// Local state to manage category (use a copy for local mutation)
const category = ref({ ...props.category })

function onSubmit() {
  refPermissionForm.value?.validate().then(({ valid: isValid }) => {
    if (isValid) {
      if (category.value.type.toLowerCase() !== 'expense')
        category.value.budget = 0

      const response = {
        id: category.value.id,
        description: category.value.description,
        budget: Number(category.value.budget),
        type: category.value.type,
      }

      emit('update:category', response)
      emit('update:isDialogVisible', false)
      refPermissionForm.value?.reset()
    }
  })
}

async function onDelete() {
  const response = await deleteCategoryService(category.value.id)
  if (response.success) {
    emit('deleted')
    emit('update:isDialogVisible', false)
  }
}

function onReset() {
  emit('update:isDialogVisible', false)
  refPermissionForm.value?.reset()
}
</script>

<template>
  <VDialog
    width="480" :model-value="props.isDialogVisible"
    @update:model-value="onReset"
  >
    <!-- 👉 Dialog close btn -->
    <DialogCloseBtn @click="onReset" />

    <VCard>
      <!-- 👉 Title -->
      <VCardItem class="text-center">
        <VCardTitle class="text-h4">
          {{ props.category.mode }} Category
        </VCardTitle>
      </VCardItem>

      <VCardText>
        <!-- 👉 Form -->
        <VForm ref="refPermissionForm" @submit.prevent="onSubmit">
          <VRow>
            <VCol cols="12">
              <AppTextField
                v-model="category.description" placeholder="Enter category description"
                :rules="[requiredValidator]" autofocus
              />
            </VCol>

            <VCol cols="12">
              <AppSelect
                v-model="category.type" :items="['Expense', 'Income']" :rules="[requiredValidator]"
                class="text-capitalize" placeholder="Choose category type"
              />
            </Vcol>

            <VCol v-if="category.type?.toLowerCase() === 'expense'" cols="12">
              <VTextField
                v-model="category.budget" type="number" min="0" :rules="[requiredValidator, positiveValueValidator, positiveAmountRule]" label="Budget of the category"
              />
            </VCol>
          </VRow>

          <!-- 👉 Actions button -->
          <div class="d-flex align-center justify-center flex-wrap gap-3 mt-5">
            <VBtn type="submit">
              Save
            </VBtn>

            <VBtn v-if="category.id != null" color="error" @click="onDelete">
              Delete
            </VBtn>

            <VBtn color="secondary" variant="tonal" @click="onReset">
              Cancel
            </VBtn>
          </div>
        </VForm>
      </VCardText>
    </VCard>
  </VDialog>
</template>

<style lang="scss">
.permission-table {
  td {
    border-block-end: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
    padding-block: 0.5rem;

    .v-checkbox {
      min-inline-size: 4.75rem;
    }

    &:not(:first-child) {
      padding-inline: 0.5rem;
    }

    .v-label {
      white-space: nowrap;
    }
  }
}
</style>
