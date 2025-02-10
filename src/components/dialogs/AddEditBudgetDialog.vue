<script setup>
import { VForm } from 'vuetify/components/VForm'
import { requiredValidator, positiveValueValidator } from '@validators'
import { deleteBudgetService } from '@/services/BudgetService'
import MonthYearPicker from '@/views/datepickers/MonthYearPicker.vue'

const refPermissionForm = ref()

const props = defineProps({
  budget: {
    type: Object,
    required: false,
    default: () => ({
      id: null,
      date: new Date(),
      amount: 0,
      mode: 'Add New',
    }),
  },
  isDialogVisible: {
    type: Boolean,
    required: true,
  },
})

// Local state to manage budget (use a copy for local mutation)
const budget = ref({ ...props.budget })

const onSubmit = () => {
  refPermissionForm.value?.validate().then(({ valid: isValid }) => {
    if (isValid) {
      const response = {
        id: budget.value.id,
        date: budget.value.date,
        amount: Number(budget.value.amount)
      }

      emit('update:budget', response)
      emit('update:isDialogVisible', false)
      refPermissionForm.value?.reset()
    }
  })
}

const onDelete = async () => {
  var response = await deleteBudgetService(budget.value.id)
  if (response.success) {
    emit('delete:budget', {})
    emit('update:isDialogVisible', false)
  }
}

const onReset = () => {
  emit('update:isDialogVisible', false)
  refPermissionForm.value?.reset()
}

const emit = defineEmits([
  'update:isDialogVisible',
  'update:budget',
])

</script>

<template>
  <VDialog :width="$vuetify.display.smAndDown ? 'auto' : 900" :model-value="props.isDialogVisible"
    @update:model-value="onReset" no-click-animation persistent>
    <!-- 👉 Dialog close btn -->
    <DialogCloseBtn @click="onReset" />

    <VCard class="pa-sm-8 pa-5">
      <!-- 👉 Title -->
      <VCardItem class="text-center">
        <VCardTitle class="text-h4 mb-3">
          {{ props.budget.mode }} Budget
        </VCardTitle>
      </VCardItem>

      <VCardText class="mt-6">
        <!-- 👉 Form -->
        <VForm ref="refPermissionForm" @submit.prevent="onSubmit">
          <VRow>
            <VCol cols="12">
              <MonthYearPicker v-model="budget.date" />
            </VCol>
            <VCol cols="12">
              <VTextField v-model="budget.amount" type="number"
                :rules="[requiredValidator, positiveValueValidator]" label="Enter targeted amount" />
            </VCol>
          </VRow>

          <!-- 👉 Actions button -->
          <div class="d-flex align-center justify-center gap-3 mt-6">
            <VBtn type='submit'>
              Submit
            </VBtn>

            <VBtn v-if="budget.id != null" color="error" @click="onDelete">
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
