<script setup>
import { defineEmits, defineProps, onMounted, ref, watch } from 'vue'
import flatpickr from 'flatpickr'
import monthSelectPlugin from 'flatpickr/dist/plugins/monthSelect/index.js'
import 'flatpickr/dist/flatpickr.css'
import 'flatpickr/dist/plugins/monthSelect/style.css'
import { useThemeConfig } from '@core/composable/useThemeConfig'

const { modelValue, compact } = defineProps({
  compact: Boolean,
  modelValue: { // This is the value bound from the parent component
    type: Date,
    default: new Date(),
  },
})
const emit = defineEmits(['update:modelValue']) // Use this to update v-model
const refFlatPicker = ref()
const dateFormat = compact ? 'M Y' : 'F Y'
const formatMonth = date => flatpickr.formatDate(date, dateFormat)

const { theme } = useThemeConfig()
// Function to determine if the system theme is dark
function getSystemTheme() {
  const systemDarkMode = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
  return systemDarkMode ? 'dark' : 'light'
}

function updateFlatpickrTheme() {
  let currentTheme = theme.value

  if (currentTheme === 'system')
    currentTheme = getSystemTheme()

  flatpickr(refFlatPicker.value, {
    plugins: [
      monthSelectPlugin({
        shorthand: true,
        dateFormat,
        altFormat: dateFormat,
        theme: currentTheme,
      }),
    ],
    disableMobile: 'true',
    defaultDate: modelValue,
    onChange: (selectedDates) => {
      if (selectedDates.length > 0)
        emit('update:modelValue', selectedDates[0]) // Emit selected date to parent

      else
        emit('update:modelValue', new Date())
    },
  })
}

// set today date if user clear the date
function onInput(event) {
  const inputDate = new Date(event.target.value)
  if (isNaN(inputDate))
    event.target.value = formatMonth(new Date())
}

// Watch for changes in theme
watch(theme, updateFlatpickrTheme)

// Initialize on mounted
onBeforeUnmount(() => refFlatPicker.value?._flatpickr?.destroy())
onMounted(() => {
  updateFlatpickrTheme()
})
</script>

<template>
  <div>
    <input
      ref="refFlatPicker"
      type="text"
      aria-label="Select month" placeholder="Select month"
      :value="modelValue ? formatMonth(modelValue) : ''"
      @input="onInput"
    >
  </div>
</template>

  <style scoped>
  /* Common styles for both light and dark themes */
  input {
    border: solid 2px;
    border-radius: 5px;
    padding: 5px 15px;
    width: 100%;
    color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
    border-color: rgba(var(--v-border-color), var(--v-border-opacity));
  }

    input:focus {
        outline: none;
        border-color: rgb(var(--v-theme-primary));
    }
  </style>
