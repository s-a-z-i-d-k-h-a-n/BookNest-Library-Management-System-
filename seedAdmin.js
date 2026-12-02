import dotenv from 'dotenv';
dotenv.config();
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import bcrypt from 'bcryptjs';
import pool from '../config/db.js';
const rl=readline.createInterface({input,output});
try {
  const name=(await rl.question('Admin name: ')).trim();
  const email=(await rl.question('Admin email: ')).trim().toLowerCase();
  const password=await rl.question('Admin password (minimum 10 characters): ');
  if(!name||!email.includes('@')||password.length<10) throw new Error('Enter a name, valid email and password of at least 10 characters.');
  const hash=await bcrypt.hash(password,12);
  await pool.query("INSERT INTO admins(name,email,password_hash,role) VALUES(?,?,?,'super_admin')",[name,email,hash]);
  console.log('Admin created successfully.');
} catch(e) { console.error(e.message); process.exitCode=1; }
finally { rl.close(); await pool.end(); }
