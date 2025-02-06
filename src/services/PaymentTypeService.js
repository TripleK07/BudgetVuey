import { db } from "@/firebase"
import { doc, query, collection, getDocs, updateDoc, addDoc, deleteDoc, orderBy } from "firebase/firestore"

// 👉 Fetching PaymentType
export const getAllPaymentTypesService = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("userData") || "{}")
      if (user.id) {
        const userDocRef = doc(db, "users", user.id)
        const PaymentTypeCollectionRef = collection(userDocRef, "PaymentType")
        const q = query(PaymentTypeCollectionRef, orderBy("last_updated_date","desc"))
        const PaymentTypeSnapshot = await getDocs(q)
  
        var PaymentType = PaymentTypeSnapshot.docs
        .map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
        return { success: true, PaymentType: PaymentType }
      }
      return { success: false, PaymentType: null }
    } catch (error) {
      console.error("Error fetching payment types: ", error)
    }
}

//delete to firebase
export const deletePaymentTypeService = async (PaymentType_id) => {
    try {
      const user = JSON.parse(localStorage.getItem("userData") || "{}")
      if(user){
        const PaymentTypeDocRef = doc(db, "users", user.id, "PaymentType", PaymentType_id)
        await deleteDoc(PaymentTypeDocRef)
        return { success: true, PaymentType: null }
      }
    } catch (error) {
      console.error("Error deleting payment type: ", error)
      return { success: false, PaymentType: null }
    }
}
  
//upsert to firebase
export const upsertPaymentTypeService = async (newPaymentType) => {
    try {
        const user = JSON.parse(localStorage.getItem("userData") || "{}")
        if(user){
          if(newPaymentType.id){
            // Update PaymentType
            const PaymentTypeDocRef = doc(db, "users", user.id, "PaymentType", newPaymentType.id)
            await updateDoc(PaymentTypeDocRef, {
              name: newPaymentType.name,
              description: newPaymentType.description,
              status: newPaymentType.status,
              last_updated_date: new Date(),
              last_updated_by: user.id,
            })
          }
          else{
            // Add a new PaymentType to the collection
            const PaymentTypeDocRef = collection(db, "users", user.id, "PaymentType")
            await addDoc(PaymentTypeDocRef, {
              name: newPaymentType.name,
              description: newPaymentType.description,
              status: newPaymentType.status,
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