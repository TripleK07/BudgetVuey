<script setup>
import { useUserDataStore } from '@/stores/userDataStore'
import { getAllLedgerService } from '@/services/LedgerService'

const router = useRouter()
const ledgers = ref()
const isDialogVisible = ref(false)
const userDateStore = useUserDataStore()
const { ledger }  = storeToRefs(userDateStore)

const showFilterDialog = async () => {
  await loadData()
  isDialogVisible.value = true
}

const onReset = () => {
  isDialogVisible.value = false
}

const onChosenLedger = (selectedLedger) => {
    userDateStore.switchLedger(selectedLedger)
    isDialogVisible.value = false
}

onBeforeMount(() => {
  loadData()
})

const loadData = async () => {
  var response = await getAllLedgerService()
  if(response.success){
    ledgers.value = response.ledgers
  }
}

const navigateToLedgerScreen = () => {
  isDialogVisible.value = false
  router.replace("/ledger")
}
</script>

<template>
    <VChip class="current-ledger truncate-text" @click="showFilterDialog">
        <VIcon icon="fluent:folder-swap-20-regular"></VIcon> 
        &nbsp;{{ ledger.name }}
    </VChip>
    <VDialog :width="$vuetify.display.smAndDown ? 'auto' : 900" :model-value="isDialogVisible"
      @update:model-value="onReset" no-click-animation persistent>
      <!-- 👉 Dialog close btn -->
      <DialogCloseBtn @click="onReset" />

      <VCard>
        <!-- 👉 Title -->
        <VCardItem class="text-center">
          <VCardTitle class="text-h4">
            Ledgers
          </VCardTitle>
          <v-btn icon="mdi-plus" size="28" class="add-plus" @click="navigateToLedgerScreen()"></v-btn>
        </VCardItem>

        <VCardText>
          <VForm ref="refPermissionForm">
            <VRow>
              <VCol cols="12">
                <VList class="card-list">
                  <VListItem v-for="(ledger, index) in ledgers" :key="ledger.id">
                    <VListItemTitle class="font-weight-medium" style="cursor:pointer; padding:10px;">
                      <div @click="onChosenLedger(ledger)" style="min-width:200px;">{{ ledger.name }}</div>
                    </VListItemTitle>
                    <VDivider v-if="index < ledgers.length - 1"
                      style="border-style: dashed;" />
                  </VListItem>
                </VList>
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
      </VCard>
    </VDialog>
</template>

<style lang="css" scoped>
.current-ledger{
  cursor: pointer;
  max-width: 200px;
  padding-top: 2px;
}

.add-plus{
  margin-bottom: 5px !important;
  top: 20px;
  right: 35px;
  position: absolute;
}

</style>