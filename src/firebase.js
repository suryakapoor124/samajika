import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyB1gPEYJcEZW7nXTnOdbzYmm52vWYFe1YQ",
  authDomain: "samajika-5f4e2.firebaseapp.com",
  projectId: "samajika-5f4e2",
  storageBucket: "samajika-5f4e2.firebasestorage.app",
  messagingSenderId: "950017680073",
  appId: "1:950017680073:web:136df5b8bf240c66e7e318",
  measurementId: "G-LXS9939NRG"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export const auth = getAuth(app);
export const storage = getStorage(app);
export const db = getFirestore(app);
