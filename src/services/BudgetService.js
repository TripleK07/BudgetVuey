import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  orderBy,
  query,
  runTransaction,
} from 'firebase/firestore'
import { clearReadCache, getCachedDocs } from '@/services/ReadService'
import { db } from '@/firebase'
import { useUserDataStore } from '@/stores/userDataStore'

// 👉 Fetching Budget
export async function getAllBudgetsService() {
  try {
    const user = useUserDataStore().getUserProfile()
    const ledger = useUserDataStore().getLedger()
    if (user.id) {
      const userDocRef = doc(db, 'users', user.id, 'Ledgers', ledger.id)
      const BudgetCollectionRef = collection(userDocRef, 'Budgets')
      const q = query(
        BudgetCollectionRef,
        orderBy('last_updated_date', 'desc'),
      )
      const BudgetSnapshot = await getCachedDocs(q)

      const budgets = BudgetSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }))
      return { success: true, budgets }
    }
    return { success: false, budgets: null }
  }
  catch (error) {
    console.error('Error fetching payment types: ', error)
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
  try {
    const user = useUserDataStore().getUserProfile()
    const ledger = useUserDataStore().getLedger()
    if (!user?.id || !ledger?.id)
      return { success: false, monthlyBudgets }

    const budgetCollectionRef = collection(db, 'users', user.id, 'Ledgers', ledger.id, 'Budgets')
    const snapshot = await getCachedDocs(budgetCollectionRef)
    // Older edits changed the date without moving the MMYYYY document.
    const updated = Array(12).fill(-Infinity)
    snapshot.forEach((item) => {
      const data = item.data()
      const date = data.date?.toDate?.()
      const month = date ? date.getMonth() : Number(item.id.slice(0, 2)) - 1
      const budgetYear = date ? date.getFullYear() : Number(item.id.slice(2))
      if (budgetYear !== year || !(month >= 0 && month < 12))
        return

      // If legacy edits produced duplicates, show the latest without deleting either.
      const timestamp = data.last_updated_date?.toMillis?.() ?? 0
      if (timestamp >= updated[month]) {
        monthlyBudgets[month] = Number(data.amount ?? 0)
        updated[month] = timestamp
      }
    })

    return { success: true, monthlyBudgets }
  }
  catch (error) {
    console.error('Error fetching yearly budgets: ', error)
    return { success: false, monthlyBudgets }
  }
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

      const changes = { date, amount, last_updated_date: new Date(), last_updated_by: userId }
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
