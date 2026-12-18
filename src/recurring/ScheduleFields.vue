<script setup>
const props = defineProps({ settings: { type: Object, required: true }, minimum: String })
const plan = props.settings
const reminders = [
  { title: 'Off', value: -1 },
  { title: 'On due date', value: 0 },
  { title: '1 day before', value: 1 },
  ...[3, 7, 14].map(value => ({ title: `${value} days before`, value })),
  { title: 'Custom', value: 'custom' },
]
const presets = reminders.map(item => item.value)
const reminderMode = ref(presets.includes(plan.reminder) ? plan.reminder : 'custom')
watch(reminderMode, (mode) => {
  plan.reminder = mode === 'custom' ? 2 : mode
})
</script>

<template>
  <AppSelect
    v-model="plan.frequency"
    label="Repeat"
    :items="['Weekly', 'Monthly', 'Yearly', 'Custom']"
    hide-details
  />
  <template v-if="plan.frequency === 'Custom'">
    <label>
      Every
      <input v-model.number="plan.interval" type="number" required min="1" max="100">
    </label>
    <AppSelect
      v-model="plan.unit"
      label="Unit"
      :items="['days', 'weeks', 'months', 'years']"
      hide-details
    />
  </template>
  <AppSelect
    v-model="plan.variable"
    label="Amount type"
    :items="[{ title: 'Fixed', value: false }, { title: 'Variable', value: true }]"
    hide-details
    @update:model-value="plan.automatic = false"
  />
  <small v-if="plan.variable">Confirm the actual amount each time. Estimates are only used for forecasts.</small>
  <AppSelect
    v-else
    v-model="plan.automatic"
    label="Recording"
    :items="[{ title: 'Manual', value: false }, { title: 'Automatic', value: true }]"
    hide-details
  />
  <AppSelect
    v-model="plan.ending"
    label="Ends"
    :items="[
      { title: 'Never', value: 'Never' },
      { title: 'On a date', value: 'Date' },
      { title: 'After count', value: 'Count' },
    ]"
    hide-details
  />
  <AppDateField v-if="plan.ending === 'Date'" v-model="plan.until" label="End date" :min="minimum" />
  <label v-if="plan.ending === 'Count'">
    Payments
    <input v-model.number="plan.limit" required type="number" :min="(plan.completed || 0) + 1" max="100000">
  </label>
  <AppSelect v-model="reminderMode" label="Reminder" :items="reminders" hide-details />
  <label v-if="reminderMode === 'custom'">
    Days before
    <input v-model.number="plan.reminder" type="number" required min="1" max="365">
  </label>
</template>
