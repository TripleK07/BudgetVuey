import { arrayRemove, arrayUnion, collection, doc, getDocs, setDoc, updateDoc } from 'firebase/firestore'
import { db } from '@/firebase'

export async function registerNotificationToken(uid, token) {
  const ref = collection(db, 'users', uid, 'FCM')
  const snapshot = await getDocs(ref)
  const existing = snapshot.docs[0]
  if (!existing?.data().tokens?.includes(token)) {
    // Preserve legacy document IDs and other devices' tokens.
    await setDoc(existing?.ref ?? doc(ref, 'devices'), {
      tokens: arrayUnion(token),
    }, { merge: true })
  }
}

export async function removeNotificationToken(uid, token) {
  const snapshot = await getDocs(collection(db, 'users', uid, 'FCM'))
  await Promise.all(snapshot.docs
    .filter(item => item.data().tokens?.includes(token))
    .map(item => updateDoc(item.ref, { tokens: arrayRemove(token) })))
}
