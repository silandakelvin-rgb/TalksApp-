import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore, collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// ==== WEKA CONFIG YAKO HALISI HAPA - COPY KUTOKA FIREBASE > PROJECT SETTINGS > YOUR APPS ====
const firebaseConfig = {
  apiKey: "WEKA_APIKEY_YAKO_HAPA",
  authDomain: "talksapp-de102.firebaseapp.com",
  projectId: "talksapp-de102",
  storageBucket: "talksapp-de102.appspot.com",
  messagingSenderId: "WEKA_SENDER_ID_HAPA",
  appId: "WEKA_APP_ID_HAPA"
};
// ==========================================================================================

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const statusEl = document.getElementById("status");
const authSection = document.getElementById("auth");
const chatSection = document.getElementById("chat");
const messagesEl = document.getElementById("messages");

function showStatus(msg){ statusEl.textContent = msg; }

document.getElementById("registerForm").addEventListener("submit", async (e)=>{
  e.preventDefault();
  const email = document.getElementById("regEmail").value;
  const pass = document.getElementById("regPassword").value;
  try{ await createUserWithEmailAndPassword(auth, email, pass); showStatus("Umejisajili! Karibu TalkSaap"); }
  catch(err){ showStatus("Hitilafu: " + err.message); }
});

document.getElementById("loginForm").addEventListener("submit", async (e)=>{
  e.preventDefault();
  const email = document.getElementById("loginEmail").value;
  const pass = document.getElementById("loginPassword").value;
  try{ await signInWithEmailAndPassword(auth, email, pass); showStatus("Umeingia!"); }
  catch(err){ showStatus("Hitilafu: " + err.message); }
});

document.getElementById("logoutBtn").addEventListener("click", ()=> signOut(auth));

document.getElementById("messageForm").addEventListener("submit", async (e)=>{
  e.preventDefault();
  const input = document.getElementById("messageInput");
  if(!input.value.trim()) return;
  await addDoc(collection(db, "messages"), {
    text: input.value,
    email: auth.currentUser.email,
    createdAt: serverTimestamp()
  });
  input.value = "";
});

onAuthStateChanged(auth, (user)=>{
  if(user){
    authSection.hidden = true;
    chatSection.hidden = false;
    const q = query(collection(db, "messages"), orderBy("createdAt"));
    onSnapshot(q, (snap)=>{
      messagesEl.innerHTML = "";
      snap.forEach(doc=>{
        const m = doc.data();
        const div = document.createElement("div");
        div.className = "msg";
        div.innerHTML = "<b>"+m.email+"</b><br>"+m.text;
        messagesEl.appendChild(div);
      });
    });
  } else {
    authSection.hidden = false;
    chatSection.hidden = true;
  }
});
