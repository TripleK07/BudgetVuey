<script setup>
import NavbarThemeSwitcher from './components/NavbarThemeSwitcher.vue'
import UserProfile from './components/UserProfile.vue'
import { useSchedules } from '@/recurring/useSchedules'
import { useUserDataStore } from '@/stores/userDataStore'
import { useTransactionDataStore } from '@/stores/transactionDataStore'
import Ledger from '@/views/setups/ledgers/Ledger.vue'

const user = useUserDataStore()
const history = useTransactionDataStore()
const links = [
  ['/dashboard', 'Overview', 'layout-dashboard'],
  ['/transaction', 'Transactions', 'receipt'],
  ['/setups/budget', 'Budgets', 'pig-money'],
  ['/recurring', 'Recurring', 'calendar'],
  ['/setups/category', 'Categories', 'tags'],
  ['/setups/payment-type', 'Payment Methods', 'credit-card'],
  ['/ledger', 'Ledgers', 'books'],
  ['/setting', 'Settings', 'settings'],
  ['/faq', 'Help Center', 'help'],
]
const route = useRoute()
const editor = ref(null)
const notice = ref('')
const showNotice = ref(false)
function edit(item = {}) {
  editor.value = { date: new Date(), amount: '', description: '', remark: '', ...item }
}
provide('editTransaction', edit)
const recurring = useSchedules()
provide('recurring', recurring)
const { error: scheduleError, reminders, busy: scheduleBusy } = recurring
useEventListener(window, 'budgetvuey:refresh', () => {
  if (!scheduleBusy.value)
    recurring.refresh(true)
})
function completed(action, date) {
  editor.value = null
  history.triggerRefresh()
  notice.value = `Transaction ${action} · ${user.ledger.name}`
  const { from, to } = history.filter
  if (route.name === 'transaction' && action === 'saved' && (date < new Date(from) || date > new Date(to)))
    notice.value += ' · Outside the selected dates'
  showNotice.value = true
}
watch(() => user.ledger.id, () => {
  editor.value = null
})
const mobile = [links[0], links[1], null, links[2]]
const moreLinks = links.slice(3)
const moreActive = computed(() => moreLinks.some(([path]) => route.path === path))
</script>

<template>
  <div class="book">
    <a class="skip" href="#content">Skip to content</a>
    <aside>
      <RouterLink to="/dashboard" class="brand">
        <img src="@/assets/images/logo.svg" width="36" height="36" alt=""> BudgetVuey
      </RouterLink>
      <nav aria-label="Main">
        <RouterLink v-for="[path, label, icon] in links" :key="path" :to="path">
          <VIcon :icon="`tabler-${icon}`" />{{ label }}
        </RouterLink>
      </nav>
    </aside>
    <div class="workspace">
      <header>
        <Ledger />
        <div class="tools">
          <button class="action desktop" @click="edit()">
            <VIcon icon="tabler-plus" />Add Transaction
          </button>
          <NavbarThemeSwitcher />
          <UserProfile />
        </div>
      </header>
      <main id="content" tabindex="-1">
        <p v-if="scheduleError" role="alert" class="mb-4">
          {{ scheduleError }}
          <button class="link" :disabled="scheduleBusy" @click="recurring.refresh(true)">
            Retry
          </button>
        </p>
        <RouterLink v-else-if="reminders.length && route.path !== '/recurring'" class="link d-block mb-4" to="/recurring">
          {{ reminders.length }} recurring {{ reminders.length === 1 ? 'reminder' : 'reminders' }} · {{ reminders[0].entry.description }} due {{ reminders[0].day }}
        </RouterLink>
        <RouterView />
      </main>
    </div>
    <nav class="dock" aria-label="Mobile">
      <template v-for="(link, i) in mobile" :key="i">
        <RouterLink v-if="link" :to="link[0]">
          <VIcon :icon="`tabler-${link[2]}`" />{{ i === 1 ? 'History' : link[1] }}
        </RouterLink>
        <button v-else class="action" aria-label="Add transaction" @click="edit()">
          <VIcon icon="tabler-plus" size="26" />
        </button>
      </template>
      <VMenu location="top end" :offset="8" min-width="232">
        <template #activator="{ props }">
          <button
            v-bind="props"
            type="button"
            class="dock-more"
            :class="{ active: moreActive }"
          >
            <VIcon icon="tabler-dots" />More
          </button>
        </template>
        <VList aria-label="More destinations" class="more-menu">
          <VListItem
            v-for="[path, label, icon] in moreLinks"
            :key="path"
            :to="path"
            :prepend-icon="`tabler-${icon}`"
            :title="label"
          />
        </VList>
      </VMenu>
    </nav>
    <AddEditTransactionDialog v-if="editor" :transaction="editor" @close="editor = null" @completed="completed" />
    <AppNotice v-model="showNotice">
      {{ notice }}
    </AppNotice>
  </div>
</template>
