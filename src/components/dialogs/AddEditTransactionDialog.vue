<script setup>
import { useOnline } from '@vueuse/core'
import { dayKey, localDate } from '@/recurring/calendar.mjs'
import ScheduleFields from '@/recurring/ScheduleFields.vue'
import { useRecurringEditor } from '@/recurring/useRecurringEditor'
import { getAllCategoriesService } from '@/services/CategoryService'
import { getAllPaymentTypesService } from '@/services/PaymentTypeService'
import {
  deleteTransactionService,
  getMonthlyExpenseBreakdowns,
  upsertTransactionService,
} from '@/services/TransactionService'
import { formattedMoney, positiveAmountRule } from '@/helper/format'
import { useUserDataStore } from '@/stores/userDataStore'

const props = defineProps({ transaction: { type: Object, required: true } })
const emit = defineEmits(['close', 'completed'])
const user = useUserDataStore()
const original = props.transaction
const form = ref(null)
const draft = reactive({
  category_id: '',
  payment_type_id: '',
  ...original,
  day: dayKey(original.date),
})
const { make, future, selectedKeys, choices, settings, activeRow, minimum, existingMatches, submit, scheduleBusy } = useRecurringEditor(original, draft)
const editableOccurrence = computed(() => activeRow.value && ['Active', 'Paused'].includes(activeRow.value.schedule.status))
const error = ref('')
const checking = ref(!!original.row)
async function review() {
  checking.value = true
  try {
    await existingMatches()
    checking.value = false
  }
  catch {
    error.value = 'Couldn’t check for existing payments. Close and retry.'
  }
}
const type = ref(original.category_type || 'Expense')
const isExpense = computed(() => type.value === 'Expense')
const categories = ref([])
const availableCategories = computed(() => categories.value.filter(c => c.type === type.value))
const payments = ref([])
const loading = ref(true)
const online = useOnline()
const saving = ref(false)
const confirmDelete = ref(false)
if (original.row)
  review()
const category = computed(() =>
  categories.value.find(c => c.id === draft.category_id && c.type === type.value),
)
const payment = computed(() => payments.value.find(p => p.id === draft.payment_type_id))
const date = computed(() =>
  draft.day === dayKey(original.date) ? original.date : localDate(draft.day),
)
const guidance = ref('')
const categoriesReady = ref(false)
const methodsReady = ref(false)
const loadingMethods = ref(false)
const validSetup = computed(() => categoriesReady.value && (!isExpense.value || methodsReady.value))
const busy = computed(() => loading.value || (isExpense.value && loadingMethods.value))

function selectType(kind) {
  if (type.value === kind)
    return

  draft.category_id = ''
  type.value = kind
}

async function loadCategories() {
  loading.value = true
  const result = await getAllCategoriesService()
  if (result?.success) {
    categories.value = result.categories
    categoriesReady.value = true
  }
  loading.value = false
}

async function loadMethods() {
  if (!isExpense.value || methodsReady.value || loadingMethods.value)
    return
  loadingMethods.value = true
  const result = await getAllPaymentTypesService()
  if (result?.success) {
    payments.value = result.PaymentTypes
    if (!draft.payment_type_id || original.category_type === 'Income')
      draft.payment_type_id = payments.value.find(p => p.is_default)?.id ?? ''
    methodsReady.value = true
  }
  loadingMethods.value = false
}

function setup() {
  if (!categoriesReady.value)
    loadCategories()
  loadMethods()
}
setup()
watch(type, () => {
  error.value = ''
  loadMethods()
})
const spent = ref(null)
watch(
  [category, date],
  async ([c, d], _, cleanup) => {
    let stale = false
    cleanup(() => {
      stale = true
    })
    spent.value = null
    guidance.value = ''
    if (!c || c.type !== 'Expense' || !c.budget || !Number.isFinite(d.getTime()))
      return
    const result = await getMonthlyExpenseBreakdowns(d)
    if (stale)
      return
    if (!result.success) {
      guidance.value = 'Category spending is unavailable.'
      return
    }
    const included
      = original.id
      && original.category_type === 'Expense'
      && original.category_description === c.description
      && original.date.getFullYear() === d.getFullYear()
      && original.date.getMonth() === d.getMonth()
    spent.value
      = (result.byCategory[c.description] ?? 0) - (included ? Number(original.amount) : 0)
  },
  { immediate: true },
)
const left = computed(() => category.value?.budget - spent.value - Number(draft.amount || 0))
function warn(event) {
  if (saving.value) {
    event.preventDefault()
    event.returnValue = ''
  }
}
useEventListener(window, 'beforeunload', warn)
async function commit(remove = false, choice = null) {
  if (saving.value || !online.value || scheduleBusy.value || checking.value)
    return
  if (!remove && choice && !form.value.reportValidity())
    return
  if (!remove && make.value && settings.ending === 'Date' && (!settings.until || settings.until < minimum.value)) {
    error.value = `Choose an end date on or after ${minimum.value}.`
    return
  }
  if (!remove && (!category.value || (isExpense.value && !payment.value))) {
    error.value = isExpense.value
      ? 'Choose a category and payment method.'
      : 'Choose an income category.'
    return
  }
  saving.value = true
  error.value = ''
  try {
    const entry = remove
      ? null
      : {
          amount: Number(draft.amount),
          description: draft.description.trim(),
          remark: draft.remark ?? '',
          category_id: category.value.id,
          category_type: category.value.type,
          category_description: category.value.description,
          ...(isExpense.value && {
            payment_type_id: payment.value.id,
            payment_type_name: payment.value.name,
          }),
        }
    const handled = await submit(entry, date.value, remove, choice)
    if (handled === 'review') {
      form.value.querySelector('fieldset')?.scrollTo(0, 0)
      form.value?.scrollTo(0, 0)
      return
    }
    const result = handled
      ? { success: true }
      : remove
        ? await deleteTransactionService(original.id)
        : await upsertTransactionService({ ...entry, id: original.id ?? null, date: date.value })
    if (!result?.success)
      throw new Error('Transaction request failed')
    emit('completed', handled || (remove ? 'deleted' : 'saved'), date.value)
  }
  catch {
    error.value = remove
      ? 'Couldn’t delete this transaction. Try again.'
      : 'Couldn’t save. Check your connection and try again.'
  }
  finally {
    saving.value = false
  }
}
</script>

<template>
  <VDialog
    :model-value="true"
    persistent
    :fullscreen="$vuetify.display.width <= 900"
    :width="$vuetify.display.width <= 900 ? '100%' : 540"
    location="right"
    aria-labelledby="editor-title"
    @keydown.esc="!saving && emit('close')"
  >
    <form ref="form" class="editor" @submit.prevent="!confirmDelete && commit()">
      <div class="between">
        <h2 id="editor-title">
          {{ original.settings ? 'Edit schedule' : original.scheduleOnly ? 'New schedule' : original.row ? 'Confirm payment' : original.id ? 'Edit Transaction' : 'Add Transaction' }}
        </h2>
        <button type="button" aria-label="Close" :disabled="saving" @click="emit('close')">
          <VIcon icon="tabler-x" />
        </button>
      </div>
      <small>Ledger · {{ user.ledger.name }}</small>
      <fieldset :disabled="saving || confirmDelete" :inert="saving || confirmDelete">
        <template v-if="choices.length">
          <strong>Possible matches · closest date first</strong>
          <small v-if="make && !original.row">Choosing a match uses the existing schedule. To start a new one, choose Create separate schedule.</small>
          <template v-for="c in choices" :key="c.item.id || c.row.key">
            <AppSelect
              v-if="c.alternatives?.length > 1"
              label="Scheduled date"
              :model-value="selectedKeys[c.item.id] || c.alternatives[0].key"
              :items="c.alternatives"
              item-title="day"
              item-value="key"
              hide-details
              @update:model-value="selectedKeys[c.item.id] = $event"
            />
            <button type="button" class="link text-left" @click="commit(false, c)">
              {{ c.label }} · {{ c.item.description }} · {{ c.item.day }} · {{ formattedMoney(c.item.amount) }}
            </button>
          </template>
          <button type="button" class="link" @click="commit(false, 'separate')">
            {{ original.row ? 'Record new payment' : make ? 'Create separate schedule' : 'Keep both' }}
          </button>
          <button type="button" @click="emit('close')">
            Cancel
          </button>
        </template>
        <div class="switcher">
          <button
            v-for="kind in ['Expense', 'Income']"
            :key="kind"
            type="button"
            :aria-pressed="type === kind"
            @click="selectType(kind)"
          >
            {{ kind }}
          </button>
        </div>
        <label>
          {{ original.row && original.row.schedule.variable ? 'Actual amount' : 'Amount' }}
          <input
            v-model.number="draft.amount"
            :autofocus="$vuetify.display.width > 900"
            type="number"
            inputmode="decimal"
            required
            min="0.00000001"
            :rules="[positiveAmountRule]"
            step="any"
            placeholder="0.00"
          >
        </label>
        <AppDateField
          v-if="!(original.id && make)"
          v-model="draft.day"
          :label="original.scheduleOnly ? original.settings?.completed ? 'Next transaction date' : 'Start date' : 'Transaction date'"
        />
        <label class="editor-wide">
          Description
          <input v-model="draft.description" required pattern=".*\S.*">
        </label>
        <VProgressLinear v-if="busy" indeterminate />
        <button v-else-if="!validSetup" type="button" class="link" @click="setup">
          {{ categoriesReady ? 'Retry loading payment methods' : 'Retry loading categories' }}
        </button>
        <AppSelect
          :model-value="draft.category_id || null"
          label="Category"
          placeholder="Choose category"
          :items="availableCategories"
          item-title="description"
          item-value="id"
          :disabled="saving || confirmDelete || !categoriesReady"
          hide-details
          @update:model-value="draft.category_id = $event"
        />
        <AppSelect
          v-if="isExpense"
          :model-value="draft.payment_type_id || null"
          label="Payment method"
          placeholder="Choose method"
          :items="payments"
          item-title="name"
          item-value="id"
          :disabled="saving || confirmDelete || !methodsReady"
          hide-details
          @update:model-value="draft.payment_type_id = $event"
        />
        <small v-if="spent !== null" :class="left < 0 ? 'cost' : 'gain'">
          {{ formattedMoney(Math.abs(left)) }} {{ left < 0 ? 'over' : 'left in' }} this category’s
          monthly budget
        </small>
        <small v-else-if="guidance">{{ guidance }}</small>
        <p v-if="categoriesReady && !availableCategories.length">
          Add an {{ type.toLowerCase() }} category from the account menu first.
        </p>
        <p v-if="isExpense && methodsReady && !payments.length">
          Add a payment method from the account menu first.
        </p>
        <AppSelect
          v-if="editableOccurrence"
          v-model="future"
          class="editor-wide"
          label="Apply to"
          :items="[
            { title: 'This occurrence only', value: false },
            { title: 'This and future occurrences', value: true },
          ]"
          hide-details
        />
        <AppSelect
          v-else-if="!activeRow && !original.scheduleOnly"
          v-model="make"
          label="Make recurring"
          :items="[{ title: 'No', value: false }, { title: 'Yes', value: true }]"
          hide-details
        />
        <template v-if="make">
          <ScheduleFields :settings="settings" :minimum="minimum" />
          <small v-if="original.id">Next occurrence {{ minimum }}. Only future payments count. The original entry stays unchanged.</small>
          <small v-else-if="original.settings">Changes apply from {{ minimum }}. Recorded transactions stay unchanged.</small>
          <small v-else-if="original.scheduleOnly">Past dates will be processed on save.</small>
          <small v-else>Record this transaction now. Next occurrence {{ minimum }}.</small>
        </template>
        <details :open="!!original.remark">
          <summary>Note (optional)</summary>
          <textarea v-model="draft.remark" aria-label="Note" />
        </details>
        <button v-if="original.id" type="button" class="cost" @click="confirmDelete = true">
          Delete transaction
        </button>
      </fieldset>
      <footer>
        <p v-if="!online" role="status">
          {{ saving ? 'Waiting for confirmation. Keep this screen open.' : 'Reconnect to save or delete transactions.' }}
        </p>
        <p v-if="error" role="alert" class="cost">
          {{ error }}
        </p>
        <template v-if="confirmDelete">
          <p>Delete this transaction permanently?</p>
          <div class="between">
            <button type="button" :disabled="saving" @click="confirmDelete = false">
              Cancel
            </button>
            <button type="button" class="action danger" :disabled="saving || !online" @click="commit('skipped')">
              {{ saving ? 'Deleting…' : editableOccurrence ? 'Delete and skip' : 'Delete transaction' }}
            </button>
          </div>
          <button v-if="editableOccurrence" type="button" class="link" :disabled="saving || !online" @click="commit('pending')">
            Delete and mark as pending
          </button>
        </template>
        <p v-else-if="choices.length">
          Choose an option above to continue.
        </p>
        <button v-else class="action" :disabled="saving || checking || scheduleBusy || !online || !validSetup" type="submit">
          {{ saving ? 'Saving…' : checking ? 'Checking payments…' : original.scheduleOnly || (original.id && make) ? 'Save schedule' : 'Save transaction' }}
        </button>
      </footer>
    </form>
  </VDialog>
</template>
