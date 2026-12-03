/**
 * Return if user is logged in
 * This is completely up to you and how you want to store the token in your frontend application
 * e.g. If you are using cookies to store the application please update this function
 */

import { getAuth, onAuthStateChanged } from 'firebase/auth'
import { useUserDataStore } from '@/stores/userDataStore'
import { getLedgerByUserIdService } from '@/services/LedgerService'
import { getPreferenceByUserIdService } from '@/services/Preference'

function getCurrentFirebaseUser() {
  const auth = getAuth()
  if (auth.currentUser)
    return Promise.resolve(auth.currentUser)

  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe()
      resolve(user)
    })
  })
}

export async function isUserLoggedIn() {
  const jsonString = localStorage.getItem('userData')
  const accessToken = localStorage.getItem('accessToken')
  if (!jsonString || !accessToken)
    return false

  let userData = null
  try {
    userData = JSON.parse(jsonString)
  }
  catch {
    return false
  }

  const userId = userData?.user?.id
  if (!userId)
    return false

  const firebaseUser = await getCurrentFirebaseUser()
  if (!firebaseUser || firebaseUser.uid !== userId)
    return false

  const userDataStore = useUserDataStore()

  if (!userData.ledger?.id) {
    const ledgerResponse = await getLedgerByUserIdService(userId)
    userDataStore.switchLedger(ledgerResponse.ledger)
  }

  if (!userData.preferences?.id) {
    const prefResponse = await getPreferenceByUserIdService(userId)
    userDataStore.updatePreference(prefResponse.preference)
  }

  return true
}
