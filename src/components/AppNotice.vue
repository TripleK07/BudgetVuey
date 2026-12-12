<script setup>
defineProps({ error: Boolean })
const visible = defineModel({ type: Boolean })
</script>

<template>
  <VSnackbar
    v-model="visible" location="top" color="surface" class="app-notice"
    :timeout="error ? 7000 : 4000" rounded="lg" elevation="4"
  >
    <div class="notice-body" :role="error ? 'alert' : 'status'">
      <VIcon :icon="error ? 'tabler-alert-circle' : 'tabler-circle-check'" :color="error ? 'error' : 'primary'" />
      <span><slot /></span>
    </div>
    <template #actions>
      <VBtn icon="tabler-x" variant="text" color="primary" aria-label="Dismiss" @click="visible = false" />
    </template>
  </VSnackbar>
</template>

<style>
.app-notice.v-snackbar {
  padding-top: env(safe-area-inset-top, 0px);
}

.app-notice .v-snackbar__wrapper {
  min-width: 0;
  width: min(25rem, calc(100vw - 2rem));
  border: 1px solid var(--line);
  border-inline-start: 4px solid var(--green);
}

.notice-body {
  display: flex;
  align-items: center;
  gap: 12px;
  color: rgb(var(--v-theme-on-surface));
  line-height: 1.5;
  overflow-wrap: anywhere;
}
</style>
