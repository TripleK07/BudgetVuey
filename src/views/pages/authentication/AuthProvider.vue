<script setup>
import { useTheme } from 'vuetify'
import { useAppAbility } from '@/plugins/casl/useAppAbility'
import { signInWithGoogle } from '@/services/AuthService'

const { global } = useTheme()

const authProviders = [
  {
    id: 'google',
    icon: 'fa-google',
    color: '#dd4b39',
  },
  {
    id: 'facebook',
    icon: 'fa-facebook',
    color: '#4267b2',
  },
  {
    id: 'twitter',
    icon: 'fa-twitter',
    color: '#1da1f2',
  },
]

// Router
const route = useRoute()
const router = useRouter()

const onSignUpWithProvider = (provider) => {
  switch(provider)
  {
    case 'google': googleSignIn()
      break;
    default: alert('This sign-up option will be available shortly. Keep an eye out!')
      break;
  }
}

const googleSignIn = async () => {
  await signInWithGoogle()
      .then((result) => {
          if(result.success){
            router.replace(route.query.to ? String(route.query.to) : '/')
          }
          else
            alert(result.message);
        })
}
</script>

<template>
  <div class="d-flex justify-center flex-wrap gap-3">
    <VBtn
      v-for="link in authProviders"
      :key="link.id"
      icon
      variant="tonal"
      size="38"
      :color="global.name.value === 'dark' ? link.colorInDark : link.color"
      class="rounded"
      @click='onSignUpWithProvider(link.id)'
    >
      <VIcon
        size="18"
        :icon="link.icon"
      />
    </VBtn>
  </div>
</template>
