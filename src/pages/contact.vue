<script setup>
import { ref } from 'vue'

const email = 'epicpixellab@gmail.com'
const name = ref('')
const reply = ref('')
const subject = ref('')
const message = ref('')
const error = ref('')
const sent = ref(false)

function send() {
  error.value = ''
  if (!name.value.trim() || !reply.value.trim() || !subject.value.trim() || !message.value.trim()) {
    error.value = 'Please complete each field before opening your email app.'
    return
  }
  const body = `From: ${name.value.trim()} <${reply.value.trim()}>\n\n${message.value.trim()}`
  window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject.value.trim())}&body=${encodeURIComponent(body)}`
  sent.value = true
}
</script>

<template>
  <AccountPage title="Contact">
    <p>Ask a question or share feedback with <a :href="`mailto:${email}`">{{ email }}</a>.</p>
    <form class="contact-form" @submit.prevent="send">
      <AppTextField v-model="name" label="Your name" autocomplete="name" required hide-details />
      <AppTextField v-model="reply" label="Your email" type="email" autocomplete="email" required hide-details />
      <AppTextField v-model="subject" label="Subject" class="wide" required hide-details />
      <AppTextarea v-model="message" label="Message" class="wide" rows="5" auto-grow required hide-details />
      <p v-if="error" role="alert" class="wide text-error">
        {{ error }}
      </p>
      <p class="wide text-body-2" role="status">
        {{ sent ? 'If your email app opened, press Send there to finish.' : 'You can review your message in your email app before sending.' }}
      </p>
      <VBtn type="submit" color="primary" class="wide">
        Open email app
      </VBtn>
    </form>
  </AccountPage>
</template>

<style scoped>
.contact-form {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
  gap: 1rem;
  margin-block-start: 1.5rem;
}

.wide {
  grid-column: 1 / -1;
}
</style>
