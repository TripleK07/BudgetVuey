<script setup>
import { getAllLedgerService, upsertLedgerService} from '@/services/LedgerService'
import { useUserDataStore } from '@/stores/userDataStore'

const userDateStore = useUserDataStore()
const ledgers = ref()
const ledger = ref()
const isVisibleEditDialog = ref()

onBeforeMount(() => {
  loadData()
})

const showDialog = (item) => {
  isVisibleEditDialog.value = true;
  
  if(item){
    ledger.value = {
      id: item.id,
      name: item.name,
      description: item.description,
      mode: 'Edit'
    } 
  }
  else{
    ledger.value = {
      id: null,
      name: '',
      description: '',
      mode: 'Add New',
    }
  }
}

const loadData = async () => {
  var response = await getAllLedgerService()
  if (response.success) {
    ledgers.value = response.ledgers
  }
}

const updateLedger = async (newLedger) => {
  await upsertLedgerService(newLedger).then(r => loadData())
  if(newLedger.id == userDateStore.ledger.id){
    userDateStore.switchLedger(newLedger)
  }
}
</script>

<template>
<VCard title="Ledgers" subtitle="Utilize the ledger to categorize different expenses.">
    <template #append>
      <div class="mt-n2">
        <v-btn icon="mdi-plus" size="28" @click="showDialog()"></v-btn>
      </div>
    </template>

    <VCardText>
      <VList class="card-list">
        <template v-for="(ledger, index) in ledgers" :key="ledger.id" >
        <VListItem @click="showDialog(ledger)">
          <template #prepend>
            <VAvatar size="35" color="primary" variant="tonal" rounded>
              <VIcon icon="tabler-pig-money" />
            </VAvatar>
          </template>

          <VListItemTitle class="font-weight-medium">
            {{ ledger.name }}
          </VListItemTitle>
          
          <v-chip-group>
              <v-chip v-if="ledger.description.length > 0" class="truncate-text"> {{ ledger.description }} </v-chip>
          </v-chip-group>

        </VListItem>
        <VDivider v-if="index < ledgers.length - 1" style="border-style: dashed; margin: 10px 0px;"/>
      </template>
      </VList>
    </VCardText>
    <AddEditLedgerDialog v-if="isVisibleEditDialog" v-model:isDialogVisible="isVisibleEditDialog" :ledger="ledger"
      @update:ledger="updateLedger" @delete:ledger="loadData" />
    
  </VCard>
</template>