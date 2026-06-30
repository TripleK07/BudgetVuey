// firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getMessaging, getToken, onMessage } from "firebase/messaging";
import { checkFcmTokensByUserIdService } from "@/services/FcmService";
import { getAuth, onAuthStateChanged } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};


// Initialize Firebase
const fbApp = initializeApp(firebaseConfig);

// Initialize Firebase Auth
const auth = getAuth(fbApp);

// Initialize Firestore
const db = getFirestore(fbApp);
export { db };

// Get registration token. Initially this makes a network call, once retrieved
// subsequent calls to getToken will return from cache.
const messaging = getMessaging();
export { messaging }

export const requestNotificationPermission = async () => {
  //so far no need, onAuthStateChanged will handle FCM
};

onAuthStateChanged(auth, async (user) => {
  if (user) {
    console.log('User Authenticated')
    try {
      if (Notification.permission === "denied") {
        console.log("Notification permission blocked; skipping FCM token retrieval.")
        return
      }

      const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY
      if (!vapidKey) {
        console.warn("Missing VITE_FIREBASE_VAPID_KEY, skipping FCM token setup.")
        return
      }

      getToken(messaging, {
        vapidKey,
      })
      .then(async (currentToken) => {
        if (currentToken) {
          //save to firestore
          await checkFcmTokensByUserIdService(user.uid, currentToken)
          console.log('Saved Token')
        } else {
          // Show permission request UI
          console.log(
            "No registration token available. Request permission to generate one."
          );
        }
      })
      .catch((err) => {
        console.log("An error occurred while retrieving token. ", err);
      });
    } catch (error) {
      console.error("Error requesting permission: ", error);
    }
  }
})

onMessage(messaging, (payload) => {
   console.log("Message received. ", payload);
   const notification = payload.data;
   const notificationOptions = {
    ...notification,
    icon: '/icon.png'
  };

  new Notification(
    notification.title,
    notificationOptions);
});
