<script setup>
import { ref } from 'vue'
import flatPickr from 'vue-flatpickr-component'
import 'flatpickr/dist/flatpickr.css'

const emit = defineEmits(['update:onchoosen'])
const date = ref(null)
const flatpickrConfig = ref({
  mode: 'range', // This enables date range selection
  dateFormat: 'Y-m-d', // Adjust date format as needed
  // altInput: true, // If you want to show a pretty date format
  // altFormat: "F j, Y", // The alternative format for the displayed date
})

function onDateChange(selectedDates) {
  emit('update:onchoosen', { from: selectedDates[0] ?? null, to: selectedDates[1] ?? null })
}
</script>

<template>
  <span id="flatpickr-container">
    <flat-pickr v-model="date" :config="flatpickrConfig" placeholder="Choose date range" @on-change="onDateChange" />
  </span>
</template>

<style scoped>
/* Style all input elements under the container */
#flatpickr-container input {
  border: solid 2px;
  border-radius: 5px;
  padding: 5px 15px;
  width: 200px;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
  border-color: rgba(var(--v-border-color), var(--v-border-opacity));
}

/* Style input elements on focus */
#flatpickr-container input:focus {
  outline: none;
  border-color: rgb(var(--v-theme-primary));
}
</style>
