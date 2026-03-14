<template>
    <div>
      <input
        ref="refFlatPicker"
        type="text"
        placeholder="Select month"
        :value="modelValue ? modelValue.toLocaleString('en-US', { year: 'numeric', month: 'long' }) : ''" 
        @input="onInput"          
      />
    </div>
  </template>
  
  <script setup>
  import { ref, computed, watch, defineProps, defineEmits, onMounted } from 'vue'
  import flatpickr from 'flatpickr'
  import monthSelectPlugin from 'flatpickr/dist/plugins/monthSelect/index.js'
  import 'flatpickr/dist/flatpickr.css'  
  import 'flatpickr/dist/plugins/monthSelect/style.css'
  import { useThemeConfig } from '@core/composable/useThemeConfig'
  
  const emit = defineEmits(['update:modelValue']) // Use this to update v-model
  const refFlatPicker = ref()
  
  const { theme } = useThemeConfig()
  const { modelValue } = defineProps({
    modelValue: {  // This is the value bound from the parent component
      type: Date,
      default: new Date()
    }
  })
  
  // Function to determine if the system theme is dark
  const getSystemTheme = () => {
    const systemDarkMode = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    return systemDarkMode ? 'dark' : 'light'
  }
  
  const updateFlatpickrTheme = () => {
    let currentTheme = theme.value
  
    if (currentTheme === 'system') {
      currentTheme = getSystemTheme()
    }
  
    flatpickr(refFlatPicker.value, {
      plugins: [
        monthSelectPlugin({
          shorthand: true,
          dateFormat: "F Y",
          altFormat: "F Y",
          theme: currentTheme,
        }),
      ],
      disableMobile: "true",
      defaultDate: modelValue,  
      onChange: (selectedDates) => {
        if (selectedDates.length > 0) {
          emit('update:modelValue', selectedDates[0])  // Emit selected date to parent
        }
        else{
          emit('update:modelValue', new Date())
        }
      }
    })
  }

  //set today date if user clear the date
  const onInput = (event) => {
  const inputDate = new Date(event.target.value)
    if (isNaN(inputDate)) {
        event.target.value = new Date().toLocaleString('en-US', { year: 'numeric', month: 'long' })
    }
 }
  
  // Watch for changes in theme
  watch(theme, updateFlatpickrTheme)
  
  // Initialize on mounted
  onMounted(() => {
    updateFlatpickrTheme()
  })
  
  </script>
  
  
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
  