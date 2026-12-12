import {
  doc,
  runTransaction,
  updateDoc,
} from 'firebase/firestore'
import { db } from '@/firebase'
import { useUserDataStore } from '@/stores/userDataStore'

// Concurrent first sign-ins must never replace an existing profile.
export async function getOrCreateProfile(user, username) {
  const ref = doc(db, 'users', user.uid)
  return runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(ref)
    if (snapshot.exists())
      return snapshot.data()

    const profile = {
      id: user.uid,
      username: username ?? user.displayName ?? null,
      email: user.email,
      avatar: 'avatar-1.png',
      created_date: new Date(),
    }
    transaction.set(ref, profile)
    return profile
  })
}

// update to firebase
export async function updateUserService(newUserInfo) {
  try {
    const user = useUserDataStore().getUserProfile()
    if (user) {
      const userRef = doc(db, 'users', user.id)
      await updateDoc(userRef, {
        username: newUserInfo.username,
        avatar: newUserInfo.avatar ?? 'avatar-1.png',
      })

      user.username = newUserInfo.username
      user.avatar = newUserInfo.avatar

      useUserDataStore().updateUserProfile(user)
      return { success: true, user }
    }
  }
  catch (error) {
    console.error('Error processing user info: ', error)
  }
}
