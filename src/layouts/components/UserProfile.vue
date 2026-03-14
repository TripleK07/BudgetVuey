<script setup>
import { PerfectScrollbar } from 'vue3-perfect-scrollbar'
import { initialAbility } from '@/plugins/casl/ability'
import { useAppAbility } from '@/plugins/casl/useAppAbility'
import { firebaseSignOut } from '@/services/AuthService'
import { useUserDataStore } from "@/stores/userDataStore"
import FAQ from '@/views/settings/FAQ.vue'
import { inject } from 'vue'

const isPromptAvailable = inject('isPromptAvailable');
const deferredPrompt = inject('deferredPrompt')

const router = useRouter()
//const ability = useAppAbility()
const userDataStore = useUserDataStore()
const userData = userDataStore.getUserProfile()
const isFAQDialogVisible = ref(false)

const logout = async () => {
  await firebaseSignOut().then(() => {
    // Remove "userData" from localStorage
    localStorage.removeItem('userData')
    localStorage.removeItem('transactionData')
    
    // Remove "accessToken" from localStorage
    localStorage.removeItem('accessToken')
    router.push('/login').then(() => {

      // Remove "userAbilities" from localStorage
      localStorage.removeItem('userAbilities')

      // Reset ability to initial ability
      //ability.update(initialAbility)
    })
  })
}


const addToHomeScreen = () => {
  if (deferredPrompt) {
    deferredPrompt.value.prompt(); // Show the prompt
    deferredPrompt.value.userChoice.then((choiceResult) => {
      if (choiceResult.outcome === 'accepted') {
        console.log('User accepted the A2HS prompt');
      } else {
        console.log('User dismissed the A2HS prompt');
      }
      deferredPrompt.value = null; // Clear the stored prompt
      isPromptAvailable.value = false; // Hide the button
    });
  }
};

const navigateToSettingsScreen = () => {
  router.replace("/setting")
}

const showFAQDialog = () => {
    isFAQDialogVisible.value = true
}

const onFAQClose = (v) => {
    isFAQDialogVisible.value = v
}

const userProfileList = [
  { type: 'divider' },
  {
    type: 'navItem',
    icon: 'fluent:folder-28-regular',
    title: 'Ledger',
    to: '/ledger',
  },
  {
    type: 'navItem',
    icon: 'tabler-settings',
    title: 'Settings',
    to: '/setting'
  },
  { type: 'divider' },
  {
    type: 'navItem',
    icon: 'tabler-currency-dollar',
    title: 'Pricing',
    to: '/pricing'
  },
  {
    type: 'navItem',
    icon: 'tabler-help',
    title: 'FAQ',
    onClick: showFAQDialog,
  },
  { type: 'divider' },
  {
      type: 'navItem',
      icon: 'material-symbols-light:install-mobile-rounded',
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
  <VBadge
    dot
    bordered
    location="bottom right"
    offset-x="3"
    offset-y="3"
    color="success"
  >
    <VAvatar
      class="cursor-pointer"
      :color="!(userData && userData.avatar) ? 'primary' : undefined"
      :variant="!(userData && userData.avatar) ? 'tonal' : undefined"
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
                    @click="navigateToSettingsScreen"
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
              {{ userData.username || userData.email.replace('googlemail.com','gmail.com') }}
            </VListItemTitle>
          </VListItem>

          <PerfectScrollbar :options="{ wheelPropagation: false }">
            <template
              v-for="item in userProfileList"
              :key="item.title"
            >
              <VListItem
                v-if="item.type === 'navItem' && ((item.title == 'Install App' && isPromptAvailable) || item.title != 'Install App')"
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
  <FAQ @update:isDialogVisible="onFAQClose" v-model:isDialogVisible="isFAQDialogVisible"></FAQ>
    
</template>
