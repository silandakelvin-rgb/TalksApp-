import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore, collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDLnD4O_bjulRCIEctlS7FFchxwfsjnKks",
  authDomain: "talksapp-de102.firebaseapp.com",
  projectId: "talksapp-de102",
  storageBucket: "talksapp-de102.firebasestorage.app",
  messagingSenderId: "177186542997",
  appId: "1:177186542997:web:223b90aec7b2d7de11d29c",
  measurementId: "G-PJZP7GT92H"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const statusEl = document.getElementById("status");
const authSection = document.getElementById("auth");
const chatSection = document.getElementById("chat");
const messagesEl = document.getElementById("messages");

function showStatus(msg){
  statusEl.textContent = msg;
  console.log(msg);
}

showStatus("✅ TalkSaap imeunganishwa na Firebase!");

// JISAJILI
document.getElementById("registerForm").addEventListener("submit", async (e)=>{
  e.preventDefault();
  const email = document.getElementById("regEmail").value.trim();
  const pass = document.getElementById("regPassword").value;
  showStatus("⏳ Najaribu kukusajili...");
  try{
    await createUserWithEmailAndPassword(auth, email, pass);
    showStatus("✅ Umejisajili! Karibu TalkSaap");
    alert("Umejisajili! Karibu TalkSaap ✅");
  }catch(err){
    showStatus("❌ Hitilafu: " + err.message);
    alert("Hitilafu: " + err.message);
  }
});

// INGIA
document.getElementById("loginForm").addEventListener("submit", async (e)=>{
  e.preventDefault();
  const email = document.getElementById("loginEmail").value.trim();
  const pass = document.getElementById("loginPassword").value;
  showStatus("⏳ Najaribu kukuingiza...");
  try{
    await signInWithEmailAndPassword(auth, email, pass);
    showStatus("✅ Umeingia!");
    alert("Umeingia! ✅");
  }catch(err){
    showStatus("❌ Hitilafu: " + err.message);
    alert("Hitilafu: " + err.message);
  }
});

document.getElementById("logoutBtn").addEventListener("click", ()=> signOut(auth));

document.getElementById("messageForm").addEventListener("submit", async (e)=>{
  e.preventDefault();
  const input = document.getElementById("messageInput");
  if(!input.value.trim()) return;
  try{
    await addDoc(collection(db, "messages"), {
      text: input.value,
      email: auth.currentUser.email,
      createdAt: serverTimestamp()
    });
    input.value = "";
  }catch(err){
    alert("Imeshindwa kutuma: " + err.message);
  }
});

onAuthStateChanged(auth, (user)=>{
  if(user){
    authSection.hidden = true;
    chatSection.hidden = false;
    showStatus("Umeingia kama: " + user.email);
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
    }, (err)=>{
      alert("Kosa la kupakia ujumbe: " + err.message);
    });
  } else {
    authSection.hidden = false;
    chatSection.hidden = true;
  }
});
