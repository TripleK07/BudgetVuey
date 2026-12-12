<script setup>
import { PerfectScrollbar } from 'vue3-perfect-scrollbar'
import { inject } from 'vue'
import { firebaseSignOut } from '@/services/AuthService'
import { useUserDataStore } from '@/stores/userDataStore'

const isPromptAvailable = inject('isPromptAvailable')
const deferredPrompt = inject('deferredPrompt')

const router = useRouter()
const signingOut = ref(false)
const logoutError = ref('')
const userDataStore = useUserDataStore()
const userData = userDataStore.getUserProfile()

async function logout() {
  if (signingOut.value)
    return
  signingOut.value = true
  const result = await firebaseSignOut()
  if (!result.success) {
    logoutError.value = 'Sign out failed. Please try again.'
    signingOut.value = false
    return
  }
  try {
    localStorage.removeItem('userData')
    localStorage.removeItem('transactionData')
  }
  finally {
    window.location.replace(result.disconnected ? '/login' : '/login?notifications=unconfirmed')
  }
}

function addToHomeScreen() {
  if (deferredPrompt) {
    deferredPrompt.value.prompt() // Show the prompt
    deferredPrompt.value.userChoice.then(() => {
      deferredPrompt.value = null // Clear the stored prompt
      isPromptAvailable.value = false // Hide the button
    })
  }
}

function navigateToProfile() {
  router.push('/profile')
}

const userProfileList = [
  { type: 'navItem', icon: 'tabler-user', title: 'Profile', to: '/profile' },
  { type: 'divider', title: 'account-divider' },
  {
    type: 'navItem',
    icon: 'tabler-currency-dollar',
    title: 'Pricing',
    to: '/pricing',
  },
  { type: 'navItem', icon: 'tabler-help', title: 'FAQ', to: '/faq' },
  { type: 'navItem', icon: 'tabler-mail', title: 'Contact', to: '/contact' },
  { type: 'navItem', icon: 'tabler-info-circle', title: 'About', to: '/about' },
  { type: 'divider', title: 'app-divider' },
  {
    type: 'navItem',
    icon: 'tabler-device-mobile-down',
    title: 'Install App',
    onClick: addToHomeScreen,
  },
  {
    type: 'navItem',
    icon: 'tabler-logout',
    title: 'Logout',
    onClick: logout,
  },
]
</script>

<template>
  <AppNotice :model-value="Boolean(logoutError)" error @update:model-value="logoutError = ''">
    {{ logoutError }}
  </AppNotice>
  <VBadge
    dot
    bordered
    location="bottom right"
    offset-x="3"
    offset-y="3"
    color="success"
  >
    <VAvatar
      class="cursor-pointer" role="button" tabindex="0" aria-label="Account menu" :color="!(userData && userData.avatar) ? 'primary' : undefined"
      :variant="!(userData && userData.avatar) ? 'tonal' : undefined"
      @keydown.enter="$event.currentTarget.click()"
    >
      <VImg
        v-if="userData && userData.avatar"
        :src="`/images/avatars/${userData.avatar}`"
      />
      <VIcon
        v-else
        icon="tabler-user"
      />

      <!-- SECTION Menu -->
      <VMenu
        activator="parent"
        width="230"
        location="bottom end"
        offset="14px"
      >
        <VList>
          <VListItem>
            <template #prepend>
              <VListItemAction start>
                <VBadge
                  dot
                  location="bottom right"
                  offset-x="3"
                  offset-y="3"
                  color="success"
                  bordered
                >
                  <VAvatar
                    :color="!(userData && userData.avatar) ? 'primary' : undefined"
                    :variant="!(userData && userData.avatar) ? 'tonal' : undefined"
                    @click="navigateToProfile"
                  >
                    <VImg
                      v-if="userData && userData.avatar"
                      :src="`/images/avatars/${userData.avatar}`"
                    />
                    <VIcon
                      v-else
                      icon="tabler-user"
                    />
                  </VAvatar>
                </VBadge>
              </VListItemAction>
            </template>
            <VListItemSubtitle>Welcome!</VListItemSubtitle>
            <VListItemTitle class="font-weight-medium" style="font-size:.8rem;">
              {{ userData.username || userData.email.replace('googlemail.com', 'gmail.com') }}
            </VListItemTitle>
          </VListItem>

          <PerfectScrollbar :options="{ wheelPropagation: false }">
            <template
              v-for="item in userProfileList"
              :key="item.title"
            >
              <VListItem
                v-if="item.type === 'navItem' && ((item.title === 'Install App' && isPromptAvailable) || item.title !== 'Install App')"
                :to="item.to"
                @click="item.onClick && item.onClick()"
              >
                <template #prepend>
                  <VIcon
                    class="me-2"
                    :icon="item.icon"
                    size="22"
                  />
                </template>

                <VListItemTitle>{{ item.title }}</VListItemTitle>

                <template
                  v-if="item.badgeProps"
                  #append
                >
                  <VBadge v-bind="item.badgeProps" />
                </template>
              </VListItem>

              <VDivider
                v-if="item.type === 'divider'"
                class="my-2"
              />
            </template>
          </PerfectScrollbar>
        </VList>
      </VMenu>
      <!-- !SECTION -->
    </VAvatar>
  </VBadge>
</template>
