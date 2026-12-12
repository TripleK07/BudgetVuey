<script setup>
import { inject } from 'vue'

const props = defineProps({
  prefixText: {
    type: String,
    required: false,
  },
})
const isPromptAvailable = inject('isPromptAvailable')
const deferredPrompt = inject('deferredPrompt')

function addToHomeScreen() {
  if (deferredPrompt) {
    deferredPrompt.value.prompt() // Show the prompt
    deferredPrompt.value.userChoice.then(() => {
      deferredPrompt.value = null // Clear the stored prompt
      isPromptAvailable.value = false // Hide the button
    })
  }
}
</script>

<template>
  <button v-if="isPromptAvailable" class="link" type="button" @click="addToHomeScreen">
    <VIcon icon="tabler-download" class="me-2" />{{ props.prefixText || 'Install BudgetVuey' }}
  </button>
</template>
