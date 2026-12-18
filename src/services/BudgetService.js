import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  runTransaction,
} from 'firebase/firestore'
import { clearReadCache, getCachedDocs } from '@/services/ReadService'
import { db } from '@/firebase'
import { useUserDataStore } from '@/stores/userDataStore'

function budgetDate(id, data) {
  const date = data.date?.toDate?.()
  const key = data.monthKey ?? id
  if (!/^(0[1-9]|1[0-2])\d{4}$/.test(key))
    return date

  const keyed = new Date(Number(key.slice(2)), Number(key.slice(0, 2)) - 1, 1)
  // Legacy picker saved local midnight on day one. A reader farther west
  // may see the last day of the previous month. Preserve actual month edits.
  if (data.monthKey || !date || (date < keyed && keyed - date <= 26 * 60 * 60 * 1000))
    return keyed
  return date
}

export async function getAllBudgetsService() {
  try {
    const store = useUserDataStore()
    const userId = store.getUserProfile()?.id
    const ledgerId = store.getLedger()?.id
    if (!userId || !ledgerId)
      return { success: false, budgets: [] }

    // Firestore orderBy excludes older records missing last_updated_date.
    const snapshot = await getCachedDocs(collection(db, 'users', userId, 'Ledgers', ledgerId, 'Budgets'))
    const budgets = []
    snapshot.forEach((item) => {
      const data = item.data()
      const date = budgetDate(item.id, data)
      if (date && Number.isFinite(date.getTime())) {
        budgets.push({
          id: item.id,
          date,
          amount: Number(data.amount ?? 0),
          updated: data.last_updated_date?.toMillis?.() ?? 0,
        })
      }
    })
    budgets.sort((a, b) => b.updated - a.updated || b.date - a.date)
    return { success: true, budgets }
  }
  catch (error) {
    console.error('Error fetching budgets:', error)
    return { success: false, budgets: [] }
  }
}

export async function getBudgetByIdService(budget_id) {
  try {
    const user = useUserDataStore().getUserProfile()
    const ledger = useUserDataStore().getLedger()
    if (user.id) {
      const BudgetDocRef = doc(db, 'users', user.id, 'Ledgers', ledger.id, 'Budgets', budget_id)
      const BudgetSnapshot = await getDoc(BudgetDocRef)

      return { success: true, budget: BudgetSnapshot.data() }
    }
    return { success: false, budget: null }
  }
  catch (error) {
    console.error('Error fetching payment types: ', error)
  }
}

export async function getBudgetsForYearService(year) {
  const monthlyBudgets = Array(12).fill(0)
  const { success, budgets } = await getAllBudgetsService()
  // Newest first, so legacy duplicates cannot overwrite a newer edit.
  const seen = new Set()
  for (const { date, amount } of budgets) {
    const month = date.getMonth()
    if (date.getFullYear() === year && !seen.has(month)) {
      monthlyBudgets[month] = amount
      seen.add(month)
    }
  }
  return { success, monthlyBudgets }
}

// delete to firebase
export async function deleteBudgetService(Budget_id) {
  try {
    const user = useUserDataStore().getUserProfile()
    const ledger = useUserDataStore().getLedger()
    if (user) {
      const BudgetDocRef = doc(db, 'users', user.id, 'Ledgers', ledger.id, 'Budgets', Budget_id)
      await deleteDoc(BudgetDocRef)
      clearReadCache()
      return { success: true, budgets: null }
    }
  }
  catch (error) {
    console.error('Error deleting payment type: ', error)
    return { success: false, budgets: null }
  }
}

export async function upsertBudgetService({ id, date, amount }) {
  const userId = useUserDataStore().getUserProfile()?.id
  const ledgerId = useUserDataStore().getLedger()?.id
  if (!userId || !ledgerId || !Number.isFinite(date?.getTime()) || !Number.isFinite(amount))
    return { success: false, message: 'Check the budget amount, month and ledger.' }

  const key = String(date.getMonth() + 1).padStart(2, '0') + date.getFullYear()
  const budgets = collection(db, 'users', userId, 'Ledgers', ledgerId, 'Budgets')
  const destination = doc(budgets, key)
  try {
    const result = await runTransaction(db, async (transaction) => {
      const source = id ? doc(budgets, id) : null
      const existing = source && await transaction.get(source)
      if (source && !existing.exists())
        return { success: false, message: 'This budget no longer exists. Reload the budget list.' }

      const changes = { date, monthKey: key, amount, last_updated_date: new Date(), last_updated_by: userId }
      if (id === key) {
        transaction.update(destination, changes)
      }
      else {
        const target = await transaction.get(destination)
        if (target.exists())
          return { success: false, message: 'That month already has a budget record. Review your budgets before moving it.' }

        const original = existing ? existing.data() : { created_date: new Date(), created_by: userId }
        transaction.set(destination, { ...original, ...changes })
        if (source)
          transaction.delete(source)
      }
      return { success: true }
    })
    if (result.success)
      clearReadCache()
    return result
  }
  catch (error) {
    console.error('Error saving budget:', error)
    return { success: false, message: 'Couldn’t save the budget. Check your connection and try again.' }
  }
}
