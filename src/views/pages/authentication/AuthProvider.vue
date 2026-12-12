<script setup>
import { handleGoogleRedirectResult, signInWithGoogle } from '@/services/AuthService'

// Router
const route = useRoute()
const router = useRouter()
const error = ref('')
const isSigningIn = ref(false)

onMounted(async () => {
  const result = await handleGoogleRedirectResult()
  if (result.success)
    router.replace(route.query.to ? String(route.query.to) : '/')
  else if (!result.noRedirectResult && result.message)
    error.value = result.message
})

async function googleSignIn() {
  if (isSigningIn.value)
    return

  error.value = ''
  isSigningIn.value = true
  try {
    const result = await signInWithGoogle()
    if (result.success)
      router.replace(route.query.to ? String(route.query.to) : '/')
    else if (!result.redirecting && result.message)
      error.value = result.message
  }
  finally {
    isSigningIn.value = false
  }
}
</script>

<template>
  <p v-if="error" class="cost" role="alert">
    {{ error }}
  </p>
  <VBtn block variant="outlined" type="button" :loading="isSigningIn" :disabled="isSigningIn" @click="googleSignIn">
    <VIcon icon="fa-google" class="me-2" />Continue with Google
  </VBtn>
</template>
