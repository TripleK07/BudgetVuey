import { db } from "@/firebase"
import { doc, query, collection, getDocs, updateDoc, addDoc, deleteDoc, orderBy } from "firebase/firestore"

// 👉 Fetching Budget
export const getAllBudgetsService = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("userData") || "{}")
      if (user.id) {
        const userDocRef = doc(db, "users", user.id)
        const BudgetCollectionRef = collection(userDocRef, "Budgets")
        const q = query(BudgetCollectionRef, orderBy("last_updated_date","desc"))
        const BudgetSnapshot = await getDocs(q)
  
        var budgets = BudgetSnapshot.docs
        .map((doc) => ({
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

//delete to firebase
export const deleteBudgetService = async (Budget_id) => {
    try {
      const user = JSON.parse(localStorage.getItem("userData") || "{}")
      if(user){
        const BudgetDocRef = doc(db, "users", user.id, "Budgets", Budget_id)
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
        const user = JSON.parse(localStorage.getItem("userData") || "{}")
        if(user){
          if(newBudget.id){
            // Update Budget
            const BudgetDocRef = doc(db, "users", user.id, "Budgets", newBudget.id)
            await updateDoc(BudgetDocRef, {
              date: newBudget.date,
              amount: newBudget.amount,
              last_updated_date: new Date(),
              last_updated_by: user.id,
            })
          }
          else{
            // Add a new Budget to the collection
            const BudgetDocRef = collection(db, "users", user.id, "Budgets")
            await addDoc(BudgetDocRef, {
              date: newBudget.date,
              amount: newBudget.amount,
              created_date: new Date(),
              created_by: user.id,
              last_updated_date: new Date(),
              last_updated_by: user.id,
            })
          }
        }
    } catch (error) {
      console.error("Error processing payment type: ", error)
    }
}