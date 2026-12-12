// firebase.js
import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { deleteToken, getMessaging, getToken, isSupported, onMessage } from 'firebase/messaging'
import { getAuth, onAuthStateChanged } from 'firebase/auth'
import { clearReadCache } from '@/services/ReadService'
import { registerNotificationToken, removeNotificationToken } from '@/services/FcmService'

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
          if (!auth.currentUser || typeof Notification === 'undefined' || Notification.permission !== 'granted')
            return

          const notification = payload.data
          if (!notification?.title)
            return

          const notificationOptions = {
            body: notification.body,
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

let registration
let previousUid

async function connectNotifications(uid) {
  const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY
  if (!vapidKey || typeof Notification === 'undefined' || Notification.permission === 'denied')
    return null

  const messaging = await initMessaging()
  if (!messaging || auth.currentUser?.uid !== uid)
    return null

  const token = await getToken(messaging, { vapidKey })
  if (!token || auth.currentUser?.uid !== uid)
    return null
  await registerNotificationToken(uid, token)
  return { uid, token, messaging }
}

export async function disconnectNotifications() {
  try {
    const device = await registration
    if (!device)
      return device !== false

    const [removed, revoked] = await Promise.allSettled([
      removeNotificationToken(device.uid, device.token),
      deleteToken(device.messaging),
    ])
    return removed.status === 'fulfilled' && revoked.status === 'fulfilled' && revoked.value
  }
  catch {
    return false
  }
}

onAuthStateChanged(auth, (user) => {
  const changed = previousUid && previousUid !== user?.uid
  clearReadCache({ keepPreview: Boolean(user) && !changed })
  previousUid = user?.uid
  registration = user && connectNotifications(user.uid).catch(() => {
    console.warn('Unable to register notifications.')
    return false
  })
})
