import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCRRfVI6eiYu3N1sp0F5JqlDlFwtgXqIo8",
  authDomain: "bookease-357cf.firebaseapp.com",
  projectId: "bookease-357cf",
  storageBucket: "bookease-357cf.firebasestorage.app",
  messagingSenderId: "388909112879",
  appId: "1:388909112879:web:ab44dbd825d075920930da"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
