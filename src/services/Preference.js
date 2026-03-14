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

// 👉 Fetching 
export const getPreferenceByUserIdService = async (user_id) => {
  try {
    if (user_id) {
      const collectionRef = collection(db, "users", user_id, "Preference")
      const querySnapshot = await getDocs(collectionRef);

      if (!querySnapshot.empty) {
        const preference = querySnapshot.docs[0].data(); // Get the first document data
        const id = querySnapshot.docs[0].id;

        return { success: true, preference: {id, ...preference} };
      } else {
        const createdPreference = await createDefaultPreferenceService(user_id)
        return { success: true, preference: createdPreference.preference };
      }
    }
    return { success: false, preference: null }
  } catch (error) {
    console.error("Error fetching preference with id: ", error)
  }
}

//upsert to firebase
export const updatePreferenceService = async (newPreference) => {
  try {
    const user = useUserDataStore().getUserProfile()
        if(user){
          if(newPreference.id){
            // Update 
            const docRef = doc(db, "users", user.id, "Preference", newPreference.id)
            await updateDoc(docRef, {
                thousand_separator: newPreference.thousand_separator, 
                fractionDigit: newPreference.fractionDigit, 
                daily_reminder: newPreference.daily_reminder, 
                reminder_time: newPreference.reminder_time
            })
          }
        }
      return { success: true , preference: null }
  } catch (error) {
    console.error("Error processing preference: ", error)
    return { success: false , preference: null }
  }
}


//insert default Personal preference to firebase
export const createDefaultPreferenceService = async (user_id) => {
    try {
      const docRef = collection(db, "users", user_id, "Preference")
      const q = query(docRef);
      const querySnapshot = await getDocs(q);
    
      if (querySnapshot.empty) {
        const data = {
            thousand_separator: true,
            fractionDigit: 2,
            daily_reminder: true,
            reminder_time: '21:00'
        }
        const docRefAdded = await addDoc(docRef, data)
  
        return { 
          success: true, 
          preference: { 
            ...data, 
          } 
        };
      }
    } catch (error) {
      console.error("Error processing preference: ", error)
    }
  }