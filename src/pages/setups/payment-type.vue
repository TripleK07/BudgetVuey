<script setup>
import { upsertPaymentTypeService, getAllPaymentTypesService } from "@/services/PaymentTypeService"

const router = useRouter();
const route = useRoute();

const paymentTypes = ref();
const paymentType = ref();
const isVisibleEditDialog = ref(false)

onBeforeMount(() => {
  loadData()
})

const showPaymentTypeDialog = (type) => {
  if (type) {
    paymentType.value = {
      id: type.id,
      name: type.name,
      description: type.description,
      status: type.status,
      mode: 'Edit',
    }
  }
  else {
    paymentType.value = {
      id: null,
      name: null,
      description: null,
      status: 'Active',
      mode: 'Add New',
    }
  }
  isVisibleEditDialog.value = true
}

const loadData = async () => {
  var response = await getAllPaymentTypesService()
  if (response.success) {
    paymentTypes.value = response.PaymentType
  }
}

const updatePaymentType = async (newPaymentType) => {
  await upsertPaymentTypeService(newPaymentType).then(r => loadData())
}
</script>

<template>
  <VCard title="Payment Types" subtitle="Organize your payment types for better insights.">
    <template #append>
      <div class="mt-n4 me-n2">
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

            <VListItemSubtitle class="text-disabled">
              <v-chip-group>
                <v-chip v-if="paymentType.description?.trim()"> {{ paymentType.description }} </v-chip>
                <v-chip :class="`${paymentType.status.toLowerCase() == 'active' ? 'text-success' : 'text-error'} `"> {{
                  paymentType.status }} </v-chip>
              </v-chip-group>
            </VListItemSubtitle>
          </VListItem>
          <VDivider v-if="index < paymentTypes.length - 1" style="border-style: dashed; margin: 10px 0px 10px 0px;" />
        </template>
      </VList>
    </VCardText>
    <AddEditPaymentTypeDialog v-if="isVisibleEditDialog" v-model:isDialogVisible="isVisibleEditDialog"
      :paymentType="paymentType" @update:paymentType="updatePaymentType" @delete:paymentType="loadData" />
  </VCard>
</template>

<style scope>
.card-list .v-list-item:not(:last-child) {
  padding-block-end: 0px !important;
}
</style>