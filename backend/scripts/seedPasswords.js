require("dotenv").config();
const bcrypt = require("bcryptjs");
const pool = require("../src/config/db");

const DEMO_ACCOUNTS = [
  { username: "admin1", password: "Password123!" },
  { username: "librarian1", password: "Password123!" },
  { username: "member1", password: "Password123!" },
];

async function seedPasswords() {
  try {
    for (const acc of DEMO_ACCOUNTS) {
      const hash = await bcrypt.hash(acc.password, 10);
      await pool.query(
        "UPDATE users SET password_hash = ? WHERE username = ?",
        [hash, acc.username]
      );
      console.log(`Updated bcrypt password for: ${acc.username}`);
    }
    console.log("All demo passwords updated successfully.");
  } catch (err) {
    console.error("Failed to seed passwords:", err.message);
  } finally {
    await pool.end();
  }
}

seedPasswords();