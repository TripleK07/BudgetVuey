<script setup>
import { useUserDataStore } from '@/stores/userDataStore'
import { getAllLedgerService } from '@/services/LedgerService'

const router = useRouter()
const ledgers = ref()
const isDialogVisible = ref(false)
const userDateStore = useUserDataStore()
const { ledger } = storeToRefs(userDateStore)

async function showFilterDialog() {
  await loadData()
  isDialogVisible.value = true
}

function onReset() {
  isDialogVisible.value = false
}

function onChosenLedger(selectedLedger) {
  userDateStore.switchLedger(selectedLedger)
  isDialogVisible.value = false
}

onBeforeMount(() => {
  loadData()
})

async function loadData() {
  const response = await getAllLedgerService()
  if (response.success)
    ledgers.value = response.ledgers
}

function navigateToLedgerScreen() {
  isDialogVisible.value = false
  router.replace('/ledger')
}
</script>

<template>
  <button class="ledger-switch" @click="showFilterDialog">
    <img src="@/assets/images/logo.svg" width="32" height="32" alt="BudgetVuey">
    <span>{{ ledger.name }}</span><VIcon icon="tabler-chevron-down" size="16" />
  </button>
  <VDialog
    width="440" :model-value="isDialogVisible"
    no-click-animation persistent @update:model-value="onReset"
  >
    <!-- 👉 Dialog close btn -->
    <DialogCloseBtn @click="onReset" />

    <VCard>
      <!-- 👉 Title -->
      <VCardItem class="text-center">
        <VCardTitle class="text-h4">
          Ledgers
        </VCardTitle>
        <v-btn icon="tabler-plus" aria-label="Manage ledgers" size="44" class="add-plus" @click="navigateToLedgerScreen()" />
      </VCardItem>

      <VCardText>
        <VForm>
          <VRow>
            <VCol cols="12">
              <VList class="card-list">
                <VListItem v-for="(item, index) in ledgers" :key="item.id" @click="onChosenLedger(item)">
                  <VListItemTitle class="font-weight-medium" style="cursor:pointer; padding:10px;">
                    <div style="min-width:200px;">
                      {{ item.name }}
                    </div>
                  </VListItemTitle>
                  <VDivider
                    v-if="index < ledgers.length - 1"
                    style="border-style: dashed;"
                  />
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
