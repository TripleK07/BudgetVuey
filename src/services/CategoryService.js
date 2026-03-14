import { db } from "@/firebase"
import { doc, query, collection, getDocs, updateDoc, addDoc, deleteDoc, orderBy } from "firebase/firestore"
import { useUserDataStore } from "@/stores/userDataStore"

// 👉 Fetching Categories
export const getAllCategoriesService = async () => {
    try {
      const user = useUserDataStore().getUserProfile()
      const ledger = useUserDataStore().getLedger()
      if (user.id) {
        const userDocRef = doc(db, "users", user.id, "Ledgers", ledger.id)
        const categoriesCollectionRef = collection(userDocRef, "Categories")
        const q = query(categoriesCollectionRef, orderBy('last_updated_date', 'desc'))
        const categoriesSnapshot = await getDocs(q)
  
        var categories = categoriesSnapshot.docs
        .map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
        return { success: true, categories: categories }
      }
      return { success: false, categories: null }
    } catch (error) {
      console.error("Error fetching categories: ", error)
    }
}

//delete to firebase
export const deleteCategoryService = async (category_id) => {
    try {
      const user = useUserDataStore().getUserProfile()
      const ledger = useUserDataStore().getLedger()
      if(user){
        const categoryDocRef = doc(db, "users", user.id, "Ledgers", ledger.id, "Categories", category_id)
        await deleteDoc(categoryDocRef)
        return { success: true, categories: null }
      }
    } catch (error) {
      console.error("Error deleting category: ", error)
      return { success: false, categories: null }
    }
}
  
//upsert to firebase
export const upsertCategoryService = async (newCategory) => {
    try {
        const user = useUserDataStore().getUserProfile()
        const ledger = useUserDataStore().getLedger()
        if(user){
          if(newCategory.id){
            // Update category
            const categoryDocRef = doc(db, "users", user.id, "Ledgers", ledger.id, "Categories", newCategory.id)
            await updateDoc(categoryDocRef, {
              description: newCategory.description,
              budget: Number(newCategory.budget),
              type: newCategory.type,
              last_updated_date: new Date(),
              last_updated_by: user.id,
            })
          }
          else{
            // Add a new category to the collection
            const categoryDocRef = collection(db, "users", user.id, "Ledgers", ledger.id, "Categories")
            await addDoc(categoryDocRef, {
              description: newCategory.description,
              budget: Number(newCategory.budget),
              type: newCategory.type,
              created_date: new Date(),
              created_by: user.id,
              last_updated_date: new Date(),
              last_updated_by: user.id,
            })
          }
        }
    } catch (error) {
      console.error("Error processing category: ", error)
    }
}