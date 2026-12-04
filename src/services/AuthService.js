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
import { createUserService, getUserInfoService } from '@/services/UserService'
import { useUserDataStore } from '@/stores/userDataStore'
import { getLedgerByUserIdService } from '@/services/LedgerService'

const auth = getAuth()
const provider = new GoogleAuthProvider()
let googleSignInPromise = null
const userAbilities = [
  {
    action: 'manage',
    subject: 'all',
  },
]
// register
export async function firebaseCreateUserWithEmailAndPassword(username,
  email,
  password) {
  try {
    const userDataStore = useUserDataStore()
    const r = await createUserWithEmailAndPassword(getAuth(), email, password)
    await createUserService(r.user, username)
    localStorage.setItem('accessToken', JSON.stringify(r.user.accessToken))

    const user = {
      id: r.user.uid,
      username,
      email,
      role: 'admin',
      avatar: 'avatar-1.png',
    }

    localStorage.setItem('userAbilities', JSON.stringify(userAbilities))
    userDataStore.updateUserProfile(user)

    const ledgerResponse = await getLedgerByUserIdService(user.id)
    userDataStore.switchLedger(ledgerResponse.ledger)

    return { success: true, user }
  }
  catch (error) {
    return handleFirebaseError(error)
  }
}

async function completeGoogleAuth(result) {
  const userDataStore = useUserDataStore()
  await createUserService(result.user)

  localStorage.setItem('accessToken', JSON.stringify(result.user.accessToken))
  const user = {
    id: result.user.uid,
    username: result.user?.username,
    email: result.user.email,
    avatar: 'avatar-1.png',
    role: 'admin',
  }

  // existing user?
  const userInfoResponse = await getUserInfoService(result.user.uid)
  if (userInfoResponse.success) {
    user.username = userInfoResponse.user.username
    user.avatar = userInfoResponse.user.avatar ?? 'avatar-3.png'
  }

  localStorage.setItem('userAbilities', JSON.stringify(userAbilities))
  userDataStore.updateUserProfile(user)

  const ledgerResponse = await getLedgerByUserIdService(user.id)
  userDataStore.switchLedger(ledgerResponse.ledger)

  return { success: true, user }
}

// googleAuth
export async function signInWithGoogle() {
  if (googleSignInPromise)
    return googleSignInPromise

  googleSignInPromise = (async () => {
    try {
      const r = await signInWithPopup(auth, provider)

      return await completeGoogleAuth(r)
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

    return await completeGoogleAuth(r)
  }
  catch (error) {
    return handleFirebaseError(error)
  }
}

// basicAuth
export async function firebaseLogin(email, password) {
  try {
    const userDataStore = useUserDataStore()
    const r = await signInWithEmailAndPassword(getAuth(), email, password)

    const userInfoResponse = await getUserInfoService(r.user.uid)
    if (userInfoResponse.success) {
      localStorage.setItem('accessToken', JSON.stringify(r.user.accessToken))
      const user = {
        id: r.user.uid,
        username: userInfoResponse.user?.username,
        email: userInfoResponse.user.email,
        avatar: userInfoResponse.user.avatar ?? 'avatar-3.png',
        role: 'admin',
      }

      localStorage.setItem('userAbilities', JSON.stringify(userAbilities))
      userDataStore.updateUserProfile(user)

      const ledgerResponse = await getLedgerByUserIdService(user.id)
      userDataStore.switchLedger(ledgerResponse.ledger)

      return { success: true, user }
    }
    return { success: false, user: null }
  }
  catch (error) {
    return handleFirebaseError(error)
  }
}

export async function firebaseSignOut() {
  try {
    await signOut(getAuth())
    return { success: true, user: null }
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
      message = 'No user found with this email address.'
      break
    case 'auth/wrong-password':
      message = 'Incorrect password. Please try again.'
      break
    case 'auth/network-request-failed':
      message = 'Network error. Please check your connection.'
      break
    case 'auth/invalid-credential':
      message = 'Invalid credential.'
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
      message = error.message || message
      break
  }

  return { success: false, code: error.code, message }
}
