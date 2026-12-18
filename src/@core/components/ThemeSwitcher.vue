<script setup>
import { useThemeConfig } from '@core/composable/useThemeConfig'

const { theme } = useThemeConfig()
const choices = [
  { value: 'system', label: 'System', icon: 'tabler-brightness-half' },
  { value: 'light', label: 'Light', icon: 'tabler-sun-high' },
  { value: 'dark', label: 'Dark', icon: 'tabler-moon' },
]
</script>

<template>
  <div class="theme-options" role="group" aria-label="Theme">
    <button
      v-for="choice in choices"
      :key="choice.value"
      type="button"
      :aria-pressed="theme === choice.value"
      @click="theme = choice.value"
    >
      <VIcon :icon="choice.icon" size="18" />
      {{ choice.label }}
    </button>
  </div>
</template>

<style scoped>
.theme-options {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  width: min(100%, 312px);
  padding: 4px;
  border-radius: 14px;
  background: var(--wash);
}

button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-height: 44px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  color: var(--quiet);
}

button:hover {
  color: var(--green);
}

button[aria-pressed="true"] {
  background: rgb(var(--v-theme-surface));
  color: var(--green);
  box-shadow: 0 1px 4px #102e201f;
}

@media (max-width: 360px) {
  button {
    flex-direction: column;
    gap: 2px;
  }
}
</style>
