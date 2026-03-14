<script setup>
import { upsertPaymentTypeService, getAllPaymentTypesService } from "@/services/PaymentTypeService"
import { useUserDataStore } from '@/stores/userDataStore'

const userStore = useUserDataStore()

const paymentTypes = ref();
const paymentType = ref();
const isVisibleEditDialog = ref(false)

watch(userStore.ledger, () => {
  loadData()
}, { deep: true });

onBeforeMount(() => {
  loadData()
})

const showPaymentTypeDialog = (type) => {
  if (type) {
    paymentType.value = {
      id: type.id,
      name: type.name,
      mode: 'Edit',
    }
  }
  else {
    paymentType.value = {
      id: null,
      name: null,
      mode: 'Add New',
    }
  }
  isVisibleEditDialog.value = true
}

const loadData = async () => {
  var response = await getAllPaymentTypesService()
  if (response.success) {
    paymentTypes.value = response.PaymentTypes
  }
}

const updatePaymentType = async (newPaymentType) => {
  await upsertPaymentTypeService(newPaymentType).then(r => loadData())
}
</script>

<template>
  <VCard title="Payment Types" subtitle="Organize your payment types for better insights.">
    <template #append>
      <div class="mt-n2">
        <v-btn icon="mdi-plus" size="28" @click="showPaymentTypeDialog()"></v-btn>
      </div>
    </template>

    <VCardText>
      <VList class="card-list">
        <template v-for="(paymentType, index) in paymentTypes" :key="paymentType.id">
          <VListItem @click="showPaymentTypeDialog(paymentType)">
            <template #prepend>
              <VAvatar size="35" color="primary" variant="tonal" rounded>
                <VIcon icon="tabler-credit-card" />
              </VAvatar>
            </template>

            <VListItemTitle class="font-weight-medium">
              {{ paymentType.name }}
            </VListItemTitle>

          </VListItem>
          <VDivider v-if="index < paymentTypes.length - 1" style="border-style: dashed; margin: 10px 0px;" />
        </template>
      </VList>
    </VCardText>
    <AddEditPaymentTypeDialog v-if="isVisibleEditDialog" v-model:isDialogVisible="isVisibleEditDialog"
      :paymentType="paymentType" @update:paymentType="updatePaymentType" @delete:paymentType="loadData" />
  </VCard>
</template>