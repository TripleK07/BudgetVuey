import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  getAuth,
  getRedirectResult,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth'
import { clearReadCache } from '@/services/ReadService'
import { disconnectNotifications } from '@/firebase'
import { getOrCreateProfile } from '@/services/UserService'
import { useUserDataStore } from '@/stores/userDataStore'
import { getLedgerByUserIdService } from '@/services/LedgerService'

const auth = getAuth()
const provider = new GoogleAuthProvider()
let googleSignInPromise = null
async function completeLogin(result, username) {
  const account = result.user
  const profile = await getOrCreateProfile(account, username)
  const ledger = await getLedgerByUserIdService(account.uid)
  if (!ledger?.ledger?.id || auth.currentUser?.uid !== account.uid)
    return { success: false, message: 'Could not open your ledger. Please sign in again.' }

  const user = {
    id: account.uid,
    username: profile.username ?? account.displayName,
    email: account.email ?? '',
    avatar: profile.avatar ?? 'avatar-1.png',
  }
  const store = useUserDataStore()
  if (store.user.id !== user.id) {
    clearReadCache()
    store.$reset()
  }
  store.$patch(() => {
    store.updateUserProfile(user)
    store.switchLedger(ledger.ledger)
  })
  return { success: true, user }
}

export async function firebaseCreateUserWithEmailAndPassword(username, email, password) {
  try {
    return await completeLogin(await createUserWithEmailAndPassword(auth, email, password), username)
  }
  catch (error) {
    return handleFirebaseError(error)
  }
}

// googleAuth
export async function signInWithGoogle() {
  if (googleSignInPromise)
    return googleSignInPromise

  googleSignInPromise = (async () => {
    try {
      const r = await signInWithPopup(auth, provider)

      return await completeLogin(r)
    }
    catch (error) {
      // Fall back to redirect when popups are blocked (common in mobile/PWA browsers)
      if (error.code === 'auth/popup-blocked') {
        await signInWithRedirect(auth, provider)

        return { success: false, redirecting: true }
      }

      return handleFirebaseError(error)
    }
    finally {
      googleSignInPromise = null
    }
  })()

  return googleSignInPromise
}

export async function handleGoogleRedirectResult() {
  try {
    const r = await getRedirectResult(auth)
    if (!r)
      return { success: false, noRedirectResult: true }

    return await completeLogin(r)
  }
  catch (error) {
    return handleFirebaseError(error)
  }
}

// basicAuth
export async function firebaseLogin(email, password) {
  try {
    return await completeLogin(await signInWithEmailAndPassword(auth, email, password))
  }
  catch (error) {
    return handleFirebaseError(error)
  }
}

export async function firebaseSignOut() {
  try {
    // A slow push service must not leave a shared browser signed in.
    const disconnected = await Promise.race([
      disconnectNotifications(),
      new Promise(resolve => setTimeout(() => resolve(false), 3000)),
    ])
    await signOut(auth)
    clearReadCache()
    return { success: true, disconnected }
  }
  catch (error) {
    return handleFirebaseError(error)
  }
}

// Handle Firebase errors and return user-friendly messages
function handleFirebaseError(error) {
  let message = 'An unknown error occurred. Please try again later.'

  switch (error.code) {
    case 'auth/email-already-in-use':
      message = 'This email is already in use. Please sign in instead.'
      break
    case 'auth/invalid-email':
      message = 'Please enter a valid email address.'
      break
    case 'auth/weak-password':
      message
        = 'Password must contain at least one uppercase, lowercase, special character and digit with min 8 chars.'
      break
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      message = 'Check your email and password and try again.'
      break
    case 'auth/network-request-failed':
      message = 'Network error. Please check your connection.'
      break
    case 'auth/cancelled-popup-request':
      message = 'Sign-in request was cancelled. Please tap Google sign-in once and wait for it to load.'
      break
    case 'auth/popup-closed-by-user':
      message = 'Sign-in popup was closed before completing. Please try again.'
      break
    case 'auth/popup-blocked':
      message = 'Sign-in popup was blocked by your browser. Please allow popups and try again.'
      break
    default:
      message = 'Unable to sign in. Please try again.'
      break
  }

  return { success: false, code: error.code, message }
}
