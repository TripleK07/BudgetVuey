<script setup>
defineProps({ title: { type: String, required: true } })
</script>

<template>
  <section class="account-page">
    <h1>{{ title }}</h1>
    <slot />
  </section>
</template>

<style scoped>
.account-page {
  max-width: 38rem;
  margin: clamp(0px, 4vw, 3rem) auto;
  padding: clamp(1.125rem, 4vw, 2rem);
  background: rgb(var(--v-theme-surface));
  border: 1px solid var(--line);
  border-radius: 16px;
  overflow-wrap: anywhere;
}

.account-page,
.account-page h1 {
  color: rgb(var(--v-theme-on-surface));
}

.account-page h1 {
  font-size: 1.6rem;
  line-height: 1.25;
  letter-spacing: -.03em;
  margin-block-end: 1.25rem;
}

.account-page :deep(p) {
  margin: 0;
  line-height: 1.6;
}
</style>
