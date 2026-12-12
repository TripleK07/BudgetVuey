<script setup>
const checked = defineModel({ type: Boolean, required: true })
</script>

<template>
  <input v-model="checked" type="checkbox" role="switch" class="budget-switch">
</template>

<style scoped>
input.budget-switch {
  appearance: none;
  flex: none;
  display: grid;
  align-items: center;
  width: 48px;
  height: 44px;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
}

.budget-switch::before,
.budget-switch::after {
  content: '';
  grid-area: 1 / 1;
  border-radius: 999px;
}

.budget-switch::before {
  height: 28px;
  background: var(--quiet);
}

.budget-switch::after {
  width: 22px;
  height: 22px;
  margin-inline: 3px;
  background: rgb(var(--v-theme-surface));
  box-shadow: 0 1px 3px #0003;
}

.budget-switch:checked::before {
  background: rgb(var(--v-theme-primary));
}

.budget-switch:checked::after {
  transform: translateX(20px);
  background: rgb(var(--v-theme-on-primary));
}

.budget-switch:disabled {
  cursor: default;
  opacity: .6;
}

@media (prefers-reduced-motion: no-preference) {
  .budget-switch::before { transition: background-color .16s; }
  .budget-switch::after { transition: transform .16s ease-out; }
}
</style>
