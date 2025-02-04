// firebase.js
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
      apiKey: "AIzaSyAkAqt9cK_nMiKnyS3w8is2LmrjDhFZlas",
      authDomain: "budgetvuey.firebaseapp.com",
      projectId: "budgetvuey",
      storageBucket: "budgetvuey.firebasestorage.app",
      messagingSenderId: "1012026542842",
      appId: "1:1012026542842:web:decdd307dfad14ce2c1743",
      measurementId: "G-G5KRPXPK1G"
};

// Initialize Firebase
const fbApp = initializeApp(firebaseConfig);

// Initialize Firestore
const db = getFirestore(fbApp);

export { db };
