// firebase.js
import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getMessaging, getToken, isSupported, onMessage } from 'firebase/messaging'
import { getAuth, onAuthStateChanged } from 'firebase/auth'
import { checkFcmTokensByUserIdService } from '@/services/FcmService'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
}

// Initialize Firebase
const fbApp = initializeApp(firebaseConfig)

// Initialize Firebase Auth
const auth = getAuth(fbApp)

// Initialize Firestore
const db = getFirestore(fbApp)
export { db }

// Initialize Firebase Messaging only in supported browsers
let messagingInitPromise = null

function initMessaging() {
  if (!messagingInitPromise) {
    messagingInitPromise = isSupported()
      .then((supported) => {
        if (!supported)
          return null

        const messagingInstance = getMessaging(fbApp)

        onMessage(messagingInstance, (payload) => {
          if (typeof Notification === 'undefined' || Notification.permission !== 'granted')
            return

          const notification = payload.data
          if (!notification?.title)
            return

          const notificationOptions = {
            ...notification,
            icon: '/icon.png',
          }

          // eslint-disable-next-line no-new
          new Notification(notification.title, notificationOptions)
        })

        return messagingInstance
      })
      .catch(() => null)
  }

  return messagingInitPromise
}

export const getMessagingInstance = initMessaging

onAuthStateChanged(auth, async (user) => {
  if (!user)
    return

  try {
    if (typeof Notification === 'undefined' || Notification.permission === 'denied')
      return

    const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY
    if (!vapidKey) {
      console.warn('Missing VITE_FIREBASE_VAPID_KEY, skipping FCM token setup.')

      return
    }

    const messagingInstance = await initMessaging()
    if (!messagingInstance)
      return

    const currentToken = await getToken(messagingInstance, { vapidKey })
    if (currentToken)
      await checkFcmTokensByUserIdService(user.uid, currentToken)
  }
  catch (error) {
    console.error('Error setting up FCM token:', error)
  }
})
