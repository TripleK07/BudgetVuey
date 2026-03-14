import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from "firebase/auth"
import { getFirestore, doc, setDoc } from 'firebase/firestore'
import { getUserInfoService, createUserService} from '@/services/UserService'
import { useUserDataStore } from '@/stores/userDataStore'
import { getLedgerByUserIdService } from '@/services/LedgerService'
import { migrateUserSubcollections } from '@/services/Migration'

const auth = getAuth()
const provider = new GoogleAuthProvider()
const userDataStore = useUserDataStore()
const userAbilities = [
  {
    action: "manage",
    subject: "all",
  },
]
//register
export const firebaseCreateUserWithEmailAndPassword = async (
  username,
  email,
  password
) => {
  try {
    const r = await createUserWithEmailAndPassword(getAuth(), email, password);
    await createUserService(r.user, username);
    localStorage.setItem("accessToken", JSON.stringify(r.user.accessToken));

    const user = {
      id: r.user.uid,
      username: username,
      password: password,
      email: email,
      role: "admin",
      avatar: 'avatar-1.png',
      // abilities: [
      //   {
      //     action: "manage",
      //     subject: "all",
      //   },
      // ],
    };

    localStorage.setItem("userAbilities", JSON.stringify(userAbilities));
    userDataStore.updateUserProfile(user)
    
    var response = await getLedgerByUserIdService(user.id)
    userDataStore.switchLedger(response.ledger)

    return { success: true, user: user };
  } catch (error) {
    return handleFirebaseError(error);
  }
};

//googleAuth
export const signInWithGoogle = async () => {
  try {
    const r = await signInWithPopup(auth, provider);
    await createUserService(r.user);
    
    localStorage.setItem("accessToken", JSON.stringify(r.user.accessToken));
    const user = {
      id: r.user.uid,
      username: r.user?.username,
      email: r.user.email,
      avatar: 'avatar-1.png',
      role: "admin",
      // abilities: [
      //   {
      //     action: "manage",
      //     subject: "all",
      //   },
      // ],
    };

    //existing user?
    var response = await getUserInfoService(r.user.uid)
    if(response.success){
      user.username = response.user.username
      user.avatar = response.user.avatar ?? 'avatar-3.png'
    }

    localStorage.setItem("userAbilities", JSON.stringify(userAbilities));
    userDataStore.updateUserProfile(user)
    
    var response = await getLedgerByUserIdService(user.id)
    userDataStore.switchLedger(response.ledger)

    return { success: true, user: user };
  } catch (error) {
    return handleFirebaseError(error);
  }
};

//basicAuth
export const firebaseLogin = async (email, password) => {
  try {
    const r = await signInWithEmailAndPassword(getAuth(), email, password);

    var response = await getUserInfoService(r.user.uid)
    if(response.success){
      localStorage.setItem("accessToken", JSON.stringify(r.user.accessToken))
      const user = {
        id: r.user.uid,
        username: response.user?.username,
        email: response.user.email,
        avatar: response.user.avatar ?? 'avatar-3.png',
        role: "admin",
        // abilities: [
        //   {
        //     action: "manage",
        //     subject: "all",
        //   },
        // ],
      }

      localStorage.setItem("userAbilities", JSON.stringify(userAbilities))
      userDataStore.updateUserProfile(user)

      var response = await getLedgerByUserIdService(user.id)
      userDataStore.switchLedger(response.ledger)

      return { success: true, user: user}
    }
    return { success: false, user: null };
  } catch (error) {
    return handleFirebaseError(error);
  }
};

export const firebaseSignOut = async () => {
  try{
    const r = await signOut(getAuth())
    return { success: true, user: null };
  }catch(error){
    return handleFirebaseError(error);
  }
}

// Handle Firebase errors and return user-friendly messages
const handleFirebaseError = (error) => {
  let message = "An unknown error occurred. Please try again later.";

  switch (error.code) {
    case "auth/email-already-in-use":
      message = "This email is already in use. Please sign in instead.";
      break;
    case "auth/invalid-email":
      message = "Please enter a valid email address.";
      break;
    case "auth/weak-password":
      message =
        "Password must contain at least one uppercase, lowercase, special character and digit with min 8 chars.";
      break;
    case "auth/user-not-found":
      message = "No user found with this email address.";
      break;
    case "auth/wrong-password":
      message = "Incorrect password. Please try again.";
      break;
    case "auth/network-request-failed":
      message = "Network error. Please check your connection.";
      break;
    case "auth/invalid-credential":
      message = "Invalid credential.";
      break;
    default:
      message = error.message || message;
      break;
  }

  return { success: false, message };
};
