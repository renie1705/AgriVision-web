
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";

export const firebaseConfig = {
  apiKey: "AIzaSyAz_eJwxkoRXEhN8cwZbHf3wkANCRFLD5M",
  authDomain: "agrivision-y94ga.firebaseapp.com",
  projectId: "agrivision-y94ga",
  storageBucket: "agrivision-y94ga.firebasestorage.app",
  messagingSenderId: "1079135397924",
  appId: "1:1079135397924:web:f0027241a713260486d0b1",
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

export { app, auth };
