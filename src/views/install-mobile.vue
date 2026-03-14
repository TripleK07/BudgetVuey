<script setup>
import { inject } from 'vue';

const isPromptAvailable = inject('isPromptAvailable');
const deferredPrompt = inject('deferredPrompt')

const props = defineProps({
  prefix_text: {
    type: String,
    required: false,
  }
})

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
</script>

<template>
    <div v-if="isPromptAvailable">
        <span style="margin-right:3px;">{{ props.prefix_text }}</span>
        <IconBtn @click="addToHomeScreen" style="color:rgb(var(--v-theme-primary))">
            <VIcon size="26" icon="material-symbols-light:install-mobile-rounded" />
            <VTooltip
                activator="parent"
                open-delay="1000"
                scroll-strategy="close">
                <span class="text-capitalize">Install mobile app</span>
            </VTooltip>
        </IconBtn>
    </div>
</template>