// One bounded preview per tab. Never used as a write source or pagination cursor.
const key = 'budgetvuey:history:v1'
const lifetime = 30 * 60 * 1000

let expiryTimer

function scheduleExpiry(delay) {
  clearTimeout(expiryTimer)
  expiryTimer = setTimeout(clearPreview, delay)
  expiryTimer.unref?.()
}

export function clearPreview() {
  clearTimeout(expiryTimer)
  try {
    sessionStorage.removeItem(key)
  }
  catch {
    // Storage may be disabled.
  }
}

export function savePreview(scope, transactions) {
  try {
    const rows = transactions.slice(0, 50).map(({ id, description, date, amount, category_description, payment_type_name, profit, category_type }) =>
      ({ id, description, date, amount, category_description, payment_type_name, profit, category_type }))
    sessionStorage.setItem(key, JSON.stringify({ scope, rows, saved: Date.now() }))
    scheduleExpiry(lifetime)
  }
  catch {
    clearPreview()
  }
}

export function readPreview(scope) {
  try {
    const data = JSON.parse(sessionStorage.getItem(key))
    const age = Date.now() - data?.saved
    if (data?.scope !== scope || !(age >= 0 && age < lifetime)) {
      clearPreview()
      return []
    }
    scheduleExpiry(lifetime - age)
    return data.rows.map(row => ({ ...row, date: new Date(row.date) }))
  }
  catch {
    clearPreview()
    return []
  }
}
