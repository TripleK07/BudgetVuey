<script setup>
import { VForm } from 'vuetify/components/VForm'
import {
  emailValidator,
  passwordValidator,
  requiredValidator,
} from '@validators'
import AuthProvider from '@/views/pages/authentication/AuthProvider.vue'
import { firebaseCreateUserWithEmailAndPassword } from '@/services/AuthService'

const refVForm = ref()
const username = ref()
const email = ref()
const password = ref()
const privacyPolicies = ref(true)
const errorMessage = ref()

// Router
const route = useRoute()
const router = useRouter()

async function register() {
  await firebaseCreateUserWithEmailAndPassword(username.value, email.value, password.value)
    .then((result) => {
      if (result.success)
        router.replace(route.query.to ? String(route.query.to) : '/')

      else
        errorMessage.value = result.message
    })
}

const isPasswordVisible = ref(false)

function onSubmit() {
  refVForm.value?.validate().then(({ valid: isValid }) => {
    if (isValid)
      register()
  })
}
</script>

<template>
  <main class="access">
    <section class="access-form">
      <div class="brand">
        <img src="@/assets/images/logo.svg" width="36" height="36" alt=""> BudgetVuey
      </div>
      <h1>Create an account</h1>
      <VForm
        ref="refVForm"
        @submit.prevent="onSubmit"
      >
        <VRow>
          <!-- Username -->
          <VCol cols="12">
            <AppTextField
              v-model="username"
              :rules="[requiredValidator]"
              label="Username"
            />
            <!-- :rules="[requiredValidator, alphaDashValidator]" -->
          </VCol>

          <!-- email -->
          <VCol cols="12">
            <AppTextField
              v-model="email"
              :rules="[requiredValidator, emailValidator]"
              label="Email"
              autocomplete="email"
              type="email"
            />
          </VCol>

          <!-- password -->
          <VCol cols="12">
            <AppTextField
              v-model="password"
              :rules="[requiredValidator, passwordValidator]"
              label="Password"
              :type="isPasswordVisible ? 'text' : 'password'"
              autocomplete="new-password"
            >
              <template #append-inner>
                <button type="button" class="reveal" :aria-label="isPasswordVisible ? 'Hide password' : 'Show password'" @click="isPasswordVisible = !isPasswordVisible">
                  <VIcon :icon="isPasswordVisible ? 'tabler-eye-off' : 'tabler-eye'" />
                </button>
              </template>
            </AppTextField>

            <div class="d-flex align-center mt-2 mb-4">
              <VCheckbox
                id="privacy-policy"
                v-model="privacyPolicies"
                :rules="[requiredValidator]"
                inline
              >
                <template #label>
                  <span class="me-1">
                    I agree to
                    <a
                      href="javascript:void(0)"
                      class="text-primary"
                    >privacy policy & terms</a>
                  </span>
                </template>
              </VCheckbox>
            </div>

            <!-- error message -->
            <div v-if="errorMessage" class="d-flex align-center mt-2 mb-4">
              <p class="text-subtitle-2 cost" role="alert">
                {{ errorMessage }}
              </p>
            </div>

            <VBtn
              block
              type="submit"
            >
              Sign up
            </VBtn>
          </VCol>

          <!-- create account -->
          <VCol
            cols="12"
            class="text-center text-base"
          >
            <span>Already have an account?</span>
            <RouterLink
              class="text-primary ms-2"
              :to="{ name: 'login' }"
            >
              Sign in instead
            </RouterLink>
          </VCol>

          <VCol
            cols="12"
            class="d-flex align-center"
          >
            <VDivider />
            <span class="mx-4">or</span>
            <VDivider />
          </VCol>

          <!-- auth providers -->
          <VCol
            cols="12"
            class="text-center"
          >
            <AuthProvider />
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
