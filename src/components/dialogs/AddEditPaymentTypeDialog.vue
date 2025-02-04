<script setup>
import { VForm } from 'vuetify/components/VForm'
import { requiredValidator } from '@validators'
import { deletePaymentTypeService } from '@/services/PaymentTypeService'

const refPermissionForm = ref()

const props = defineProps({
  paymentType: {
    type: Object,
    required: false,
    default: () => ({
      id: null,
      name: null,
      description: null,
      status: 'Active',
      mode: 'Add New',
    }),
  },
  isDialogVisible: {
    type: Boolean,
    required: true,
  },
})

const isActive = computed({
  get(){
    return props.paymentType.status.toLowerCase() === 'active'
  },
  set(value){
    props.paymentType.status = value ? 'Active' : 'Inactive'
  }
})

// Local state to manage paymentType (use a copy for local mutation)
const paymentType = ref({ ...props.paymentType })

const onSubmit = () => {
  refPermissionForm.value?.validate().then(({ valid: isValid }) => {
    if (isValid)
      {
        const response = {
          id: paymentType.value.id,
          name: paymentType.value.name,
          description: paymentType.value.description,
          status: paymentType.value.status,
        }
        console.log(response)
        emit('update:paymentType', response)
        emit('update:isDialogVisible', false)
        refPermissionForm.value?.reset()
      }
  })
}

const onDelete = async () => {
  var response = await deletePaymentTypeService(paymentType.value.id)
    if(response.success){
      emit('delete:paymentType', {})
      emit('update:isDialogVisible', false)
    }
}

const onReset = () => {
  emit('update:isDialogVisible', false)
  refPermissionForm.value?.reset()
}

const emit = defineEmits([
  'update:isDialogVisible',
  'update:paymentType',
])

</script>

<template>
  <VDialog
    :width="$vuetify.display.smAndDown ? 'auto' : 900"
    :model-value="props.isDialogVisible"
    @update:model-value="onReset"
    no-click-animation
    persistent
  >
    <!-- 👉 Dialog close btn -->
    <DialogCloseBtn @click="onReset" />

    <VCard class="pa-sm-8 pa-5">
      <!-- 👉 Title -->
      <VCardItem class="text-center">
        <VCardTitle class="text-h4 mb-3">
          {{ props.paymentType.mode }} Payment Type
        </VCardTitle>
        <p class="text-base mb-0">
          Fill the detail payment type information
        </p>
      </VCardItem>

      <VCardText class="mt-6">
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
              <AppTextarea
                  v-model="paymentType.description"
                  placeholder="Enter extra information"
                  auto-grow
                />
            </VCol>

            <VCol cols="12">
              <VCheckbox
                v-model="paymentType.status"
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

            <VBtn v-if="paymentType.id!=null" 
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
