require("dotenv").config();
const app = require("./src/app");
const pool = require("./src/config/db");

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await pool.query("SELECT 1");
    console.log("MySQL connected to", process.env.DB_NAME || "library_management_db");

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to connect to MySQL:", err.message);
    process.exit(1);
  }
}

startServer();