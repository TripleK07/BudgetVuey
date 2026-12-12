<script setup>
import { getAllPaymentTypesService, setDefaultPaymentTypeService, upsertPaymentTypeService } from '@/services/PaymentTypeService'
import { useUserDataStore } from '@/stores/userDataStore'

const userStore = useUserDataStore()

const paymentTypes = ref()
const paymentType = ref()
const isVisibleEditDialog = ref(false)

watch(userStore.ledger, () => {
  loadData()
}, { deep: true })

onBeforeMount(() => {
  loadData()
})

function showPaymentTypeDialog(type) {
  if (type) {
    paymentType.value = {
      id: type.id,
      name: type.name,
      is_default: Boolean(type.is_default),
      mode: 'Edit',
    }
  }
  else {
    paymentType.value = {
      id: null,
      name: null,
      is_default: false,
      mode: 'Add New',
    }
  }
  isVisibleEditDialog.value = true
}

async function setAsDefault(type) {
  if (type.is_default)
    return

  const response = await setDefaultPaymentTypeService(type.id)
  if (response?.success)
    await loadData()
}

async function loadData() {
  const response = await getAllPaymentTypesService()
  if (response.success)
    paymentTypes.value = response.PaymentTypes
}

async function updatePaymentType(newPaymentType) {
  await upsertPaymentTypeService(newPaymentType).then(loadData)
}
</script>

<template>
  <VCard title="Payment Methods" subtitle="Organize your payment types for better insights.">
    <template #append>
      <div class="mt-n2">
        <v-btn icon="tabler-plus" aria-label="Add payment type" size="44" @click="showPaymentTypeDialog()" />
      </div>
    </template>

    <VCardText>
      <VList class="card-list">
        <template v-for="(item, index) in paymentTypes" :key="item.id">
          <VListItem @click="showPaymentTypeDialog(item)">
            <template #prepend>
              <VAvatar size="35" color="primary" variant="tonal" rounded>
                <VIcon icon="tabler-credit-card" />
              </VAvatar>
            </template>

            <VListItemTitle class="font-weight-medium d-flex align-center gap-2">
              <span>{{ item.name }}</span>
              <VChip
                v-if="item.is_default"
                size="x-small"
                color="primary"
                variant="tonal"
              >
                Default
              </VChip>
            </VListItemTitle>

            <template #append>
              <VBtn
                v-if="!item.is_default"
                size="small"
                variant="text"
                color="secondary"
                @click.stop="setAsDefault(item)"
              >
                Set Default
              </VBtn>
              <VIcon
                v-else
                icon="tabler-star-filled"
                color="warning"
                size="20"
              />
            </template>
          </VListItem>
          <VDivider v-if="index < paymentTypes.length - 1" style="border-style: dashed; margin: 10px 0px;" />
        </template>
      </VList>
    </VCardText>
    <AddEditPaymentTypeDialog
      v-if="isVisibleEditDialog" v-model:is-dialog-visible="isVisibleEditDialog"
      :payment-type="paymentType" @update:payment-type="updatePaymentType" @deleted="loadData"
    />
  </VCard>
</template>
