<script setup>
import { VForm } from 'vuetify/components/VForm'
import { requiredValidator } from '@validators'
import { deletePaymentTypeService } from '@/services/PaymentTypeService'

const props = defineProps({
  paymentType: {
    type: Object,
    required: false,
    default: () => ({
      id: null,
      name: null,
      is_default: false,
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
  'update:paymentType',
])

const refPermissionForm = ref()

// Local state to manage paymentType (use a copy for local mutation)
const paymentType = ref({
  ...props.paymentType,
  is_default: Boolean(props.paymentType?.is_default),
})

function onSubmit() {
  refPermissionForm.value?.validate().then(({ valid: isValid }) => {
    if (isValid) {
      const response = {
        id: paymentType.value.id,
        name: paymentType.value.name,
        is_default: Boolean(paymentType.value.is_default),
      }
      emit('update:paymentType', response)
      emit('update:isDialogVisible', false)
      refPermissionForm.value?.reset()
    }
  })
}

async function onDelete() {
  const response = await deletePaymentTypeService(paymentType.value.id)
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
    width="480"
    :model-value="props.isDialogVisible"
    no-click-animation
    persistent
    @update:model-value="onReset"
  >
    <!-- 👉 Dialog close btn -->
    <DialogCloseBtn @click="onReset" />

    <VCard>
      <!-- 👉 Title -->
      <VCardItem class="text-center">
        <VCardTitle class="text-h4">
          {{ props.paymentType.mode }} Payment Type
        </VCardTitle>
      </VCardItem>

      <VCardText>
        <!-- 👉 Form -->
        <VForm ref="refPermissionForm" @submit.prevent="onSubmit">
          <VRow>
            <VCol cols="12">
              <AppTextField
                v-model="paymentType.name"
                placeholder="Enter payment type name"
                :rules="[requiredValidator]"
                autofocus
              />
            </VCol>

            <VCol cols="12">
              <label class="d-flex align-center justify-space-between gap-3">
                Set as default payment method
                <BudgetSwitch v-model="paymentType.is_default" />
              </label>
            </VCol>
          </VRow>

          <!-- 👉 Actions button -->
          <div class="d-flex align-center justify-center flex-wrap gap-3 mt-5">
            <VBtn type="submit">
              Save
            </VBtn>

            <VBtn
              v-if="paymentType.id != null"
              color="error" @click="onDelete"
            >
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
