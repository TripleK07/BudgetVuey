import { db } from "@/firebase"
import { doc, query, collection, getDocs, updateDoc, addDoc, deleteDoc, orderBy } from "firebase/firestore"
import { useUserDataStore } from "@/stores/userDataStore"

// 👉 Fetching PaymentType
export const getAllPaymentTypesService = async () => {
    try {
      const user = useUserDataStore().getUserProfile()
      const ledger = useUserDataStore().getLedger()
      if (user.id) {
        const userDocRef = doc(db, "users", user.id, "Ledgers", ledger.id)
        const PaymentTypeCollectionRef = collection(userDocRef, "PaymentTypes")
        const q = query(PaymentTypeCollectionRef, orderBy("last_updated_date","desc"))
        const PaymentTypeSnapshot = await getDocs(q)
  
        var PaymentTypes = PaymentTypeSnapshot.docs
        .map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
        return { success: true, PaymentTypes: PaymentTypes }
      }
      return { success: false, PaymentTypes: null }
    } catch (error) {
      console.error("Error fetching payment types: ", error)
    }
}

//delete to firebase
export const deletePaymentTypeService = async (PaymentType_id) => {
    try {
      const user = useUserDataStore().getUserProfile()
      const ledger = useUserDataStore().getLedger()
      if(user){
        const PaymentTypeDocRef = doc(db, "users", user.id, "Ledgers", ledger.id, "PaymentTypes", PaymentType_id)
        await deleteDoc(PaymentTypeDocRef)
        return { success: true, PaymentTypes: null }
      }
    } catch (error) {
      console.error("Error deleting payment type: ", error)
      return { success: false, PaymentTypes: null }
    }
}
  
//upsert to firebase
export const upsertPaymentTypeService = async (newPaymentType) => {
    try {
        const user = useUserDataStore().getUserProfile()
        const ledger = useUserDataStore().getLedger()
        if(user){
          if(newPaymentType.id){
            // Update PaymentType
            const PaymentTypeDocRef = doc(db, "users", user.id, "Ledgers", ledger.id, "PaymentTypes", newPaymentType.id)
            await updateDoc(PaymentTypeDocRef, {
              name: newPaymentType.name,
              last_updated_date: new Date(),
              last_updated_by: user.id,
            })
          }
          else{
            // Add a new PaymentType to the collection
            const PaymentTypeDocRef = collection(db, "users", user.id, "Ledgers", ledger.id, "PaymentTypes")
            await addDoc(PaymentTypeDocRef, {
              name: newPaymentType.name,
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