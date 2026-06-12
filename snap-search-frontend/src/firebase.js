// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries
import { getAuth } from "firebase/auth";
// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBNi5LGWqCpANFduogdIvvq_B0u0ooA5e0",
  authDomain: "psearch-8ac67.firebaseapp.com",
  projectId: "psearch-8ac67",
  storageBucket: "psearch-8ac67.firebasestorage.app",
  messagingSenderId: "205369499723",
  appId: "1:205369499723:web:853de7ed095866ecc2edce"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);