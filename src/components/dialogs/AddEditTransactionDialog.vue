<script setup>
import { VForm } from 'vuetify/components/VForm'
import { requiredValidator, positiveValueValidator } from '@validators'
import { getAllCategoriesService } from '@/services/CategoryService'
import { getAllPaymentTypesService } from '@/services/PaymentTypeService'
import { deleteTransactionService, getTotalAmtByCategory } from '@/services/TransactionService'
import { formattedDate } from '@/helper/format.js'
import { getStartAndEndOfMonth } from '@/helper/utils.js'

const refPermissionForm = ref()
const categories = ref()
const paymentTypes = ref()
//const transactionByCategory = ref()
const limitToSpend = ref()

const props = defineProps({
  transaction: {
    type: Object,
    required: false,
    default: () => ({
      id: null,
      description: '',
      date: new Date(),
      amount: 0,
      payment_type_id: null,
      payment_type_name: null,
      category_id: null,
      category_description: '',
      category_type: '',
      mode: 'Add New',
      remark: ''
    }),
  },
  isDialogVisible: {
    type: Boolean,
    required: true,
  },
})

onBeforeMount(() => {
  loadData()
});

const loadData = async () => {
  var response = await getAllCategoriesService()
  if (response.success) {
    categories.value = response.categories
  }

  response = await getAllPaymentTypesService()
  if (response.success) {
    paymentTypes.value = response.PaymentType
  }
}

// Local state to manage transaction (use a copy for local mutation)
const transaction = ref({ ...props.transaction })

const onSubmit = () => {
  refPermissionForm.value?.validate().then(({ valid: isValid }) => {
    if (isValid) {
      var selectedCategory = categories.value.find(category => category.id === transaction.value.category_id)
      var selectedPaymentType = paymentTypes.value.find(type => type.id === transaction.value.payment_type_id)

      const response = {
        id: transaction.value.id,
        description: transaction.value.description,
        date: new Date(transaction.value.date),
        amount: Number(transaction.value.amount),
        payment_type_id: transaction.value.payment_type_id,
        payment_type_name: selectedPaymentType.name,
        category_id: selectedCategory.id,
        category_description: selectedCategory.description,
        category_type: selectedCategory.type,
        remark: transaction.value.remark,
      }

      console.log(response)
      emit('update:transaction', response)
      emit('update:isDialogVisible', false)
      refPermissionForm.value?.reset()
    }
  })
}

const onDelete = async () => {
  var response = await deleteTransactionService(transaction.value.id)
  if (response.success) {
    emit('delete:transaction', {})
    emit('update:isDialogVisible', false)
  }
}

const onReset = () => {
  emit('update:isDialogVisible', false)
  refPermissionForm.value?.reset()
}

const emit = defineEmits([
  'update:isDialogVisible',
  'update:transaction',
])

watch(
  transaction,
  async () => {
    if (transaction.value.category_id) {
      limitToSpend.value = NaN
      
      var selectedCategory = categories.value.find(category => category.id === transaction.value.category_id)
      var budget = selectedCategory.budget
      if (budget > 0) {
        var filteredDate = getStartAndEndOfMonth(new Date(transaction.value.date))
        var response = await getTotalAmtByCategory(filteredDate.from, filteredDate.to)
        if (response.success) {
          var spent = response.transactionByCategory[selectedCategory.description] ?? 0
          limitToSpend.value = budget - spent
        }
      }
      console.log("left : ", limitToSpend.value)
    }
  },
  { deep: true }
);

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
          {{ props.transaction.mode }} Transaction
        </VCardTitle>
      </VCardItem>

      <VCardText class="mt-6">
        <!-- 👉 Form -->
        <VForm ref="refPermissionForm" @submit.prevent="onSubmit">
          <VRow>
            <VCol cols="12">
              <AppTextField v-model="transaction.description" placeholder="Enter transaction description"
                :rules="[requiredValidator]" autofocus />
            </VCol>

            <VCol cols="12">
              <AppDateTimePicker v-model="transaction.date" :rules="[requiredValidator]"
                :config="{ dateFormat: 'M j, Y' }" />
            </VCol>

            <VCol cols="12">
              <AppSelect v-model="transaction.category_id" :items="categories" item-value="id" item-title="description"
                :rules="[requiredValidator]" placeholder="Choose category" />
              <span v-if="limitToSpend && limitToSpend > 0">
                <VIcon size="20" icon="tabler-circle-check-filled" style="color:green; margin-top: -4px;" />
                <v-label style="color:green; padding:2px 0px 0px 2px;"> Remain ${{ Math.abs(limitToSpend) }}</v-label>
              </span>
              <span v-if="limitToSpend && limitToSpend < 1">
                <VIcon size="20" icon="tabler-alert-circle-filled" style="color:red; margin-top: -4px;" />
                <v-label style="color:red; padding:2px 0px 0px 2px;"> Overspent ${{ Math.abs(limitToSpend) }}</v-label>
              </span>
            </VCol>
            <VCol cols="12">
              <VTextField v-model="transaction.amount" type="number"
                :rules="[requiredValidator, positiveValueValidator]" label="Amount" />
            </VCol>

            <VCol cols="12">
              <AppSelect v-model="transaction.payment_type_id" :items="paymentTypes" item-value="id" item-title="name"
                :rules="[requiredValidator]" placeholder="Choose paid method" />
            </Vcol>

            <VCol cols="12">
              <AppTextarea v-model="transaction.remark" placeholder="Enter extra information" auto-grow />
            </VCol>

          </VRow>

          <!-- 👉 Actions button -->
          <div class="d-flex align-center justify-center gap-3 mt-6">
            <VBtn type='submit'>
              Submit
            </VBtn>

            <VBtn v-if="transaction.id != null" color="error" @click="onDelete">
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

<style scope>
.limit-to-spend {
  color: 'red';
  padding-top: 2px;
}
</style>
