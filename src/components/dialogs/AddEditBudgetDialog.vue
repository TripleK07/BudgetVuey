<script setup>
import { VForm } from 'vuetify/components/VForm'
import { positiveValueValidator, requiredValidator } from '@validators'
import { positiveAmountRule } from '@/helper/format'
import { deleteBudgetService, upsertBudgetService } from '@/services/BudgetService'
import MonthYearPicker from '@/views/datepickers/MonthYearPicker.vue'

const props = defineProps({
  budgets: { type: Array, required: true },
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

const emit = defineEmits([
  'deleted',
  'update:isDialogVisible',
  'saved',
])

const refPermissionForm = ref()

// Local state to manage budget (use a copy for local mutation)
const budget = ref({ ...props.budget })

const busy = ref(false)
const error = ref('')

async function onSubmit() {
  if (busy.value)
    return
  busy.value = true
  error.value = ''
  try {
    const { valid } = await refPermissionForm.value.validate()
    if (!valid)
      return
    const { id, date, amount } = budget.value
    if (props.budgets.some(item => item.id !== id
      && item.date.getFullYear() === date.getFullYear()
      && item.date.getMonth() === date.getMonth())) {
      error.value = 'A budget already exists for this month. Edit that budget or choose another month.'
      return
    }
    const result = await upsertBudgetService({ id, date, amount: Number(amount) })
    if (!result.success) {
      error.value = result.message
      return
    }
    emit('saved')
    emit('update:isDialogVisible', false)
  }
  finally {
    busy.value = false
  }
}

async function onDelete() {
  busy.value = true
  const response = await deleteBudgetService(budget.value.id)
  busy.value = false
  if (!response?.success) {
    error.value = 'Couldn’t delete the budget. Please try again.'
  }
  else {
    emit('deleted')
    emit('update:isDialogVisible', false)
  }
}

function onReset() {
  if (busy.value)
    return
  emit('update:isDialogVisible', false)
  refPermissionForm.value?.reset()
}
</script>

<template>
  <VDialog
    width="480" :model-value="props.isDialogVisible"
    no-click-animation persistent @update:model-value="onReset"
  >
    <!-- 👉 Dialog close btn -->
    <DialogCloseBtn @click="onReset" />

    <VCard>
      <!-- 👉 Title -->
      <VCardItem class="text-center">
        <VCardTitle class="text-h4">
          {{ props.budget.mode }} Budget
        </VCardTitle>
      </VCardItem>

      <VCardText>
        <!-- 👉 Form -->
        <VForm ref="refPermissionForm" :disabled="busy" @submit.prevent="onSubmit">
          <VRow :inert="busy || undefined">
            <VCol cols="12">
              <MonthYearPicker v-model="budget.date" />
            </VCol>
            <VCol cols="12">
              <VTextField
                v-model="budget.amount" type="number" min="0" :rules="[requiredValidator, positiveValueValidator, positiveAmountRule]" label="Enter targeted amount"
              />
            </VCol>
          </VRow>

          <p v-if="error" role="alert" class="cost mt-3">
            {{ error }}
          </p>
          <div class="d-flex align-center justify-center flex-wrap gap-3 mt-5">
            <VBtn type="submit">
              Save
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
