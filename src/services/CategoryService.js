import { addDoc, collection, deleteDoc, doc, orderBy, query, updateDoc } from 'firebase/firestore'
import { clearReadCache, getCachedDocs } from '@/services/ReadService'
import { db } from '@/firebase'
import { useUserDataStore } from '@/stores/userDataStore'

// 👉 Fetching Categories
export async function getAllCategoriesService() {
  try {
    const user = useUserDataStore().getUserProfile()
    const ledger = useUserDataStore().getLedger()
    if (user.id) {
      const userDocRef = doc(db, 'users', user.id, 'Ledgers', ledger.id)
      const categoriesCollectionRef = collection(userDocRef, 'Categories')
      const q = query(categoriesCollectionRef, orderBy('last_updated_date', 'desc'))
      const categoriesSnapshot = await getCachedDocs(q)

      const categories = categoriesSnapshot.docs
        .map(doc => ({
          id: doc.id,
          ...doc.data(),
        }))
      return { success: true, categories }
    }
    return { success: false, categories: null }
  }
  catch (error) {
    console.error('Error fetching categories: ', error)
  }
}

// delete to firebase
export async function deleteCategoryService(category_id) {
  try {
    const user = useUserDataStore().getUserProfile()
    const ledger = useUserDataStore().getLedger()
    if (user) {
      const categoryDocRef = doc(db, 'users', user.id, 'Ledgers', ledger.id, 'Categories', category_id)
      await deleteDoc(categoryDocRef)
      clearReadCache()
      return { success: true, categories: null }
    }
  }
  catch (error) {
    console.error('Error deleting category: ', error)
    return { success: false, categories: null }
  }
}

// upsert to firebase
export async function upsertCategoryService(newCategory) {
  try {
    const user = useUserDataStore().getUserProfile()
    const ledger = useUserDataStore().getLedger()
    if (user) {
      if (newCategory.id) {
        // Update category
        const categoryDocRef = doc(db, 'users', user.id, 'Ledgers', ledger.id, 'Categories', newCategory.id)
        await updateDoc(categoryDocRef, {
          description: newCategory.description,
          budget: Number(newCategory.budget),
          type: newCategory.type,
          last_updated_date: new Date(),
          last_updated_by: user.id,
        })
        clearReadCache()
      }
      else {
        // Add a new category to the collection
        const categoryDocRef = collection(db, 'users', user.id, 'Ledgers', ledger.id, 'Categories')
        await addDoc(categoryDocRef, {
          description: newCategory.description,
          budget: Number(newCategory.budget),
          type: newCategory.type,
          created_date: new Date(),
          created_by: user.id,
          last_updated_date: new Date(),
          last_updated_by: user.id,
        })
        clearReadCache()
      }
    }
  }
  catch (error) {
    console.error('Error processing category: ', error)
  }
}
