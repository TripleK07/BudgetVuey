<script setup>
import { VForm } from 'vuetify/components/VForm'
import { requiredValidator, positiveValueValidator } from '@validators'
import { deleteLedgerService } from '@/services/LedgerService'

const refPermissionForm = ref()
const confirmDialogVisible = ref()

const props = defineProps({
  ledger: {
    type: Object,
    required: false,
    default: () => ({
      id: '',
      name: '',
      description: '',
      mode: 'Add New',
    }),
  },
  isDialogVisible: {
    type: Boolean,
    required: true,
  },
})

// Local state to manage ledger (use a copy for local mutation)
const ledger = ref({ ...props.ledger })

const onSubmit = () => {
  refPermissionForm.value?.validate().then(({ valid: isValid }) => {
    if (isValid) {
      const response = {
        id: ledger.value.id,
        name: ledger.value.name,
        description: ledger.value.description,
      }

      emit('update:ledger', response)
      emit('update:isDialogVisible', false)
      refPermissionForm.value?.reset()
    }
  })
}

const onDelete = () => {
  confirmDialogVisible.value = true
}

const onConfirmation = async (response) => {
  if(response == true){
    var response = await deleteLedgerService(ledger.value.id)
    if (response.success) {
      emit('delete:ledger', {})
      emit('update:isDialogVisible', false)
    }
    emit('update:isDialogVisible', false)
  }
  confirmDialogVisible.value = false
}

const onReset = () => {
  emit('update:isDialogVisible', false)
  refPermissionForm.value?.reset()
}

const emit = defineEmits([
  'update:isDialogVisible',
  'update:ledger',
])

</script>

<template>
  <VDialog :width="$vuetify.display.smAndDown ? 'auto' : 900" :model-value="props.isDialogVisible"
    @update:model-value="onReset">
    <!-- 👉 Dialog close btn -->
    <DialogCloseBtn @click="onReset" />

    <VCard>
      <!-- 👉 Title -->
      <VCardItem class="text-center">
        <VCardTitle class="text-h4">
          {{ props.ledger.mode }} Ledger
        </VCardTitle>
      </VCardItem>
      
      <VCardText>
        <!-- 👉 Form -->
        <VForm ref="refPermissionForm" @submit.prevent="onSubmit">
          <VRow>
            <VCol cols="12">
              <AppTextField v-model="ledger.name" placeholder="Enter ledger name"
                :rules="[requiredValidator]" autofocus />
            </VCol>

            <VCol cols="12">
              <AppTextarea v-model="ledger.description" placeholder="Enter extra information" auto-grow />
            </VCol>
          </VRow>

          <!-- 👉 Actions button -->
          <div class="d-flex align-center justify-center gap-3 mt-5">
            <VBtn v-if="props.ledger.name !='Personal'" type='submit'>
              Submit
            </VBtn>

            <VBtn v-if="props.ledger.name !='Personal'" color="error" @click="onDelete">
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
  <ConfirmDialog 
    :isDialogVisible="confirmDialogVisible"
    confirmTitle="Deleted ledger successfully"
    confirmMsg="Your ledger and associated data have been successfully deleted."
    confirmationQuestion="Are you sure you want to delete? Deleting the ledger will also result in the loss of all your saved transaction data."
    cancelTitle="Deletion Process Cancelled"
    cancelMsg="The deletion process has been cancelled. Your data remains safe with us."
    @confirm="onConfirmation"></ConfirmDialog>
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
