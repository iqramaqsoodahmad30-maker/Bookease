import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import {
  getFirestore,
  doc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

// FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyCRRfVI6eiYu3N1sp0F5JqlDlFwtgXqIo8",
  authDomain: "bookease-357cf.firebaseapp.com",
  projectId: "bookease-357cf",
  storageBucket: "bookease-357cf.firebasestorage.app",
  messagingSenderId: "388909112879",
  appId: "1:388909112879:web:ab44dbd825d075920930da"
};

// INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// PAGE ELEMENTS
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const loginTab = document.getElementById("loginTab");
const registerTab = document.getElementById("registerTab");
const authMessage = document.getElementById("authMessage");
const authTitle = document.getElementById("authTitle");
const authSubtitle = document.getElementById("authSubtitle");
const forgotPassword = document.getElementById("forgotPassword");

function showMessage(message, type = "error") {
  if (!authMessage) return;

  authMessage.textContent = message;
  authMessage.className = `auth-message show ${type}`;
}

// LOGIN AND REGISTER TABS
function showTab(tab) {
  if (!loginForm || !registerForm) return;

  const isLogin = tab === "login";

  loginForm.classList.toggle("active", isLogin);
  registerForm.classList.toggle("active", !isLogin);

  loginTab?.classList.toggle("active", isLogin);
  registerTab?.classList.toggle("active", !isLogin);

  if (authTitle) {
    authTitle.textContent = isLogin
      ? "Welcome back!"
      : "Create your account";
  }

  if (authSubtitle) {
    authSubtitle.textContent = isLogin
      ? "Log in to manage your business appointments."
      : "Start managing your appointments with BookEase.";
  }

  if (authMessage) {
    authMessage.className = "auth-message";
  }
}

loginTab?.addEventListener("click", () => showTab("login"));
registerTab?.addEventListener("click", () => showTab("register"));

// REGISTER ACCOUNT
registerForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const button = registerForm.querySelector("button[type='submit']");

  const fullName = document.getElementById("fullName").value.trim();
  const businessName = document.getElementById("businessName").value.trim();
  const email = document.getElementById("registerEmail").value.trim();
  const password = document.getElementById("registerPassword").value;
  const confirmPassword = document.getElementById("confirmPassword").value;

  if (!fullName || !businessName || !email || !password) {
    showMessage("Please complete all fields.");
    return;
  }

  if (password !== confirmPassword) {
    showMessage("Passwords do not match.");
    return;
  }

  if (button) {
    button.disabled = true;
    button.textContent = "Creating account...";
  }

  try {
    const result = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    const user = result.user;

    await updateProfile(user, {
      displayName: fullName
    });

    await setDoc(doc(db, "users", user.uid), {
      fullName,
      businessName,
      email,
      createdAt: serverTimestamp()
    });

    showMessage("Account created successfully!", "success");

    window.location.href = "dashboard.html";

  } catch (error) {
    console.error(error);

    const messages = {
      "auth/email-already-in-use": "This email is already registered.",
      "auth/invalid-email": "Please enter a valid email.",
      "auth/weak-password": "Please choose a stronger password.",
      "auth/network-request-failed": "Check your internet connection.",
      "permission-denied": "Check your Firestore database rules."
    };

    showMessage(messages[error.code] || "Registration failed.");

  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = "Create My Account →";
    }
  }
});

// LOGIN ACCOUNT
loginForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const button = loginForm.querySelector("button[type='submit']");

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  if (button) {
    button.disabled = true;
    button.textContent = "Logging in...";
  }

  try {
    await signInWithEmailAndPassword(auth, email, password);

    window.location.href = "dashboard.html";

  } catch (error) {
    console.error(error);

    const messages = {
      "auth/invalid-credential": "Incorrect email or password.",
      "auth/invalid-email": "Please enter a valid email.",
      "auth/user-not-found": "Account not found.",
      "auth/wrong-password": "Incorrect password.",
      "auth/too-many-requests": "Try again later.",
      "auth/network-request-failed": "Check your internet connection."
    };

    showMessage(messages[error.code] || "Login failed.");

  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = "Login to BookEase →";
    }
  }
});

// FORGOT PASSWORD
forgotPassword?.addEventListener("click", async () => {
  const email = document.getElementById("loginEmail").value.trim();

  if (!email) {
    showMessage("Enter your email address first.");
    return;
  }

  try {
    await sendPasswordResetEmail(auth, email);

    showMessage("Password reset email sent if the account exists.", "success");

  } catch (error) {
    console.error(error);
    showMessage("Unable to send reset email. Check Firebase settings.");
  }
});

// AUTHENTICATION STATE
const isDashboard = window.location.pathname.endsWith("dashboard.html");
const isAuthPage = window.location.pathname.endsWith("auth.html");

onAuthStateChanged(auth, (user) => {

  if (isDashboard && !user) {
    window.location.replace("auth.html");
    return;
  }

  if (isAuthPage && user) {
    window.location.replace("dashboard.html");
    return;
  }

  const userNameElement = document.getElementById("userName");

  if (userNameElement && user) {
    userNameElement.textContent = user.displayName || user.email;
  }
});

// LOGOUT
const logoutButton = document.getElementById("logoutButton");

logoutButton?.addEventListener("click", async () => {
  try {
    await signOut(auth);
    window.location.replace("auth.html");
  } catch (error) {
    console.error(error);
    alert("Unable to log out. Please try again.");
  }
});
