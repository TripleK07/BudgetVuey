<script setup>
import { dayKey, localDate } from '@/recurring/calendar.mjs'

const props = defineProps({ label: { type: String, required: true }, min: String })
const day = defineModel({ type: String, required: true })
const touchPicker = useMediaQuery('(pointer: coarse) and (hover: none)')
const open = ref(false)
const selected = computed(() => day.value ? localDate(day.value) : null)
const minimum = computed(() => props.min ? localDate(props.min) : undefined)
const formatter = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' })
const display = computed(() => selected.value ? formatter.format(selected.value) : 'Choose date')

function selectDay(value) {
  if (value) {
    day.value = dayKey(value)
    open.value = false
  }
}
</script>

<template>
  <label v-if="touchPicker">
    {{ label }}
    <input v-model="day" type="date" :min="min" required>
  </label>
  <VMenu
    v-else
    v-model="open"
    :close-on-content-click="false"
    location="bottom start"
    :offset="6"
    min-width="0"
  >
    <template #activator="{ props: calendarProps }">
      <label>
        {{ label }}
        <button
          v-bind="calendarProps"
          type="button"
          class="between date-trigger"
          :aria-label="`${label}, ${display}`"
        >
          {{ display }}
          <VIcon icon="tabler-calendar" size="20" />
        </button>
      </label>
    </template>
    <VDatePicker
      :model-value="selected"
      :min="minimum"
      color="primary"
      hide-header
      elevation="6"
      rounded="lg"
      @update:model-value="selectDay"
    />
  </VMenu>
</template>
