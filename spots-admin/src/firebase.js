// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyB9rumJ9O1iR8tb4hoV4Kte5saWZTQ_P6U",
  authDomain: "prescription-of-travel-469213.firebaseapp.com",
  projectId: "prescription-of-travel-469213",
  storageBucket: "prescription-of-travel-469213.firebasestorage.app",
  messagingSenderId: "895503970121",
  appId: "1:895503970121:web:930e3930bec3ea6102f498",
  measurementId: "G-19LG1XWH9S"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const db = getFirestore(app);