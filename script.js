
import { initializeApp } from
    "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";

import {
    getAuth,
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";

import {
    getDatabase,
    ref,
    push,
    set
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-database.js";

// 1. FIREBASE CONFIGURATION
// Replace these values with the matching values
// from your Firebase Project Settings.


const firebaseConfig = {
    apiKey: "AIzaSyCNkiblt3qiEATWDa2ZaStxqbDAlFdyQMc",
    authDomain: "smart-desk-buddy.firebaseapp.com",
    databaseURL: "https://smart-desk-buddy-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "smart-desk-buddy",
    storageBucket: "smart-desk-buddy.firebasestorage.app",
    messagingSenderId: "380668151822",
    appId: "1:380668151822:web:385d7f0ef48ca0de5a545f"
};


// 2. INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const database = getDatabase(app);

// 3. HTML ELEMENTS
const loginSection = document.getElementById("loginSection");
const dashboard = document.getElementById("dashboard");
const statusText = document.getElementById("status");
const loginError = document.getElementById("loginError");

// 4. LOGIN
document.getElementById("loginBtn").addEventListener("click", async () => {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    loginError.textContent = "";

    if (!email || !password) {
        loginError.textContent = "Enter your email and password.";
        return;
    }

    try {
        await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
        loginError.textContent = error.message;
    }
});

// 5. LOGIN STATE
onAuthStateChanged(auth, (user) => {
    if (user) {
        loginSection.hidden = true;
        dashboard.hidden = false;
        statusText.textContent = "Online";
        statusText.style.background = "#176b45";
        document.getElementById("connectionText").textContent =
            "Dashboard connected to Firebase.";
    } else {
        loginSection.hidden = false;
        dashboard.hidden = true;
        statusText.textContent = "Offline";
        statusText.style.background = "#453d55";
    }
});

// 6. SEND A COMMAND TO FIREBASE
async function sendCommand(command) {
    if (!auth.currentUser) {
        alert("Please login first.");
        return;
    }

    try {
        const commandRef = push(ref(database, "commands"));

        await set(commandRef, {
            ...command,
            createdAt: Date.now(),
            sender: auth.currentUser.uid
        });

        alert("Command sent successfully!");
    } catch (error) {
        console.error(error);
        alert("Could not send command: " + error.message);
    }
}

// 7. CUSTOM MESSAGE
document.getElementById("sendMessage").addEventListener("click", async () => {
    const message = document.getElementById("message").value.trim();

    if (!message) {
        alert("Please type a message.");
        return;
    }

    await sendCommand({
        type: "message",
        message: message
    });

    document.getElementById("message").value = "";
});

// 8. QUICK MESSAGES
document.querySelectorAll("[data-message]").forEach((button) => {
    button.addEventListener("click", async () => {
        await sendCommand({
            type: "message",
            message: button.dataset.message
        });
    });
});

// 9. FACIAL EXPRESSIONS
document.querySelectorAll("[data-mood]").forEach((button) => {
    button.addEventListener("click", async () => {
        await sendCommand({
            type: "mood",
            mood: button.dataset.mood
        });
    });
});

// 10. LOGOUT
document.getElementById("logoutBtn").addEventListener("click", async () => {
    await signOut(auth);
});
