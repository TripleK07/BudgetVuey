<script setup>
import { PerfectScrollbar } from 'vue3-perfect-scrollbar'
import { initialAbility } from '@/plugins/casl/ability'
import { useAppAbility } from '@/plugins/casl/useAppAbility'
import { firebaseSignOut } from '@/services/AuthService'
import { useUserDataStore } from "@/stores/userDataStore"

const router = useRouter()
//const ability = useAppAbility()
const userDataStore = useUserDataStore()
const userData = userDataStore.getUserProfile()

const logout = async () => {
  await firebaseSignOut().then(() => {
    // Remove "userData" from localStorage
    localStorage.removeItem('userData')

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

const userProfileList = [
  { type: 'divider' },
  {
    type: 'navItem',
    icon: 'tabler-user',
    title: 'Profile',
    to: '/setups/profile'
    // to: {
    //   name: 'apps-user-view-id',
    //   params: { id: 21 },
    // },
  },
  {
    type: 'navItem',
    icon: 'tabler-settings',
    title: 'Settings',
    // to: {
    //   name: 'pages-account-settings-tab',
    //   params: { tab: 'account' },
    // },
  },
  { type: 'divider' },
  {
    type: 'navItem',
    icon: 'tabler-lifebuoy',
    title: 'Help',
    // to: { name: 'pages-help-center' },
  },
  {
    type: 'navItem',
    icon: 'tabler-currency-dollar',
    title: 'Pricing',
    // to: { name: 'pages-pricing' },
  },
  {
    type: 'navItem',
    icon: 'tabler-help',
    title: 'FAQ',
    // to: { name: 'pages-faq' },
  },
  { type: 'divider' },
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
                v-if="item.type === 'navItem'"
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
                v-else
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
