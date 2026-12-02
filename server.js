import dotenv from 'dotenv';
dotenv.config();
import app from './app.js';
import pool from './config/db.js';
const port=process.env.PORT||5000;
try {
  await pool.query('SELECT 1');
  app.listen(port,()=>console.log(`BookNest API listening on http://localhost:${port}`));
} catch(error) {
  console.error('Unable to connect to MySQL:',error.message);
  process.exit(1);
}
