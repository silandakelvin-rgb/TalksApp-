import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore, collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
const firebaseConfig = { apiKey: "AIzaSyDLnD4O_bjulRCIEctlS7FFchxwfsjnKks", authDomain: "talksapp-de102.firebaseapp.com", projectId: "talksapp-de102", storageBucket: "talksapp-de102.firebasestorage.app", messagingSenderId: "177186542997", appId: "1:177186542997:web:223b90aec7b2d7de11d29c", measurementId: "G-PJZP7GT92H" };
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const statusEl = document.getElementById("status");
function showStatus(m){ if(statusEl) statusEl.textContent=m; }
showStatus("✅ Imeunganishwa!");
document.getElementById("registerForm").addEventListener("submit", async(e)=>{ e.preventDefault(); try{ await createUserWithEmailAndPassword(auth, document.getElementById("regEmail").value.trim(), document.getElementById("regPassword").value); alert("Umejisajili! ✅"); }catch(err){ alert("Hitilafu: "+err.message); }});
document.getElementById("loginForm").addEventListener("submit", async(e)=>{ e.preventDefault(); try{ await signInWithEmailAndPassword(auth, document.getElementById("loginEmail").value.trim(), document.getElementById("loginPassword").value); alert("Umeingia! ✅"); }catch(err){ alert("Hitilafu: "+err.message); }});
document.getElementById("logoutBtn").addEventListener("click", ()=>signOut(auth));
document.getElementById("messageForm").addEventListener("submit", async(e)=>{ e.preventDefault(); const input=document.getElementById("messageInput"); if(!input.value.trim()) return; try{ await addDoc(collection(db,"messages"),{text:input.value,email:auth.currentUser.email,createdAt:serverTimestamp()}); input.value=""; }catch(err){ alert(err.message); }});
window.openGroupChat = function(){ document.getElementById("chat-list").style.display="none"; document.querySelector(".wa-filters").style.display="none"; document.querySelector(".wa-search").style.display="none"; let w=document.getElementById("chat-window"); w.style.display="flex"; w.style.flexDirection="column"; w.style.flex="1"; };
window.closeChat = function(){ document.getElementById("chat-window").style.display="none"; document.getElementById("chat-list").style.display="block"; document.querySelector(".wa-filters").style.display="flex"; document.querySelector(".wa-search").style.display="flex"; };
onAuthStateChanged(auth,(user)=>{
  if(user){ document.getElementById("login-screen").style.display="none"; document.getElementById("main-app").style.display="flex"; document.getElementById("main-app").style.flexDirection="column"; document.getElementById("main-app").style.flex="1";
    const q=query(collection(db,"messages"),orderBy("createdAt"));
    onSnapshot(q,(snap)=>{ let box=document.getElementById("messages"); box.innerHTML=""; snap.forEach(doc=>{ let m=doc.data(); let d=document.createElement("div"); d.className="msg"; d.innerHTML="<b>"+m.email+"</b><br>"+m.text; box.appendChild(d); }); box.scrollTop=box.scrollHeight; });
  } else { document.getElementById("login-screen").style.display="block"; document.getElementById("main-app").style.display="none"; }
});
