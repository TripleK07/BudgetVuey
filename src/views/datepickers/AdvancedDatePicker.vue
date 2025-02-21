<template>
  <div class="month-rotator">
    <v-chip @click="previous" class="custom-chip"> 
      <VIcon size="20" icon="tabler-chevron-left"/>
      {{ previousMonth }}&nbsp;&nbsp;
    </v-chip>
      
    <span class="current-date">
      {{ currentMonth }}
      <VIcon size="20" icon="tabler-filter-search" style="margin-left:10px" @click="showFilterDialog"/>
    </span>

    <v-chip @click="next" class="custom-chip"> 
      &nbsp;&nbsp;{{ nextMonth }}
      <VIcon size="20" icon="tabler-chevron-right"/>
    </v-chip>
    
    <VDialog :width="$vuetify.display.smAndDown ? 'auto' : 900" :model-value="isDialogVisible"
    @update:model-value="onReset" no-click-animation persistent>
      <!-- 👉 Dialog close btn -->
      <DialogCloseBtn @click="onReset" />

      <VCard class="pa-sm-8 pa-5">
        <!-- 👉 Title -->
        <VCardItem class="text-center">
          <VCardTitle class="text-h4 mb-3">
            Test
          </VCardTitle>
        </VCardItem>

        <VCardText class="mt-6">
          
        </VCardText>
      </VCard>
    </VDialog>
  </div>
</template>

<script setup>
import { ref, computed, onBeforeMount } from 'vue'
import { formattedDateMMM, formattedDateMMMYYYY } from '@/helper/format.js'
import flatPickr from 'vue-flatpickr-component'
import 'flatpickr/dist/flatpickr.css'

const emit = defineEmits()
const currentDate = ref()
const isDialogVisible = ref(false)

const flatpickrConfig = ref({
  mode: "range", // This enables date range selection
  dateFormat: "Y-m-d", // Adjust date format as needed
  altInput: true, // If you want to show a pretty date format
  altFormat: "j M Y", // The alternative format for the displayed date
})

const previousMonth = computed(() => {
    const prevDate = new Date(currentDate.value)
    prevDate.setMonth(currentDate.value.getMonth() - 1)
    return formattedDateMMM(prevDate)
})

const currentMonth = computed(()=>{
  return formattedDateMMMYYYY(currentDate.value)
})

const nextMonth = computed(() => {
    const nextDate = new Date(currentDate.value)
    nextDate.setMonth(currentDate.value.getMonth() + 1)
    return formattedDateMMM(nextDate)
})

const previous = () => {
  var date = new Date(currentDate.value)
  date.setMonth(date.getMonth() - 1)
  currentDate.value = date

  emit('update:month', date)
}

const next = () => {
  var date = new Date(currentDate.value)
  date.setMonth(date.getMonth() + 1)
  currentDate.value = date
  
  emit('update:month', date)
}

onBeforeMount(()=>{
  currentDate.value = new Date()
})

const showFilterDialog = () => {
  isDialogVisible.value = true
}

const onReset = () => {
  isDialogVisible.value = false
}
</script>

<style scoped>
#flatpickr-container {
  display: inline-block; /* Ensure it's sized based on content */
}

/* Ensure input box resizes based on content */
#flatpickr-container .flatpickr-input {
  width: auto !important; /* Adjust width to fit the content */
  padding: 5px 15px;
  border: solid 2px rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 5px;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
  font-size: 14px; /* Adjust font size to your liking */
  white-space: nowrap; /* Prevent content from wrapping */
  text-align: center; /* Optional: center the text */
}

/* Optional: Ensure input box is properly sized on focus */
#flatpickr-container .flatpickr-input:focus {
  outline: none;
  border-color: rgb(var(--v-theme-primary));
}

.current-date{
    font-size: .8rem;
    color: var(--initial-loader-color);
}

.month-rotator {
  display: flex;
  align-items: center;
  justify-content: center;
}

span {
  margin: 0 20px;
  font-weight: bold;
}
</style>
