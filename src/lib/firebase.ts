// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBGD_Z3UjxOUUVzcDMyMw2bEIaMks1tU4A",
  authDomain: "hiya-style-ai.firebaseapp.com",
  databaseURL: "https://hiya-style-ai-default-rtdb.firebaseio.com",
  projectId: "hiya-style-ai",
  storageBucket: "hiya-style-ai.firebasestorage.app",
  messagingSenderId: "839658638106",
  appId: "1:839658638106:web:90c5c8662b37aa77b47aa3",
  measurementId: "G-E1CMLY3SXK"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);