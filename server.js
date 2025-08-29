// server.js
// Simple Express server with SQLite to store users.
// Not production hardened — for demo & local use only.

const express = require('express');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const session = require('express-session');
const SQLiteStore = require('connect-sqlite3')(session);

const app = express();
const DB_FILE = path.join(__dirname, 'data.sqlite');
const db = new sqlite3.Database(DB_FILE);

// Create users table if not exists
db.serialize(()=>{
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT UNIQUE,
    password_hash TEXT
  )`);
});

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public'))); // serve index.html, styles, app.js

app.use(session({
  store: new SQLiteStore({db: 'sessions.sqlite', dir: '.'}),
  secret: 'change_this_secret_in_prod',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24*60*60*1000 } // 1 day
}));

// Register
app.post('/api/register', async (req,res)=>{
  const {name, email, password} = req.body;
  if(!email || !password) return res.json({ok:false, message:'Missing fields'});
  const hash = await bcrypt.hash(password, 10);
  db.run('INSERT INTO users (name,email,password_hash) VALUES (?,?,?)', [name||'', email, hash], function(err){
    if(err){
      console.error(err);
      return res.json({ok:false, message: 'Email already registered or error'});
    }
    req.session.userId = this.lastID;
    res.json({ok:true, message:'Registered'});
  });
});

// Login
app.post('/api/login', (req,res)=>{
  const {email, password} = req.body;
  if(!email || !password) return res.json({ok:false, message:'Missing fields'});
  db.get('SELECT id,name,email,password_hash FROM users WHERE email = ?', [email], async (err,row)=>{
    if(err || !row) return res.json({ok:false, message:'Invalid credentials'});
    const match = await bcrypt.compare(password, row.password_hash);
    if(match){
      req.session.userId = row.id;
      return res.json({ok:true});
    } else {
      return res.json({ok:false, message:'Invalid credentials'});
    }
  });
});

// Logout
app.post('/api/logout', (req,res)=>{
  req.session.destroy(()=>res.json({ok:true}));
});

// Get current user
app.get('/api/user', (req,res)=>{
  if(!req.session.userId) return res.status(401).json({ok:false});
  db.get('SELECT id,name,email FROM users WHERE id = ?', [req.session.userId], (err,row)=>{
    if(err || !row) return res.status(401).json({ok:false});
    res.json(row);
  });
});

// Serve SPA fallback
app.get('*', (req,res)=>{
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=> console.log('Server running on', PORT));

// Start the server on Railway-assigned port or 3000 locally
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

