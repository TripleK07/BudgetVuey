<script setup>
import { VForm } from 'vuetify/components/VForm'
import { emailValidator, requiredValidator } from '@core/utils/validators'
import AuthProvider from '@/views/pages/authentication/AuthProvider.vue'
import { firebaseLogin } from '@/services/AuthService'
import InstallMobile from '@/views/install-mobile.vue'

const isPasswordVisible = ref(false)
const route = useRoute()
const notificationWarning = route.query.notifications === 'unconfirmed'
const router = useRouter()

const errors = ref({
  email: undefined,
  password: undefined,
})

const refVForm = ref()
const email = ref()
const password = ref()
const errorMessage = ref()

async function login() {
  const result = await firebaseLogin(email.value, password.value)
  if (result.success)
    router.replace(route.query.to ? String(route.query.to) : '/')
  else
    errorMessage.value = result.message
}

function onSubmit() {
  refVForm.value?.validate().then(({ valid: isValid }) => {
    if (isValid)
      login()
  })
}
</script>

<template>
  <main class="access">
    <section class="access-form">
      <div class="brand">
        <img src="@/assets/images/logo.svg" width="36" height="36" alt=""> BudgetVuey
      </div>
      <h1>Sign in</h1>
      <p v-if="notificationWarning" role="alert">
        Signed out. Notification removal couldn’t be confirmed. Disable notifications in browser settings on a shared device.
      </p>
      <VForm ref="refVForm" @submit.prevent="onSubmit">
        <VRow>
          <!-- email -->
          <VCol cols="12">
            <AppTextField
              v-model="email"
              label="Email"
              autocomplete="email"
              type="email"
              :rules="[requiredValidator, emailValidator]"
              :error-messages="errors.email"
            />
          </VCol>

          <!-- password -->
          <VCol cols="12">
            <AppTextField
              v-model="password"
              label="Password"
              :rules="[requiredValidator]"
              :type="isPasswordVisible ? 'text' : 'password'"
              :error-messages="errors.password"
              autocomplete="current-password"
            >
              <template #append-inner>
                <button type="button" class="reveal" :aria-label="isPasswordVisible ? 'Hide password' : 'Show password'" @click="isPasswordVisible = !isPasswordVisible">
                  <VIcon :icon="isPasswordVisible ? 'tabler-eye-off' : 'tabler-eye'" />
                </button>
              </template>
            </AppTextField>

            <div
              class="d-flex align-center flex-wrap justify-space-between mt-2 mb-4"
            >
              <span />

              <RouterLink
                class="text-primary ms-2 mb-1"
                :to="{ name: 'forgot-password' }"
              >
                Forgot password?
              </RouterLink>
            </div>

            <!-- error message -->
            <div v-if="errorMessage" class="d-flex align-center mt-2 mb-4">
              <p class="text-subtitle-2 cost" role="alert">
                {{ errorMessage }}
              </p>
            </div>

            <VBtn block type="submit">
              Sign in
            </VBtn>
          </VCol>

          <!-- create account -->
          <VCol cols="12" class="text-center">
            <span>New to BudgetVuey?</span>
            <RouterLink
              class="text-primary ms-2"
              :to="{ name: 'register' }"
            >
              Create an account
            </RouterLink>
          </VCol>
          <VCol cols="12" class="d-flex align-center">
            <VDivider />
            <span class="mx-4">or</span>
            <VDivider />
          </VCol>

          <!-- auth providers -->
          <VCol cols="12" class="text-center">
            <AuthProvider />
          </VCol>
          <VCol cols="12" class="text-center">
            <InstallMobile prefix-text="Install BudgetVuey" />
          </VCol>
        </VRow>
      </VForm>
    </section>
  </main>
</template>

<route lang="yaml">
meta:
  layout: blank
  action: read
  subject: Auth
  redirectIfLoggedIn: true
</route>
