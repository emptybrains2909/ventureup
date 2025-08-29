// ===== USERS & LOCAL STORAGE =====
function getUsers(){ return JSON.parse(localStorage.getItem('users')||'[]'); }
function saveUsers(users){ localStorage.setItem('users',JSON.stringify(users)); }
function updateUser(user){
  const users = getUsers();
  const idx = users.findIndex(u=>u.email===user.email);
  if(idx>-1) users[idx]=user;
  saveUsers(users);
  localStorage.setItem('currentUser',JSON.stringify(user));
}

// ===== REGISTER =====
function register(){
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const pass = document.getElementById('reg-pass').value.trim();
  const msg = document.getElementById('reg-msg');
  if(!name||!email||!pass){ msg.textContent="Please fill all fields"; return;}
  const users = getUsers();
  if(users.some(u=>u.email===email)){ msg.textContent="Email already registered"; return;}
  const user = {name,email,pass,pitches:[],messages:{}};
  users.push(user); saveUsers(users); localStorage.setItem('currentUser',JSON.stringify(user));
  msg.textContent="Registration successful!"; setTimeout(()=>{window.location.href="profile.html";},1000);
}

// ===== LOGIN =====
function login(){
  const email = document.getElementById('login-email').value.trim();
  const pass = document.getElementById('login-pass').value.trim();
  const msg = document.getElementById('login-msg');
  const users = getUsers();
  const user = users.find(u=>u.email===email && u.pass===pass);
  if(user){ localStorage.setItem('currentUser',JSON.stringify(user)); window.location.href="profile.html";}
  else msg.textContent="Invalid email or password";
}

// ===== LOGOUT =====
function logout(){ localStorage.removeItem('currentUser'); window.location.href="index.html"; }

// ===== PROFILE PAGE =====
const mentors = [
  {name:'Alice Johnson', online:true},
  {name:'Bob Smith', online:false},
  {name:'Carol White', online:true},
  {name:'David Lee', online:true},
  {name:'Eva Brown', online:false}
];

function loadProfile(){
  const user = JSON.parse(localStorage.getItem('currentUser'));
  if(!user){ window.location.href="index.html"; return; }
  document.getElementById('username').textContent = user.name;
  document.getElementById('useremail').textContent = user.email;

  // Render pitches
  renderPitches(user.pitches);
  // Render mentors
  renderMentorList();
}

function renderPitches(pitches){
  const container = document.getElementById('pitch-list'); container.innerHTML='';
  pitches.forEach((p,i)=>{
    const card = document.createElement('div'); card.className='card';
    card.innerHTML = `<h3>${p}</h3><button onclick="deletePitch(${i})">Delete</button>`;
    container.appendChild(card);
  });
}

function addPitch(){
  const input = document.getElementById('new-pitch'); const val=input.value.trim();
  if(!val) return;
  const user = JSON.parse(localStorage.getItem('currentUser'));
  user.pitches.push(val); updateUser(user); renderPitches(user.pitches); input.value='';
}

function deletePitch(idx){
  const user = JSON.parse(localStorage.getItem('currentUser'));
  user.pitches.splice(idx,1); updateUser(user); renderPitches(user.pitches);
}

// ===== MENTORS LIST =====
function renderMentorList(){
  const container = document.getElementById('mentor-list'); container.innerHTML='';
  mentors.forEach(m=>{
    const card=document.createElement('div'); card.className='card mentor-card';
    const name = document.createElement('h3'); name.textContent=m.name;
    const status = document.createElement('p'); status.textContent = m.online ? "Online" : "Offline";
    status.style.color = m.online ? "green" : "gray"; status.style.fontSize="0.9rem";
    const msgBtn = document.createElement('button'); msgBtn.textContent='Message';
    msgBtn.onclick = ()=>{ localStorage.setItem('currentMentor',m.name); window.location.href='chat.html';}
    card.appendChild(name); card.appendChild(status); card.appendChild(msgBtn); container.appendChild(card);
  });
}

// ===== CHAT =====
function loadChat(){
  const mentor = localStorage.getItem('currentMentor');
  const user = JSON.parse(localStorage.getItem('currentUser'));
  if(!user || !mentor){ window.location.href="profile.html"; return; }
  document.getElementById('chat-with').textContent = "Chat with "+mentor;
  if(!user.messages[mentor]) user.messages[mentor]=[];
  renderChatMessages(user.messages[mentor]);
}

function renderChatMessages(messages){
  const container = document.getElementById('messages'); container.innerHTML='';
  messages.forEach(m=>{
    const p = document.createElement('p'); p.textContent = m.text; p.className = m.sender;
    container.appendChild(p);
  });
  container.scrollTop = container.scrollHeight; // Auto-scroll
}

function sendMessage(){
  const input = document.getElementById('message-input');
  const val = input.value.trim(); if(!val) return;
  const user = JSON.parse(localStorage.getItem('currentUser'));
  const mentor = localStorage.getItem('currentMentor');
  if(!user.messages[mentor]) user.messages[mentor]=[];
  user.messages[mentor].push({sender:'user',text:val});
  updateUser(user); renderChatMessages(user.messages[mentor]); input.value='';
}
