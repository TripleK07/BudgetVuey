<script setup>
import { VForm } from 'vuetify/components/VForm'
import { requiredValidator } from '@validators'
import { deleteLedgerService } from '@/services/LedgerService'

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
const emit = defineEmits([
  'deleted',
  'update:isDialogVisible',
  'update:ledger',
])
const refPermissionForm = ref()
const confirmDialogVisible = ref(false)
const deleting = ref(false)
const deleteFailed = ref(false)

// Local state to manage ledger (use a copy for local mutation)
const ledger = ref({ ...props.ledger })

function onSubmit() {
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

function onDelete() {
  deleteFailed.value = false
  confirmDialogVisible.value = true
}

async function onConfirmation() {
  if (deleting.value)
    return

  deleting.value = true
  deleteFailed.value = false
  const response = await deleteLedgerService(ledger.value.id)

  deleting.value = false
  if (!response?.success) {
    deleteFailed.value = true
    return
  }

  confirmDialogVisible.value = false
  emit('deleted')
  emit('update:isDialogVisible', false)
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
          {{ props.ledger.mode }} Ledger
        </VCardTitle>
      </VCardItem>

      <VCardText>
        <!-- 👉 Form -->
        <VForm ref="refPermissionForm" @submit.prevent="onSubmit">
          <VRow>
            <VCol cols="12">
              <AppTextField
                v-model="ledger.name" placeholder="Enter ledger name"
                :rules="[requiredValidator]" autofocus
              />
            </VCol>

            <VCol cols="12">
              <AppTextarea v-model="ledger.description" placeholder="Enter extra information" auto-grow />
            </VCol>
          </VRow>

          <!-- 👉 Actions button -->
          <div class="d-flex align-center justify-center flex-wrap gap-3 mt-5">
            <VBtn v-if="props.ledger.name !== 'Personal'" type="submit">
              Save
            </VBtn>

            <VBtn v-if="props.ledger.name !== 'Personal'" color="error" @click="onDelete">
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
  <VDialog v-model="confirmDialogVisible" max-width="420" :persistent="deleting" aria-labelledby="delete-title">
    <VCard class="pa-5 pa-sm-6">
      <VAvatar color="primary" variant="tonal" size="44" class="mb-4">
        <VIcon icon="tabler-trash" />
      </VAvatar>
      <h2 id="delete-title" class="text-h5 mb-2">
        Delete ledger?
      </h2>
      <p class="text-body-1" style="overflow-wrap: anywhere">
        You’ll lose access to transactions in <strong>{{ ledger.name }}</strong>. This can’t be undone.
      </p>
      <p v-if="deleteFailed" role="alert" class="text-error">
        Couldn’t delete the ledger. Please try again.
      </p>
      <div class="d-flex flex-column-reverse flex-sm-row justify-sm-end gap-2 mt-3">
        <VBtn variant="tonal" color="primary" :disabled="deleting" @click="confirmDialogVisible = false">
          Cancel
        </VBtn>
        <VBtn color="error" :loading="deleting" @click="onConfirmation">
          Delete ledger
        </VBtn>
      </div>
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
