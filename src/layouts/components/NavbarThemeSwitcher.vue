<script setup>
import { useThemeConfig } from '@core/composable/useThemeConfig'

const { theme } = useThemeConfig()
</script>

<template>
  <VMenu width="312" location="bottom end" :offset="8">
    <template #activator="{ props }">
      <button
        v-bind="props"
        type="button"
        class="toolbar-button"
        :aria-label="`Choose theme, currently ${theme}`"
      >
        <VIcon icon="tabler-brightness-half" size="22" />
      </button>
    </template>
    <ThemeSwitcher />
  </VMenu>
</template>
