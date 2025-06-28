
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth"; // Import getAuth
import { getFirestore, doc, setDoc } from "firebase/firestore"; // Import Firestore
import { getStorage } from "firebase/storage"; // Import Storage
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBGD_Z3UjxOUUVzcDMyMw2bEIaMks1tU4A",
  authDomain: "hiya-style-ai.firebaseapp.com",
  databaseURL: "https://hiya-style-ai-default-rtdb.firebaseio.com",
  projectId: "hiya-style-ai",
  storageBucket: "hiya-style-ai.appspot.com",
  messagingSenderId: "839658638106",
  appId: "1:839658638106:web:90c5c8662b37aa77b47aa3",
  measurementId: "G-E1CMLY3SXK"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
// Conditionally initialize analytics if in browser environment
const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;
const auth = getAuth(app); // Initialize and export auth
const db = getFirestore(app); // Initialize and export Firestore
const storage = getStorage(app, "gs://hiya-style-ai.firebasestorage.app"); // Initialize and export Storage

export { app, auth, analytics, db, storage };
