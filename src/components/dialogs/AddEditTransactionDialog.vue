<script setup>
import { useOnline } from '@vueuse/core'
import { getAllCategoriesService } from '@/services/CategoryService'
import { getAllPaymentTypesService } from '@/services/PaymentTypeService'
import {
  deleteTransactionService,
  getTotalAmtByCategory,
  upsertTransactionService,
} from '@/services/TransactionService'
import { formattedMoney, positiveAmountRule } from '@/helper/format'
import { getStartAndEndOfMonth } from '@/helper/utils'
import { useUserDataStore } from '@/stores/userDataStore'

const props = defineProps({ transaction: { type: Object, required: true } })
const emit = defineEmits(['close', 'completed'])
const user = useUserDataStore()
const original = props.transaction
function isoDay(d) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}
const draft = reactive({
  category_id: '',
  payment_type_id: '',
  ...original,
  day: isoDay(original.date),
})
const type = ref(original.category_type || 'Expense')
const isExpense = computed(() => type.value === 'Expense')
const categories = ref([])
const availableCategories = computed(() => categories.value.filter(c => c.type === type.value))
const payments = ref([])
const loading = ref(true)
const online = useOnline()
const saving = ref(false)
const error = ref('')
const confirmDelete = ref(false)
const category = computed(() =>
  categories.value.find(c => c.id === draft.category_id && c.type === type.value),
)
const payment = computed(() => payments.value.find(p => p.id === draft.payment_type_id))
const date = computed(() =>
  draft.day === isoDay(original.date) ? original.date : new Date(`${draft.day}T00:00:00`),
)
const calendarOpen = ref(false)
const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' })

function selectDay(day) {
  if (day) {
    draft.day = isoDay(day)
    calendarOpen.value = false
  }
}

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
    const { from, to } = getStartAndEndOfMonth(d)
    const result = await getTotalAmtByCategory(from, to)
    if (stale)
      return
    if (!result.success) {
      guidance.value = 'Category spending is unavailable.'
      return
    }
    const included
      = original.id
      && original.category_description === c.description
      && original.date >= from
      && original.date <= to
    spent.value
      = (result.transactionByCategory[c.description] ?? 0) - (included ? Number(original.amount) : 0)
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
async function commit(remove = false) {
  if (saving.value || !online.value)
    return
  if (!remove && (!category.value || (isExpense.value && !payment.value))) {
    error.value = isExpense.value
      ? 'Choose a category and payment method.'
      : 'Choose an income category.'
    return
  }
  saving.value = true
  error.value = ''
  try {
    const result = remove
      ? await deleteTransactionService(original.id)
      : await upsertTransactionService({
        id: original.id ?? null,
        amount: Number(draft.amount),
        date: date.value,
        description: draft.description.trim(),
        remark: draft.remark ?? '',
        category_id: category.value.id,
        category_type: category.value.type,
        category_description: category.value.description,
        ...(isExpense.value && {
          payment_type_id: payment.value.id,
          payment_type_name: payment.value.name,
        }),
      })
    if (!result?.success)
      throw new Error('Transaction request failed')
    emit('completed', remove ? 'deleted' : 'saved', date.value)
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
    :width="$vuetify.display.width <= 900 ? '100%' : 490"
    location="right"
    aria-labelledby="editor-title"
    @keydown.esc="!saving && emit('close')"
  >
    <form class="editor" @submit.prevent="!confirmDelete && commit()">
      <div class="between">
        <h2 id="editor-title">
          {{ original.id ? 'Edit Transaction' : 'Add Transaction' }}
        </h2>
        <button type="button" aria-label="Close" :disabled="saving" @click="emit('close')">
          <VIcon icon="tabler-x" />
        </button>
      </div>
      <small>Ledger · {{ user.ledger.name }}</small>
      <fieldset :disabled="saving || confirmDelete">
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
          Amount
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
        <label>
          Description
          <input v-model="draft.description" required pattern=".*\S.*">
        </label>
        <VProgressLinear v-if="busy" indeterminate />
        <button v-else-if="!validSetup" type="button" class="link" @click="setup">
          {{ categoriesReady ? 'Retry loading payment methods' : 'Retry loading categories' }}
        </button>
        <AppSelect
          v-if="$vuetify.display.width > 900"
          :model-value="draft.category_id || null"
          label="Category"
          placeholder="Choose a category"
          :items="availableCategories"
          item-title="description"
          item-value="id"
          :disabled="saving || confirmDelete || !categoriesReady"
          hide-details
          @update:model-value="draft.category_id = $event"
        />
        <label v-else>
          Category
          <select v-model="draft.category_id" required>
            <option disabled value="">Choose a category</option>
            <option v-for="c in availableCategories" :key="c.id" :value="c.id">
              {{ c.description }}
            </option>
          </select>
        </label>
        <small v-if="spent !== null" :class="left < 0 ? 'cost' : 'gain'">
          {{ formattedMoney(Math.abs(left)) }} {{ left < 0 ? 'over' : 'left in' }} this category’s
          monthly budget
        </small>
        <small v-else-if="guidance">{{ guidance }}</small>
        <AppSelect
          v-if="isExpense && $vuetify.display.width > 900"
          :model-value="draft.payment_type_id || null"
          label="Payment method"
          placeholder="Choose a payment method"
          :items="payments"
          item-title="name"
          item-value="id"
          :disabled="saving || confirmDelete || !methodsReady"
          hide-details
          @update:model-value="draft.payment_type_id = $event"
        />
        <label v-else-if="isExpense">
          Payment method
          <select v-model="draft.payment_type_id" required>
            <option disabled value="">Choose a payment method</option>
            <option v-for="p in payments" :key="p.id" :value="p.id">{{ p.name }}</option>
          </select>
        </label>
        <p v-if="categoriesReady && !availableCategories.length">
          Add an {{ type.toLowerCase() }} category from the account menu first.
        </p>
        <p v-if="isExpense && methodsReady && !payments.length">
          Add a payment method from the account menu first.
        </p>
        <VMenu
          v-if="$vuetify.display.width > 900"
          v-model="calendarOpen"
          :close-on-content-click="false"
          location="bottom start"
          :offset="6"
          min-width="0"
        >
          <template #activator="{ props: calendarProps }">
            <label>
              Date
              <button
                v-bind="calendarProps"
                type="button"
                class="between date-trigger"
                :aria-label="`Date, ${dateFormat.format(date)}`"
              >
                {{ dateFormat.format(date) }}
                <VIcon icon="tabler-calendar" size="20" />
              </button>
            </label>
          </template>
          <VDatePicker
            :model-value="date"
            color="primary"
            hide-header
            elevation="6"
            rounded="lg"
            @update:model-value="selectDay"
          />
        </VMenu>
        <label v-else>
          Date
          <input v-model="draft.day" type="date" required>
        </label>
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
            <button type="button" class="action danger" :disabled="saving || !online" @click="commit(true)">
              {{ saving ? 'Deleting…' : 'Delete transaction' }}
            </button>
          </div>
        </template>
        <button v-else class="action" :disabled="saving || !online || !validSetup" type="submit">
          {{ saving ? 'Saving…' : 'Save transaction' }}
        </button>
      </footer>
    </form>
  </VDialog>
</template>
