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
  limit,
  orderBy,
} from "firebase/firestore"
import { useUserDataStore } from "@/stores/userDataStore"

// 👉 Fetching All
export const getAllLedgerService = async () => {
  try {
    const user = useUserDataStore().getUserProfile()
    if (user.id) {
      const userDocRef = doc(db, "users", user.id)
      const collectionRef = collection(userDocRef, "Ledgers")
      const q = query(
        collectionRef,
        orderBy("last_updated_date", "desc")
      )
      const snapshot = await getDocs(q)

      var ledgers = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }))
      return { success: true, ledgers: ledgers }
    }
    return { success: false, ledgers: null }
  } catch (error) {
    console.error("Error fetching ledgers: ", error)
  }
}

export const getLedgerByUserIdService = async (user_id) => {
  try {
    if (user_id) {
      const collectionRef = collection(db, "users", user_id, "Ledgers")
      const q = query(collectionRef, orderBy("created_date", "asc"), limit(1));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const firstLedger = querySnapshot.docs[0].data(); // Get the first document data
        const id = querySnapshot.docs[0].id; // Get the document ID
        
        return { success: true, ledger: { id, ...firstLedger } };
      } else {
        const createdLedger = await createDefaultLedgerService(user_id)
        return { success: true, ledger: createdLedger.ledger };
      }
    }
    return { success: false, ledgers: null }
  } catch (error) {
    console.error("Error fetching ledger with id: ", error)
  }
}

//delete to firebase
export const deleteLedgerService = async (id) => {
  try {
    const user = useUserDataStore().getUserProfile()
    if (user) {
      const docRef = doc(db, "users", user.id, "Ledgers", id)
      await deleteDoc(docRef)
      return { success: true, ledgers: null }
    }
  } catch (error) {
    console.error("Error deleting ledger: ", error)
    return { success: false, ledgers: null }
  }
}

//upsert to firebase
export const upsertLedgerService = async (newLedger) => {
  try {
    const user = useUserDataStore().getUserProfile()
        if(user){
          if(newLedger.id){
            // Update 
            const docRef = doc(db, "users", user.id, "Ledgers", newLedger.id)
            await updateDoc(docRef, {
              name: newLedger.name,
              description: newLedger.description,
              last_updated_date: new Date(),
              last_updated_by: user.id,
            })
          }
          else{
            // Add a new to the collection
            const docRef = collection(db, "users", user.id, "Ledgers")
            await addDoc(docRef, {
              name: newLedger.name,
              description: newLedger.description,
              created_date: new Date(),
              created_by: user.id,
              last_updated_date: new Date(),
              last_updated_by: user.id,
            })
          }
        }
  } catch (error) {
    console.error("Error processing ledger: ", error)
  }
}

//insert default Personal ledger to firebase
export const createDefaultLedgerService = async (user_id) => {
  try {
    const docRef = collection(db, "users", user_id, "Ledgers")
    const q = query(docRef, orderBy("created_date", "asc"));
    const querySnapshot = await getDocs(q);
  
    if (querySnapshot.empty) {
      const data = {
        name: 'Personal',
        description: 'This is default ledger for your personal expenses',
        created_date: new Date(),
        created_by: user_id,
        last_updated_date: new Date(),
        last_updated_by: user_id,
      }
      const docRefAdded = await addDoc(docRef, data)

      return { 
        success: true, 
        ledger: { 
          ...data, 
          id: docRefAdded.id  // This includes the auto-generated ID
        } 
      };
    }
    //if already exists
    else{
        const firstLedger = querySnapshot.docs[0].data(); // Get the first document data
        const id = querySnapshot.docs[0].id; // Get the document ID

        return { success: true, ledger: { id, ...firstLedger } };
    }
  } catch (error) {
    console.error("Error processing ledger: ", error)
  }
}