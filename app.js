
import { initializeApp } from
  "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
  getFirestore,
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

// 1. WEKA TAARIFA ZA FIREBASE HAPA
const firebaseConfig = {
  apiKey: "WEKA_API_KEY_YAKO",
  authDomain: "WEKA_AUTH_DOMAIN",
  projectId: "WEKA_PROJECT_ID",
  appId: "WEKA_APP_ID"
};

// 2. KUANZISHA FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// 3. KUPATA ELEMENTS ZA HTML
const authSection = document.getElementById("auth");
const chatSection = document.getElementById("chat");
const messagesBox = document.getElementById("messages");
const statusBox = document.getElementById("status");

let stopListening = null;

// 4. USAJILI
document.getElementById("registerForm")
.addEventListener("submit", async (e) => {
  e.preventDefault();

  try {
    await createUserWithEmailAndPassword(
      auth,
      document.getElementById("regEmail").value,
      document.getElementById("regPassword").value
    );

    statusBox.textContent = "Umejisajili!";
  } catch (error) {
    statusBox.textContent = error.message;
  }
});

// 5. KUINGIA
document.getElementById("loginForm")
.addEventListener("submit", async (e) => {
  e.preventDefault();

  try {
    await signInWithEmailAndPassword(
      auth,
      document.getElementById("loginEmail").value,
      document.getElementById("loginPassword").value
    );
  } catch (error) {
    statusBox.textContent = error.message;
  }
});

// 6. KUANGALIA MTUMIAJI
onAuthStateChanged(auth, (user) => {
  if (user) {
    authSection.hidden = true;
    chatSection.hidden = false;
    listenToMessages();
  } else {
    authSection.hidden = false;
    chatSection.hidden = true;

    if (stopListening) {
      stopListening();
      stopListening = null;
    }
  }
});

// 7. KUTUMA UJUMBE
document.getElementById("messageForm")
.addEventListener("submit", async (e) => {
  e.preventDefault();

  const input = document.getElementById("messageInput");
  const message = input.value.trim();

  if (!message || !auth.currentUser) return;

  try {
    await addDoc(
      collection(db, "rooms", "general", "messages"),
      {
        text: message,
        senderId: auth.currentUser.uid,
        createdAt: serverTimestamp()
      }
    );

    input.value = "";
  } catch (error) {
    statusBox.textContent = error.message;
  }
});

// 8. KUPOKEA UJUMBE KWA WAKATI HALISI
function listenToMessages() {
  if (stopListening) stopListening();

  const messagesQuery = query(
    collection(db, "rooms", "general", "messages"),
    orderBy("createdAt", "asc")
  );

  stopListening = onSnapshot(
    messagesQuery,
    (snapshot) => {
      messagesBox.innerHTML = "";

      snapshot.forEach((doc) => {
        const data = doc.data();

        const message = document.createElement("div");
        message.className = "message";

        const sender = document.createElement("small");
        sender.textContent =
          data.senderId === auth.currentUser?.uid
            ? "Mimi"
            : "Mtumiaji mwingine";

        const content = document.createElement("div");
        content.textContent = data.text;

        message.append(sender, content);
        messagesBox.appendChild(message);
      });

      messagesBox.scrollTop = messagesBox.scrollHeight;
    },
    (error) => {
      statusBox.textContent = error.message;
    }
  );
}

// 9. KUTOKA KWENYE AKAUNTI
document.getElementById("logoutBtn")
.addEventListener("click", async () => {
  await signOut(auth);
});
