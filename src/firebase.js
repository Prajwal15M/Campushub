import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDeWSWE2COe-RUkSHgEl40ujmTf_0fgjx0",
  authDomain: "campus-hub-e6587.firebaseapp.com",
  projectId: "campus-hub-e6587",
  storageBucket: "campus-hub-e6587.firebasestorage.app",
  messagingSenderId: "1024663509014",
  appId: "1:1024663509014:web:2ec22c607ab0f2ed86fd37",
  measurementId: "G-0704Q5208S"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
