<script setup>
import { getAllLedgerService, upsertLedgerService } from '@/services/LedgerService'
import { useUserDataStore } from '@/stores/userDataStore'

const userDateStore = useUserDataStore()
const deleted = ref(false)
const ledgers = ref()

function onDeleted() {
  deleted.value = true
  loadData()
}

const ledger = ref()
const isVisibleEditDialog = ref()

onBeforeMount(() => {
  loadData()
})

function showDialog(item) {
  isVisibleEditDialog.value = true

  if (item) {
    ledger.value = {
      id: item.id,
      name: item.name,
      description: item.description,
      mode: 'Edit',
    }
  }
  else {
    ledger.value = {
      id: null,
      name: '',
      description: '',
      mode: 'Add New',
    }
  }
}

async function loadData() {
  const response = await getAllLedgerService()
  if (response.success)
    ledgers.value = response.ledgers
}

async function updateLedger(newLedger) {
  await upsertLedgerService(newLedger).then(loadData)
  if (newLedger.id === userDateStore.ledger.id)
    userDateStore.switchLedger(newLedger)
}
</script>

<template>
  <VCard title="Ledgers" subtitle="Utilize the ledger to categorize different expenses.">
    <template #append>
      <div class="mt-n2">
        <v-btn icon="tabler-plus" aria-label="Add ledger" size="44" @click="showDialog()" />
      </div>
    </template>

    <VCardText>
      <VList class="card-list">
        <template v-for="(item, index) in ledgers" :key="item.id">
          <VListItem @click="showDialog(item)">
            <template #prepend>
              <VAvatar size="35" color="primary" variant="tonal" rounded>
                <VIcon icon="tabler-pig-money" />
              </VAvatar>
            </template>

            <VListItemTitle class="font-weight-medium">
              {{ item.name }}
            </VListItemTitle>

            <v-chip-group>
              <v-chip v-if="item.description.length > 0" class="truncate-text">
                {{ item.description }}
              </v-chip>
            </v-chip-group>
          </VListItem>
          <VDivider v-if="index < ledgers.length - 1" style="border-style: dashed; margin: 10px 0px;" />
        </template>
      </VList>
    </VCardText>
    <AppNotice v-model="deleted">
      Ledger deleted.
    </AppNotice>
    <AddEditLedgerDialog
      v-if="isVisibleEditDialog" v-model:is-dialog-visible="isVisibleEditDialog" :ledger="ledger"
      @update:ledger="updateLedger" @deleted="onDeleted"
    />
  </VCard>
</template>
