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

// 👉 Fetching
export const checkFcmTokensByUserIdService = async (user_id, token) => {
  try {
      const collectionRef = collection(db, "users", user_id, "FCM")
      const querySnapshot = await getDocs(collectionRef)

      if (!querySnapshot.empty) {
        const fcm = querySnapshot.docs[0].data() // Get the first document data
        const id = querySnapshot.docs[0].id

        if (!fcm.tokens.some(item => item === token)) {
          fcm.tokens.push(token);
          // Update Firestore with the new array
          const docRef = doc(db, "users", user_id, "FCM", id)
          await updateDoc(docRef, fcm)
        }
        
        return { success: true, fcm: { id, ...fcm } }
      } else {
        const createdFcm = await createDefaultFcmService(user_id, token)
        return { success: true, fcm: createdFcm.fcm }
      }
  } catch (error) {
    console.error("Error fetching fcm with id: ", error)
    return { success: false, fcm: null }
  }
}

//insert default
export const createDefaultFcmService = async (user_id, fcmToken) => {
  try {
    if (!user_id || !fcmToken) {
      throw new Error("Invalid user ID or FCM token");
    }

    const docRef = collection(db, "users", user_id, "FCM");
    const data = {
      tokens: Array.isArray(fcmToken) ? fcmToken : [fcmToken],
    };

    const docRefAdded = await addDoc(docRef, data);
    return {
      success: true,
      fcm: data,
    };
  } catch (error) {
    console.error("Error processing FCM: ", error);
    return {
      success: false,
      message: error.message,
    };
  }
}