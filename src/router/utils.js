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
  const userDataStore = useUserDataStore()
  const userId = userDataStore.user?.id
  if (!userId)
    return false

  const firebaseUser = await getCurrentFirebaseUser()
  if (!firebaseUser || firebaseUser.uid !== userId)
    return false

  if (userDataStore.user.id !== userId)
    return false

  const [ledger, preferences] = await Promise.all([
    userDataStore.ledger?.id ? null : getLedgerByUserIdService(userId),
    userDataStore.preferences?.id ? null : getPreferenceByUserIdService(userId),
  ])
  if (getAuth().currentUser?.uid !== userId)
    return false
  if (ledger?.ledger)
    userDataStore.switchLedger(ledger.ledger)
  if (preferences?.preference)
    userDataStore.updatePreference(preferences.preference)

  return true
}
