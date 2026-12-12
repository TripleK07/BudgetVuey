<script setup>
import { getAuth, sendPasswordResetEmail } from 'firebase/auth'
import { emailValidator, requiredValidator } from '@core/utils/validators'

const refVForm = ref()
const errorsEmail = ref()
const email = ref('')
const isSuccess = ref(false)
const message = ref()

async function resetPassword() {
  try {
    const { valid } = await refVForm.value.validate()
    if (!valid)
      return
    await sendPasswordResetEmail(getAuth(), email.value)
    isSuccess.value = true
    message.value = 'Check your inbox for a password reset link.'
  }
  catch {
    isSuccess.value = false
    message.value = 'Couldn’t send the reset link. Please try again.'
  }
}
</script>

<template>
  <main class="access">
    <section class="access-form">
      <div class="brand">
        <img src="@/assets/images/logo.svg" width="36" height="36" alt=""> BudgetVuey
      </div>
      <h1>Reset your password</h1>
      <VForm ref="refVForm" @submit.prevent="resetPassword">
        <VRow>
          <!-- email -->
          <VCol cols="12">
            <AppTextField
              v-model="email"
              label="Email"
              autocomplete="email"
              type="email"
              :rules="[requiredValidator, emailValidator]"
              :error-messages="errorsEmail"
            />
            <!-- message -->
            <span v-if="message" class="d-flex align-center mt-2">
              <p class="text-subtitle-2" :style="{ color: isSuccess ? 'green' : 'red' }">{{ message }}</p>
            </span>
          </VCol>

          <!-- Reset link -->
          <VCol cols="12">
            <VBtn
              block
              type="submit"
            >
              Send Reset Link
            </VBtn>
          </VCol>

          <!-- back to login -->
          <VCol cols="12">
            <RouterLink
              class="d-flex align-center justify-center"
              :to="{ name: 'login' }"
            >
              <VIcon
                icon="tabler-chevron-left"
                class="flip-in-rtl"
              />
              <span>Back to login</span>
            </RouterLink>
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
