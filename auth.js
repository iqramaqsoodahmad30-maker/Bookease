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

// 1. REPLACE WITH YOUR OWN FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// 2. INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// 3. GET PAGE ELEMENTS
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

function showTab(tab) {
  if (!loginForm || !registerForm) return;

  const isLogin = tab === "login";

  loginForm.classList.toggle("active", isLogin);
  registerForm.classList.toggle("active", !isLogin);

  loginTab.classList.toggle("active", isLogin);
  registerTab.classList.toggle("active", !isLogin);

  authTitle.textContent = isLogin
    ? "Welcome back!"
    : "Create your account";

  authSubtitle.textContent = isLogin
    ? "Log in to manage your business appointments."
    : "Start managing your appointments with BookEase.";

  authMessage.className = "auth-message";
}

loginTab?.addEventListener("click", () => showTab("login"));
registerTab?.addEventListener("click", () => showTab("register"));

// 4. REGISTER NEW BUSINESS OWNER
registerForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const button = registerForm.querySelector("button[type='submit']");

  const fullName = document.getElementById("fullName").value.trim();
  const businessName = document.getElementById("businessName").value.trim();
  const email = document.getElementById("registerEmail").value.trim();
  const password = document.getElementById("registerPassword").value;
  const confirmPassword = document.getElementById("confirmPassword").value;

  if (password !== confirmPassword) {
    showMessage("Passwords do not match.");
    return;
  }

  if (!fullName || !businessName) {
    showMessage("Please complete all fields.");
    return;
  }

  button.disabled = true;
  button.textContent = "Creating account...";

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

    // Save business owner profile in Firestore
    await setDoc(doc(db, "users", user.uid), {
      fullName: fullName,
      businessName: businessName,
      email: email,
      createdAt: serverTimestamp()
    });

    showMessage("Account created successfully!", "success");

    window.location.href = "dashboard.html";

  } catch (error) {
    console.error(error);

    const messages = {
      "auth/email-already-in-use": "This email is already registered.",
      "auth/invalid-email": "Please enter a valid email address.",
      "auth/weak-password": "Please choose a stronger password.",
      "auth/network-request-failed": "Check your internet connection.",
      "permission-denied": "Database permission denied. Check Firestore rules."
    };

    showMessage(messages[error.code] || "Registration failed. Please try again.");

  } finally {
    button.disabled = false;
    button.textContent = "Create My Account →";
  }
});

// 5. LOGIN EXISTING USER
loginForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const button = loginForm.querySelector("button[type='submit']");

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  button.disabled = true;
  button.textContent = "Logging in...";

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
      "auth/too-many-requests": "Too many attempts. Try again later.",
      "auth/network-request-failed": "Check your internet connection."
    };

    showMessage(messages[error.code] || "Login failed. Please try again.");

  } finally {
    button.disabled = false;
    button.textContent = "Login to BookEase →";
  }
});

// 6. FORGOT PASSWORD
forgotPassword?.addEventListener("click", async () => {
  const email = document.getElementById("loginEmail").value.trim();

  if (!email) {
    showMessage("Enter your email address first.");
    return;
  }

  try {
    await sendPasswordResetEmail(auth, email);

    showMessage(
      "If an account exists for this address, a password reset email will be sent.",
      "success"
    );

  } catch (error) {
    console.error(error);

    showMessage(
      "Unable to send reset email. Check your email and Firebase settings."
    );
  }
});

// 7. AUTHENTICATION STATE
onAuthStateChanged(auth, (user) => {

  const isDashboard = window.location.pathname.endsWith("dashboard.html");
  const isAuthPage = window.location.pathname.endsWith("auth.html");

  if (isDashboard && !user) {
    window.location.replace("auth.html");
  }

  if (isAuthPage && user) {
    window.location.replace("dashboard.html");
  }
});

// 8. LOGOUT FUNCTION
const logoutButton = document.getElementById("logoutButton");

logoutButton?.addEventListener("click", async () => {
  try {
    await signOut(auth);
    window.location.replace("auth.html");
  } catch (error) {
    console.error("Logout error:", error);
    alert("Unable to log out. Please try again.");
  }
});

// 9. DISPLAY LOGGED-IN USER
const userNameElement = document.getElementById("userName");

onAuthStateChanged(auth, async (user) => {
  if (user && userNameElement) {
    userNameElement.textContent = user.displayName || user.email;
  }
});
