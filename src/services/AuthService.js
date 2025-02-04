import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from "firebase/auth"
import { getFirestore, doc, setDoc } from 'firebase/firestore'

const auth = getAuth()
const provider = new GoogleAuthProvider()

export const firebaseCreateUserWithEmailAndPassword = async (
  username,
  email,
  password
) => {
  try {
    const r = await createUserWithEmailAndPassword(getAuth(), email, password);
    await createUser(r.user, username);
    localStorage.setItem("accessToken", JSON.stringify(r.user.accessToken));

    const user = {
      id: r.user.uid,
      fullName: username,
      password: password,
      email: email,
      role: "admin",
      abilities: [
        {
          action: "manage",
          subject: "all",
        },
      ],
    };

    localStorage.setItem("userAbilities", JSON.stringify(user.abilities));
    localStorage.setItem("userData", JSON.stringify(user));

    return { success: true, user: user };
  } catch (error) {
    return handleFirebaseError(error);
  }
};

export const signInWithGoogle = async () => {
  try {
    //const provider = new GoogleAuthProvider();
    const r = await signInWithPopup(auth, provider);

    await createUser(r.user);

    localStorage.setItem("accessToken", JSON.stringify(r.user.accessToken));
    const user = {
      id: r.user.uid,
      fullName: r.user.displayName,
      email: r.user.email,
      role: "admin",
      abilities: [
        {
          action: "manage",
          subject: "all",
        },
      ],
    };

    localStorage.setItem("userAbilities", JSON.stringify(user.abilities));
    localStorage.setItem("userData", JSON.stringify(user));

    return { success: true, user: user };
  } catch (error) {
    return handleFirebaseError(error);
  }
};

export const firebaseLogin = async (email, password) => {
  try {
    const r = await signInWithEmailAndPassword(getAuth(), email, password);

    localStorage.setItem("accessToken", JSON.stringify(r.user.accessToken));
    const user = {
      id: r.user.uid,
      fullName: r.user.displayName,
      email: r.user.email,
      role: "admin",
      abilities: [
        {
          action: "manage",
          subject: "all",
        },
      ],
    };

    localStorage.setItem("userAbilities", JSON.stringify(user.abilities));
    localStorage.setItem("userData", JSON.stringify(user));

    return { success: true, user: user };
  } catch (error) {
    return handleFirebaseError(error);
  }

  //const userCredential = await signInWithEmailAndPassword(auth, email, password);
  //return { success: true, message: 'Login successful!' };
};

export const firebaseSignOut = async () => {
  try{
    const r = await signOut(getAuth())
    return { success: true, user: null };
  }catch(error){
    return handleFirebaseError(error);
  }
}

// Save user data to Firestore
const createUser = async (user, username) => {
  const userRef = doc(getFirestore(), 'users', user.uid);
  var userData = {
    id : user.uid,
    username : username ?? user.email,
    email : user.email,
    created_date : new Date()
  }
  await setDoc(userRef, userData);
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
