import { db } from "@/firebase"
import {
  doc,
  query,
  collection,
  getDocs,
  updateDoc,
  getDoc,
  setDoc,
  addDoc,
  deleteDoc,
  orderBy,
} from "firebase/firestore"
import { useUserDataStore } from "@/stores/userDataStore"

// 👉 Fetching Budget
export const getAllBudgetsService = async () => {
  try {
    const user = useUserDataStore().getUserProfile()
    const ledger = useUserDataStore().getLedger()
    if (user.id) {
      const userDocRef = doc(db, "users", user.id, "Ledgers", ledger.id)
      const BudgetCollectionRef = collection(userDocRef, "Budgets")
      const q = query(
        BudgetCollectionRef,
        orderBy("last_updated_date", "desc")
      )
      const BudgetSnapshot = await getDocs(q)

      var budgets = BudgetSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }))
      return { success: true, budgets: budgets }
    }
    return { success: false, budgets: null }
  } catch (error) {
    console.error("Error fetching payment types: ", error)
  }
}

export const getBudgetByIdService = async (budget_id) => {
  try {
    const user = useUserDataStore().getUserProfile()
    const ledger = useUserDataStore().getLedger()
    if (user.id) {
      const BudgetDocRef = doc(db, "users", user.id, "Ledgers", ledger.id, "Budgets", budget_id)
      const BudgetSnapshot = await getDoc(BudgetDocRef)

      return { success: true, budget: BudgetSnapshot.data() }
    }
    return { success: false, budget: null }
  } catch (error) {
    console.error("Error fetching payment types: ", error)
  }
}

export const getBudgetsForYearService = async (year) => {
  const monthlyBudgets = Array(12).fill(0)
  try {
    const user = useUserDataStore().getUserProfile()
    const ledger = useUserDataStore().getLedger()
    if (!user?.id || !ledger?.id) {
      return { success: false, monthlyBudgets }
    }

    const budgetCollectionRef = collection(db, "users", user.id, "Ledgers", ledger.id, "Budgets")
    const snapshot = await getDocs(budgetCollectionRef)
    const yearSuffix = String(year)

    snapshot.forEach((snapshotDoc) => {
      if (snapshotDoc.id.endsWith(yearSuffix) && snapshotDoc.id.length === 6) {
        const monthIndex = Number.parseInt(snapshotDoc.id.slice(0, 2), 10) - 1
        if (monthIndex >= 0 && monthIndex < 12) {
          monthlyBudgets[monthIndex] = Number(snapshotDoc.data()?.amount ?? 0)
        }
      }
    })

    return { success: true, monthlyBudgets }
  } catch (error) {
    console.error("Error fetching yearly budgets: ", error)
    return { success: false, monthlyBudgets }
  }
}

//delete to firebase
export const deleteBudgetService = async (Budget_id) => {
  try {
    const user = useUserDataStore().getUserProfile()
    const ledger = useUserDataStore().getLedger()
    if (user) {
      const BudgetDocRef = doc(db, "users", user.id, "Ledgers", ledger.id, "Budgets", Budget_id)
      await deleteDoc(BudgetDocRef)
      return { success: true, budgets: null }
    }
  } catch (error) {
    console.error("Error deleting payment type: ", error)
    return { success: false, budgets: null }
  }
}

//upsert to firebase
export const upsertBudgetService = async (newBudget) => {
  try {
    const user = useUserDataStore().getUserProfile()
    const ledger = useUserDataStore().getLedger()
    if (user) {
      var newBudgetMonth = newBudget.date.getMonth() + 1
      var newBudgetYear = newBudget.date.getFullYear()
      var budgetDocKey =
        newBudgetMonth.toString().padStart(2, "0") + newBudgetYear.toString()

      if (newBudget.id) {
        //check existing budget month, insert again?
        const CheckBudgetDocRef = doc(
          db,
          "users",
          user.id,
          "Ledgers", 
          ledger.id, 
          "Budgets",
          newBudget.id
        )
        const CheckBudgetSnapshot = await getDoc(CheckBudgetDocRef)
        if (CheckBudgetSnapshot.exists()) {
          await updateDoc(CheckBudgetDocRef, {
            date: newBudget.date,
            amount: newBudget.amount,
            last_updated_date: new Date(),
            last_updated_by: user.id,
          })
          //not to insert anymore
          return
        }
      }

      // Default is Adding a new Budget to the collection
      const BudgetCollectionRef = collection(db, "users", user.id, "Ledgers", ledger.id, "Budgets")
      const BudgetDocRef = doc(BudgetCollectionRef, budgetDocKey)
      await setDoc(BudgetDocRef, {
        date: newBudget.date,
        amount: newBudget.amount,
        created_date: new Date(),
        created_by: user.id,
        last_updated_date: new Date(),
        last_updated_by: user.id,
      })
    }
  } catch (error) {
    console.error("Error processing payment type: ", error)
  }
}
