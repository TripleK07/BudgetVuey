import { db } from "@/firebase"
import {
  doc,
  collection,
  getDoc,
  updateDoc,
  addDoc,
  setDoc
} from "firebase/firestore"
import { useUserDataStore } from "@/stores/userDataStore"

// 👉 Fetching could be before login
export const getUserInfoService = async (user_id) => {
  try {
    const userDocRef = doc(db, "users", user_id)
    const userSnapshot = await getDoc(userDocRef)

    if (userSnapshot.exists()) {  
      const user = {
        id: userSnapshot.id,
        ...userSnapshot.data(),  
      }
      return { success: true, user: user }
    } 
    
    return { success: false, user: null } 
  } catch (error) {
    console.error("Error fetching user: ", error)
    return { success: false, user: null }
  }
}

//insert to firebase
export const createUserService = async (user, username) => {
  const userRef = doc(db, 'users', user.uid)
  var userData = {
    id : user.uid,
    username : username ?? null,
    email : user.email,
    avatar: 'avatar-1.png',
    created_date : new Date()
  }
  await setDoc(userRef, userData)
}

//update to firebase
export const updateUserService = async (newUserInfo) => {
  try {
    const user = useUserDataStore().getUserProfile()
    if (user) {
      const userRef = doc(db, 'users', user.id)
      await updateDoc(userRef, {
        username: newUserInfo.username,
        avatar: newUserInfo.avatar ?? 'avatar-1.png'
      })

      user.username = newUserInfo.username
      user.avatar = newUserInfo.avatar
      
      useUserDataStore().updateUserProfile(user)
      return { success: true, user: user }
    }
  } catch (error) {
    console.error("Error processing user info: ", error)
  }
}
