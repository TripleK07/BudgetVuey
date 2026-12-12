<script setup>
import { useThemeConfig } from '@core/composable/useThemeConfig'
import { useUserDataStore } from '@/stores/userDataStore'
import { getPreferenceByUserIdService, updatePreferenceService } from '@/services/Preference'

const { theme } = useThemeConfig()
const store = useUserDataStore()
const prefs = computed(() => store.preferences)
const saving = ref(false)
const error = ref(false)
const example = computed(() => (12345.67).toLocaleString('en-US', {
  minimumFractionDigits: prefs.value.fractionDigit,
  maximumFractionDigits: prefs.value.fractionDigit,
  useGrouping: prefs.value.thousand_separator,
}))

async function change(key, value) {
  if (saving.value || value === '')
    return
  saving.value = true
  error.value = false
  try {
    const current = prefs.value.id ? prefs.value : (await getPreferenceByUserIdService(store.user.id))?.preference
    if (!current?.id)
      throw new Error('Unable to save preferences')
    const next = { ...current, [key]: value }
    const result = await updatePreferenceService(next)
    if (!result.success)
      throw new Error('Unable to save preferences')
    store.updatePreference(next)
  }
  catch {
    error.value = true
  }
  finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="preferences">
    <h1>Settings</h1>
    <p v-if="error" role="alert" class="cost">
      Couldn’t save this change. Please try again.
    </p>
    <h2>Appearance</h2>
    <section class="panel">
      <label>Theme
        <select v-model="theme">
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </label>
    </section>
    <h2>Number format</h2>
    <section class="panel" :aria-busy="saving">
      <label>Thousands separator
        <BudgetSwitch
          aria-label="Thousands separator" :disabled="saving" :model-value="prefs.thousand_separator"
          @update:model-value="change('thousand_separator', $event)"
        />
      </label>
      <label>Decimal places
        <select :value="prefs.fractionDigit" :disabled="saving" @change="change('fractionDigit', Number($event.target.value))">
          <option v-for="n in [0, 1, 2]" :key="n" :value="n">{{ n }}</option>
        </select>
      </label>
      <div>Preview <b>{{ example }}</b></div>
    </section>
    <h2>Notifications</h2>
    <section class="panel" :aria-busy="saving">
      <label>Daily reminder
        <BudgetSwitch
          aria-label="Daily reminder" :disabled="saving" :model-value="prefs.daily_reminder"
          @update:model-value="change('daily_reminder', $event)"
        />
      </label>
      <label v-if="prefs.daily_reminder">Reminder time
        <input type="time" required :disabled="saving" :value="prefs.reminder_time" @change="change('reminder_time', $event.target.value)">
      </label>
    </section>
  </div>
</template>

<style scoped>
.preferences {max-width:680px;margin:auto}
.preferences h2 {margin:28px 0 12px;font-size:17px}
.panel {padding:0 18px}
.panel > * {display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:64px;padding:8px 0}
.panel > * + * {border-top:1px solid var(--line)}
.panel > div {color:var(--quiet);min-height:48px}
input,select {font-size:16px;color:inherit;min-height:44px}
</style>
