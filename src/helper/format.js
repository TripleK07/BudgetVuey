import { useUserDataStore } from '@/stores/userDataStore'

export function formattedDate(pdate) {
  const date = new Date(pdate)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function formattedDateMMMYYYY(pdate) {
  const date = new Date(pdate)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
  })
}

export function formattedDateMMM(pdate) {
  const date = new Date(pdate)
  return date.toLocaleDateString('en-US', {
    month: 'short',
  })
}

export function formattedDateDDMMM(pdate) {
  const date = new Date(pdate)
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

export function formattedMoney(pAmt) {
  const userDataStore = useUserDataStore()
  const preferences = userDataStore.getPreferences()

  return Intl.NumberFormat('en-US', {
    minimumFractionDigits: preferences.fractionDigit, // Ensures at least two decimal places
    maximumFractionDigits: preferences.fractionDigit, // Limits to two decimal places)
    useGrouping: preferences.thousand_separator, // Conditionally enable thousand separator
  }).format(pAmt)
}

export function formattedMoneyNoPrecision(pAmt) {
  const userDataStore = useUserDataStore()
  const preferences = userDataStore.getPreferences()

  return Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0, // Ensures at least two decimal places
    maximumFractionDigits: 0, // Limits to two decimal places)
    useGrouping: preferences.thousand_separator, // Conditionally enable thousand separator
  }).format(pAmt)
}

export function positiveAmountRule(value) {
  const amount = Number(value)
  return (Number.isFinite(amount) && amount >= 0) || 'Enter an amount of zero or more.'
}
