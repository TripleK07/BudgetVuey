<script setup>
import { VForm } from 'vuetify/components/VForm'
import { requiredValidator, positiveValueValidator } from '@validators'
import { deleteCategoryService } from '@/services/CategoryService'

const refPermissionForm = ref()

const props = defineProps({
  category: {
    type: Object,
    required: false,
    default: () => ({
      id: '',
      description: '',
      budget: 0,
      type: 'Expense',
      status: 'Active',
      mode: 'Add New',
    }),
  },
  isDialogVisible: {
    type: Boolean,
    required: true,
  },
})

// Local state to manage category (use a copy for local mutation)
const category = ref({ ...props.category })

const onSubmit = () => {
  refPermissionForm.value?.validate().then(({ valid: isValid }) => {
    if (isValid)
      {
        const response = {
          id: category.value.id,
          description: category.value.description,
          budget: Number(category.value.budget),
          type: category.value.type,
          status: category.value.isActive,
        }

        emit('update:category', response)
        emit('update:isDialogVisible', false)
        refPermissionForm.value?.reset()
      }
  })
}

const onDelete = async () => {
  var response = await deleteCategoryService(category.value.id)
    if(response.success){
      emit('delete:category', {})
      emit('update:isDialogVisible', false)
    }
}

const onReset = () => {
  emit('update:isDialogVisible', false)
  refPermissionForm.value?.reset()
}

const emit = defineEmits([
  'update:isDialogVisible',
  'update:category',
])

</script>

<template>
  <VDialog
    :width="$vuetify.display.smAndDown ? 'auto' : 900"
    :model-value="props.isDialogVisible"
    @update:model-value="onReset"
  >
    <!-- 👉 Dialog close btn -->
    <DialogCloseBtn @click="onReset" />

    <VCard class="pa-sm-8 pa-5">
      <!-- 👉 Title -->
      <VCardItem class="text-center">
        <VCardTitle class="text-h4 mb-3">
          {{ props.category.mode }} Category
        </VCardTitle>
        <p class="text-base mb-0">
          Fill in the category detail information
        </p>
      </VCardItem>

      <VCardText class="mt-6">
        <!-- 👉 Form -->
        <VForm ref="refPermissionForm" @submit.prevent="onSubmit">
          <VRow>
            <VCol cols="12">
              <AppTextField
                v-model="category.description"
                placeholder="Enter category description" 
                :rules="[requiredValidator]"
                autofocus
              />
            </VCol>

            <VCol cols="12">
                <AppSelect
                  v-model="category.type"
                  :items="['Expense','Income']"
                  :rules="[requiredValidator]"
                  class="text-capitalize"
                  placeholder="Choose category type"
                />
            </Vcol>

            <VCol cols="12">
              <VTextField
                v-model="category.budget"
                type="number"
                :rules="[requiredValidator, positiveValueValidator]"
                label="Budget of the category"
              />
            </VCol>

            <VCol cols="12">
              <VCheckbox
                v-model="category.status"
                true-value="Active"
                false-value="Inactive"
                label="Active"
              />
            </VCol>
          </VRow>

          <!-- 👉 Actions button -->
          <div class="d-flex align-center justify-center gap-3 mt-6">
            <VBtn type='submit'>
              Submit
            </VBtn>

            <VBtn v-if="category.id!=null" 
            color="error" @click="onDelete">
              Delete
            </VBtn>

            <VBtn
              color="secondary"
              variant="tonal"
              @click="onReset"
            >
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
